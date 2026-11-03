import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import TypingIndicator from "./TypingIndicator";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { formatMessageTime } from "../lib/utils";
import { Check, CheckCheck } from "lucide-react";

const EMOJI_OPTIONS = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

const MessageStatus = ({ message, authUserId, accentLight }) => {
  if (message.senderId !== authUserId) return null;
  const { status } = message;
  if (status === "seen")
    return <span title="Seen"><CheckCheck className="w-3.5 h-3.5 inline" style={{ color: accentLight }} /></span>;
  if (status === "delivered")
    return <span title="Delivered"><CheckCheck className="w-3.5 h-3.5 inline opacity-60" style={{ color: accentLight }} /></span>;
  return <span title="Sent"><Check className="w-3.5 h-3.5 inline opacity-40" style={{ color: accentLight }} /></span>;
};

const ReactionPicker = ({ messageId, onClose }) => {
  const { addReaction } = useChatStore();
  const handleReact = async (emoji) => { await addReaction(messageId, emoji); onClose(); };
  return (
    <div className="absolute -top-9 left-0 z-30 flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-full px-2 py-1 shadow-lg">
      {EMOJI_OPTIONS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => handleReact(emoji)}
          className="text-sm hover:scale-125 transition-transform duration-100 p-0.5"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

// Bubble shape classes per style
const getBubbleClasses = (bubbleStyle, isMyMessage) => {
  const base = "px-3.5 py-2 text-[13px] leading-relaxed break-words";
  switch (bubbleStyle) {
    case "pill":
      return `${base} rounded-full`;
    case "minimal":
      return `${base} rounded-lg`;
    case "modern":
    default:
      return `${base} rounded-2xl ${isMyMessage ? "rounded-br-sm" : "rounded-bl-sm"}`;
  }
};

const ChatContainer = () => {
  const {
    messages, getMessages, isMessagesLoading, selectedUser,
    subscribeToMessages, unsubscribeFromMessages, markMessagesAsSeen, typingUsers,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const { accentColor, chatWallpaper, bubbleStyle } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;
  const messageEndRef = useRef(null);
  const [activeReactionMenu, setActiveReactionMenu] = useState(null);

  useEffect(() => {
    getMessages(selectedUser._id);
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messages.length > 0 && selectedUser) markMessagesAsSeen(selectedUser._id);
  }, [messages.length, selectedUser._id]);

  useEffect(() => {
    if (messageEndRef.current && messages) messageEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  useEffect(() => {
    const handler = () => setActiveReactionMenu(null);
    if (activeReactionMenu) document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [activeReactionMenu]);

  const isPeerTyping = typingUsers[selectedUser._id];
  const wallpaperClass = chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : "";

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg-surface)]">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg-surface)]">
      <ChatHeader />

      {/* Messages scroll area with wallpaper */}
      <div className={`flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-3 ${wallpaperClass}`}>
        {/* Date separator */}
        {messages.length > 0 && (
          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800/80" />
            </div>
            <span className="relative bg-[var(--bg-surface)] px-2.5 text-[10px] text-zinc-500 uppercase font-mono tracking-wider">
              Today
            </span>
          </div>
        )}

        {messages.map((message, idx) => {
          const isMyMessage = message.senderId === authUser._id;
          const hasReactions = message.reactions && message.reactions.length > 0;

          return (
            <div
              key={message._id}
              ref={idx === messages.length - 1 ? messageEndRef : null}
              className={`flex items-end gap-2 ${isMyMessage ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <img
                src={isMyMessage ? authUser.profilePic || "/avatar.png" : selectedUser.profilePic || "/avatar.png"}
                alt="avatar"
                className="w-7 h-7 rounded-full object-cover border border-zinc-800/80 shrink-0 mb-0.5"
              />

              <div className={`flex flex-col gap-1 max-w-[70%] sm:max-w-[60%] ${isMyMessage ? "items-end" : "items-start"}`}>
                {/* Bubble */}
                <div className="relative group">
                  <div
                    className={`${getBubbleClasses(bubbleStyle, isMyMessage)} ${
                      isMyMessage
                        ? "text-white shadow-sm"
                        : "bg-zinc-900 text-zinc-200 border border-zinc-800/90"
                    }`}
                    style={isMyMessage ? { backgroundColor: accent.value } : undefined}
                  >
                    {message.image && (
                      <img src={message.image} alt="Attachment" className="max-w-[220px] rounded-lg mb-2" />
                    )}
                    {message.text && <p>{message.text}</p>}

                    {/* Timestamp & status */}
                    <div
                      className={`flex items-center gap-1 mt-1 text-[10px] ${
                        isMyMessage ? "justify-end opacity-80" : "justify-start text-zinc-500"
                      }`}
                      style={isMyMessage ? { color: "rgba(255,255,255,0.7)" } : undefined}
                    >
                      <span>{formatMessageTime(message.createdAt)}</span>
                      <MessageStatus message={message} authUserId={authUser._id} accentLight={accent.light} />
                    </div>
                  </div>

                  {/* Reaction trigger */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveReactionMenu(activeReactionMenu === message._id ? null : message._id);
                    }}
                    className={`absolute -top-2 opacity-0 group-hover:opacity-100 transition-opacity text-[11px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-full px-1.5 py-0.5 cursor-pointer shadow-xs ${
                      isMyMessage ? "-left-6" : "-right-6"
                    }`}
                    title="React"
                  >
                    😊
                  </button>

                  {activeReactionMenu === message._id && (
                    <ReactionPicker messageId={message._id} onClose={() => setActiveReactionMenu(null)} />
                  )}
                </div>

                {/* Reactions display */}
                {hasReactions && (
                  <div className={`flex flex-wrap gap-1 ${isMyMessage ? "justify-end" : "justify-start"}`}>
                    {Object.entries(
                      message.reactions.reduce((acc, r) => { acc[r.emoji] = (acc[r.emoji] || 0) + 1; return acc; }, {})
                    ).map(([emoji, count]) => (
                      <span
                        key={emoji}
                        onClick={() => useChatStore.getState().addReaction(message._id, emoji)}
                        className="text-[11px] bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-full px-1.5 py-0.5 cursor-pointer hover:bg-zinc-800 transition-colors"
                        title={`${count} reaction${count > 1 ? "s" : ""}`}
                      >
                        {emoji} {count > 1 && count}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isPeerTyping && <TypingIndicator />}
        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatContainer;
