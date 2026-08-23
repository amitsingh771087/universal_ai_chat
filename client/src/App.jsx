import { useEffect, useState, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Sidebar from "./components/Layout/Sidebar.jsx";
import Header from "./components/Layout/Header.jsx";
import Loading from "./components/Layout/Loading.jsx";
import ErrorState from "./components/Layout/ErrorState.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import { fetchProjects, fetchProjectContext, fetchHealth, resetDemoData } from "./services/projectService.js";
import { fetchSessions, removeSession } from "./services/chatService.js";

export default function App() {
  const navigate = useNavigate();
  const [projectId, setProjectId] = useState(null);
  const [projectName, setProjectName] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [dbStatus, setDbStatus] = useState("disconnected");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [bootError, setBootError] = useState(null);
  const [booting, setBooting] = useState(true);

  const refreshSessions = useCallback(() => {
    fetchSessions().then(setSessions).catch(() => {});
  }, []);

  const boot = useCallback(async () => {
    setBooting(true);
    setBootError(null);
    try {
      const health = await fetchHealth();
      setDbStatus(health.database);

      const projects = await fetchProjects();
      if (!projects.length) {
        setBootError("No project found. Run the seed script: cd server && npm run seed");
        setBooting(false);
        return;
      }
      const project = projects[0];
      setProjectId(project.projectId);
      setProjectName(project.projectName);

      const context = await fetchProjectContext(project.projectId);
      setAiStatus(context.aiStatus);

      refreshSessions();
    } catch (err) {
      setBootError(
        err.response?.data?.message ||
          err.message ||
          "Could not reach the API. Is the server running on the configured port?"
      );
    } finally {
      setBooting(false);
    }
  }, [refreshSessions]);

  useEffect(() => {
    boot();
  }, [boot]);

  function handleNewChat() {
    setActiveSessionId(null);
    navigate("/");
  }

  function handleSelectSession(sessionId) {
    setActiveSessionId(sessionId);
    navigate("/");
  }

  async function handleDeleteSession(sessionId) {
    await removeSession(sessionId);
    if (activeSessionId === sessionId) setActiveSessionId(null);
    refreshSessions();
  }

  function handleSessionCreated(sessionId) {
    setActiveSessionId(sessionId);
    refreshSessions();
  }

  async function handleResetDemo() {
    await resetDemoData();
    setActiveSessionId(null);
    await boot();
  }

  if (booting) return <div className="h-screen"><Loading label="Starting Universal AI..." /></div>;
  if (bootError) return <div className="h-screen"><ErrorState message={bootError} onRetry={boot} /></div>;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onNewChat={handleNewChat}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header aiStatus={aiStatus} dbStatus={dbStatus} projectName={projectName} onResetDemo={handleResetDemo} />
        <main className="min-h-0 flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <ChatPage projectId={projectId} sessionId={activeSessionId} onSessionCreated={handleSessionCreated} />
              }
            />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/project" element={<ProjectPage projectId={projectId} />} />
            <Route path="/settings" element={<SettingsPage projectId={projectId} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
