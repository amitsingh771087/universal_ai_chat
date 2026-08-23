import { useEffect, useState } from "react";
import ProjectContext from "../components/Project/ProjectContext.jsx";
import FunctionList from "../components/Project/FunctionList.jsx";
import WorkflowList from "../components/Project/WorkflowList.jsx";
import Loading from "../components/Layout/Loading.jsx";
import ErrorState from "../components/Layout/ErrorState.jsx";
import { fetchProjectContext } from "../services/projectService.js";

export default function ProjectPage({ projectId }) {
  const [state, setState] = useState({ loading: true, error: null, context: null });

  async function load() {
    setState({ loading: true, error: null, context: null });
    try {
      const context = await fetchProjectContext(projectId);
      setState({ loading: false, error: null, context });
    } catch (err) {
      setState({ loading: false, error: err.response?.data?.message || err.message, context: null });
    }
  }

  useEffect(() => {
    if (projectId) load();
  }, [projectId]);

  if (!projectId) return <ErrorState message="No project selected." />;
  if (state.loading) return <Loading label="Loading project context..." />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { context } = state;

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-8">
      <h1 className="font-display text-xl font-semibold text-text">Project context</h1>
      <p className="mt-1 max-w-2xl text-sm text-text-muted">
        This is the configuration the AI is actually reasoning against — it operates according to this project's
        collections, fields, and functions rather than being a generic chatbot.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProjectContext context={context} />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">
              Available functions
            </div>
            <FunctionList functions={context.functions} />
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-dim">
              Available workflows
            </div>
            <WorkflowList workflows={context.workflows} />
          </div>
        </div>
      </div>
    </div>
  );
}
