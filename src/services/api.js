import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8002/api",
  headers: {
    Accept: "application/json",
  },
});

// Attach the stored Sanctum token to every request.
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem("pharmacie_auth");
    const token = raw ? JSON.parse(raw)?.token : null;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    /* ignore bad localStorage data */
  }
  return config;
});

// Normalize Laravel errors into `Error` objects with a readable message,
// because the UI displays `err.message`.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    let message = data?.message || "Une erreur est survenue.";

    // Laravel validation errors come as { errors: { field: ["msg"] } }.
    if (data?.errors && typeof data.errors === "object") {
      const first = Object.values(data.errors).flat()[0];
      if (first) message = first;
    }

    const err = new Error(message);
    err.status = error.response?.status;
    err.data = data;
    return Promise.reject(err);
  }
);

export default api;
