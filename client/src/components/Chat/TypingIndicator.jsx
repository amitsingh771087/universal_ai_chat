import { useEffect, useState } from "react";

const STAGES = [
  "Understanding request",
  "Loading project context",
  "Selecting operation",
  "Executing",
  "Preparing response",
];

export default function TypingIndicator() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStage((s) => Math.min(s + 1, STAGES.length - 1));
    }, 550);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="msg-enter flex items-center gap-3 rounded-xl border border-border-soft bg-surface-2 px-4 py-3">
      <div className="flex items-center gap-1.5">
        {STAGES.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 w-1.5 rounded-full ${
              i <= activeStage ? "bg-accent stage-dot-active" : "bg-surface-3"
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-text-muted">{STAGES[activeStage]}...</span>
    </div>
  );
}
