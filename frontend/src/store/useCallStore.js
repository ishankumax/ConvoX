import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const buildIceServers = () => {
  const iceServers = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
  ];

  const turnUrls = import.meta.env.VITE_TURN_URLS;
  const turnUsername = import.meta.env.VITE_TURN_USERNAME;
  const turnCredential = import.meta.env.VITE_TURN_CREDENTIAL;

  if (turnUrls && turnUsername && turnCredential) {
    iceServers.push({
      urls: turnUrls.split(",").map((url) => url.trim()).filter(Boolean),
      username: turnUsername,
      credential: turnCredential,
    });
  }

  return {
    iceServers,
    iceCandidatePoolSize: 10,
  };
};

const ICE_SERVERS = buildIceServers();

let peerConnection = null;
let iceCandidateQueue = [];

const mediaConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 30 },
  },
};

function getCallConstraints(callType) {
  if (callType === "video") {
    return mediaConstraints;
  }

  return {
    audio: mediaConstraints.audio,
    video: false,
  };
}

function getMediaErrorMessage(error, callType) {
  if (error.name === "NotAllowedError" || error.name === "SecurityError") {
    return callType === "video"
      ? "Please allow camera and microphone access"
      : "Please allow microphone access";
  }

  if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
    return callType === "video"
      ? "No camera was found"
      : "No microphone was found";
  }

  if (error.name === "NotReadableError" || error.name === "TrackStartError") {
    return callType === "video"
      ? "Camera is already in use by another app or tab"
      : "Microphone is already in use by another app or tab";
  }

  if (error.name === "OverconstrainedError" || error.name === "ConstraintNotSatisfiedError") {
    return "Your camera does not support the requested video settings";
  }

  return callType === "video" ? "Failed to start video call" : "Failed to start call";
}

async function getLocalMedia(callType) {
  try {
    return await navigator.mediaDevices.getUserMedia(getCallConstraints(callType));
  } catch (error) {
    if (callType === "video" && error.name === "OverconstrainedError") {
      return navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    }

    throw error;
  }
}

function closePeerConnection() {
  if (peerConnection) {
    peerConnection.onicecandidate = null;
    peerConnection.ontrack = null;
    peerConnection.oniceconnectionstatechange = null;
    peerConnection.onconnectionstatechange = null;
    peerConnection.close();
    peerConnection = null;
  }
  iceCandidateQueue = [];
}

function attachRemoteTrackHandler(set, get) {
  const remoteStream = new MediaStream();
  set({ remoteStream });

  peerConnection.ontrack = (event) => {
    const stream = event.streams?.[0];

    if (stream) {
      set({ remoteStream: stream });
      return;
    }

    const currentRemoteStream = get().remoteStream || new MediaStream();
    currentRemoteStream.addTrack(event.track);
    set({ remoteStream: new MediaStream(currentRemoteStream.getTracks()) });
  };
}

function attachConnectionHandlers(socket, targetId, callId, get) {
  peerConnection.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("call:ice-candidate", {
        targetId,
        candidate: event.candidate,
        callId,
      });
    }
  };

  peerConnection.oniceconnectionstatechange = () => {
    console.debug("ICE connection state:", peerConnection?.iceConnectionState);
  };

  peerConnection.onconnectionstatechange = () => {
    console.debug("Peer connection state:", peerConnection?.connectionState);

    if (
      peerConnection?.connectionState === "disconnected" ||
      peerConnection?.connectionState === "failed"
    ) {
      get().endCall();
    }
  };
}

export const useCallStore = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  incomingCall: null,      // { callerId, callerName, callerPic, callType, offer, callId }
  activeCall: null,        // { peerId, peerName, peerPic, callType, callId, startTime }
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isVideoOff: false,
  callStatus: "idle",      // "idle" | "calling" | "ringing" | "connected" | "ended"
  missedCallCount: 0,
  callHistory: [],

  subscribeToCallEvents: (socket) => {
    // Remove all existing listeners first to prevent duplicates
    socket.removeAllListeners("call:incoming");
    socket.removeAllListeners("call:answered");
    socket.removeAllListeners("call:ice-candidate");
    socket.removeAllListeners("call:rejected");
    socket.removeAllListeners("call:ended");
    socket.removeAllListeners("call:cancelled");
    socket.removeAllListeners("call:user-offline");
    socket.removeAllListeners("call:busy");
    socket.removeAllListeners("call:accepted-elsewhere");
    socket.removeAllListeners("call:rejected-elsewhere");

    // Incoming call from another user
    socket.on("call:incoming", ({ callerId, callType, offer, callId }) => {
      // If already in an active call, ignore this incoming call event (server is the source of truth for busy states)
      if (get().callStatus !== "idle") {
        return;
      }
      set({ incomingCall: { callerId, callType, offer, callId }, callStatus: "ringing" });
    });

    // Our call was answered
    socket.on("call:answered", async ({ answer, callId, calleeId }) => {
      if (!peerConnection) return;
      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        set({ callStatus: "connected" });
        // Drain queued ICE candidates
        while (iceCandidateQueue.length > 0) {
          const candidate = iceCandidateQueue.shift();
          try {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (err) {
            console.error("Error adding queued ICE candidate:", err);
          }
        }
      } catch (err) {
        console.error("Error setting remote description:", err);
      }
    });

    // ICE candidate from peer
    socket.on("call:ice-candidate", async ({ candidate, callId }) => {
      if (!candidate) return;
      if (peerConnection && peerConnection.remoteDescription) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error("Error adding ICE candidate:", err);
        }
      } else {
        iceCandidateQueue.push(candidate);
      }
    });

    // Our call was rejected
    socket.on("call:rejected", ({ callId }) => {
      // Only handle if we're actually in a calling state for this callId
      const { activeCall, callStatus } = get();
      if (callStatus !== "calling" || activeCall?.callId !== callId) return;
      
      toast.error("Call declined");
      get()._cleanupCall("rejected");
    });

    // Call was ended by peer
    socket.on("call:ended", ({ callId, endedBy }) => {
      get()._cleanupCall("ended");
    });

    // Our call was cancelled before answer
    socket.on("call:cancelled", ({ callId }) => {
      set({ incomingCall: null, callStatus: "idle" });
    });

    // Target is offline
    socket.on("call:user-offline", () => {
      toast.error("User is offline");
      get()._cleanupCall("user_offline");
    });

    // Target is busy
    socket.on("call:busy", () => {
      toast.error("User is busy in another call");
      get()._cleanupCall("busy");
    });

    // Call was answered on another device
    socket.on("call:accepted-elsewhere", ({ callId }) => {
      set({ incomingCall: null, callStatus: "idle" });
    });

    // Call was rejected on another device
    socket.on("call:rejected-elsewhere", ({ callId }) => {
      set({ incomingCall: null, callStatus: "idle" });
    });
  },

  unsubscribeFromCallEvents: (socket) => {
    socket.removeAllListeners("call:incoming");
    socket.removeAllListeners("call:answered");
    socket.removeAllListeners("call:ice-candidate");
    socket.removeAllListeners("call:rejected");
    socket.removeAllListeners("call:ended");
    socket.removeAllListeners("call:cancelled");
    socket.removeAllListeners("call:user-offline");
    socket.removeAllListeners("call:busy");
    socket.removeAllListeners("call:accepted-elsewhere");
    socket.removeAllListeners("call:rejected-elsewhere");
  },

  // ─── Initiate a Call (Caller) ──────────────────────────────────────────────
  initiateCall: async (user, callType) => {
    // Guard: don't start a call if one is already in progress
    if (get().callStatus !== "idle") return;

    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const authUser = useAuthStore.getState().authUser;

    if (!socket) return;

    const callId = `${authUser._id}-${user._id}-${Date.now()}`;

    try {
      // Get local media
      const localStream = await getLocalMedia(callType);
      set({
        localStream,
        callStatus: "calling",
        activeCall: {
          peerId: user._id,
          peerName: user.fullName,
          peerPic: user.profilePic,
          callType,
          callId,
          startTime: new Date(),
        },
      });

      // Create peer connection
      peerConnection = new RTCPeerConnection(ICE_SERVERS);

      // Add local tracks
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      attachRemoteTrackHandler(set, get);
      attachConnectionHandlers(socket, user._id, callId, get);

      // Create offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      socket.emit("call:initiate", {
        targetId: user._id,
        callType,
        offer,
        callId,
        callerName: authUser.fullName,
        callerPic: authUser.profilePic || "",
      });
    } catch (err) {
      console.error("Error initiating call:", err);
      toast.error(getMediaErrorMessage(err, callType));
      get()._cleanupCall("failed");
    }
  },

  // ─── Answer a Call (Callee) ────────────────────────────────────────────────
  answerCall: async () => {
    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const { incomingCall } = get();

    if (!socket || !incomingCall) return;

    const { callerId, callType, offer, callId } = incomingCall;

    try {
      const localStream = await getLocalMedia(callType);
      set({ localStream });

      peerConnection = new RTCPeerConnection(ICE_SERVERS);

      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      attachRemoteTrackHandler(set, get);
      attachConnectionHandlers(socket, callerId, callId, get);

      await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

      // Drain queued ICE candidates
      while (iceCandidateQueue.length > 0) {
        const candidate = iceCandidateQueue.shift();
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error("Error adding queued ICE candidate:", err);
        }
      }

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      socket.emit("call:answer", { callerId, answer, callId });

      // We need caller's user info — it'll be populated from chat users
      set({
        activeCall: {
          peerId: callerId,
          peerName: incomingCall.callerName || "User",
          peerPic: incomingCall.callerPic || "",
          callType,
          callId,
          startTime: new Date(),
        },
        incomingCall: null,
        callStatus: "connected",
      });
    } catch (err) {
      console.error("Error answering call:", err);
      toast.error(getMediaErrorMessage(err, callType));
      get().rejectCall();
    }
  },

  // ─── Reject a Call ─────────────────────────────────────────────────────────
  rejectCall: async () => {
    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const { incomingCall } = get();

    if (!socket || !incomingCall) return;

    socket.emit("call:reject", {
      callerId: incomingCall.callerId,
      callId: incomingCall.callId,
    });

    // Log as rejected call
    try {
      await axiosInstance.post("/calls/log", {
        callId: incomingCall.callId,
        recipientId: incomingCall.callerId,
        callType: incomingCall.callType,
        status: "rejected",
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString(),
        endReason: "rejected",
      });
    } catch (err) {
      console.error("Failed to log rejected call:", err);
    }

    set({ incomingCall: null, callStatus: "idle" });
  },

  // ─── End Active Call ───────────────────────────────────────────────────────
  endCall: async () => {
    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const { activeCall } = get();

    if (!socket || !activeCall) return;

    socket.emit("call:end", {
      targetId: activeCall.peerId,
      callId: activeCall.callId,
    });

    // Calculate duration
    const duration = activeCall.startTime
      ? Math.floor((new Date() - new Date(activeCall.startTime)) / 1000)
      : 0;

    // Log completed call
    try {
      await axiosInstance.post("/calls/log", {
        callId: activeCall.callId,
        recipientId: activeCall.peerId,
        callType: activeCall.callType,
        status: "completed",
        duration,
        startTime: activeCall.startTime,
        endTime: new Date().toISOString(),
        endReason: "normal",
      });
    } catch (err) {
      console.error("Failed to log call:", err);
    }

    get()._cleanupCall("normal");
  },

  // Cancel outgoing call before it's answered
  cancelCall: async () => {
    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const { activeCall } = get();

    if (!socket || !activeCall) return;

    socket.emit("call:cancel", {
      targetId: activeCall.peerId,
      callId: activeCall.callId,
    });

    // Log as missed (from caller's side, it's a cancelled outgoing)
    try {
      await axiosInstance.post("/calls/log", {
        callId: activeCall.callId,
        recipientId: activeCall.peerId,
        callType: activeCall.callType,
        status: "missed",
        startTime: activeCall.startTime || new Date().toISOString(),
        endTime: new Date().toISOString(),
        endReason: "timeout",
      });
    } catch (err) {
      console.error("Failed to log cancelled call:", err);
    }

    get()._cleanupCall("cancelled");
  },

  // ─── Media Controls ────────────────────────────────────────────────────────
  toggleMute: () => {
    const { localStream, isMuted } = get();
    if (!localStream) return;
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = isMuted; // toggle
    });
    set({ isMuted: !isMuted });
  },

  toggleVideo: () => {
    const { localStream, isVideoOff } = get();
    if (!localStream) return;
    localStream.getVideoTracks().forEach((track) => {
      track.enabled = isVideoOff; // toggle
    });
    set({ isVideoOff: !isVideoOff });
  },

  // ─── Call History ──────────────────────────────────────────────────────────
  fetchAllCalls: async () => {
    try {
      const res = await axiosInstance.get("/calls/all");
      set({ callHistory: res.data });
    } catch (err) {
      console.error("Failed to fetch call history:", err);
    }
  },

  fetchMissedCallCount: async () => {
    try {
      const res = await axiosInstance.get("/calls/missed/count");
      set({ missedCallCount: res.data.count });
    } catch (err) {
      console.error("Failed to fetch missed call count:", err);
    }
  },

  markMissedCallsSeen: async () => {
    try {
      await axiosInstance.put("/calls/missed/seen");
      set({ missedCallCount: 0 });
    } catch (err) {
      console.error("Failed to mark calls as seen:", err);
    }
  },

  // ─── Internal Cleanup ──────────────────────────────────────────────────────
  _cleanupCall: (reason) => {
    const { localStream } = get();

    // Stop all local media tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }

    closePeerConnection();

    set({
      incomingCall: null,
      activeCall: null,
      localStream: null,
      remoteStream: null,
      isMuted: false,
      isVideoOff: false,
      callStatus: "idle",
    });
  },
}));
