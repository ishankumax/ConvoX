import Navbar from "./components/Navbar";

import HomePage from "./pages/HomePage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import IncomingCallModal from "./components/IncomingCallModal";
import ActiveCallScreen from "./components/ActiveCallScreen";

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { useCallStore } from "./store/useCallStore";
import { useThemeStore, ACCENT_COLORS } from "./store/useThemeStore";
import { useEffect } from "react";

import { Loader } from "lucide-react";
import { Toaster } from "react-hot-toast";

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { incomingCall, activeCall, callStatus } = useCallStore();
  const { theme, accentColor } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  // Sync dynamic accent & theme class on document root so portals/scrollbars match
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("theme-light", theme === "light");
    root.classList.toggle("theme-dark", theme !== "light");
    root.style.setProperty("--accent", accent.value);
    root.style.setProperty("--accent-hover", accent.hover);
    root.style.setProperty("--accent-light", accent.light);
    root.style.setProperty("--accent-soft", accent.soft);
    root.style.setProperty("--accent-ring", accent.ring);
  }, [theme, accent]);

  if (isCheckingAuth && !authUser)
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
        <Loader className="size-8 animate-spin text-[var(--text-muted)]" />
      </div>
    );

  const showCallScreen = activeCall || callStatus === "calling" || callStatus === "connected";

  return (
    <div
      className={`min-h-screen transition-colors duration-200 bg-[var(--bg-base)] text-[var(--text-primary)] ${
        theme === "light" ? "theme-light" : "theme-dark"
      }`}
    >
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        {/* Redirect any login or signup attempts directly to the main chat */}
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/signup" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global call overlays — rendered outside Routes so they persist across navigation */}
      {incomingCall && <IncomingCallModal />}
      {showCallScreen && <ActiveCallScreen />}

      <Toaster
        toastOptions={{
          style: {
            background: "var(--bg-elevated)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-default)",
            fontSize: "13px",
          },
        }}
      />
    </div>
  );
};

export default App;
