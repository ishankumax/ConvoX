import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import TypingIndicator from "./TypingIndicator";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { formatMessageTime } from "../lib/utils";
import { Check, CheckCheck, SmilePlus, Reply, Copy, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

const EMOJI_OPTIONS = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

const getDateLabel = (isoStr) => {
  const date = new Date(isoStr);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMsg = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfMsg) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
};

const MessageStatus = ({ message, authUserId }) => {
  if (message.senderId !== authUserId) return null;
  const { status } = message;
  if (status === "seen") {
    return (
      <span title="Seen" className="inline-flex items-center">
        <CheckCheck className="w-3.5 h-3.5 text-white/95" />
      </span>
    );
  }
  if (status === "delivered") {
    return (
      <span title="Delivered" className="inline-flex items-center">
        <CheckCheck className="w-3.5 h-3.5 text-white/60" />
      </span>
    );
  }
  return (
    <span title="Sent" className="inline-flex items-center">
      <Check className="w-3.5 h-3.5 text-white/50" />
    </span>
  );
};

const ReactionPicker = ({ messageId, isMyMessage, onClose }) => {
  const { addReaction } = useChatStore();
  const handleReact = async (emoji) => {
    await addReaction(messageId, emoji);
    onClose();
  };

  return (
    <div
      className={`absolute -top-10 z-30 flex items-center gap-0.5 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-full px-2 py-1 ${
        isMyMessage ? "right-0" : "left-0"
      }`}
      style={{ boxShadow: "var(--shadow-popover)" }}
    >
      {EMOJI_OPTIONS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => handleReact(emoji)}
          className="w-7 h-7 flex items-center justify-center rounded-full text-[15px] hover:bg-[var(--bg-hover)] hover:scale-120 transition-all duration-100 cursor-pointer"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

const getBubbleStyleClass = (bubbleStyle, isMyMessage, isSamePrev, isSameNext) => {
  const base =
    "px-3.5 py-2 text-[13.5px] leading-[1.48] tracking-[-0.005em] break-words transition-shadow duration-150";
  switch (bubbleStyle) {
    case "pill":
      return `${base} rounded-[22px]`;
    case "minimal":
      return `${base} rounded-[10px]`;
    case "modern":
    default: {
      if (isMyMessage) {
        const top = isSamePrev ? "rounded-tr-[8px]" : "rounded-tr-[18px]";
        const bottom = !isSameNext ? "rounded-br-[4px]" : "rounded-br-[8px]";
        return `${base} rounded-l-[18px] ${top} ${bottom}`;
      }
      const top = isSamePrev ? "rounded-tl-[8px]" : "rounded-tl-[18px]";
      const bottom = !isSameNext ? "rounded-bl-[4px]" : "rounded-bl-[8px]";
      return `${base} rounded-r-[18px] ${top} ${bottom}`;
    }
  }
};

const ChatContainer = () => {
  const {
    messages, getMessages, isMessagesLoading, selectedUser,
    subscribeToMessages, unsubscribeFromMessages, markMessagesAsSeen,
    typingUsers, setReplyingTo, deleteMessage,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const { accentColor, chatWallpaper, bubbleStyle } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;
  const messageEndRef = useRef(null);
  const [activeReactionMenu, setActiveReactionMenu] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    getMessages(selectedUser._id);
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messages.length > 0 && selectedUser) markMessagesAsSeen(selectedUser._id);
  }, [messages.length, selectedUser._id]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, typingUsers]);

  useEffect(() => {
    const handler = () => setActiveReactionMenu(null);
    if (activeReactionMenu) document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [activeReactionMenu]);

  const handleCopy = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied message");
    } catch {
      toast.error("Copy unavailable");
    }
  };

  const isPeerTyping = typingUsers[selectedUser._id];
  const wallpaperClass = chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : "";

  if (isMessagesLoading && messages.length === 0) {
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

      {/* Messages scroll area */}
      <div className={`flex-1 overflow-y-auto no-scrollbar px-4 sm:px-6 py-4 ${wallpaperClass}`}>
        <div className="max-w-4xl mx-auto flex flex-col">
          {messages.length === 0 && (
            <div className="my-16 text-center text-[12.5px] text-[var(--text-muted)]">
              No messages yet with {selectedUser.fullName}. Say hello below!
            </div>
          )}

          {messages.map((message, idx) => {
            const isMyMessage = message.senderId === authUser._id;
            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;
            const currentDayLabel = getDateLabel(message.createdAt);
            const prevDayLabel = prevMsg ? getDateLabel(prevMsg.createdAt) : null;
            const showDateSeparator = currentDayLabel !== prevDayLabel;

            const isSamePrev = !showDateSeparator && prevMsg && prevMsg.senderId === message.senderId;
            const nextDayLabel = nextMsg ? getDateLabel(nextMsg.createdAt) : null;
            const isSameNext =
              nextMsg && nextDayLabel === currentDayLabel && nextMsg.senderId === message.senderId;
            const hasReactions = message.reactions && message.reactions.length > 0;
            const showAvatar = !isSameNext;

            return (
              <div key={message._id}>
                {showDateSeparator && (
                  <div className="my-4 flex items-center justify-center">
                    <span className="bg-[var(--bg-elevated)]/90 backdrop-blur-md border border-[var(--border-subtle)] rounded-full px-3 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)] tracking-wide shadow-xs">
                      {currentDayLabel}
                    </span>
                  </div>
                )}

                <div
                  ref={idx === messages.length - 1 ? messageEndRef : null}
                  className={`flex items-end gap-2.5 ${isSamePrev ? "mt-1" : "mt-3.5"} ${
                    isMyMessage ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar slot */}
                  <div className="w-7 shrink-0 flex justify-center">
                    {showAvatar && (
                      <img
                        src={
                          isMyMessage
                            ? authUser.profilePic || "/avatar.png"
                            : selectedUser.profilePic || "/avatar.png"
                        }
                        alt="avatar"
                        className="w-7 h-7 rounded-full object-cover border border-[var(--border-subtle)] mb-0.5"
                      />
                    )}
                  </div>

                  <div
                    className={`flex flex-col gap-1 max-w-[78%] sm:max-w-[66%] ${
                      isMyMessage ? "items-end" : "items-start"
                    }`}
                  >
                    {/* Bubble + contextual hover toolbar */}
                    <div className="relative group flex items-center gap-1.5">
                      <div
                        className={`${getBubbleStyleClass(
                          bubbleStyle,
                          isMyMessage,
                          isSamePrev,
                          isSameNext
                        )} ${
                          isMyMessage
                            ? "text-white shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
                            : "bg-[var(--bubble-recv)] text-[var(--bubble-recv-text)] border border-[var(--bubble-recv-border)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                        }`}
                        style={isMyMessage ? { backgroundColor: accent.value } : undefined}
                      >
                        {/* Quoted Reply Block */}
                        {message.replyTo && (
                          <div
                            className={`mb-2 px-2.5 py-1.5 rounded-lg border-l-2 text-[11.5px] leading-snug ${
                              isMyMessage
                                ? "bg-black/20 border-white/70 text-white/90"
                                : "bg-[var(--bg-panel)] border-[var(--accent)] text-[var(--text-secondary)]"
                            }`}
                          >
                            <p className="font-semibold text-[11px] truncate">
                              {message.replyTo.senderName}
                            </p>
                            <p className="truncate opacity-85">{message.replyTo.text}</p>
                          </div>
                        )}

                        {message.image && (
                          <img
                            src={message.image}
                            alt="Attachment"
                            onClick={() => setPreviewImage(message.image)}
                            className="max-w-[240px] max-h-[220px] object-cover rounded-xl mb-1.5 border border-black/10 cursor-zoom-in hover:opacity-95 transition-opacity"
                          />
                        )}
                        {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}

                        {/* Metadata */}
                        <div
                          className={`flex items-center gap-1 mt-1 text-[10px] tabular-nums leading-none ${
                            isMyMessage
                              ? "justify-end text-white/75"
                              : "justify-start text-[var(--text-muted)]"
                          }`}
                        >
                          <span>{formatMessageTime(message.createdAt)}</span>
                          <MessageStatus message={message} authUserId={authUser._id} />
                        </div>
                      </div>

                      {/* Contextual Hover Actions */}
                      <div
                        className={`flex items-center gap-0.5 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-full px-1 py-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-150 shadow-sm shrink-0 ${
                          isMyMessage ? "order-first mr-1" : "ml-1"
                        }`}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveReactionMenu(
                              activeReactionMenu === message._id ? null : message._id
                            );
                          }}
                          className="w-6 h-6 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="React"
                          aria-label="React"
                        >
                          <SmilePlus className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setReplyingTo(message)}
                          className="w-6 h-6 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="Reply"
                          aria-label="Reply"
                        >
                          <Reply className="w-3.5 h-3.5" />
                        </button>

                        {message.text && (
                          <button
                            onClick={() => handleCopy(message.text)}
                            className="w-6 h-6 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                            title="Copy text"
                            aria-label="Copy text"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}

                        {isMyMessage && (
                          <button
                            onClick={() => deleteMessage(message._id)}
                            className="w-6 h-6 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            title="Delete message"
                            aria-label="Delete message"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {activeReactionMenu === message._id && (
                        <ReactionPicker
                          messageId={message._id}
                          isMyMessage={isMyMessage}
                          onClose={() => setActiveReactionMenu(null)}
                        />
                      )}
                    </div>

                    {/* Reactions bar */}
                    {hasReactions && (
                      <div
                        className={`flex flex-wrap gap-1 -mt-0.5 ${
                          isMyMessage ? "justify-end" : "justify-start"
                        }`}
                      >
                        {Object.entries(
                          message.reactions.reduce((acc, r) => {
                            acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                            return acc;
                          }, {})
                        ).map(([emoji, count]) => {
                          const userReacted = message.reactions.some(
                            (r) =>
                              r.emoji === emoji &&
                              (r.userId === authUser._id || r.userId?._id === authUser._id)
                          );
                          return (
                            <button
                              key={emoji}
                              onClick={() => useChatStore.getState().addReaction(message._id, emoji)}
                              className="inline-flex items-center gap-1 text-[11px] rounded-full px-2 py-0.5 cursor-pointer transition-all duration-150 border tabular-nums"
                              style={
                                userReacted
                                  ? {
                                      backgroundColor: accent.soft,
                                      borderColor: accent.value + "55",
                                      color: "var(--text-primary)",
                                    }
                                  : {
                                      backgroundColor: "var(--bg-elevated)",
                                      borderColor: "var(--border-subtle)",
                                      color: "var(--text-secondary)",
                                    }
                              }
                              title={`${count} reaction${count > 1 ? "s" : ""}`}
                            >
                              <span>{emoji}</span>
                              {count > 1 && <span className="font-medium">{count}</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isPeerTyping && <TypingIndicator />}
          <div ref={messageEndRef} className="h-2" />
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-900/90 border border-white/15 text-white flex items-center justify-center hover:bg-zinc-800 cursor-pointer"
            aria-label="Close image preview"
          >
            <X className="w-4 h-4" />
          </button>
          <img
            src={previewImage}
            alt="Full preview"
            className="max-w-full max-h-[85vh] rounded-2xl border border-white/10 shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <MessageInput />
    </div>
  );
};

export default ChatContainer;
