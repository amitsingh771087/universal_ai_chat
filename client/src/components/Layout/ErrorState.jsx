export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <div className="rounded-full border border-danger/30 bg-danger-soft p-3 text-danger">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>
      <p className="max-w-sm text-sm text-text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="rounded-md border border-border-soft px-3 py-1.5 text-xs text-text hover:bg-surface-2">
          Retry
        </button>
      )}
    </div>
  );
}
