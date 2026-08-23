export default function ProjectContext({ context }) {
  if (!context) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border-soft bg-surface-2 p-4">
        <div className="font-display text-sm font-semibold text-text">{context.projectName}</div>
        <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-text-muted">
          <span className="rounded-full bg-surface-3 px-2 py-0.5 capitalize">{context.domain}</span>
          <span className="rounded-full bg-surface-3 px-2 py-0.5 uppercase">{context.database}</span>
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">Collections</div>
        <div className="flex flex-wrap gap-1.5">
          {context.collections?.map((c) => (
            <span key={c.name} className="rounded-md border border-border-soft bg-surface px-2 py-1 text-xs capitalize text-text-muted">
              {c.name}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">
          Settings
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {context.settings &&
            Object.entries(context.settings).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-md border border-border-soft bg-surface px-2 py-1.5">
                <span className="text-text-muted capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                <span className={v ? "text-success" : "text-text-dim"}>{String(v)}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
