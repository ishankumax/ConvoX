import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
  },
});

// Support multiple sockets per user (multiple tabs/devices)
const userSocketMap = {}; // { userId: [socketId, ...] }

export function getReceiverSocketIds(userId) {
  return userSocketMap[userId] || [];
}

export function getReceiverSocketId(userId) {
  const ids = userSocketMap[userId];
  return ids && ids.length > 0 ? ids[0] : null;
}

// Track active calls: { callId: { callerId, calleeId } }
const activeCalls = {};

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) {
    if (!userSocketMap[userId]) {
      userSocketMap[userId] = [];
    }
    userSocketMap[userId].push(socket.id);
  }

  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // ─── Typing Indicators ────────────────────────────────────────────────────
  socket.on("typing:start", ({ receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((sid) => {
      io.to(sid).emit("typing:start", { senderId: userId });
    });
  });

  socket.on("typing:stop", ({ receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((sid) => {
      io.to(sid).emit("typing:stop", { senderId: userId });
    });
  });

  // ─── Message Read Receipts ────────────────────────────────────────────────
  socket.on("messages:seen", ({ senderId }) => {
    // Tell the original sender their messages have been seen
    const senderSocketIds = getReceiverSocketIds(senderId);
    senderSocketIds.forEach((sid) => {
      io.to(sid).emit("messages:seen", { seenBy: userId });
    });
  });

  // ─── Message Reactions ────────────────────────────────────────────────────
  socket.on("message:react", ({ messageId, emoji, receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((sid) => {
      io.to(sid).emit("message:react", { messageId, emoji, reactedBy: userId });
    });
  });

  // ─── Friend Request Notifications ─────────────────────────────────────────
  socket.on("friend:request", ({ receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((sid) => {
      io.to(sid).emit("friend:request", { senderId: userId });
    });
  });

  // ─── WebRTC Call Signaling ────────────────────────────────────────────────

  // Caller initiates a call
  socket.on("call:initiate", ({ targetId, callType, offer, callId, callerName, callerPic }) => {
    const targetSocketIds = getReceiverSocketIds(targetId);

    if (targetSocketIds.length === 0) {
      // Target is offline
      socket.emit("call:user-offline", { targetId });
      return;
    }

    // Check if target is already in a call
    const targetInCall = Object.values(activeCalls).some(
      (c) => c.callerId === targetId || c.calleeId === targetId
    );
    if (targetInCall) {
      socket.emit("call:busy", { targetId });
      return;
    }

    // Register this call as active with the initiating socket ID
    activeCalls[callId] = { 
      callerId: userId, 
      calleeId: targetId,
      callerSocketId: socket.id  // Track which socket initiated the call
    };

    // Send incoming call signal to all target devices
    targetSocketIds.forEach((sid) => {
      io.to(sid).emit("call:incoming", {
        callerId: userId,
        callerName: callerName || "",
        callerPic: callerPic || "",
        callType,
        offer,
        callId,
      });
    });
  });

  // Callee answers
  socket.on("call:answer", ({ callerId, answer, callId }) => {
    const call = activeCalls[callId];
    
    // Try to emit to the specific socket that initiated the call
    if (call && call.callerSocketId) {
      // Check if the socket still exists
      const callerSocket = io.sockets.sockets.get(call.callerSocketId);
      if (callerSocket && callerSocket.connected) {
        io.to(call.callerSocketId).emit("call:answered", { answer, callId, calleeId: userId });
      } else {
        // Fallback: socket disconnected, send to all caller's sockets
        const callerSocketIds = getReceiverSocketIds(callerId);
        if (callerSocketIds.length > 0) {
          io.to(callerSocketIds[0]).emit("call:answered", { answer, callId, calleeId: userId });
        }
      }
    }

    // Notify other tabs/devices of the callee that the call was answered elsewhere
    const calleeSocketIds = getReceiverSocketIds(userId);
    calleeSocketIds.forEach((sid) => {
      if (sid !== socket.id) {
        io.to(sid).emit("call:accepted-elsewhere", { callId });
      }
    });
  });

  // ICE candidate exchange
  socket.on("call:ice-candidate", ({ targetId, candidate, callId }) => {
    const targetSocketIds = getReceiverSocketIds(targetId);
    targetSocketIds.forEach((sid) => {
      io.to(sid).emit("call:ice-candidate", { candidate, callId, from: userId });
    });
  });

  // Callee rejects the call
  socket.on("call:reject", ({ callerId, callId }) => {
    const call = activeCalls[callId];
    
    // Try to emit to the specific socket that initiated the call
    if (call && call.callerSocketId) {
      // Check if the socket still exists
      const callerSocket = io.sockets.sockets.get(call.callerSocketId);
      if (callerSocket && callerSocket.connected) {
        io.to(call.callerSocketId).emit("call:rejected", { callId, calleeId: userId });
      } else {
        // Fallback: socket disconnected, send to all caller's sockets
        const callerSocketIds = getReceiverSocketIds(callerId);
        if (callerSocketIds.length > 0) {
          io.to(callerSocketIds[0]).emit("call:rejected", { callId, calleeId: userId });
        }
      }
    }
    delete activeCalls[callId];

    // Notify other tabs/devices of the callee that the call was rejected elsewhere
    const calleeSocketIds = getReceiverSocketIds(userId);
    calleeSocketIds.forEach((sid) => {
      if (sid !== socket.id) {
        io.to(sid).emit("call:rejected-elsewhere", { callId });
      }
    });
  });

  // Either party ends the call
  socket.on("call:end", ({ targetId, callId }) => {
    const targetSocketIds = getReceiverSocketIds(targetId);
    targetSocketIds.forEach((sid) => {
      io.to(sid).emit("call:ended", { callId, endedBy: userId });
    });
    delete activeCalls[callId];
  });

  // Caller cancels before callee picks up
  socket.on("call:cancel", ({ targetId, callId }) => {
    const targetSocketIds = getReceiverSocketIds(targetId);
    targetSocketIds.forEach((sid) => {
      io.to(sid).emit("call:cancelled", { callId, callerId: userId });
    });
    delete activeCalls[callId];
  });

  // ─── Disconnect ───────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);

    if (userId && userSocketMap[userId]) {
      userSocketMap[userId] = userSocketMap[userId].filter(
        (id) => id !== socket.id
      );
      if (userSocketMap[userId].length === 0) {
        delete userSocketMap[userId];
      }
    }

    // Only end active calls if the user has NO remaining sockets
    if (!userSocketMap[userId] || userSocketMap[userId].length === 0) {
      for (const [callId, call] of Object.entries(activeCalls)) {
        if (call.callerId === userId || call.calleeId === userId) {
          const otherId =
            call.callerId === userId ? call.calleeId : call.callerId;
          const otherSocketIds = getReceiverSocketIds(otherId);
          otherSocketIds.forEach((sid) => {
            io.to(sid).emit("call:ended", { callId, endedBy: userId });
          });
          delete activeCalls[callId];
        }
      }
    }

    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
