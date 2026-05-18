import { create } from "zustand";
import api from "../api/axios.js";
import { connectSocket, disconnectSocket } from "../socket.js";

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem("token"),
  refreshToken: localStorage.getItem("refreshToken"),
  user: null,
  login: async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    localStorage.setItem("refreshToken", data.refreshToken);
    set({ token: data.token, refreshToken: data.refreshToken, user: null });
    if (data.userId) {
      connectSocket(data.userId);
    }
    return data;
  },
  signup: async (name, email, password) => {
    return api.post("/auth/signup", { name, email, password });
  },
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.warn("Logout failed", error);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    disconnectSocket();
    set({ token: null, refreshToken: null, user: null });
  },
  setUser: (user) => {
    const existing = get().user;
    const userId = user?._id || existing?._id;
    if (userId) {
      connectSocket(userId);
    }
    set({ user: user ? { ...existing, ...user } : null });
  }
}));

export default useAuthStore;
