export default function WorkflowList({ workflows = [] }) {
  if (!workflows.length) return <p className="text-xs text-text-dim">No workflows registered.</p>;
  return (
    <div className="space-y-2">
      {workflows.map((w) => (
        <div key={w.workflowId} className="rounded-lg border border-border-soft bg-surface p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text">{w.name}</span>
            <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] uppercase text-text-dim">
              {w.triggerType}
            </span>
          </div>
          <p className="mt-1 text-xs text-text-muted">{w.description}</p>
        </div>
      ))}
    </div>
  );
}
