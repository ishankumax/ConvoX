import { useEffect, useState } from "react";
import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";
import { Phone, PhoneOff, Video, FlaskConical } from "lucide-react";

const IncomingCallModal = () => {
  const { incomingCall, answerCall, rejectCall } = useCallStore();
  const { users } = useChatStore();
  const [timeoutId, setTimeoutId] = useState(null);

  const caller = users.find((u) => u._id === incomingCall?.callerId);
  const callerName = incomingCall?.callerName || caller?.fullName || "Unknown";
  const callerPic = incomingCall?.callerPic || caller?.profilePic || "";

  useEffect(() => {
    if (!incomingCall) return;

    const id = setTimeout(() => {
      rejectCall();
    }, 30000);
    setTimeoutId(id);

    return () => clearTimeout(id);
  }, [incomingCall]);

  const handleAnswer = () => {
    if (timeoutId) clearTimeout(timeoutId);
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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      <div className="relative flex flex-col items-center gap-5 bg-[#131318] border border-white/12 rounded-3xl p-7 shadow-2xl w-80 max-w-full">
        {incomingCall.isDemo && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10.5px] font-medium">
            <FlaskConical className="w-3 h-3" />
            Demo Simulation
          </span>
        )}

        <div className="relative">
          <span className="absolute -inset-2 rounded-full bg-emerald-500/25 animate-ping" />
          <img
            src={callerPic || "/avatar.png"}
            alt={callerName}
            className="relative w-24 h-24 rounded-full object-cover ring-4 ring-emerald-500/50"
          />
        </div>

        <div className="text-center">
          <p className="text-zinc-400 text-[11px] font-semibold tracking-wider uppercase">
            Incoming {incomingCall.callType === "video" ? "Video" : "Voice"} Call
          </p>
          <h2 className="text-white text-xl font-semibold tracking-tight mt-1">{callerName}</h2>
        </div>

        <div className="flex items-center gap-1.5 text-zinc-400 text-xs bg-white/5 px-3 py-1 rounded-full border border-white/10">
          {incomingCall.callType === "video" ? (
            <Video className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span>{incomingCall.callType === "video" ? "ConvoX Video" : "ConvoX Audio"}</span>
        </div>

        <div className="flex items-center gap-10 mt-1">
          <div className="flex flex-col items-center gap-1.5">
            <button
              id="decline-call-btn"
              onClick={handleReject}
              className="w-14 h-14 rounded-full bg-rose-500 hover:bg-rose-400 flex items-center justify-center transition-all duration-150 shadow-lg shadow-rose-500/30 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <PhoneOff className="w-6 h-6 text-white" />
            </button>
            <span className="text-zinc-400 text-[11.5px]">Decline</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <button
              id="accept-call-btn"
              onClick={handleAnswer}
              className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition-all duration-150 shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 animate-pulse cursor-pointer"
            >
              {incomingCall.callType === "video" ? (
                <Video className="w-6 h-6 text-white" />
              ) : (
                <Phone className="w-6 h-6 text-white" />
              )}
            </button>
            <span className="text-zinc-400 text-[11.5px]">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallModal;
