import { NavLink, Outlet, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore.js";

const navItems = [
  { label: "Today", to: "/app/today" },
  { label: "Archive", to: "/app/archive" },
  { label: "Submissions", to: "/app/submissions" },
  { label: "Stats", to: "/app/stats" },
  { label: "History", to: "/app/history" },
  { label: "Profile", to: "/app/profile" }
];

export default function MainLayout() {
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const adminItems = [
    { label: "Admin", to: "/app/admin" },
    { label: "Queue", to: "/app/admin/queue" },
    { label: "Users", to: "/app/admin/users" },
    { label: "Submissions", to: "/app/admin/submissions" },
    { label: "Create", to: "/app/admin/create-problem" }
  ];
  const isAdmin = user?.role?.toLowerCase() === "admin";

  return (
    <div className="min-h-screen bg-app-bg">
      <header className="border-b border-app-border bg-app-card/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-lg font-semibold">Codexa</p>
            <p className="text-xs text-app-muted">AI-powered daily coding</p>
          </div>
          <nav className="flex flex-wrap items-center gap-4 text-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? "text-app-accent"
                    : "text-app-muted hover:text-app-text"
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/leaderboard"
              className={({ isActive }) =>
                isActive ? "text-app-accent" : "text-app-muted hover:text-app-text"
              }
            >
              Leaderboard
            </NavLink>
            {isAdmin &&
              adminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive
                      ? "text-app-accent"
                      : "text-app-muted hover:text-app-text"
                  }
                >
                  {item.label}
                </NavLink>
              ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-xs text-app-muted">{user?.name || ""}</span>
            <button
              onClick={handleLogout}
              className="rounded-md border border-app-border px-3 py-1 text-xs text-app-text hover:bg-app-card"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
