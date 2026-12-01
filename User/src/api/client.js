import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 15000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("spdmc-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const setToken = (token) =>
  token
    ? localStorage.setItem("spdmc-token", token)
    : localStorage.removeItem("spdmc-token");
