import { useRef, useState, useCallback, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { ArrowUp, Smile, ImagePlus, X, Reply } from "lucide-react";
import toast from "react-hot-toast";

const TYPING_DEBOUNCE_MS = 1500;

const EMOJIS = [
  "😀", "😂", "😍", "🥳", "😎", "🤔",
  "👍", "🙌", "👏", "🔥", "✨", "🎉",
  "❤️", "💯", "🚀", "👀", "🙏", "💡",
  "😢", "😮", "😅", "🤝", "☕", "🌟",
];

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const { sendMessage, selectedUser, replyingTo, clearReplyingTo } = useChatStore();
  const { socket } = useAuthStore();
  const { accentColor } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  const handleTyping = useCallback(
    (value) => {
      setText(value);
      if (!socket || !selectedUser) return;
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        socket.emit("typing:start", { receiverId: selectedUser._id });
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        if (isTypingRef.current) {
          isTypingRef.current = false;
          socket.emit("typing:stop", { receiverId: selectedUser._id });
        }
      }, TYPING_DEBOUNCE_MS);
    },
    [socket, selectedUser]
  );

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current && socket && selectedUser) {
      isTypingRef.current = false;
      socket.emit("typing:stop", { receiverId: selectedUser._id });
    }
  }, [socket, selectedUser]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddEmoji = (emoji) => {
    const newText = text + emoji;
    setText(newText);
    handleTyping(newText);
    inputRef.current?.focus();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;
    stopTyping();
    try {
      await sendMessage({
        text: text.trim(),
        image: imagePreview,
      });
      setText("");
      removeImage();
      setShowEmojiPicker(false);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
    };
    if (showEmojiPicker) {
      document.addEventListener("mousedown", handler);
    }
    return () => document.removeEventListener("mousedown", handler);
  }, [showEmojiPicker]);

  const canSend = Boolean(text.trim() || imagePreview);

  return (
    <div className="px-4 py-3 sm:px-6 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md flex-shrink-0 transition-colors duration-200">
      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {/* Reply Quote Preview */}
        {replyingTo && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[var(--bg-panel)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 min-w-0">
              <Reply className="w-3.5 h-3.5 shrink-0" style={{ color: accent.light }} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                  Replying to{" "}
                  {replyingTo.senderId === selectedUser?._id ? selectedUser.fullName : "yourself"}
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                  {replyingTo.text || (replyingTo.image ? "Photo attachment" : "")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearReplyingTo}
              className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
              aria-label="Cancel reply"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Image Attachment Preview */}
        {imagePreview && (
          <div className="flex items-center gap-2">
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Upload preview"
                className="w-16 h-16 object-cover rounded-xl border border-[var(--border-default)]"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 border border-white/20 text-white flex items-center justify-center hover:bg-zinc-800 cursor-pointer shadow-sm"
                aria-label="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex items-center gap-2.5">
          {/* Elevated composer container */}
          <div className="flex-1 flex items-center bg-[var(--bg-input)] border border-[var(--border-default)] rounded-2xl pl-3.5 pr-2 py-1.5 gap-1.5 focus-within:border-[var(--border-strong)] focus-within:ring-2 focus-within:ring-[var(--accent-ring)] transition-all duration-150 relative min-h-[44px]">
            {/* Image upload button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                imagePreview
                  ? "text-emerald-500 bg-emerald-500/10"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              }`}
              title="Attach image"
              aria-label="Attach image"
            >
              <ImagePlus className="w-[18px] h-[18px]" />
            </button>

            <input
              ref={inputRef}
              id="message-input"
              type="text"
              placeholder={`Message ${selectedUser?.fullName?.split(" ")[0] || ""}...`}
              value={text}
              onChange={(e) => handleTyping(e.target.value)}
              onBlur={stopTyping}
              autoComplete="off"
              className="flex-1 bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none min-w-0 px-1"
            />

            {/* Emoji button & popover */}
            <div className="relative shrink-0 flex items-center" ref={emojiPickerRef}>
              <button
                type="button"
                id="emoji-btn"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  showEmojiPicker
                    ? "bg-[var(--bg-selected)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                }`}
                title="Add emoji"
                aria-label="Add emoji"
              >
                <Smile className="w-[18px] h-[18px]" />
              </button>

              {showEmojiPicker && (
                <div
                  className="absolute bottom-12 right-0 z-50 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-2xl p-2.5 w-[236px]"
                  style={{ boxShadow: "var(--shadow-popover)" }}
                >
                  <div className="px-1.5 pb-1.5 mb-1.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Emoji
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">Quick insert</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleAddEmoji(emoji)}
                        className="h-8 text-[17px] rounded-lg hover:bg-[var(--bg-hover)] hover:scale-110 active:scale-95 transition-all duration-100 flex items-center justify-center cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Send button */}
          <button
            id="send-message-btn"
            type="submit"
            disabled={!canSend}
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-150 ${
              canSend
                ? "text-white active:scale-95 cursor-pointer"
                : "bg-[var(--bg-panel)] text-[var(--text-muted)] border border-[var(--border-subtle)] opacity-60 cursor-not-allowed"
            }`}
            style={
              canSend
                ? {
                    backgroundColor: accent.value,
                    boxShadow: `0 2px 10px -2px ${accent.ring}`,
                  }
                : undefined
            }
            title="Send message"
            aria-label="Send message"
          >
            <ArrowUp className="w-4 h-4 stroke-[2.5]" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default MessageInput;
