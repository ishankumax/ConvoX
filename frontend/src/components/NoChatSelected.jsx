import { MessageSquare, Search } from "lucide-react";

const NoChatSelected = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-transparent select-none">
      <div className="flex flex-col items-center text-center max-w-sm">
        {/* Crisp minimal icon */}
        <div className="w-11 h-11 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mb-4 shadow-sm">
          <MessageSquare className="w-5 h-5 text-zinc-300" />
        </div>

        <h2 className="text-sm font-semibold text-zinc-200 tracking-tight">No conversation selected</h2>
        <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
          Choose a contact from the sidebar or start a new chat to begin messaging.
        </p>

        {/* Minimal pill tip */}
        <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 bg-zinc-900/60 border border-zinc-800/80 rounded-full px-3 py-1 mt-6">
          <Search className="w-3 h-3 text-zinc-400" />
          <span>Use the search bar to find friends</span>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;
