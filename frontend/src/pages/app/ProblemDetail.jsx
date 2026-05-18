import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Loading from "../../components/ui/Loading.jsx";
import { formatDate } from "../../utils/format.js";

export default function ProblemDetail() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/problems/${id}`);
        setProblem(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load problem");
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [id]);

  if (loading) return <Loading label="Loading problem" />;
  if (error) return <p className="text-app-danger">{error}</p>;
  if (!problem) return null;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-app-text">{problem.title}</h2>
            <p className="mt-1 text-sm text-app-muted">
              {problem.difficulty} · {formatDate(problem.scheduledDate || problem.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary">
              <Link to={`/app/solutions/${problem._id}`}>Public solutions</Link>
            </Button>
            {problem.isExpired ? (
              <span className="text-sm text-app-muted">Submissions closed</span>
            ) : (
              <Button>
                <Link to={`/app/problems/${problem._id}/solve`}>Solve</Link>
              </Button>
            )}
          </div>
        </div>
        <p className="mt-6 whitespace-pre-wrap text-sm text-app-text">
          {problem.description}
        </p>
      </Card>
      <Card>
        <h3 className="text-lg font-semibold text-app-text">Constraints</h3>
        <p className="mt-3 whitespace-pre-wrap text-sm text-app-muted">
          {problem.constraints || "No constraints provided."}
        </p>
      </Card>
    </div>
  );
}
