import api from "./api.js";

export async function getStock() {
  const { data } = await api.get("/stock");
  return data;
}
