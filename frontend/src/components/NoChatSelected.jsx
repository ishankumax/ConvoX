import { Link } from "react-router-dom";
import { MessageSquare, PhoneIncoming, Palette } from "lucide-react";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { useChatStore } from "../store/useChatStore";
import { useCallStore } from "../store/useCallStore";

const NoChatSelected = () => {
  const { accentColor, chatWallpaper } = useThemeStore();
  const { users, setSelectedUser } = useChatStore();
  const { simulateIncomingCall } = useCallStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;
  const wallpaperClass = chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : "";

  const firstContact = users[0];

  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-8 select-none relative overflow-hidden bg-[var(--bg-surface)] ${wallpaperClass}`}>
      <div
        className="flex flex-col items-center text-center max-w-md relative z-10 px-7 py-8 rounded-2xl bg-[var(--bg-elevated)]/80 backdrop-blur-md border border-[var(--border-subtle)]"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border"
          style={{
            backgroundColor: accent.soft,
            borderColor: `${accent.value}35`,
            color: accent.light,
          }}
        >
          <MessageSquare className="w-5 h-5 stroke-[2]" />
        </div>

        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
          Welcome to ConvoX
        </h2>
        <p className="text-[12.5px] mt-1.5 leading-relaxed text-[var(--text-muted)]">
          Pick a conversation from the sidebar or try one of the quick actions below to explore messaging, calling, and customization.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {firstContact && (
            <button
              onClick={() => setSelectedUser(firstContact)}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white rounded-xl px-3.5 py-2 cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent.value }}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Open {firstContact.fullName.split(" ")[0]}&apos;s Chat
            </button>
          )}

          <button
            onClick={() => simulateIncomingCall(firstContact, "video")}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium bg-[var(--bg-panel)] hover:bg-[var(--bg-selected)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500" />
            Simulate Call
          </button>

          <Link
            to="/settings"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium bg-[var(--bg-panel)] hover:bg-[var(--bg-selected)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Palette className="w-3.5 h-3.5" />
            Customize
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;
