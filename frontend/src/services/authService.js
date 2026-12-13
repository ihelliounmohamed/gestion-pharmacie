import api from "./api.js";

// Laravel endpoints (Sanctum token auth):
//   POST /api/register  -> { user, token }
//   POST /api/login     -> { user, token }
//   POST /api/logout

export async function login(email, password) {
  const { data } = await api.post("/login", { email, password });
  return data; // { user, token }
}

// Public sign-up: always creates a PHARMACIEN.
export async function register({ name, email, password }) {
  const { data } = await api.post("/register", { name, email, password });
  return data; // { user, token }
}

export async function logout() {
  try {
    await api.post("/logout");
  } catch {
    // Even if the token is already invalid, clear local session on the client.
  }
}
