export default function MetricCard({ title, value, changeLabel }) {
  const isPositive = changeLabel?.startsWith("+");
  const isNegative = changeLabel?.startsWith("-");

  return (
    <div className="w-full max-w-xs rounded-xl border border-border-soft bg-surface-2 p-5">
      <div className="text-xs font-medium uppercase tracking-wide text-text-dim">{title}</div>
      <div className="mt-2 font-display text-3xl font-bold text-text mono">{value}</div>
      {changeLabel && (
        <div
          className={`mt-2 text-xs font-medium ${
            isPositive ? "text-success" : isNegative ? "text-danger" : "text-text-muted"
          }`}
        >
          {changeLabel}
        </div>
      )}
    </div>
  );
}
