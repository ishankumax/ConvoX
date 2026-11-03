import { useEffect, useRef, useState } from "react";
import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneMissed,
} from "lucide-react";

const IncomingCallModal = () => {
  const { incomingCall, answerCall, rejectCall } = useCallStore();
  const { users } = useChatStore();
  const [timeoutId, setTimeoutId] = useState(null);
  const audioRef = useRef(null);

  const caller = users.find((u) => u._id === incomingCall?.callerId);
  // Prefer the name/pic forwarded in the signal (always set now), fall back to chat list
  const callerName = incomingCall?.callerName || caller?.fullName || "Unknown";
  const callerPic = incomingCall?.callerPic || caller?.profilePic || "";


  useEffect(() => {
    if (!incomingCall) return;

    // Auto-dismiss (missed call) after 30 seconds
    const id = setTimeout(() => {
      rejectCall();
    }, 30000);
    setTimeoutId(id);

    return () => clearTimeout(id);
  }, [incomingCall]); // Remove rejectCall from dependencies

  const handleAnswer = () => {
    if (timeoutId) clearTimeout(timeoutId);
    // Enrich incoming call with caller info for active call display
    useCallStore.setState((state) => ({
      incomingCall: {
        ...state.incomingCall,
        callerName,
        callerPic,
      },
    }));
    answerCall();
  };

  const handleReject = () => {
    if (timeoutId) clearTimeout(timeoutId);
    rejectCall();
  };

  if (!incomingCall) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      {/* Modal Card */}
      <div className="relative flex flex-col items-center gap-6 bg-gradient-to-b from-zinc-900 to-zinc-800 rounded-3xl p-8 shadow-2xl w-80 border border-white/10">
        {/* Pulsing ring */}
        <div className="relative">
          <span className="absolute inset-0 rounded-full bg-green-500/30 animate-ping scale-110" />
          <img
            src={callerPic || "/avatar.png"}
            alt={callerName}
            className="relative w-24 h-24 rounded-full object-cover ring-4 ring-green-400/60"
          />
        </div>

        {/* Caller info */}
        <div className="text-center">
          <p className="text-white/60 text-sm font-medium tracking-wider uppercase">
            Incoming {incomingCall.callType === "video" ? "Video" : "Audio"} Call
          </p>
          <h2 className="text-white text-2xl font-bold mt-1">{callerName}</h2>

          {/* Animated dots */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-2 h-2 bg-white/40 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>

        {/* Call type icon indicator */}
        <div className="flex items-center gap-2 text-white/50 text-sm">
          {incomingCall.callType === "video" ? (
            <Video className="w-4 h-4" />
          ) : (
            <Phone className="w-4 h-4" />
          )}
          <span>{incomingCall.callType === "video" ? "Video call" : "Voice call"}</span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-10">
          {/* Decline */}
          <div className="flex flex-col items-center gap-2">
            <button
              id="decline-call-btn"
              onClick={handleReject}
              className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-all duration-200 shadow-lg shadow-red-500/30 hover:scale-110 active:scale-95"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </button>
            <span className="text-white/60 text-xs">Decline</span>
          </div>

          {/* Accept */}
          <div className="flex flex-col items-center gap-2">
            <button
              id="accept-call-btn"
              onClick={handleAnswer}
              className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-400 flex items-center justify-center transition-all duration-200 shadow-lg shadow-green-500/30 hover:scale-110 active:scale-95 animate-pulse"
            >
              {incomingCall.callType === "video" ? (
                <Video className="w-7 h-7 text-white" />
              ) : (
                <Phone className="w-7 h-7 text-white" />
              )}
            </button>
            <span className="text-white/60 text-xs">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallModal;
