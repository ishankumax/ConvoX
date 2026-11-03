import { useEffect } from "react";
import { useCallStore } from "../store/useCallStore";
import { useAuthStore } from "../store/useAuthStore";
import {
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  Video,
  Clock,
} from "lucide-react";

const formatDuration = (seconds) => {
  if (!seconds || seconds === 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
};

const formatTime = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

const CallHistoryPanel = ({ onClose }) => {
  const { callHistory, fetchAllCalls, markMissedCallsSeen, initiateCall } = useCallStore();
  const { authUser } = useAuthStore();

  useEffect(() => {
    fetchAllCalls();
    markMissedCallsSeen();
  }, []);

  const getCallIcon = (call) => {
    if (call.status === "missed")   return <PhoneMissed className="w-3.5 h-3.5 text-red-400" />;
    if (call.status === "rejected") return <PhoneOff    className="w-3.5 h-3.5 text-red-400" />;
    if (call.callType === "video")  return <Video       className="w-3.5 h-3.5 text-green-400" />;
    const isIncoming = call.recipientId?._id === authUser?._id || call.recipientId === authUser?._id;
    return isIncoming
      ? <PhoneIncoming className="w-3.5 h-3.5 text-green-400" />
      : <Phone         className="w-3.5 h-3.5 text-blue-400" />;
  };

  const getCallLabel = (call) => {
    const isIncoming = call.recipientId?._id === authUser?._id || call.recipientId === authUser?._id;
    if (call.status === "missed")   return "Missed";
    if (call.status === "rejected") return "Declined";
    const direction = isIncoming ? "Incoming" : "Outgoing";
    const type = call.callType === "video" ? "Video" : "Audio";
    return `${direction} · ${type}`;
  };

  const getPeer = (call) => {
    const isIncoming =
      call.recipientId?._id === authUser?._id || call.recipientId === authUser?._id;
    return isIncoming ? call.callerId : call.recipientId;
  };


  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800/80">
        <h3 className="font-semibold text-xs uppercase tracking-wider text-zinc-400">Call History</h3>
        <Clock className="w-3.5 h-3.5 text-zinc-500" />
      </div>

      <div className="overflow-y-auto no-scrollbar flex-1 py-1.5">
        {callHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-2 py-10">
            <Phone className="w-8 h-8 text-zinc-600" />
            <p className="text-xs">No call history yet</p>
          </div>
        ) : (
          callHistory.map((call) => {
            const peer = getPeer(call);
            if (!peer) return null;
            const isMissed = call.status === "missed";

            return (
              <div
                key={call._id}
                className="flex items-center gap-2.5 px-2.5 py-2 hover:bg-zinc-900/70 transition-colors group rounded-lg mx-1"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={peer.profilePic || "/avatar.png"}
                    alt={peer.fullName}
                    className="w-9 h-9 rounded-full object-cover border border-zinc-800"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-xs truncate ${isMissed ? "text-red-400" : "text-zinc-200"}`}>
                    {peer.fullName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {getCallIcon(call)}
                    <span className={`text-[11px] ${isMissed ? "text-red-400" : "text-zinc-500"}`}>
                      {getCallLabel(call)}
                    </span>
                    {call.status === "completed" && (
                      <>
                        <span className="text-zinc-600 text-xs">·</span>
                        <span className="text-zinc-500 text-[11px]">{formatDuration(call.duration)}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Time + callback buttons */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[11px] text-zinc-500">{formatTime(call.createdAt)}</span>
                  {/* Show callback buttons on hover */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      id={`callback-audio-${call._id}`}
                      onClick={() => {
                        const peer = getPeer(call);
                        if (!peer) return;
                        initiateCall(
                          { _id: peer._id, fullName: peer.fullName, profilePic: peer.profilePic },
                          "audio"
                        );
                        onClose?.();
                      }}
                      title="Audio call back"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/50 text-indigo-400 transition-all duration-150"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`callback-video-${call._id}`}
                      onClick={() => {
                        const peer = getPeer(call);
                        if (!peer) return;
                        initiateCall(
                          { _id: peer._id, fullName: peer.fullName, profilePic: peer.profilePic },
                          "video"
                        );
                        onClose?.();
                      }}
                      title="Video call back"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-green-600/20 border border-green-500/30 hover:bg-green-600/50 text-green-400 transition-all duration-150"
                    >
                      <Video className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CallHistoryPanel;
