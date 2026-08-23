import { useEffect, useState } from "react";
import Loading from "../components/Layout/Loading.jsx";
import ErrorState from "../components/Layout/ErrorState.jsx";
import { fetchProjectContext } from "../services/projectService.js";

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-border-soft py-2.5 text-sm last:border-0">
      <span className="text-text-muted">{label}</span>
      <span className="text-text">{value}</span>
    </div>
  );
}

export default function SettingsPage({ projectId }) {
  const [state, setState] = useState({ loading: true, error: null, context: null });

  useEffect(() => {
    if (!projectId) return;
    fetchProjectContext(projectId)
      .then((context) => setState({ loading: false, error: null, context }))
      .catch((err) => setState({ loading: false, error: err.response?.data?.message || err.message, context: null }));
  }, [projectId]);

  if (state.loading) return <Loading label="Loading settings..." />;
  if (state.error) return <ErrorState message={state.error} />;

  const { context } = state;

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-8">
      <h1 className="font-display text-xl font-semibold text-text">Settings</h1>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border-soft bg-surface-2 p-4">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">Project</div>
          <Row label="Project name" value={context.projectName} />
          <Row label="Domain" value={context.domain} />
          <Row label="Database" value={context.database} />
          <Row label="Collections" value={context.collections?.length ?? 0} />
          <Row label="Functions" value={context.functions?.length ?? 0} />
          <Row label="Workflows" value={context.workflows?.length ?? 0} />
        </div>

        <div className="rounded-xl border border-border-soft bg-surface-2 p-4">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">AI</div>
          <Row label="Provider" value={context.aiStatus?.provider} />
          <Row label="Status" value={context.aiStatus?.status} />
          <Row label="Mode" value={context.aiStatus?.mode} />
          <p className="mt-2 text-xs text-text-dim">API keys are never exposed to the browser.</p>
        </div>

        <div className="rounded-xl border border-border-soft bg-surface-2 p-4 lg:col-span-2">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">Permissions</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {context.settings &&
              Object.entries(context.settings).map(([k, v]) => (
                <div key={k} className="rounded-md border border-border-soft bg-surface px-3 py-2 text-center">
                  <div className="text-[10px] uppercase text-text-dim">{k.replace(/([A-Z])/g, " $1")}</div>
                  <div className={`mt-1 text-sm font-medium ${v ? "text-success" : "text-text-dim"}`}>{String(v)}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
