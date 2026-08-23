import { NavLink } from "react-router-dom";
import ChatHistory from "../Chat/ChatHistory.jsx";

function NavIcon({ path }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICONS = {
  chat: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  dashboard: "M3 3h8v8H3zM13 3h8v5h-8zM13 12h8v9h-8zM3 15h8v6H3z",
  project: "M4 4h16v4H4zM4 10h10v10H4zM16 10h4v10h-4z",
};

export default function Sidebar({ sessions, activeSessionId, onSelectSession, onDeleteSession, onNewChat }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border-soft bg-surface">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent">
          <span className="font-display text-xs font-bold text-white">U</span>
        </div>
        <div>
          <div className="font-display text-sm font-semibold leading-none text-text">Universal AI</div>
          <div className="mt-0.5 text-[10px] leading-none text-text-dim">Chat with your project data</div>
        </div>
      </div>

      <div className="px-3">
        <button
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-lg border border-border-soft bg-surface-2 px-3 py-2 text-sm text-text hover:border-accent/40"
        >
          <span className="text-accent">+</span> New chat
        </button>
      </div>

      <nav className="mt-4 space-y-0.5 px-3">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              isActive ? "bg-surface-3 text-text" : "text-text-muted hover:bg-surface-2"
            }`
          }
        >
          <NavIcon path={ICONS.chat} /> Chat
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              isActive ? "bg-surface-3 text-text" : "text-text-muted hover:bg-surface-2"
            }`
          }
        >
          <NavIcon path={ICONS.dashboard} /> Dashboard
        </NavLink>
        <NavLink
          to="/project"
          className={({ isActive }) =>
            `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              isActive ? "bg-surface-3 text-text" : "text-text-muted hover:bg-surface-2"
            }`
          }
        >
          <NavIcon path={ICONS.project} /> Project context
        </NavLink>
      </nav>

      <div className="mt-5 flex-1 overflow-y-auto px-3">
        <div className="mb-1.5 px-1 text-[10px] font-medium uppercase tracking-wide text-text-dim">History</div>
        <ChatHistory
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={onSelectSession}
          onDelete={onDeleteSession}
        />
      </div>

      <div className="border-t border-border-soft px-4 py-3 text-[10px] text-text-dim">
        Domain-agnostic AI interface · Demo: E-Commerce
      </div>
    </aside>
  );
}
