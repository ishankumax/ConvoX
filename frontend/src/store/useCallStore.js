import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { DEMO_CALL_HISTORY, DEMO_USERS } from "../data/demoData";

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
let demoCallTimeout = null;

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
  incomingCall: null,
  activeCall: null,
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isVideoOff: false,
  callStatus: "idle", // "idle" | "calling" | "ringing" | "connected" | "ended"
  missedCallCount: 2,
  callHistory: DEMO_CALL_HISTORY,

  resetDemoCalls: () => {
    get()._cleanupCall("reset");
    set({
      callHistory: DEMO_CALL_HISTORY,
      missedCallCount: 2,
    });
  },

  subscribeToCallEvents: (socket) => {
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

    socket.on("call:incoming", ({ callerId, callerName, callerPic, callType, offer, callId }) => {
      if (get().callStatus !== "idle") return;
      set({
        incomingCall: { callerId, callerName, callerPic, callType, offer, callId },
        callStatus: "ringing",
      });
    });

    socket.on("call:answered", async ({ answer }) => {
      if (!peerConnection) return;
      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        set({ callStatus: "connected" });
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

    socket.on("call:ice-candidate", async ({ candidate }) => {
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

    socket.on("call:rejected", ({ callId }) => {
      const { activeCall, callStatus } = get();
      if (callStatus !== "calling" || activeCall?.callId !== callId) return;

      toast.error("Call declined");
      get()._cleanupCall("rejected");
    });

    socket.on("call:ended", () => {
      get()._cleanupCall("ended");
    });

    socket.on("call:cancelled", () => {
      set({ incomingCall: null, callStatus: "idle" });
    });

    socket.on("call:user-offline", () => {
      toast.error("User is offline");
      get()._cleanupCall("user_offline");
    });

    socket.on("call:busy", () => {
      toast.error("User is busy in another call");
      get()._cleanupCall("busy");
    });

    socket.on("call:accepted-elsewhere", () => {
      set({ incomingCall: null, callStatus: "idle" });
    });

    socket.on("call:rejected-elsewhere", () => {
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

  // ─── Trigger Interactive Demo Incoming Call ────────────────────────────────
  simulateIncomingCall: (user, callType = "video") => {
    if (get().callStatus !== "idle") return;
    const caller = user || DEMO_USERS[0];
    set({
      incomingCall: {
        callerId: caller._id,
        callerName: caller.fullName,
        callerPic: caller.profilePic,
        callType,
        callId: `demo-in-${Date.now()}`,
        isDemo: true,
      },
      callStatus: "ringing",
    });
  },

  // ─── Initiate a Call (Caller) ──────────────────────────────────────────────
  initiateCall: async (user, callType) => {
    if (get().callStatus !== "idle") return;

    const { useAuthStore } = await import("./useAuthStore.js");
    const socket = useAuthStore.getState().socket;
    const authUser = useAuthStore.getState().authUser;
    const isDemoTarget = Boolean(user?._id?.startsWith("demo_"));

    const callId = `${authUser?._id || "demo_user_1"}-${user._id}-${Date.now()}`;

    // Demo simulation path for seeded demo contacts
    if (isDemoTarget) {
      let localStream = null;
      try {
        if (navigator?.mediaDevices?.getUserMedia) {
          localStream = await getLocalMedia(callType);
        }
      } catch {
        // Proceed smoothly without hardware camera/mic in simulated demo mode
      }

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
          isDemo: true,
        },
      });

      if (demoCallTimeout) clearTimeout(demoCallTimeout);
      demoCallTimeout = setTimeout(() => {
        if (get().callStatus === "calling" && get().activeCall?.callId === callId) {
          set((state) => ({
            callStatus: "connected",
            activeCall: state.activeCall
              ? { ...state.activeCall, startTime: new Date() }
              : null,
          }));
        }
      }, 1800);
      return;
    }

    if (!socket) return;

    try {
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

      peerConnection = new RTCPeerConnection(ICE_SERVERS);

      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      attachRemoteTrackHandler(set, get);
      attachConnectionHandlers(socket, user._id, callId, get);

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

    if (!incomingCall) return;

    // Demo incoming call path
    if (incomingCall.isDemo) {
      let localStream = null;
      try {
        if (navigator?.mediaDevices?.getUserMedia) {
          localStream = await getLocalMedia(incomingCall.callType);
        }
      } catch {
        // Proceed smoothly without camera/mic permissions in simulated demo mode
      }

      set({
        localStream,
        activeCall: {
          peerId: incomingCall.callerId,
          peerName: incomingCall.callerName || "Demo Contact",
          peerPic: incomingCall.callerPic || "",
          callType: incomingCall.callType,
          callId: incomingCall.callId,
          startTime: new Date(),
          isDemo: true,
        },
        incomingCall: null,
        callStatus: "connected",
      });
      return;
    }

    if (!socket) return;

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
    const authUser = useAuthStore.getState().authUser;
    const { incomingCall } = get();

    if (!incomingCall) return;

    if (incomingCall.isDemo) {
      const demoEntry = {
        _id: incomingCall.callId,
        callId: incomingCall.callId,
        callerId: {
          _id: incomingCall.callerId,
          fullName: incomingCall.callerName,
          profilePic: incomingCall.callerPic,
        },
        recipientId: {
          _id: authUser?._id || "demo_user_1",
          fullName: authUser?.fullName || "You",
        },
        callType: incomingCall.callType,
        status: "rejected",
        duration: 0,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        incomingCall: null,
        callStatus: "idle",
        callHistory: [demoEntry, ...state.callHistory],
      }));
      toast("Call declined");
      return;
    }

    if (!socket) return;

    socket.emit("call:reject", {
      callerId: incomingCall.callerId,
      callId: incomingCall.callId,
    });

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
    const authUser = useAuthStore.getState().authUser;
    const { activeCall } = get();

    if (!activeCall) return;

    const duration = activeCall.startTime
      ? Math.max(1, Math.floor((new Date() - new Date(activeCall.startTime)) / 1000))
      : 0;

    if (activeCall.isDemo) {
      const demoEntry = {
        _id: activeCall.callId,
        callId: activeCall.callId,
        callerId: {
          _id: authUser?._id || "demo_user_1",
          fullName: authUser?.fullName || "You",
        },
        recipientId: {
          _id: activeCall.peerId,
          fullName: activeCall.peerName,
          profilePic: activeCall.peerPic,
        },
        callType: activeCall.callType,
        status: "completed",
        duration,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        callHistory: [demoEntry, ...state.callHistory],
      }));
      get()._cleanupCall("normal");
      return;
    }

    if (!socket) return;

    socket.emit("call:end", {
      targetId: activeCall.peerId,
      callId: activeCall.callId,
    });

    const rawDuration = activeCall.startTime
      ? Math.floor((new Date() - new Date(activeCall.startTime)) / 1000)
      : 0;

    try {
      await axiosInstance.post("/calls/log", {
        callId: activeCall.callId,
        recipientId: activeCall.peerId,
        callType: activeCall.callType,
        status: "completed",
        duration: rawDuration,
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
    const authUser = useAuthStore.getState().authUser;
    const { activeCall } = get();

    if (!activeCall) return;

    if (activeCall.isDemo) {
      const demoEntry = {
        _id: activeCall.callId,
        callId: activeCall.callId,
        callerId: {
          _id: authUser?._id || "demo_user_1",
          fullName: authUser?.fullName || "You",
        },
        recipientId: {
          _id: activeCall.peerId,
          fullName: activeCall.peerName,
          profilePic: activeCall.peerPic,
        },
        callType: activeCall.callType,
        status: "missed",
        duration: 0,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        callHistory: [demoEntry, ...state.callHistory],
      }));
      get()._cleanupCall("cancelled");
      return;
    }

    if (!socket) return;

    socket.emit("call:cancel", {
      targetId: activeCall.peerId,
      callId: activeCall.callId,
    });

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
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
    }
    set({ isMuted: !isMuted });
  },

  toggleVideo: () => {
    const { localStream, isVideoOff } = get();
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = isVideoOff;
      });
    }
    set({ isVideoOff: !isVideoOff });
  },

  // ─── Call History ──────────────────────────────────────────────────────────
  fetchAllCalls: async () => {
    try {
      const res = await axiosInstance.get("/calls/all");
      if (Array.isArray(res.data)) {
        set({ callHistory: res.data });
      }
    } catch {
      // Keep demo call history cleanly without error spam
    }
  },

  fetchMissedCallCount: async () => {
    try {
      const res = await axiosInstance.get("/calls/missed/count");
      if (typeof res.data?.count === "number") {
        set({ missedCallCount: res.data.count });
      }
    } catch {
      // Keep demo missed call count cleanly
    }
  },

  markMissedCallsSeen: async () => {
    try {
      await axiosInstance.put("/calls/missed/seen");
      set({ missedCallCount: 0 });
    } catch {
      set({ missedCallCount: 0 });
    }
  },

  // ─── Internal Cleanup ──────────────────────────────────────────────────────
  _cleanupCall: () => {
    if (demoCallTimeout) {
      clearTimeout(demoCallTimeout);
      demoCallTimeout = null;
    }

    const { localStream } = get();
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
