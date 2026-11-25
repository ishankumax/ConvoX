import { ArrowUp, Sun, Moon, Check, CheckCheck, Sparkles } from "lucide-react";
import { useThemeStore, ACCENT_COLORS, WALLPAPERS, BUBBLE_STYLES } from "../store/useThemeStore";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! Just saw the new ConvoX update.", isSent: false, time: "11:42 AM" },
  { id: 2, content: "How does the doodle background look?", isSent: false, time: "11:42 AM" },
  { id: 3, content: "Super crisp and subtle — zero distraction.", isSent: true, time: "11:44 AM" },
];

const SettingsPage = () => {
  const {
    theme, setTheme,
    accentColor, setAccentColor,
    chatWallpaper, setChatWallpaper,
    bubbleStyle, setBubbleStyle,
  } = useThemeStore();

  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  const getPreviewRadius = (isSent, isSamePrev, isSameNext) => {
    if (bubbleStyle === "pill") return "20px";
    if (bubbleStyle === "minimal") return "10px";
    if (isSent) {
      return `16px ${isSamePrev ? "8px" : "16px"} ${!isSameNext ? "4px" : "8px"} 16px`;
    }
    return `${isSamePrev ? "8px" : "16px"} 16px 16px ${!isSameNext ? "4px" : "8px"}`;
  };

  const sectionCard = "bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-5";
  const sectionLabel = "text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] mb-3.5";

  return (
    <div className="min-h-screen pt-12 bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Appearance &amp; Chat
          </h1>
          <p className="text-[13px] text-[var(--text-muted)] mt-1">
            Customize theme mode, accent hue, subtle chat wallpaper, and message bubble geometry.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Controls */}
          <div className="lg:col-span-7 space-y-5">
            {/* ── Interface Theme ── */}
            <section className={sectionCard} style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className={sectionLabel}>Interface Theme</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    id: "dark",
                    label: "Obsidian Dark",
                    desc: "Low-glare studio dark",
                    icon: <Moon className="w-3.5 h-3.5" />,
                    previewBg: "#09090b",
                    previewSurface: "#141419",
                    previewBorder: "rgba(255,255,255,0.1)",
                  },
                  {
                    id: "light",
                    label: "Crisp Light",
                    desc: "High-clarity daylight",
                    icon: <Sun className="w-3.5 h-3.5" />,
                    previewBg: "#f8fafc",
                    previewSurface: "#ffffff",
                    previewBorder: "rgba(15,23,42,0.12)",
                  },
                ].map((opt) => {
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setTheme(opt.id)}
                      className={`text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer ${
                        active
                          ? "bg-[var(--bg-selected)]"
                          : "bg-[var(--bg-input)]/50 hover:bg-[var(--bg-hover)] border-[var(--border-subtle)]"
                      }`}
                      style={
                        active
                          ? {
                              borderColor: accent.value,
                              boxShadow: `0 0 0 1px ${accent.value}40`,
                            }
                          : undefined
                      }
                    >
                      {/* Mini UI theme preview */}
                      <div
                        className="h-14 rounded-lg mb-2.5 p-2 flex gap-1.5 border overflow-hidden"
                        style={{ backgroundColor: opt.previewBg, borderColor: opt.previewBorder }}
                      >
                        <div
                          className="w-1/3 h-full rounded-sm"
                          style={{ backgroundColor: opt.previewSurface, border: `1px solid ${opt.previewBorder}` }}
                        />
                        <div className="flex-1 flex flex-col justify-between">
                          <div
                            className="h-2.5 w-3/4 rounded-sm"
                            style={{ backgroundColor: opt.previewSurface }}
                          />
                          <div
                            className="h-3 w-2/3 rounded-sm self-end"
                            style={{ backgroundColor: accent.value }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)]">
                          {opt.icon}
                          <span>{opt.label}</span>
                        </div>
                        {active && (
                          <span
                            className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: accent.value }}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ── Accent Color ── */}
            <section className={sectionCard} style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className={sectionLabel}>Accent Color</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.entries(ACCENT_COLORS).map(([key, color]) => {
                  const active = accentColor === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setAccentColor(key)}
                      className={`flex items-center gap-2.5 py-2.5 px-3 rounded-xl border text-[12.5px] transition-all duration-150 cursor-pointer ${
                        active
                          ? "bg-[var(--bg-selected)] font-medium text-[var(--text-primary)]"
                          : "bg-[var(--bg-input)]/40 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      }`}
                      style={
                        active
                          ? {
                              borderColor: color.value,
                              boxShadow: `0 0 0 1px ${color.value}35`,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 shadow-xs"
                        style={{ backgroundColor: color.value }}
                      >
                        {active && <Check className="w-3 h-3 text-white stroke-[2.8]" />}
                      </span>
                      <span className="truncate">{color.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ── Chat Wallpaper ── */}
            <section className={sectionCard} style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className={sectionLabel}>Chat Wallpaper</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Object.entries(WALLPAPERS).map(([key, wp]) => {
                  const active = chatWallpaper === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setChatWallpaper(key)}
                      className={`text-left p-2.5 rounded-xl border transition-all duration-150 cursor-pointer ${
                        active
                          ? "bg-[var(--bg-selected)]"
                          : "bg-[var(--bg-input)]/40 border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                      }`}
                      style={
                        active
                          ? {
                              borderColor: accent.value,
                              boxShadow: `0 0 0 1px ${accent.value}35`,
                            }
                          : undefined
                      }
                    >
                      <div
                        className={`h-14 w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] mb-2 relative overflow-hidden flex items-center justify-center ${
                          key !== "none" ? `wallpaper-${key}` : ""
                        }`}
                      >
                        {key === "none" && (
                          <span className="text-[10.5px] text-[var(--text-muted)]">Plain</span>
                        )}
                        {active && (
                          <span
                            className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: accent.value }}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[12.5px] font-medium text-[var(--text-primary)] leading-tight">
                        {wp.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{wp.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ── Bubble Style ── */}
            <section className={sectionCard} style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className={sectionLabel}>Bubble Geometry</h2>
              <div className="grid grid-cols-3 gap-2.5">
                {Object.entries(BUBBLE_STYLES).map(([key, style]) => {
                  const active = bubbleStyle === key;
                  const radius =
                    key === "pill" ? "20px" : key === "minimal" ? "9px" : "15px 15px 4px 15px";
                  return (
                    <button
                      key={key}
                      onClick={() => setBubbleStyle(key)}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                        active
                          ? "bg-[var(--bg-selected)]"
                          : "bg-[var(--bg-input)]/40 border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                      }`}
                      style={
                        active
                          ? {
                              borderColor: accent.value,
                              boxShadow: `0 0 0 1px ${accent.value}35`,
                            }
                          : undefined
                      }
                    >
                      <div
                        className="w-full py-1.5 px-2.5 text-[11px] text-white font-medium mb-2.5 text-center shadow-xs"
                        style={{ backgroundColor: accent.value, borderRadius: radius }}
                      >
                        Message
                      </div>
                      <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                        {style.label}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)] mt-0.5">
                        {style.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right column: Sticky Live Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <section className={sectionCard} style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Live Preview
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Sparkles className="w-3 h-3" style={{ color: accent.light }} />
                  Interactive
                </span>
              </div>

              <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden shadow-sm">
                {/* Preview Header */}
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                        style={{ backgroundColor: accent.soft, color: accent.light }}
                      >
                        S
                      </div>
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-surface)]" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold leading-tight text-[var(--text-primary)]">
                        Sarah Connor
                      </p>
                      <p className="text-emerald-500 text-[10.5px] mt-0.5 leading-none font-medium">
                        Active now
                      </p>
                    </div>
                  </div>
                </div>

                {/* Preview Messages Area */}
                <div
                  className={`flex flex-col p-3.5 min-h-[220px] ${
                    chatWallpaper !== "none" ? `wallpaper-${chatWallpaper}` : ""
                  }`}
                >
                  <div className="self-center mb-3">
                    <span className="bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] rounded-full px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                      Today
                    </span>
                  </div>

                  {PREVIEW_MESSAGES.map((msg, idx) => {
                    const prev = idx > 0 ? PREVIEW_MESSAGES[idx - 1] : null;
                    const next = idx < PREVIEW_MESSAGES.length - 1 ? PREVIEW_MESSAGES[idx + 1] : null;
                    const isSamePrev = prev && prev.isSent === msg.isSent;
                    const isSameNext = next && next.isSent === msg.isSent;

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${msg.isSent ? "justify-end" : "justify-start"} ${
                          isSamePrev ? "mt-1" : "mt-2.5"
                        }`}
                      >
                        <div
                          className="max-w-[80%] px-3 py-1.5 text-[12.5px] leading-[1.45]"
                          style={{
                            backgroundColor: msg.isSent ? accent.value : "var(--bubble-recv)",
                            color: msg.isSent ? "#ffffff" : "var(--bubble-recv-text)",
                            borderRadius: getPreviewRadius(msg.isSent, isSamePrev, isSameNext),
                            border: msg.isSent ? "none" : "1px solid var(--bubble-recv-border)",
                          }}
                        >
                          <p>{msg.content}</p>
                          <div
                            className={`flex items-center gap-1 mt-1 text-[9.5px] tabular-nums ${
                              msg.isSent ? "justify-end text-white/75" : "justify-start text-[var(--text-muted)]"
                            }`}
                          >
                            <span>{msg.time}</span>
                            {msg.isSent && <CheckCheck className="w-3 h-3 text-white/95" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Preview Composer */}
                <div className="px-3 py-2.5 border-t border-[var(--border-subtle)] flex items-center gap-2 bg-[var(--bg-surface)]">
                  <div className="flex-1 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl px-3 py-1.5 text-[12px] text-[var(--text-muted)]">
                    Message Sarah...
                  </div>
                  <div
                    className="w-8 h-8 flex items-center justify-center rounded-xl text-white shrink-0"
                    style={{ backgroundColor: accent.value }}
                  >
                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
