export default function FunctionList({ functions = [] }) {
  if (!functions.length) return <p className="text-xs text-text-dim">No functions registered.</p>;
  return (
    <div className="space-y-2">
      {functions.map((f) => (
        <div key={f.functionId} className="rounded-lg border border-border-soft bg-surface p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text">{f.name}</span>
            <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] uppercase text-text-dim">
              {f.category}
            </span>
          </div>
          <p className="mt-1 text-xs text-text-muted">{f.description}</p>
          {f.confirmationRequired && (
            <span className="mt-1.5 inline-block text-[10px] text-warning">Requires confirmation</span>
          )}
        </div>
      ))}
    </div>
  );
}
