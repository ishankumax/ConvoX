const TypingIndicator = () => (
  <div className="flex items-center gap-2 px-2 py-1">
    <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-2xl rounded-bl-xs w-fit">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"
          style={{ animationDelay: `${delay}ms`, animationDuration: "0.8s" }}
        />
      ))}
    </div>
  </div>
);

export default TypingIndicator;
