const PROMPTS = [
  "Show today's orders",
  "Show revenue by city",
  "Show monthly revenue",
  "Which products are low in stock?",
  "Who are our top customers?",
  "Create an order for Amit Singh for iPhone 15 quantity 1",
];

export default function SuggestedPrompts({ onPick }) {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
      {PROMPTS.map((p) => (
        <button
          key={p}
          onClick={() => onPick(p)}
          className="rounded-lg border border-border-soft bg-surface-2 px-3.5 py-2.5 text-left text-sm text-text-muted transition hover:border-accent/40 hover:bg-surface-3 hover:text-text"
        >
          {p}
        </button>
      ))}
    </div>
  );
}
