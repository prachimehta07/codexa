import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
let socket;

export const connectSocket = (userId) => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        autoConnect: true,
        reconnection: true
      });
    }

    if (socket.connected) {
      if (userId) socket.emit("auth", userId);
      resolve(socket);
    } else {
      socket.once("connect", () => {
        if (userId) socket.emit("auth", userId);
        resolve(socket);
      });
      socket.once("connect_error", (err) => {
        reject(new Error("Socket connection failed: " + err.message));
      });
    }
  });
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = undefined;
  }
};
