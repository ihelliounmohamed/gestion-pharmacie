import api from "./api.js";

export async function getFournisseurs() {
  const { data } = await api.get("/fournisseurs");
  return data;
}
export async function createFournisseur(payload) {
  const { data } = await api.post("/fournisseurs", payload);
  return data;
}
export async function updateFournisseur(id, payload) {
  const { data } = await api.put(`/fournisseurs/${id}`, payload);
  return data;
}
export async function deleteFournisseur(id) {
  await api.delete(`/fournisseurs/${id}`);
}
