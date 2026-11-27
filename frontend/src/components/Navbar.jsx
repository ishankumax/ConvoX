import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { RotateCcw, MessageSquare, Palette, User, MessagesSquare, FlaskConical } from "lucide-react";

const Navbar = () => {
  const { logout, authUser, isDemoMode } = useAuthStore();
  const { pathname } = useLocation();

  const navLinkCls = (isActive) =>
    `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-all duration-150 ${
      isActive
        ? "bg-[var(--bg-selected)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-subtle)]"
        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
    }`;

  return (
    <header className="h-12 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/85 backdrop-blur-md fixed w-full top-0 z-40 transition-colors duration-200">
      <div className="w-full px-4 h-full flex items-center justify-between">
        {/* Brand + Demo status indicator */}
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.03]"
              style={{
                backgroundColor: "var(--accent-soft)",
                border: "1px solid var(--border-default)",
                color: "var(--accent-light)",
              }}
            >
              <MessageSquare className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[var(--text-primary)] font-semibold text-[14px] tracking-[-0.02em]">
              ConvoX
            </span>
          </Link>

          {isDemoMode && (
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[10.5px] font-medium"
              title="Simulated demo workspace active (no MongoDB connection required)"
            >
              <FlaskConical className="w-3 h-3" />
              Demo Mode
            </span>
          )}
        </div>

        {/* Right actions */}
        <nav className="flex items-center gap-1">
          {authUser && (
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11.5px] text-[var(--text-secondary)] mr-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
              <span className="font-medium text-[var(--text-primary)] truncate max-w-[130px]">
                {authUser.fullName}
              </span>
            </div>
          )}

          <Link to="/" className={navLinkCls(pathname === "/")} title="Chats">
            <MessagesSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Chats</span>
          </Link>

          <Link
            to="/settings"
            className={navLinkCls(pathname === "/settings")}
            title="Appearance & Themes"
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Customize</span>
          </Link>

          {authUser && (
            <>
              <Link
                to="/profile"
                className={navLinkCls(pathname === "/profile")}
                title="Profile & Contacts"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Profile</span>
              </Link>

              <div className="w-px h-4 bg-[var(--border-subtle)] mx-1" />

              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] text-[12.5px] font-medium transition-colors cursor-pointer"
                title="Reset demo workspace"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
