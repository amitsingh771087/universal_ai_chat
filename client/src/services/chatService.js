import api from "./api.js";

export async function sendMessage({ message, sessionId, projectId }) {
  const { data } = await api.post("/chat", { message, sessionId, projectId });
  return data;
}

export async function fetchSessions() {
  const { data } = await api.get("/chat/sessions");
  return data.data;
}

export async function fetchSession(sessionId) {
  const { data } = await api.get(`/chat/sessions/${sessionId}`);
  return data.data;
}

export async function removeSession(sessionId) {
  const { data } = await api.delete(`/chat/sessions/${sessionId}`);
  return data;
}
