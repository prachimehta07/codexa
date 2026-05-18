import api from "../../api/axios.js";

export const submissionService = {
  submit: (data) => api.post("/submissions/submit", data),
  getMySubmissions: (params) => api.get("/submissions/my-submissions", { params }),
  getById: (id) => api.get(`/submissions/${id}`),
  explain: (id) => api.post(`/submissions/${id}/explain`),
  compare: (id) => api.post(`/comparison/compare/${id}`)
};
