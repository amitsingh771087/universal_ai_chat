export function formatCurrency(value, currency = "INR") {
  if (value === null || value === undefined) return "—";
  const symbol = currency === "INR" ? "₹" : "";
  return `${symbol}${Number(value).toLocaleString("en-IN")}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function humanizeKey(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[._]/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

const STATUS_COLORS = {
  pending: "bg-warning-soft text-warning border-warning/30",
  confirmed: "bg-accent-soft text-accent border-accent/30",
  processing: "bg-accent-soft text-accent border-accent/30",
  packed: "bg-accent-soft text-accent border-accent/30",
  shipped: "bg-success-soft text-success border-success/30",
  delivered: "bg-success-soft text-success border-success/30",
  cancelled: "bg-danger-soft text-danger border-danger/30",
  returned: "bg-danger-soft text-danger border-danger/30",
  paid: "bg-success-soft text-success border-success/30",
  successful: "bg-success-soft text-success border-success/30",
  failed: "bg-danger-soft text-danger border-danger/30",
  refunded: "bg-warning-soft text-warning border-warning/30",
  active: "bg-success-soft text-success border-success/30",
  inactive: "bg-surface-3 text-text-muted border-border",
  out_of_stock: "bg-danger-soft text-danger border-danger/30",
};

export function statusClasses(status) {
  return STATUS_COLORS[status] || "bg-surface-3 text-text-muted border-border";
}
