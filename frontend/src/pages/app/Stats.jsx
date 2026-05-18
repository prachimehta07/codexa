import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import StatCard from "../../components/ui/StatCard.jsx";
import Loading from "../../components/ui/Loading.jsx";

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/stats/me");
        setStats(data);
      } catch (error) {
        console.error("Failed to load stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <Loading label="Loading stats" />;
  if (!stats) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard label="Total submissions" value={stats.totalSubmissions} />
      <StatCard label="Accepted" value={stats.acceptedSubmissions} />
      <StatCard label="Solved" value={stats.solvedProblems} />
      <StatCard label="Attempted" value={stats.attemptedProblems} />
      <StatCard label="Average score" value={stats.avgScore} />
    </div>
  );
}
