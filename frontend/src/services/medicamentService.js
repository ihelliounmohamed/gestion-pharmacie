import api from "./api.js";

export async function getMedicaments() {
  const { data } = await api.get("/medicaments");
  return data;
}
export async function createMedicament(payload) {
  const { data } = await api.post("/medicaments", payload);
  return data;
}
export async function updateMedicament(id, payload) {
  const { data } = await api.put(`/medicaments/${id}`, payload);
  return data;
}
export async function deleteMedicament(id) {
  await api.delete(`/medicaments/${id}`);
}
