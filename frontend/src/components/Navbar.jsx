import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LogOut, MessageSquare, Palette, User } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header className="h-12 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur fixed w-full top-0 z-40 transition-colors">
      <div className="w-full px-4 h-full flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 rounded-md bg-zinc-900 border border-zinc-700/60 flex items-center justify-center text-zinc-300 group-hover:border-zinc-500 transition-colors">
            <MessageSquare className="w-3.5 h-3.5" />
          </div>
          <span className="text-zinc-100 font-medium text-[13px] tracking-tight">ConvoX</span>
        </Link>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {authUser && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 mr-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="font-medium text-zinc-300 truncate max-w-[120px]">{authUser.fullName}</span>
            </div>
          )}

          <Link
            to="/settings"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 text-xs font-medium transition-colors"
            title="Theme Settings"
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Theme</span>
          </Link>

          {authUser && (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 text-xs font-medium transition-colors"
                title="Profile"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Profile</span>
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 text-xs font-medium transition-colors"
                title="Reset session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
