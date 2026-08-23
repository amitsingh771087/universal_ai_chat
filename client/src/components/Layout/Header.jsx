import { useState } from "react";

export default function Header({ aiStatus, dbStatus, projectName, onResetDemo }) {
  const [resetting, setResetting] = useState(false);

  async function handleReset() {
    if (!confirm("Reset all demo data? This will regenerate customers, products, and orders.")) return;
    setResetting(true);
    try {
      await onResetDemo();
    } finally {
      setResetting(false);
    }
  }

  return (
    <header className="flex items-center justify-between border-b border-border-soft bg-surface px-4 py-3 sm:px-6">
      <div>
        <div className="font-display text-sm font-semibold text-text">{projectName || "Universal AI"}</div>
        <div className="text-[11px] text-text-dim">MongoDB · Rules + AI intent routing</div>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-2 px-2.5 py-1 text-[11px] text-text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${dbStatus === "connected" ? "bg-success" : "bg-danger"}`} />
          DB {dbStatus === "connected" ? "connected" : "offline"}
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-2 px-2.5 py-1 text-[11px] text-text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${aiStatus?.status === "connected" ? "bg-success" : "bg-warning"}`} />
          {aiStatus?.mode || "Rules Fallback"}
        </span>
        <button
          onClick={handleReset}
          disabled={resetting}
          className="rounded-md border border-border-soft px-2.5 py-1 text-[11px] text-text-muted hover:bg-surface-2 disabled:opacity-50"
        >
          {resetting ? "Resetting..." : "Reset demo data"}
        </button>
      </div>
    </header>
  );
}
