export default function ChatHistory({ sessions = [], activeSessionId, onSelect, onDelete }) {
  if (!sessions.length) {
    return <p className="px-3 py-2 text-xs text-text-dim">No previous chats yet.</p>;
  }

  return (
    <div className="space-y-0.5">
      {sessions.map((s) => (
        <div
          key={s.sessionId}
          onClick={() => onSelect(s.sessionId)}
          className={`group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
            activeSessionId === s.sessionId ? "bg-surface-3 text-text" : "text-text-muted hover:bg-surface-2"
          }`}
        >
          <span className="truncate">{s.title || "Untitled chat"}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(s.sessionId);
            }}
            className="ml-2 hidden shrink-0 text-text-dim hover:text-danger group-hover:block"
            aria-label="Delete chat"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
