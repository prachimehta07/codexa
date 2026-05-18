import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Loading from "../../components/ui/Loading.jsx";
import { connectSocket, getSocket } from "../../socket.js";

const starterCode = `def solve():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()`;

export default function SolvePage() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState(starterCode);
  const [verdict, setVerdict] = useState(null);
  const [status, setStatus] = useState("idle");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [runtimeError, setRuntimeError] = useState("");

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

  useEffect(() => {
    connectSocket();
    const socket = getSocket();
    if (!socket) return undefined;

    const handleStatus = (payload) => {
      if (payload?.problemId !== id) return;
      setStatus(payload.status);
      if (payload.verdict) setVerdict(payload.verdict);
    };

    socket.on("submission:status", handleStatus);
    return () => socket.off("submission:status", handleStatus);
  }, [id]);

  const handleSubmit = async () => {
    setError("");
    setVerdict(null);
    setStatus("running");
    setResults([]);
    setRejectionReason("");
    setRuntimeError("");
    try {
      const { data } = await api.post("/submissions/submit", {
        problemId: id,
        code,
        language: "python"
      });
      setVerdict(data.verdict);
      setResults(data.submission?.results || []);
      setRejectionReason(data.reason || "");
      setRuntimeError(data.submission?.errorMessage || "");
      setStatus("complete");
    } catch (err) {
      setStatus("error");
      setError(err.response?.data?.message || "Submission failed");
    }
  };

  if (loading) return <Loading label="Loading editor" />;
  if (error && !problem) return <p className="text-app-danger">{error}</p>;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{problem?.title || "Solve"}</h2>
            <p className="text-sm text-app-muted">Language: Python</p>
          </div>
          <div className="flex items-center gap-3">
            {status !== "idle" && (
              <Badge
                label={status === "complete" ? verdict || "Complete" : status}
                tone={verdict === "Accepted" ? "success" : verdict ? "danger" : "neutral"}
              />
            )}
            {problem?.isExpired ? (
              <span className="text-sm text-app-muted">Submissions closed</span>
            ) : (
              <Button onClick={handleSubmit}>Submit solution</Button>
            )}
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-app-danger">{error}</p>}
        {verdict === "Rejected" && rejectionReason && (
          <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {rejectionReason}
          </div>
        )}
        {runtimeError && verdict !== "Rejected" && (
          <div className="mt-4 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
            {runtimeError}
          </div>
        )}
      </Card>
      <Card>
        <Editor
          height="60vh"
          theme="vs-dark"
          defaultLanguage="python"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14
          }}
        />
      </Card>
      {results.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold">First failing test (visible)</h3>
          {(() => {
            const failed = results.find((item) => !item.passed && !item.isHidden);
            if (!failed) {
              return <p className="mt-3 text-sm text-app-muted">All visible tests passed.</p>;
            }
            return (
              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <p className="text-app-muted">Input</p>
                  <pre className="mt-1 whitespace-pre-wrap text-app-text">{failed.input}</pre>
                </div>
                <div>
                  <p className="text-app-muted">Expected</p>
                  <pre className="mt-1 whitespace-pre-wrap text-app-text">{failed.expectedOutput}</pre>
                </div>
                <div>
                  <p className="text-app-muted">Your output</p>
                  <pre className="mt-1 whitespace-pre-wrap text-app-text">{failed.userOutput}</pre>
                </div>
              </div>
            );
          })()}
        </Card>
      )}
    </div>
  );
}
