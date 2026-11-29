import { useEffect } from "react";
import { useCallStore } from "../store/useCallStore";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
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
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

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
  const {
    callHistory,
    fetchAllCalls,
    markMissedCallsSeen,
    initiateCall,
    simulateIncomingCall,
  } = useCallStore();
  const { authUser } = useAuthStore();
  const { users } = useChatStore();

  useEffect(() => {
    fetchAllCalls();
    markMissedCallsSeen();
  }, []);

  const getCallIcon = (call) => {
    if (call.status === "missed") return <PhoneMissed className="w-3.5 h-3.5 text-rose-500" />;
    if (call.status === "rejected") return <PhoneOff className="w-3.5 h-3.5 text-rose-500" />;
    if (call.callType === "video") return <Video className="w-3.5 h-3.5 text-emerald-500" />;
    const isIncoming = call.recipientId?._id === authUser?._id || call.recipientId === authUser?._id;
    return isIncoming ? (
      <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500" />
    ) : (
      <Phone className="w-3.5 h-3.5" style={{ color: "var(--accent-light)" }} />
    );
  };

  const getCallLabel = (call) => {
    const isIncoming = call.recipientId?._id === authUser?._id || call.recipientId === authUser?._id;
    if (call.status === "missed") return "Missed";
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
      {/* Interactive demo incoming-call trigger */}
      <div className="hidden md:flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]/50">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          <span className="font-semibold text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Call Log
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            id="sim-incoming-audio-btn"
            onClick={() => simulateIncomingCall(users[0], "audio")}
            className="text-[11px] font-medium px-2 py-1 rounded-md bg-[var(--bg-elevated)] hover:bg-[var(--bg-selected)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1 cursor-pointer"
            title="Simulate incoming audio call"
          >
            <PhoneIncoming className="w-3 h-3 text-emerald-500" />
            Test Audio
          </button>
          <button
            id="sim-incoming-video-btn"
            onClick={() => simulateIncomingCall(users[1] || users[0], "video")}
            className="text-[11px] font-medium px-2 py-1 rounded-md bg-[var(--bg-elevated)] hover:bg-[var(--bg-selected)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1 cursor-pointer"
            title="Simulate incoming video call"
          >
            <Video className="w-3 h-3 text-emerald-500" />
            Test Video
          </button>
        </div>
      </div>

      <div className="overflow-y-auto no-scrollbar flex-1 py-1.5 px-2">
        {callHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] gap-2 py-12 px-3 text-center">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-panel)] border border-[var(--border-subtle)] flex items-center justify-center">
              <Phone className="w-4 h-4 text-[var(--text-muted)]" />
            </div>
            <p className="text-[12px] hidden md:block">No call history yet</p>
          </div>
        ) : (
          callHistory.map((call) => {
            const peer = getPeer(call);
            if (!peer) return null;
            const isMissed = call.status === "missed";

            return (
              <div
                key={call._id}
                className="flex items-center gap-3 px-2.5 py-2.5 hover:bg-[var(--bg-hover)] transition-colors group rounded-[11px]"
              >
                <div className="relative shrink-0 mx-auto md:mx-0">
                  <img
                    src={peer.profilePic || "/avatar.png"}
                    alt={peer.fullName}
                    className="w-10 h-10 rounded-full object-cover border border-[var(--border-subtle)]"
                  />
                </div>

                <div className="hidden md:block flex-1 min-w-0">
                  <p
                    className={`font-medium text-[13.5px] truncate ${
                      isMissed ? "text-rose-500" : "text-[var(--text-primary)]"
                    }`}
                  >
                    {peer.fullName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {getCallIcon(call)}
                    <span
                      className={`text-[11.5px] ${
                        isMissed ? "text-rose-500" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {getCallLabel(call)}
                    </span>
                    {call.status === "completed" && (
                      <>
                        <span className="text-[var(--text-muted)] text-[11px]">·</span>
                        <span className="text-[var(--text-muted)] text-[11px] tabular-nums">
                          {formatDuration(call.duration)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="hidden md:flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                    {formatTime(call.createdAt)}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      id={`callback-audio-${call._id}`}
                      onClick={() => {
                        const target = getPeer(call);
                        if (!target) return;
                        initiateCall(
                          { _id: target._id, fullName: target.fullName, profilePic: target.profilePic },
                          "audio"
                        );
                        onClose?.();
                      }}
                      title="Voice call back"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-[var(--bg-panel)] border border-[var(--border-subtle)] hover:bg-[var(--bg-selected)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`callback-video-${call._id}`}
                      onClick={() => {
                        const target = getPeer(call);
                        if (!target) return;
                        initiateCall(
                          { _id: target._id, fullName: target.fullName, profilePic: target.profilePic },
                          "video"
                        );
                        onClose?.();
                      }}
                      title="Video call back"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-[var(--bg-panel)] border border-[var(--border-subtle)] hover:bg-[var(--bg-selected)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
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
