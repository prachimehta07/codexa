import { useEffect, useState } from "react";
import api from "../api/axios.js";
import Card from "../components/ui/Card.jsx";
import Loading from "../components/ui/Loading.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { getSocket, connectSocket } from "../socket.js";

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/leaderboard");
      setRows(data || []);
    } catch (error) {
      console.error("Failed to load leaderboard", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    connectSocket();
    const socket = getSocket();
    if (!socket) return undefined;

    socket.on("leaderboard:update", fetchLeaderboard);
    return () => socket.off("leaderboard:update", fetchLeaderboard);
  }, []);

  if (loading) return <Loading label="Loading leaderboard" />;

  if (!rows.length) {
    return <EmptyState title="No leaderboard data yet" description="Submit a solution to get ranked." />;
  }

  return (
    <Card>
      <h2 className="text-xl font-semibold">Global leaderboard</h2>
      <div className="mt-6 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-app-muted">
            <tr>
              <th className="pb-2">Rank</th>
              <th className="pb-2">User</th>
              <th className="pb-2">Total score</th>
              <th className="pb-2">Solved</th>
              <th className="pb-2">Avg time</th>
              <th className="pb-2">Avg memory</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {rows.map((row, index) => (
              <tr key={row.userId || index}>
                <td className="py-3">{row.rank || index + 1}</td>
                <td className="py-3">{row.userName || row.name || "Unknown"}</td>
                <td className="py-3">{row.totalScore ?? row.score ?? "-"}</td>
                <td className="py-3">{row.solvedProblems ?? "-"}</td>
                <td className="py-3">{row.avgExecutionTime ?? "-"} ms</td>
                <td className="py-3">{row.avgMemoryUsed ?? "-"} KB</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
