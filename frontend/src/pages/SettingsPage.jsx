import { Send, Sun, Moon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  { id: 2, content: "Clean and crisp! Working on the new interface.", isSent: true },
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-[#09090b] pt-12 text-zinc-100">
      <div className="max-w-xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Theme Settings</h1>
          <p className="text-zinc-500 text-xs mt-0.5">Customize your appearance and interface preference.</p>
        </div>

        {/* Appearance section */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 mb-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Interface Theme</h2>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: "dark",  label: "Dark Mode",   icon: <Moon className="w-4 h-4" /> },
              { id: "light", label: "Light Mode",  icon: <Sun className="w-4 h-4" /> },
            ].map(({ id, label, icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-800 border-zinc-600 text-zinc-100 shadow-xs"
                      : "bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Chat preview */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Live Preview</h2>

          <div className="bg-[#0c0c0e] border border-zinc-800 rounded-xl overflow-hidden shadow-xs">
            {/* Header */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-zinc-800">
              <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 text-xs font-medium">J</div>
              <div>
                <p className="text-zinc-200 text-xs font-medium leading-none">Sarah Connor</p>
                <p className="text-emerald-400 text-[10px] mt-0.5 leading-none">Active now</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex flex-col gap-2 p-3.5 min-h-[140px]">
              {PREVIEW_MESSAGES.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isSent ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] px-3 py-1.5 rounded-2xl text-xs leading-relaxed ${
                    msg.isSent
                      ? "bg-blue-600 text-white rounded-br-xs"
                      : "bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-bl-xs"
                  }`}>
                    <p>{msg.content}</p>
                    <p className={`text-[9px] mt-0.5 ${msg.isSent ? "text-blue-200/80 text-right" : "text-zinc-500"}`}>12:00 PM</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 py-2.5 border-t border-zinc-800 flex items-center gap-2 bg-[#0c0c0e]">
              <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-500">
                Write a message...
              </div>
              <button className="w-7 h-7 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-950">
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
