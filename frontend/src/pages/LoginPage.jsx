import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";
import {
  Eye, EyeOff, Loader2, Lock, Mail, MessageSquare,
  ArrowRight, Shield, Zap, Users, MessageCircle, Bell,
} from "lucide-react";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe]     = useState(false);
  const [formData, setFormData]         = useState({ email: "", password: "" });
  const { login, isLoggingIn }          = useAuthStore();

  const handleSubmit = (e) => { e.preventDefault(); login(formData); };

  return (
    <div className="min-h-screen bg-[#0d0f1e] font-[Inter,system-ui,sans-serif] flex overflow-hidden relative">

      {/* ── Purple glow orbs ── */}
      <div className="pointer-events-none absolute -top-40 -right-24 w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 w-[400px] h-[400px] rounded-full bg-violet-600/10 blur-3xl" />

      {/* ══════════ Layout grid ══════════ */}
      <div className="relative z-10 w-full grid lg:grid-cols-2">

        {/* ═══ LEFT – form panel ═══ */}
        <div className="flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md bg-white/[0.04] border border-white/[0.09] rounded-2xl px-9 py-10 backdrop-blur-xl shadow-[0_8px_64px_rgba(0,0,0,0.5)]">

            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-[60px] h-[60px] rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-[0_0_24px_rgba(99,102,241,0.3)] hover:-translate-y-0.5 transition-transform duration-300">
                <MessageSquare size={28} />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-100 text-center tracking-tight mb-1">
              Welcome back 👋
            </h1>
            <p className="text-sm text-white/40 text-center mb-7">
              Sign in to your account and continue chatting
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="text-[13px] font-medium text-white/70">
                  Email address
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 text-white/30 pointer-events-none" size={16} />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full py-2.5 pl-10 pr-4 bg-white/[0.06] border border-white/10 rounded-xl text-slate-100 text-sm placeholder:text-white/25 outline-none focus:border-indigo-500/70 focus:bg-indigo-500/[0.06] focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="text-[13px] font-medium text-white/70">
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 text-white/30 pointer-events-none" size={16} />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="w-full py-2.5 pl-10 pr-10 bg-white/[0.06] border border-white/10 rounded-xl text-slate-100 text-sm placeholder:text-white/25 outline-none focus:border-indigo-500/70 focus:bg-indigo-500/[0.06] focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password"
                    className="absolute right-3 text-white/30 hover:text-white/60 transition-colors duration-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember me + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-[13px] text-white/60 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={() => setRememberMe(!rememberMe)}
                    className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                  />
                  Remember me
                </label>
                <button type="button" className="text-[13px] text-indigo-400 hover:text-indigo-300 hover:underline transition-colors duration-200">
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="mt-1 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(99,102,241,0.4)] hover:-translate-y-px hover:shadow-[0_6px_28px_rgba(99,102,241,0.55)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoggingIn ? (
                  <><Loader2 className="animate-spin" size={18} /> Signing in…</>
                ) : (
                  <>Sign in <ArrowRight size={18} /></>
                )}
              </button>
            </form>

            {/* Switch */}
            <p className="text-[13px] text-white/40 text-center mt-4">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="text-indigo-400 font-medium hover:text-indigo-300 hover:underline transition-colors duration-200">
                Create account
              </Link>
            </p>

            {/* Badges */}
            <div className="flex justify-center gap-5 mt-6 pt-5 border-t border-white/[0.07] flex-wrap">
              {[
                { icon: <Shield size={14} />, title: "Secure",    sub: "End-to-end encrypted" },
                { icon: <Zap size={14} />,   title: "Real-time",  sub: "Instant messaging"    },
                { icon: <Users size={14} />, title: "Connected",  sub: "Stay in sync"         },
              ].map(({ icon, title, sub }) => (
                <div key={title} className="flex items-start gap-1.5 text-white/35 text-[11px] leading-snug">
                  <span className="text-indigo-500 mt-0.5 shrink-0">{icon}</span>
                  <span>
                    <strong className="block text-white/60 text-[12px]">{title}</strong>
                    {sub}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══ RIGHT – preview panel ═══ */}
        <div className="hidden lg:flex flex-col items-center justify-center px-10 py-12 gap-4 border-l border-white/[0.05] bg-white/[0.015]">
          <ChatPreview />

          <h2 className="text-[1.55rem] font-bold text-slate-100 text-center tracking-tight mt-2">
            Modern real-time conversations
          </h2>
          <p className="text-sm text-white/40 text-center max-w-sm leading-relaxed">
            Socket Talk brings people together with real-time messaging,
            powerful features, and a beautiful experience.
          </p>

          <div className="flex flex-col gap-4 w-full max-w-xs mt-2">
            {[
              { icon: <MessageCircle size={20} />, title: "Instant messaging", desc: "Real-time conversations that flow naturally" },
              { icon: <Users size={20} />,         title: "Group chats",       desc: "Collaborate with teams and communities"    },
              { icon: <Bell size={20} />,          title: "Smart notifications", desc: "Stay updated with real-time alerts"      },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3 text-white/40 text-[13px] leading-snug">
                <span className="text-indigo-500 mt-0.5 shrink-0">{icon}</span>
                <div>
                  <strong className="block text-white/75 text-[14px] mb-0.5">{title}</strong>
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

/* ─── Chat UI mockup ─────────────────────────── */
const ChatPreview = () => (
  <div className="relative w-full max-w-[480px] bg-[#12142880] border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.6)] backdrop-blur-md">

    {/* Window chrome */}
    <div className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/[0.04] border-b border-white/[0.06]">
      <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
      <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
      <span className="ml-auto w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80] animate-pulse" />
    </div>

    {/* Body */}
    <div className="grid grid-cols-[140px_1fr] min-h-[220px]">

      {/* Sidebar */}
      <div className="border-r border-white/[0.06] flex flex-col gap-0.5 py-2">
        {/* Search bar */}
        <div className="mx-2 mb-1.5 flex items-center gap-1.5 bg-white/[0.06] rounded-lg px-2 py-1.5">
          <span className="w-3 h-3 rounded-full border-[1.5px] border-white/25 shrink-0" />
          <span className="flex-1 h-1.5 rounded-full bg-white/[0.12]" />
          <span className="w-2 h-2 bg-white/[0.18] rounded-sm" />
        </div>
        {/* User rows */}
        {[true, false, true, false].map((online, i) => (
          <div key={i} className={`flex items-center gap-1.5 px-2 py-1.5 mx-1 rounded-md ${i === 0 ? "bg-indigo-500/15" : ""}`}>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shrink-0" />
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <span className="block h-1.5 w-[65%] bg-white/30 rounded-full" />
              <span className="block h-1 w-[85%] bg-white/[0.12] rounded-full" />
            </div>
            {online && <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Chat pane */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-white/[0.06]">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500" />
          <span className="block h-1.5 w-16 bg-white/30 rounded-full" />
        </div>
        <div className="flex-1 flex flex-col gap-2 p-3">
          <div className="flex items-end gap-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shrink-0" />
            <div className="h-5 w-[90px] rounded-xl rounded-bl-sm bg-white/[0.10]" />
          </div>
          <div className="flex justify-end">
            <div className="h-5 w-20 rounded-xl rounded-br-sm bg-gradient-to-r from-indigo-500 to-indigo-600" />
          </div>
          <div className="flex justify-end">
            <div className="h-5 w-14 rounded-xl rounded-br-sm bg-gradient-to-r from-indigo-500 to-indigo-600" />
          </div>
        </div>
        {/* Input bar */}
        <div className="flex items-center gap-1.5 px-2.5 py-2 border-t border-white/[0.06]">
          <span className="w-4 h-4 rounded-full bg-white/[0.12] shrink-0" />
          <div className="flex-1 text-[10px] text-white/25 bg-white/[0.06] rounded-full px-2.5 py-1">
            Type a message…
          </div>
          <span className="w-3.5 h-3.5 rounded-full bg-white/[0.12]" />
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600" />
        </div>
      </div>
    </div>

    {/* Floating tags */}
    <div className="absolute top-[38%] -left-3.5 flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/80 bg-[#12142899] border border-white/[0.12] rounded-xl px-2 py-1.5 backdrop-blur-md">
      <Zap size={12} className="text-indigo-400" /> Real-time
    </div>
    <div className="absolute top-[38%] -right-3.5 flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/80 bg-[#12142899] border border-white/[0.12] rounded-xl px-2 py-1.5 backdrop-blur-md">
      <Shield size={12} className="text-indigo-400" /> Secure
    </div>
    <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[10px] font-semibold text-white/80 bg-[#12142899] border border-white/[0.12] rounded-full px-3 py-1 backdrop-blur-md">
      <Zap size={12} className="text-indigo-400" /> Fast
    </div>
  </div>
);

export default LoginPage;
