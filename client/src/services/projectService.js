import api from "./api.js";

export async function fetchProjects() {
  const { data } = await api.get("/projects");
  return data.data;
}

export async function fetchProjectContext(projectId) {
  const { data } = await api.get(`/projects/${projectId}/context`);
  return data.data;
}

export async function resetDemoData() {
  const { data } = await api.post("/demo/reset");
  return data;
}

export async function fetchHealth() {
  const { data } = await api.get("/health");
  return data;
}
