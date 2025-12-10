const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || "";

export const getToken = () => localStorage.getItem("token") || "";
export const setToken = (t) => (t ? localStorage.setItem("token", t) : localStorage.removeItem("token"));

export async function apiFetch(path, { method = "GET", body, auth = true, headers = {} } = {}) {
  const h = { ...headers };
  const token = getToken();
  if (auth && token) h["Authorization"] = `Bearer ${token}`;
  if (ADMIN_TOKEN) h["x-admin-token"] = ADMIN_TOKEN;

  let finalBody = body;
  if (body && !(body instanceof FormData)) {
    h["Content-Type"] = "application/json";
    finalBody = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, { method, headers: h, body: finalBody });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json") ? res.json() : res.text();
}

// Auth convenience
export const login = (email, password) =>
  apiFetch("/auth/login", { method: "POST", body: { email, password }, auth: false });

export const registerUser = (name, email, password) =>
  apiFetch("/auth/register", { method: "POST", body: { name, email, password }, auth: false });