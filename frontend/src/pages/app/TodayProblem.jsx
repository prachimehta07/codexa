import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Loading from "../../components/ui/Loading.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import useAuthStore from "../../store/authStore.js";

export default function TodayProblem() {
  const [problem, setProblem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/problems/today");
        setProblem(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load problem");
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, []);

  if (loading) return <Loading label="Loading today's problem" />;
  if (error) {
    const isAdmin = user?.role?.toLowerCase() === "admin";
    return (
      <Card>
        <EmptyState title="No problem scheduled for today" description={error} />
        {isAdmin && (
          <div className="mt-6 flex justify-center">
            <Button>
              <Link to="/app/admin/create-problem">Create today's problem</Link>
            </Button>
          </div>
        )}
      </Card>
    );
  }
  if (!problem) return null;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-app-text">{problem.title}</h2>
            <p className="mt-1 text-sm text-app-muted">Difficulty: {problem.difficulty}</p>
          </div>
          <Button>
            <Link to={`/app/problems/${problem._id}/solve`}>Solve</Link>
          </Button>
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
      <Card>
        <h3 className="text-lg font-semibold text-app-text">Sample test cases</h3>
        <div className="mt-4 space-y-4">
          {problem.testCases?.map((testCase, index) => (
            <div key={index} className="rounded-md border border-app-border p-4 text-sm">
              <p className="text-app-muted">Input</p>
              <pre className="mt-2 whitespace-pre-wrap text-app-text">{testCase.input}</pre>
              <p className="mt-4 text-app-muted">Output</p>
              <pre className="mt-2 whitespace-pre-wrap text-app-text">{testCase.output}</pre>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
