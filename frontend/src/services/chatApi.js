import axios from "axios";

const api = axios.create({
  baseURL:  import.meta.env.VITE_BACKEND_URL
});
//  console.log(import.meta.env.VITE_BACKEND_URL)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getConversations = () =>
  api.get("/conversations");

export const createConversation = () =>
  api.post("/conversations");

export const getConversation = (id) =>
  api.get(`/conversations/${id}`);

export default api;