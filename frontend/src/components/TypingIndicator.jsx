const TypingIndicator = () => (
  <div className="flex items-end gap-2.5 mt-3">
    <div className="w-7 shrink-0" />
    <div className="flex items-center gap-1.5 bg-[var(--bubble-recv)] border border-[var(--bubble-recv-border)] px-3.5 py-2.5 rounded-[18px] rounded-bl-[4px] w-fit shadow-xs">
      {[0, 180, 360].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 bg-[var(--text-muted)] rounded-full animate-pulse"
          style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
        />
      ))}
    </div>
  </div>
);

export default TypingIndicator;
