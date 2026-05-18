import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";
import Badge from "../../components/ui/Badge.jsx";
import { formatDate } from "../../utils/format.js";

const verdictTone = (status) => {
  if (status === "Accepted") return "success";
  if (status === "Wrong Answer") return "danger";
  if (status === "TLE") return "warn";
  return "neutral";
};

export default function AdminSubmissions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/admin/submissions");
        setItems(data || []);
      } catch (error) {
        console.error("Failed to load submissions", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, []);

  if (loading) return <Loading label="Loading submissions" />;

  return (
    <Card>
      <h2 className="text-xl font-semibold">Submissions</h2>
      <div className="mt-6 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-app-muted">
            <tr>
              <th className="pb-2">User</th>
              <th className="pb-2">Problem</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Score</th>
              <th className="pb-2">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {items.map((item) => (
              <tr key={item._id}>
                <td className="py-3">{item.user?.name || "-"}</td>
                <td className="py-3">{item.problem?.title || "-"}</td>
                <td className="py-3">
                  <Badge label={item.status} tone={verdictTone(item.status)} />
                </td>
                <td className="py-3">{item.score ?? "-"}</td>
                <td className="py-3 text-app-muted">{formatDate(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
