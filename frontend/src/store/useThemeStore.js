import { create } from "zustand";

const STORAGE_KEY = "convox-theme-prefs";

const defaults = {
  theme: "dark",
  accentColor: "blue",
  chatWallpaper: "none",
  bubbleStyle: "modern",
};

const loadPrefs = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaults, ...stored };
  } catch {
    return defaults;
  }
};

const persist = (state) => {
  const { theme, accentColor, chatWallpaper, bubbleStyle } = state;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, accentColor, chatWallpaper, bubbleStyle }));
};

// Accent color palette — maps name → CSS hue values
export const ACCENT_COLORS = {
  blue:   { label: "Blue",   value: "#2563eb", hover: "#1d4ed8", light: "#3b82f6", ring: "rgba(37,99,235,0.3)" },
  purple: { label: "Purple", value: "#7c3aed", hover: "#6d28d9", light: "#8b5cf6", ring: "rgba(124,58,237,0.3)" },
  green:  { label: "Green",  value: "#059669", hover: "#047857", light: "#10b981", ring: "rgba(5,150,105,0.3)" },
  orange: { label: "Orange", value: "#ea580c", hover: "#c2410c", light: "#f97316", ring: "rgba(234,88,12,0.3)" },
  rose:   { label: "Rose",   value: "#e11d48", hover: "#be123c", light: "#f43f5e", ring: "rgba(225,29,72,0.3)" },
  amber:  { label: "Amber",  value: "#d97706", hover: "#b45309", light: "#f59e0b", ring: "rgba(217,119,6,0.3)" },
  cyan:   { label: "Cyan",   value: "#0891b2", hover: "#0e7490", light: "#06b6d4", ring: "rgba(8,145,178,0.3)" },
  pink:   { label: "Pink",   value: "#db2777", hover: "#be185d", light: "#ec4899", ring: "rgba(219,39,119,0.3)" },
};

export const WALLPAPERS = {
  none:      { label: "None",       emoji: "🚫" },
  doodle:    { label: "Chat Doodle", emoji: "💬" },
  hearts:    { label: "Hearts",     emoji: "❤️" },
  stars:     { label: "Stars",      emoji: "⭐" },
  dots:      { label: "Dots",       emoji: "⚬" },
  geometric: { label: "Geometric",  emoji: "◇" },
};

export const BUBBLE_STYLES = {
  modern:  { label: "Modern",  desc: "Rounded with tail" },
  pill:    { label: "Pill",    desc: "Fully rounded" },
  minimal: { label: "Minimal", desc: "Subtle & flat" },
};

const initial = loadPrefs();

export const useThemeStore = create((set, get) => ({
  ...initial,

  setTheme: (theme) => {
    set({ theme });
    persist({ ...get(), theme });
  },

  setAccentColor: (accentColor) => {
    set({ accentColor });
    persist({ ...get(), accentColor });
  },

  setChatWallpaper: (chatWallpaper) => {
    set({ chatWallpaper });
    persist({ ...get(), chatWallpaper });
  },

  setBubbleStyle: (bubbleStyle) => {
    set({ bubbleStyle });
    persist({ ...get(), bubbleStyle });
  },

  // Helper: get current accent color object
  getAccent: () => ACCENT_COLORS[get().accentColor] || ACCENT_COLORS.blue,
}));
