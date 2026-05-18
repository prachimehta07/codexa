import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";
import Button from "../../components/ui/Button.jsx";
import { formatDate } from "../../utils/format.js";

export default function AdminQueue() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQueue = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/admin/queue");
        setItems(data || []);
      } catch (error) {
        console.error("Failed to load queue", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this problem?")) return;
    try {
      await api.delete(`/problems/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.error("Failed to delete problem", error);
    }
  };

  if (loading) return <Loading label="Loading queue" />;

  return (
    <Card>
      <h2 className="text-xl font-semibold">Problem queue</h2>
      <div className="mt-6 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-app-muted">
            <tr>
              <th className="pb-2">Title</th>
              <th className="pb-2">Date</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Difficulty</th>
              <th className="pb-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {items.map((item) => (
              <tr key={item._id}>
                <td className="py-3">{item.title}</td>
                <td className="py-3 text-app-muted">{formatDate(item.scheduledDate)}</td>
                <td className="py-3 text-app-muted">{item.status}</td>
                <td className="py-3 text-app-muted">{item.difficulty}</td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/app/admin/problems/${item._id}/edit`}
                      className="text-sm text-app-accent"
                    >
                      Edit
                    </Link>
                    <Button variant="danger" className="px-3 py-1 text-xs" onClick={() => handleDelete(item._id)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
