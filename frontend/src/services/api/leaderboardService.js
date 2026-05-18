import api from "../../api/axios.js";

export const leaderboardService = {
  getGlobal: (params) => api.get("/leaderboard", { params }),
  getByProblem: (problemId, params) => api.get(`/leaderboard/problem/${problemId}`, { params })
};
