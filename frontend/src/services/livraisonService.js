import api from "./api.js";

export async function getLivraisons() {
  const { data } = await api.get("/livraisons");
  return data;
}
export async function createLivraison(payload) {
  const { data } = await api.post("/livraisons", payload);
  return data;
}
export async function updateLivraison(id, payload) {
  const { data } = await api.put(`/livraisons/${id}`, payload);
  return data;
}
export async function deleteLivraison(id) {
  await api.delete(`/livraisons/${id}`);
}
