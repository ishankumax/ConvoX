import { create } from "zustand";

const STORAGE_KEY = "convox-theme-prefs";

const defaults = {
  theme: "dark",
  accentColor: "blue",
  chatWallpaper: "doodle",
  bubbleStyle: "modern",
};

const loadPrefs = () => {
  try {
    if (typeof localStorage === "undefined" || typeof localStorage.getItem !== "function") {
      return defaults;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const stored = JSON.parse(raw);
    return { ...defaults, ...stored };
  } catch {
    return defaults;
  }
};

const persist = (state) => {
  try {
    if (typeof localStorage === "undefined" || typeof localStorage.setItem !== "function") {
      return;
    }
    const { theme, accentColor, chatWallpaper, bubbleStyle } = state;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ theme, accentColor, chatWallpaper, bubbleStyle })
    );
  } catch {
    // Ignore storage errors in restricted environments
  }
};

// Restrained, curated accent color palette
export const ACCENT_COLORS = {
  blue:   { label: "Blue",   value: "#2563eb", hover: "#1d4ed8", light: "#60a5fa", soft: "rgba(37,99,235,0.14)",  ring: "rgba(37,99,235,0.32)" },
  purple: { label: "Violet", value: "#7c3aed", hover: "#6d28d9", light: "#a78bfa", soft: "rgba(124,58,237,0.14)", ring: "rgba(124,58,237,0.32)" },
  green:  { label: "Emerald",value: "#059669", hover: "#047857", light: "#34d399", soft: "rgba(5,150,105,0.14)",  ring: "rgba(5,150,105,0.32)" },
  orange: { label: "Amber",  value: "#d97706", hover: "#b45309", light: "#fbbf24", soft: "rgba(217,119,6,0.14)",  ring: "rgba(217,119,6,0.32)" },
  rose:   { label: "Rose",   value: "#e11d48", hover: "#be123c", light: "#fb7185", soft: "rgba(225,29,72,0.14)",  ring: "rgba(225,29,72,0.32)" },
  cyan:   { label: "Cyan",   value: "#0891b2", hover: "#0e7490", light: "#22d3ee", soft: "rgba(8,145,178,0.14)",  ring: "rgba(8,145,178,0.32)" },
  pink:   { label: "Pink",   value: "#db2777", hover: "#be185d", light: "#f472b6", soft: "rgba(219,39,119,0.14)", ring: "rgba(219,39,119,0.32)" },
  slate:  { label: "Graphite",value: "#52525b", hover: "#3f3f46", light: "#a1a1aa", soft: "rgba(113,113,122,0.16)",ring: "rgba(161,161,170,0.32)" },
};

export const WALLPAPERS = {
  none:      { label: "Clean",       desc: "Solid canvas" },
  doodle:    { label: "Chat Doodle", desc: "WhatsApp-style icons" },
  hearts:    { label: "Hearts",      desc: "Minimal hearts" },
  stars:     { label: "Constellation", desc: "Subtle sparks" },
  dots:      { label: "Micro Dots",  desc: "Precision grid" },
  geometric: { label: "Geometric",   desc: "Crisp lattice" },
};

export const BUBBLE_STYLES = {
  modern:  { label: "Modern",  desc: "Soft corners with tail" },
  pill:    { label: "Pill",    desc: "Smooth rounded flow" },
  minimal: { label: "Minimal", desc: "Sharp Linear style" },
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

  getAccent: () => ACCENT_COLORS[get().accentColor] || ACCENT_COLORS.blue,
}));
