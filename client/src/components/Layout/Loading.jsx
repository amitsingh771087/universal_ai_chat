export default function Loading({ label = "Loading..." }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-text-muted">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 animate-bounce rounded-full bg-accent"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <span className="text-xs">{label}</span>
    </div>
  );
}
