import api from "../../api/axios.js";

export const authService = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  signup: (data) => api.post("/auth/signup", data),
  logout: () => api.post("/auth/logout"),
  refresh: (refreshToken) => api.post("/auth/refresh", { refreshToken }),
  me: () => api.get("/auth/me")
};
