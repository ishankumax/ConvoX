const SidebarSkeleton = () => {
  const items = Array(7).fill(null);

  return (
    <aside className="w-[76px] md:w-[320px] lg:w-[340px] flex-shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-base)] flex flex-col overflow-hidden">
      {/* Header & tab bar placeholder */}
      <div className="px-3.5 pt-3.5 pb-3 border-b border-[var(--border-subtle)] flex flex-col gap-3">
        <div className="h-4 w-24 bg-[var(--bg-selected)] rounded-md animate-pulse hidden md:block" />
        <div className="h-8 rounded-[10px] bg-[var(--bg-segmented)] border border-[var(--border-subtle)] animate-pulse" />
        <div className="h-9 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] animate-pulse hidden md:block" />
      </div>

      {/* Contact rows */}
      <div className="flex-1 py-2 px-2 flex flex-col gap-1">
        {items.map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-2.5 py-2.5 rounded-[11px]">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-selected)] animate-pulse shrink-0 mx-auto md:mx-0" />
            <div className="hidden md:flex flex-col gap-1.5 flex-1">
              <div className="h-3.5 w-28 bg-[var(--bg-selected)] rounded animate-pulse" />
              <div className="h-2.5 w-16 bg-[var(--bg-panel)] rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default SidebarSkeleton;
