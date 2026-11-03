const MessageSkeleton = () => {
  const items = Array(5).fill(null);
  return (
    <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3 bg-[#0c0c0e]">
      {items.map((_, idx) => {
        const isRight = idx % 2 !== 0;
        return (
          <div key={idx} className={`flex items-end gap-2 ${isRight ? "flex-row-reverse" : "flex-row"}`}>
            <div className="w-7 h-7 rounded-full bg-zinc-800/60 animate-pulse shrink-0" />
            <div className={`flex flex-col gap-1 ${isRight ? "items-end" : "items-start"}`}>
              <div
                className={`h-9 w-36 sm:w-52 rounded-2xl animate-pulse ${
                  isRight ? "bg-blue-600/30 rounded-br-xs" : "bg-zinc-800/60 rounded-bl-xs"
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MessageSkeleton;
