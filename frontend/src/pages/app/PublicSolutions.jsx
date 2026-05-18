import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Loading from "../../components/ui/Loading.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { formatDate } from "../../utils/format.js";

export default function PublicSolutions() {
  const { problemId } = useParams();
  const [problem, setProblem] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [explanation, setExplanation] = useState("");
  const [structured, setStructured] = useState(null);
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [problemRes, solutionsRes] = await Promise.all([
          api.get(`/problems/${problemId}`),
          api.get(`/submissions/public/problem/${problemId}`)
        ]);
        setProblem(problemRes.data || null);
        setSolutions(solutionsRes.data?.solutions || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load solutions");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [problemId]);

  const viewSolution = (solution) => {
    setSelected(solution);
    setExplanation("");
    setStructured(null);
  };

  const explainSolution = async () => {
    if (!selected?._id) return;
    setError("");
    setExplaining(true);
    try {
      const { data } = await api.post(`/submissions/public/${selected._id}/explain`);
      setExplanation(data.explanation || "AI response unavailable.");
      setStructured(data.structured || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate explanation");
    } finally {
      setExplaining(false);
    }
  };

  if (loading) return <Loading label="Loading solutions" />;
  if (error) return <p className="text-app-danger">{error}</p>;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-app-text">Public solutions</h2>
            <p className="mt-1 text-sm text-app-muted">
              {problem?.title || "Problem"}
            </p>
          </div>
          <Button variant="ghost">
            <Link to={`/app/problems/${problemId}`}>Back to problem</Link>
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Best accepted solutions</h3>
            <p className="text-sm text-app-muted">One best submission per user, read-only.</p>
          </div>
        </div>

        {solutions.length > 0 ? (
          <div className="mt-4 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-app-muted">
                <tr>
                  <th className="pb-2">User</th>
                  <th className="pb-2">Complexity</th>
                  <th className="pb-2">Score</th>
                  <th className="pb-2">Time</th>
                  <th className="pb-2">Memory</th>
                  <th className="pb-2">Submitted</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {solutions.map((entry) => (
                  <tr key={entry._id}>
                    <td className="py-2 text-app-text">{entry.user?.name || "Unknown"}</td>
                    <td className="py-2 text-app-muted">{entry.displayComplexity || entry.performance?.inferredComplexity || "Unknown"}</td>
                    <td className="py-2 text-app-muted">{entry.score ?? 0}</td>
                    <td className="py-2 text-app-muted">{entry.metrics?.totalExecutionTimeMs ?? "-"}ms</td>
                    <td className="py-2 text-app-muted">{entry.metrics?.maxMemoryUsedKB ?? "-"}KB</td>
                    <td className="py-2 text-app-muted">{formatDate(entry.createdAt)}</td>
                    <td className="py-2">
                      <Button size="sm" variant="secondary" onClick={() => viewSolution(entry)}>
                        View code
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState title="No submissions yet" description="No accepted submissions for this problem yet." />
          </div>
        )}
      </Card>

      {selected && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-app-text">Solution by {selected.user?.name || "User"}</h4>
              <p className="text-xs text-app-muted">Read-only view</p>
            </div>
            <Button size="sm" variant="ghost" onClick={explainSolution} disabled={explaining}>
              {explaining ? "Generating..." : "Explain this solution"}
            </Button>
          </div>
          <div className="mt-4">
            <Editor
              height="50vh"
              theme="vs-dark"
              defaultLanguage={selected.language || "python"}
              value={selected.code}
              options={{ readOnly: true, minimap: { enabled: false } }}
            />
          </div>
          {explanation && (
            <div className="mt-4 rounded-md border border-app-border bg-black/30 p-4">
              {structured?.success ? (
                <StructuredExplanation data={structured} />
              ) : (
                <pre className="whitespace-pre-wrap text-sm text-app-text">
                  {explanation}
                </pre>
              )}
            </div>
          )}
          {explaining && !explanation && (
            <p className="mt-3 text-xs text-app-muted">AI is working on the explanation...</p>
          )}
        </Card>
      )}
    </div>
  );
}

function StructuredExplanation({ data }) {
  const { summary, whyPassedOrFailed, complexity, optimizations, steps } = data;

  return (
    <div className="space-y-4">
      {summary && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Summary</h4>
          <p className="mt-2 text-sm text-app-muted">{summary}</p>
        </div>
      )}

      {whyPassedOrFailed && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Why This Code Passed/Failed</h4>
          <p className="mt-2 text-sm text-app-muted">{whyPassedOrFailed}</p>
        </div>
      )}

      {(complexity?.time || complexity?.space || complexity?.explanation) && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Time & Space Complexity</h4>
          <div className="mt-2 space-y-2">
            {complexity.time && (
              <p className="text-sm">
                <span className="font-medium text-cyan-400">Time:</span>{" "}
                <span className="text-app-muted">{complexity.time}</span>
              </p>
            )}
            {complexity.space && (
              <p className="text-sm">
                <span className="font-medium text-cyan-400">Space:</span>{" "}
                <span className="text-app-muted">{complexity.space}</span>
              </p>
            )}
            {complexity.explanation && (
              <p className="text-sm text-app-muted">{complexity.explanation}</p>
            )}
          </div>
        </div>
      )}

      {steps?.length > 0 && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">How It Works</h4>
          <div className="mt-2 space-y-2">
            {steps.map((step, index) => (
              <div key={index} className="flex gap-2">
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs text-cyan-400">
                  {step.number}
                </span>
                <div className="text-sm text-app-muted">
                  <span className="font-medium text-app-text">{step.title}</span>
                  {step.details && <span>: {step.details}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {optimizations?.length > 0 && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Optimization Suggestions</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-app-muted">
            {optimizations.map((opt, index) => (
              <li key={index}>{opt}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
