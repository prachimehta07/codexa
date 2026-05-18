import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { formatDate } from "../../utils/format.js";

export default function Archive() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArchive = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/problems/archive");
        setItems(data.data || []);
      } catch (error) {
        console.error("Failed to load archive", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArchive();
  }, []);

  if (loading) return <Loading label="Loading archive" />;

  if (!items.length) {
    return <EmptyState title="No past problems yet" description="Archive will populate after the first challenge." />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((problem) => (
        <Card key={problem._id}>
          <p className="text-xs uppercase text-app-muted">{formatDate(problem.scheduledDate || problem.createdAt)}</p>
          <h3 className="mt-2 text-lg font-semibold text-app-text">{problem.title}</h3>
          <p className="mt-1 text-sm text-app-muted">Difficulty: {problem.difficulty}</p>
          <p className="mt-4 text-sm text-app-muted">
            Submissions closed
          </p>
          <Link
            to={`/app/problems/${problem._id}`}
            className="mt-4 inline-flex text-sm text-app-accent"
          >
            View details
          </Link>
        </Card>
      ))}
    </div>
  );
}
