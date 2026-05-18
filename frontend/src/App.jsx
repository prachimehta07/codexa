import React, { useEffect } from "react";
import AppRoutes from "./routes.jsx";
import useAuthStore from "./store/authStore.js";
import api from "./api/axios.js";

function App() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    const loadMe = async () => {
      if (!token) return;
      if (user?.name && user?.role) return;
      try {
        const { data } = await api.get("/users/me");
        setUser(data);
      } catch (error) {
        console.error("Failed to load profile", error);
        logout();
      }
    };

    loadMe();
  }, [token, user, setUser, logout]);

  return (
    <div className="min-h-screen bg-background text-gray-100 selection:bg-primary-500/30">
      <AppRoutes />
    </div>
  );
}

export default App;
