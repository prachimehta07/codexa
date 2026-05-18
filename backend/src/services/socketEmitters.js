let io = null;

export const setSocketIO = (socketIO) => {
  io = socketIO;
};

export const emitLeaderboardUpdate = (data) => {
  if (io) {
    io.emit("leaderboard:update", data);
  }
};

export const emitSubmissionStatus = (userId, statusData) => {
  if (io && userId) {
    io.to(userId).emit("submission:status", { userId, ...statusData });
  }
};
