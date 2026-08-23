import { useState } from "react";
import DataTable from "../Tables/DataTable.jsx";
import ChartRenderer from "../Charts/ChartRenderer.jsx";
import MetricCard from "../Cards/MetricCard.jsx";
import ConfirmationDialog from "../Confirmation/ConfirmationDialog.jsx";

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="text-xs text-text-dim hover:text-text-muted"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function ChatMessage({ msg, onConfirm, onCancelConfirmation, isPendingConfirmation }) {
  const isUser = msg.role === "user";
  const time = msg.createdAt
    ? new Date(msg.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : "";

  if (isUser) {
    return (
      <div className="msg-enter flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-sm text-white">
          {msg.content}
          <div className="mt-1 text-right text-[10px] text-white/60">{time}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="msg-enter flex justify-start">
      <div className="max-w-[85%] space-y-2">
        <div
          className={`rounded-2xl rounded-bl-md px-4 py-2.5 text-sm ${
            msg.responseType === "error"
              ? "border border-danger/30 bg-danger-soft/50 text-text"
              : "bg-surface-2 text-text"
          }`}
        >
          {msg.content}
        </div>

        {msg.responseType === "table" && Array.isArray(msg.data) && <DataTable rows={msg.data} />}

        {["bar_chart", "line_chart", "pie_chart"].includes(msg.responseType) && (
          <ChartRenderer responseType={msg.responseType} title={msg.title} data={msg.data} />
        )}

        {msg.responseType === "card" && <MetricCard title={msg.title} value={msg.value} changeLabel={msg.changeLabel} />}

        {msg.responseType === "confirmation" && (
          <ConfirmationDialog
            message={msg.content}
            action={msg.action}
            disabled={!isPendingConfirmation}
            onConfirm={onConfirm}
            onCancel={onCancelConfirmation}
          />
        )}

        <div className="flex items-center gap-2 px-1">
          <span className="text-[10px] text-text-dim">{time}</span>
          {msg.responseType && msg.responseType !== "confirmation" && (
            <CopyButton text={typeof msg.content === "string" ? msg.content : JSON.stringify(msg.data)} />
          )}
        </div>
      </div>
    </div>
  );
}
