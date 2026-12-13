import api from "./api.js";

// Laravel endpoints (pharmacien only, auth:sanctum):
//   GET    /api/assistants
//   POST   /api/assistants
//   PUT    /api/assistants/{id}
//   PATCH  /api/assistants/{id}/active

export async function getAssistants() {
  const { data } = await api.get("/assistants");
  return data;
}

export async function createAssistant({ name, email, password }) {
  const { data } = await api.post("/assistants", { name, email, password });
  return data;
}

// password is optional: leave it empty to keep the current one
export async function updateAssistant(id, { name, email, password }) {
  const payload = { name, email };
  if (password) payload.password = password;
  const { data } = await api.put(`/assistants/${id}`, payload);
  return data;
}

export async function setAssistantActive(id, isActive) {
  const { data } = await api.patch(`/assistants/${id}/active`, { is_active: isActive });
  return data;
}

export async function deleteAssistant(id) {
  await api.delete(`/assistants/${id}`);
}
