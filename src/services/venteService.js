import api from "./api.js";

export async function getVentes() {
  const { data } = await api.get("/ventes");
  return data;
}
export async function createVente(payload) {
  const { data } = await api.post("/ventes", payload);
  return data;
}
export async function deleteVente(id) {
  await api.delete(`/ventes/${id}`);
}
