const MessageSkeleton = () => {
  const items = Array(5).fill(null);
  return (
    <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3.5 bg-[var(--bg-surface)]">
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-3.5">
        {items.map((_, idx) => {
          const isRight = idx % 2 !== 0;
          return (
            <div key={idx} className={`flex items-end gap-2.5 ${isRight ? "flex-row-reverse" : "flex-row"}`}>
              <div className="w-7 h-7 rounded-full bg-[var(--bg-selected)] animate-pulse shrink-0" />
              <div className={`flex flex-col gap-1 ${isRight ? "items-end" : "items-start"}`}>
                <div
                  className={`h-10 w-40 sm:w-56 rounded-[18px] animate-pulse ${
                    isRight ? "rounded-br-[4px]" : "bg-[var(--bubble-recv)] rounded-bl-[4px]"
                  }`}
                  style={isRight ? { backgroundColor: "var(--accent-soft)" } : undefined}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MessageSkeleton;
