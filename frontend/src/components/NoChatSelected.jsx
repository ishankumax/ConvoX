import { MessageSquare, Search } from "lucide-react";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";

const NoChatSelected = () => {
  const { accentColor, chatWallpaper } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;
  const wallpaperClass = chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : "";

  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-8 select-none relative overflow-hidden bg-[var(--bg-surface)] ${wallpaperClass}`}>
      <div className="flex flex-col items-center text-center max-w-sm relative z-10">
        {/* Crisp minimal icon with accent tint */}
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border transition-transform duration-200 hover:scale-105"
          style={{
            backgroundColor: `${accent.value}15`,
            borderColor: `${accent.value}30`,
            color: accent.light,
          }}
        >
          <MessageSquare className="w-5 h-5" />
        </div>

        <h2 className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          No conversation selected
        </h2>
        <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Choose a contact from the sidebar or start a new chat to begin messaging.
        </p>

        {/* Minimal pill tip */}
        <div className="inline-flex items-center gap-1.5 text-[11px] bg-zinc-900/60 border border-zinc-800/80 rounded-full px-3.5 py-1.5 mt-6 shadow-xs" style={{ color: "var(--text-secondary)" }}>
          <Search className="w-3.5 h-3.5 opacity-60" />
          <span>Use the search bar to find friends</span>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;
