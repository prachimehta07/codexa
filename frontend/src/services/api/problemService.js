import api from "../../api/axios.js";

export const problemService = {
  getAll: (params) => api.get("/problems", { params }),
  getById: (id) => api.get(`/problems/${id}`),
  getToday: () => api.get("/problems/today"),
  getArchive: () => api.get("/problems/archive"),
  create: (data) => api.post("/problems", data),
  update: (id, data) => api.put(`/problems/${id}`, data),
  delete: (id) => api.delete(`/problems/${id}`),
  getSolvedUsers: (id) => api.get(`/problems/${id}/solved-users`)
};
