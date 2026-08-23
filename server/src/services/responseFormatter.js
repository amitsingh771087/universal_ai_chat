export function formatTable(message, rows, meta = {}) {
  return { success: true, responseType: "table", message, data: rows, metadata: meta };
}

export function formatChart(responseType, message, title, rows, meta = {}) {
  return {
    success: true,
    responseType, // bar_chart | line_chart | pie_chart
    message,
    title,
    data: rows,
    metadata: meta,
  };
}

export function formatCard(message, title, value, changeLabel = null, meta = {}) {
  return {
    success: true,
    responseType: "card",
    message,
    title,
    value,
    changeLabel,
    metadata: meta,
  };
}

export function formatText(message, meta = {}) {
  return { success: true, responseType: "text", message, data: null, metadata: meta };
}

export function formatConfirmation(message, action, meta = {}) {
  return {
    success: true,
    responseType: "confirmation",
    message,
    action, // { type, entity, recordId, fields, preview }
    metadata: meta,
  };
}

export function formatClarification(message, pendingAction, meta = {}) {
  return {
    success: true,
    responseType: "clarification",
    message,
    pendingAction,
    metadata: meta,
  };
}

export function formatError(message, meta = {}) {
  return { success: false, responseType: "error", message, metadata: meta };
}
