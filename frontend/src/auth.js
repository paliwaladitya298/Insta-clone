import { api, setToken } from "./api";

export function getCachedUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export function setCachedUser(user) {
  if (user) localStorage.setItem("user", JSON.stringify(user));
  else localStorage.removeItem("user");
}

export async function fetchMe() {
  const res = await api.get("/me");
  setCachedUser(res.data);
  return res.data;
}

export async function login(email, password) {
  const res = await api.post("/auth/login", { email, password });
  setToken(res.data.token);
  setCachedUser(res.data.user);
  return res.data.user;
}

export async function signup(username, email, password) {
  const res = await api.post("/auth/signup", { username, email, password });
  setToken(res.data.token);
  setCachedUser(res.data.user);
  return res.data.user;
}

export function logout() {
  setToken(null);
  setCachedUser(null);
}
