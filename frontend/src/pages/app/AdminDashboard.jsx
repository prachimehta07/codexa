import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import { Link } from "react-router-dom";
import StatCard from "../../components/ui/StatCard.jsx";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/admin/stats");
        setStats(data.data);
      } catch (error) {
        console.error("Failed to load admin stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <Loading label="Loading admin stats" />;
  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Users" value={stats.totalUsers} />
        <StatCard label="Problems" value={stats.totalProblems} />
        <StatCard label="Submissions" value={stats.totalSubmissions} />
        <StatCard label="Today's submissions" value={stats.todaySubmissions} />
        <StatCard label="Queue" value={stats.problemsInQueue} />
      </div>
      <Card>
        <h3 className="text-lg font-semibold">Admin actions</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link className="text-app-accent" to="/app/admin/create-problem">
            <div className="rounded-md border border-app-border bg-app-card/40 px-4 py-3 text-sm hover:bg-app-card">
              Create problem
            </div>
          </Link>
          <Link className="text-app-accent" to="/app/admin/queue">
            <div className="rounded-md border border-app-border bg-app-card/40 px-4 py-3 text-sm hover:bg-app-card">
              Problem queue
            </div>
          </Link>
          <Link className="text-app-accent" to="/app/admin/users">
            <div className="rounded-md border border-app-border bg-app-card/40 px-4 py-3 text-sm hover:bg-app-card">
              Manage users
            </div>
          </Link>
          <Link className="text-app-accent" to="/app/admin/submissions">
            <div className="rounded-md border border-app-border bg-app-card/40 px-4 py-3 text-sm hover:bg-app-card">
              View submissions
            </div>
          </Link>
        </div>
      </Card>
    </div>
  );
}
