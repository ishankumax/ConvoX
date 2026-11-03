import { Send, Sun, Moon, Check } from "lucide-react";
import { useThemeStore, ACCENT_COLORS, WALLPAPERS, BUBBLE_STYLES } from "../store/useThemeStore";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  { id: 2, content: "Clean and crisp! Working on the new interface.", isSent: true },
];

const SettingsPage = () => {
  const {
    theme, setTheme,
    accentColor, setAccentColor,
    chatWallpaper, setChatWallpaper,
    bubbleStyle, setBubbleStyle,
  } = useThemeStore();

  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  // Bubble shape for preview
  const getBubbleRadius = (isSent) => {
    switch (bubbleStyle) {
      case "pill": return "9999px";
      case "minimal": return "8px";
      default: return isSent ? "16px 16px 4px 16px" : "16px 16px 16px 4px";
    }
  };

  return (
    <div className="min-h-screen pt-12" style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}>
      <div className="max-w-xl mx-auto px-4 py-8 space-y-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Customize</h1>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Personalize your chat experience — colors, wallpapers, and bubble styles.
          </p>
        </div>

        {/* ── Interface Theme ── */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Interface Theme</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: "dark",  label: "Dark",  icon: <Moon className="w-4 h-4" /> },
              { id: "light", label: "Light", icon: <Sun className="w-4 h-4" /> },
            ].map(({ id, label, icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? "border-zinc-600 text-zinc-100 shadow-sm"
                      : "bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                  }`}
                  style={active ? { backgroundColor: accent.value + "18", borderColor: accent.value + "60" } : undefined}
                >
                  {icon}
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Accent Color ── */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Accent Color</h2>
          <div className="grid grid-cols-4 gap-2.5">
            {Object.entries(ACCENT_COLORS).map(([key, color]) => {
              const active = accentColor === key;
              return (
                <button
                  key={key}
                  onClick={() => setAccentColor(key)}
                  className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg border text-xs transition-all cursor-pointer"
                  style={{
                    borderColor: active ? color.value + "80" : "rgba(255,255,255,0.08)",
                    backgroundColor: active ? color.value + "12" : "transparent",
                  }}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: color.value }}
                  >
                    {active && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className={active ? "text-zinc-200 font-medium" : "text-zinc-500"}>
                    {color.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Chat Wallpaper ── */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Chat Wallpaper</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {Object.entries(WALLPAPERS).map(([key, wp]) => {
              const active = chatWallpaper === key;
              return (
                <button
                  key={key}
                  onClick={() => setChatWallpaper(key)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg border text-xs transition-all cursor-pointer ${
                    active
                      ? "border-zinc-600 bg-zinc-800/50"
                      : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/30"
                  }`}
                  style={active ? { borderColor: accent.value + "60" } : undefined}
                >
                  <div className={`w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lg ${key !== "none" ? `wallpaper-${key}` : ""}`}>
                    {wp.emoji}
                  </div>
                  <span className={active ? "text-zinc-200 font-medium" : "text-zinc-500"}>
                    {wp.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Bubble Style ── */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Bubble Style</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {Object.entries(BUBBLE_STYLES).map(([key, style]) => {
              const active = bubbleStyle === key;
              const radius = key === "pill" ? "9999px" : key === "minimal" ? "6px" : "14px 14px 4px 14px";
              return (
                <button
                  key={key}
                  onClick={() => setBubbleStyle(key)}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-lg border text-xs transition-all cursor-pointer ${
                    active
                      ? "border-zinc-600 bg-zinc-800/50"
                      : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/30"
                  }`}
                  style={active ? { borderColor: accent.value + "60" } : undefined}
                >
                  {/* Mini bubble preview */}
                  <div
                    className="w-16 h-6 flex items-center justify-center text-[9px] text-white font-medium"
                    style={{ backgroundColor: accent.value, borderRadius: radius }}
                  >
                    Hello
                  </div>
                  <div>
                    <span className={active ? "text-zinc-200 font-medium" : "text-zinc-500"}>
                      {style.label}
                    </span>
                    <p className="text-[10px] text-zinc-600 mt-0.5">{style.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Live Preview ── */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Live Preview</h2>

          <div className="bg-[var(--bg-surface)] border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-zinc-800">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium"
                style={{ backgroundColor: accent.value + "30", color: accent.light }}
              >
                S
              </div>
              <div>
                <p className="text-xs font-medium leading-none" style={{ color: "var(--text-primary)" }}>Sarah Connor</p>
                <p className="text-emerald-400 text-[10px] mt-0.5 leading-none">Active now</p>
              </div>
            </div>

            {/* Messages with wallpaper */}
            <div className={`flex flex-col gap-2 p-3.5 min-h-[140px] ${chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : ""}`}>
              {PREVIEW_MESSAGES.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isSent ? "justify-end" : "justify-start"}`}>
                  <div
                    className="max-w-[75%] px-3 py-1.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: msg.isSent ? accent.value : "var(--bubble-recv)",
                      color: msg.isSent ? "#fff" : "var(--bubble-recv-text)",
                      borderRadius: getBubbleRadius(msg.isSent),
                      border: msg.isSent ? "none" : "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <p>{msg.content}</p>
                    <p
                      className="text-[9px] mt-0.5"
                      style={{
                        color: msg.isSent ? "rgba(255,255,255,0.7)" : "var(--text-muted)",
                        textAlign: msg.isSent ? "right" : "left",
                      }}
                    >
                      12:00 PM
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 py-2.5 border-t border-zinc-800 flex items-center gap-2" style={{ backgroundColor: "var(--bg-surface)" }}>
              <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-500">
                Write a message...
              </div>
              <button
                className="w-7 h-7 flex items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: accent.value }}
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
