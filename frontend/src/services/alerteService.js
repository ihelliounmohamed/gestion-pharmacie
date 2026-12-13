import api from "./api.js";

export async function getAlertes() {
  const { data } = await api.get("/alertes");
  return data;
}
