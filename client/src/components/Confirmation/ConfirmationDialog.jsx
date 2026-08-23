import { formatCurrency } from "../../utils/format.js";

export default function ConfirmationDialog({ message, action, onConfirm, onCancel, disabled }) {
  const preview = action?.preview;

  return (
    <div className="msg-enter w-full max-w-md rounded-xl border border-warning/30 bg-warning-soft/40 p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-warning">
        <span className="h-1.5 w-1.5 rounded-full bg-warning" />
        Confirmation required
      </div>
      <p className="text-sm text-text">{message}</p>

      {preview && (
        <div className="mt-3 space-y-1.5 rounded-lg border border-border-soft bg-surface/60 p-3 text-xs">
          {preview.customerName && (
            <div className="flex justify-between">
              <span className="text-text-muted">Customer</span>
              <span className="text-text">{preview.customerName}</span>
            </div>
          )}
          {preview.items?.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-text-muted">
                {item.productName} × {item.quantity}
              </span>
              <span className="mono text-text">{formatCurrency(item.total)}</span>
            </div>
          ))}
          {preview.pricing && (
            <div className="mt-1 flex justify-between border-t border-border-soft pt-1.5 font-medium">
              <span className="text-text-muted">Total</span>
              <span className="mono text-text">{formatCurrency(preview.pricing.totalAmount)}</span>
            </div>
          )}
          {action?.recordId && (
            <div className="flex justify-between">
              <span className="text-text-muted">Order</span>
              <span className="mono text-text">{action.recordId}</span>
            </div>
          )}
          {action?.fields?.orderStatus && (
            <div className="flex justify-between">
              <span className="text-text-muted">New status</span>
              <span className="text-text capitalize">{action.fields.orderStatus}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <button
          onClick={onCancel}
          disabled={disabled}
          className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-surface-3 disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={disabled}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40"
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
