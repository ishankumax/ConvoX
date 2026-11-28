import { X, Phone, Video, Pin } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useCallStore } from "../store/useCallStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser, typingUsers, pinnedUserIds, togglePinConversation } =
    useChatStore();
  const { onlineUsers } = useAuthStore();
  const { initiateCall, callStatus } = useCallStore();
  const { accentColor } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  const isOnline = onlineUsers.includes(selectedUser._id) || selectedUser.presence === "online";
  const isRecent = !isOnline && selectedUser.presence === "recent";
  const isTyping = Boolean(typingUsers[selectedUser._id]);
  const isPinned = pinnedUserIds.includes(selectedUser._id);
  const isDemoPeer = Boolean(selectedUser._id?.startsWith("demo_"));
  const canCall = (isOnline || isDemoPeer) && callStatus === "idle";

  const actionBtnCls = (enabled) =>
    `w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 ${
      enabled
        ? "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer active:scale-95"
        : "text-[var(--text-muted)] cursor-not-allowed opacity-35"
    }`;

  return (
    <header className="h-[60px] px-4 sm:px-5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md flex items-center justify-between flex-shrink-0 z-10 transition-colors duration-200">
      {/* Left: Contact info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <img
            src={selectedUser.profilePic || "/avatar.png"}
            alt={selectedUser.fullName}
            className="w-9 h-9 rounded-full object-cover border border-[var(--border-default)]"
          />
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[var(--bg-surface)]" />
          )}
          {isRecent && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full ring-2 ring-[var(--bg-surface)]" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[var(--text-primary)] font-semibold text-[14px] tracking-[-0.01em] leading-tight truncate">
              {selectedUser.fullName}
            </h3>
            {selectedUser.role && (
              <span className="hidden sm:inline-block text-[10.5px] font-medium px-1.5 py-0.5 rounded-md bg-[var(--bg-panel)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                {selectedUser.role}
              </span>
            )}
          </div>
          <div className="text-[11.5px] mt-0.5 leading-tight flex items-center gap-1.5">
            {isTyping ? (
              <span className="font-medium animate-pulse" style={{ color: "var(--accent-light)" }}>
                typing…
              </span>
            ) : isOnline ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                <span className="text-emerald-500 font-medium">Active now</span>
              </>
            ) : isRecent ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                <span className="text-[var(--text-muted)]">
                  {selectedUser.lastSeenText || "Recently active"}
                </span>
              </>
            ) : (
              <span className="text-[var(--text-muted)]">
                {selectedUser.lastSeenText || "Offline"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Pin, call & close buttons */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          id="pin-chat-btn"
          onClick={() => togglePinConversation(selectedUser._id)}
          title={isPinned ? "Unpin conversation" : "Pin conversation"}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 hover:bg-[var(--bg-hover)] cursor-pointer active:scale-95"
          style={{ color: isPinned ? accent.light : "var(--text-muted)" }}
        >
          <Pin className={`w-4 h-4 ${isPinned ? "fill-current" : ""}`} />
        </button>

        <button
          id="audio-call-btn"
          onClick={() => initiateCall(selectedUser, "audio")}
          disabled={!canCall}
          title={
            canCall
              ? isDemoPeer
                ? "Voice call (Demo simulation)"
                : "Voice call"
              : "Unavailable during active call"
          }
          className={actionBtnCls(canCall)}
        >
          <Phone className="w-4 h-4" />
        </button>

        <button
          id="video-call-btn"
          onClick={() => initiateCall(selectedUser, "video")}
          disabled={!canCall}
          title={
            canCall
              ? isDemoPeer
                ? "Video call (Demo simulation)"
                : "Video call"
              : "Unavailable during active call"
          }
          className={actionBtnCls(canCall)}
        >
          <Video className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-[var(--border-subtle)] mx-1.5" />

        <button
          id="close-chat-btn"
          onClick={() => setSelectedUser(null)}
          title="Close chat"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-all duration-150 cursor-pointer active:scale-95"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;
