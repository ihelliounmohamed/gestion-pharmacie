import api from "./api.js";

export async function getStatistiques() {
  const { data } = await api.get("/statistiques");
  return data;
}
