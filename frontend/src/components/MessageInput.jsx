import { useRef, useState, useCallback, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { ArrowUp, Smile } from "lucide-react";

const TYPING_DEBOUNCE_MS = 1500;

const EMOJIS = [
  "😀", "😂", "😍", "👍", "🔥", "🎉", "❤️", "✨", 
  "🤔", "😎", "🙌", "👏", "👀", "🚀", "💡", "💯", 
  "😢", "😡", "🙏", "🌟"
];

const MessageInput = () => {
  const [text, setText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const { sendMessage, selectedUser } = useChatStore();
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

  const handleAddEmoji = (emoji) => {
    const newText = text + emoji;
    setText(newText);
    handleTyping(newText);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    stopTyping();
    try {
      await sendMessage({ text: text.trim() });
      setText("");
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

  const canSend = !!text.trim();

  return (
    <div className="p-3 border-t border-zinc-800/80 bg-[var(--bg-surface)] flex-shrink-0">
      <form onSubmit={handleSendMessage} className="flex items-center gap-2 max-w-4xl mx-auto">
        {/* Input box */}
        <div className="flex-1 flex items-center bg-zinc-900/90 border border-zinc-800 rounded-xl px-3.5 py-2 gap-2 focus-within:border-zinc-700 transition-colors relative">
          <input
            id="message-input"
            type="text"
            placeholder="Write a message..."
            value={text}
            onChange={(e) => handleTyping(e.target.value)}
            onBlur={stopTyping}
            className="flex-1 bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none"
          />

          {/* Emoji button */}
          <div className="relative shrink-0 flex items-center" ref={emojiPickerRef}>
            <button
              type="button"
              id="emoji-btn"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-1 rounded hover:bg-zinc-800 transition-colors ${showEmojiPicker ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-200"}`}
              title="Add emoji"
            >
              <Smile className="w-4 h-4" />
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-11 right-0 z-50 bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 shadow-2xl grid grid-cols-5 gap-1.5 w-48">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleAddEmoji(emoji)}
                    className="text-base p-1.5 rounded-md hover:bg-zinc-800 hover:scale-110 transition-transform flex items-center justify-center cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Send button with dynamic accent */}
        <button
          id="send-message-btn"
          type="submit"
          disabled={!canSend}
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
            canSend
              ? "text-white active:scale-95 shadow-xs font-semibold cursor-pointer"
              : "bg-zinc-900 text-zinc-600 border border-zinc-800/80 cursor-not-allowed"
          }`}
          style={canSend ? { backgroundColor: accent.value } : undefined}
          title="Send message"
        >
          <ArrowUp className="w-4 h-4 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
