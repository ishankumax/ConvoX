const SidebarSkeleton = () => {
  const items = Array(7).fill(null);

  return (
    <aside className="w-20 md:w-80 flex-shrink-0 border-r border-zinc-800/80 bg-[#09090b] flex flex-col overflow-hidden">
      {/* Tab bar placeholder */}
      <div className="p-3 border-b border-zinc-800/80 flex flex-col gap-2">
        <div className="h-4 w-20 bg-zinc-800/60 rounded-md animate-pulse hidden md:block" />
        <div className="h-8 rounded-lg bg-zinc-900 border border-zinc-800/80 animate-pulse" />
      </div>

      {/* User rows */}
      <div className="flex-1 py-2 px-1.5 flex flex-col gap-1">
        {items.map((_, i) => (
          <div key={i} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg">
            <div className="w-9 h-9 rounded-full bg-zinc-800/60 animate-pulse shrink-0 mx-auto md:mx-0" />
            <div className="hidden md:flex flex-col gap-1.5 flex-1">
              <div className="h-3 w-24 bg-zinc-800/80 rounded animate-pulse" />
              <div className="h-2 w-14 bg-zinc-900 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default SidebarSkeleton;
