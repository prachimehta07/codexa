import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Loading from "../../components/ui/Loading.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import CodeDiffViewer from "../../components/ui/CodeDiffViewer.jsx";
import { formatDate } from "../../utils/format.js";

const verdictTone = (status) => {
  if (status === "Accepted") return "success";
  if (status === "Wrong Answer") return "danger";
  if (status === "TLE") return "warn";
  return "neutral";
};

export default function SubmissionDetail() {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [explaining, setExplaining] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [remaining, setRemaining] = useState(null);
  const [showDiff, setShowDiff] = useState(false);

  useEffect(() => {
    const fetchSubmission = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/submissions/${id}`);
        setSubmission(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load submission");
      } finally {
        setLoading(false);
      }
    };

    fetchSubmission();
  }, [id]);

  const [structuredExplanation, setStructuredExplanation] = useState(null);

  const handleExplain = async () => {
    setError("");
    setExplaining(true);
    try {
      const { data } = await api.post(`/submissions/${id}/explain`);
      setExplanation(data.explanation || "AI response unavailable.");
      setStructuredExplanation(data.structured || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate explanation");
    } finally {
      setExplaining(false);
    }
  };

  const parsedExplanation = parseExplanation(explanation);

  const handleCompare = async () => {
    setError("");
    setComparing(true);
    setShowDiff(false);
    try {
      const { data } = await api.post(`/comparison/compare/${id}`);
      if (data.comparison) {
        setComparisonData({
          ...data.comparison,
          theirCode: data.topSolution?.code || "",
          theirScore: data.topSolution?.score,
          theirMetrics: data.topSolution?.metrics,
          structured: data.structured || null,
          comparisonMeta: data.comparisonMeta || null
        });
        if (data.remainingComparisonCount !== undefined) {
          setRemaining(data.remainingComparisonCount);
        }
      } else {
        setComparisonData({ ...data, structured: data.structured || null, comparisonMeta: data.comparisonMeta || null });
      }
      setShowDiff(true);
    } catch (err) {
      setError(err.response?.data?.message || "Comparison failed");
    } finally {
      setComparing(false);
    }
  };


  if (loading) return <Loading label="Loading submission" />;
  if (error && !submission) return <p className="text-app-danger">{error}</p>;
  if (!submission) return null;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Submission details</h2>
            <p className="mt-1 text-sm text-app-muted">
              {formatDate(submission.createdAt)} · Language: python
            </p>
          </div>
          <Badge label={submission.status} tone={verdictTone(submission.status)} />
        </div>
        {error && <p className="mt-4 text-sm text-app-danger">{error}</p>}
        {submission.status === "Rejected" && submission.rejectionReason && (
          <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {submission.rejectionReason}
          </div>
        )}
        {submission.errorMessage && submission.status !== "Rejected" && (
          <div className="mt-4 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
            {submission.errorMessage}
          </div>
        )}
      </Card>

      <Card>
        <h3 className="text-lg font-semibold">Code</h3>
        <div className="mt-4">
          <Editor
            height="50vh"
            theme="vs-dark"
            defaultLanguage="python"
            value={submission.code}
            options={{ readOnly: true, minimap: { enabled: false } }}
          />
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleExplain} disabled={explaining}>
            {explaining ? "Generating..." : "Get AI Explanation"}
          </Button>
          {submission.status === "Accepted" && (
            <Button
              variant="ghost"
              onClick={handleCompare}
              disabled={comparing}
            >
              {comparing ? "Comparing..." : "Compare to Top"}
            </Button>
          )}
          {remaining !== null && (
            <span className="text-xs text-app-muted">Remaining comparisons today: {remaining}</span>
          )}
          {explaining && (
            <span className="text-xs text-app-muted">AI is working on your explanation...</span>
          )}
        </div>
        {explanation && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-2">
              <span className="rounded bg-cyan-500/20 px-2 py-1 text-xs font-medium text-cyan-400">
                AI Explanation
              </span>
            </div>

            {/* Use structured explanation if available */}
            {structuredExplanation?.success ? (
              <StructuredExplanation data={structuredExplanation} />
            ) : parsedExplanation?.sections?.length ? (
              <div className="space-y-4">
                {parsedExplanation.sections.map((section, index) => (
                  <div key={`${section.title}-${index}`} className="rounded-md border border-app-border bg-app-bg p-4">
                    <h4 className="text-sm font-semibold text-app-text">{section.title}</h4>
                    <div className="mt-3 space-y-3 text-sm text-app-muted">
                      {renderSectionBlocks(section.content)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-md border border-app-border bg-app-bg p-4">
                <pre className="whitespace-pre-wrap text-sm text-app-text">
                  {explanation}
                </pre>
              </div>
            )}
          </div>
        )}
      </Card>

      {showDiff && comparisonData && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Side-by-Side Comparison</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowDiff(false)}>
              Close
            </Button>
          </div>
          <CodeDiffViewer
            yourCode={submission.code}
            theirCode={comparisonData.theirCode || ""}
            yourMetrics={{
              score: submission.score,
              executionTimeMs: submission.metrics?.totalExecutionTimeMs,
              memoryUsedKB: submission.metrics?.maxMemoryUsedKB
            }}
            theirMetrics={{
              score: comparisonData.theirScore || comparisonData.compareWithSubmission?.score,
              executionTimeMs: comparisonData.theirMetrics?.totalExecutionTimeMs || comparisonData.compareWithSubmission?.metrics?.totalExecutionTimeMs,
              memoryUsedKB: comparisonData.theirMetrics?.maxMemoryUsedKB || comparisonData.compareWithSubmission?.metrics?.maxMemoryUsedKB
            }}
            aiAnalysis={comparisonData.structured || comparisonData.aiAnalysis}
            problemTitle={submission.problem?.title || "Problem"}
            comparisonMeta={comparisonData.comparisonMeta}
          />
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-semibold">Results</h3>
        {submission.results?.length ? (
          <div className="mt-4 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-app-muted">
                <tr>
                  <th className="pb-2">Input</th>
                  <th className="pb-2">Expected</th>
                  <th className="pb-2">Output</th>
                  <th className="pb-2">Passed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {submission.results.map((result, index) => (
                  <tr key={index} className={!result.passed ? "bg-red-500/10" : ""}>
                    <td className="whitespace-pre-wrap py-2">
                      {result.isHidden ? "Hidden" : result.input}
                    </td>
                    <td className="whitespace-pre-wrap py-2">
                      {result.isHidden ? "Hidden" : result.expectedOutput}
                    </td>
                    <td className="whitespace-pre-wrap py-2">
                      {result.isHidden ? "Hidden" : result.userOutput}
                    </td>
                    <td className="py-2">
                      {result.passed ? "Yes" : "No"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No results" description="Results will appear after evaluation." />
        )}
      </Card>
    </div>
  );
}

function parseExplanation(rawText) {
  if (!rawText) return null;

  let text = rawText.replace(/^\s*---\s*$/gm, "").trim();
  let title = "";

  if (text.startsWith("## ")) {
    const [firstLine, ...rest] = text.split("\n");
    title = firstLine.replace(/^##\s+/, "").trim();
    text = rest.join("\n").trim();
  }

  const headingRegex = /^###\s+(.+)$/gm;
  const matches = Array.from(text.matchAll(headingRegex));

  if (matches.length === 0) {
    return {
      title,
      sections: [{ title: "Overview", content: text }]
    };
  }

  const sections = [];
  const firstIndex = matches[0].index ?? 0;
  const intro = text.slice(0, firstIndex).trim();
  if (intro) {
    sections.push({ title: "Overview", content: intro });
  }

  matches.forEach((match, index) => {
    const sectionTitle = match[1].trim();
    const start = (match.index ?? 0) + match[0].length;
    const end = index + 1 < matches.length ? (matches[index + 1].index ?? text.length) : text.length;
    const content = text.slice(start, end).trim();
    sections.push({ title: sectionTitle, content });
  });

  return { title, sections };
}

function renderSectionBlocks(content) {
  const blocks = [];
  const fenceRegex = /(```|~~~)([\s\S]*?)\1/g;
  let lastIndex = 0;
  let match;

  while ((match = fenceRegex.exec(content)) !== null) {
    const before = content.slice(lastIndex, match.index).trim();
    if (before) blocks.push({ type: "text", value: before });
    blocks.push({ type: "code", value: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }

  const tail = content.slice(lastIndex).trim();
  if (tail) blocks.push({ type: "text", value: tail });

  return blocks.map((block, index) => {
    if (block.type === "code") {
      return (
        <pre key={`code-${index}`} className="rounded-md border border-app-border bg-black/30 p-3 text-xs text-app-text">
          {block.value}
        </pre>
      );
    }

    return (
      <div key={`text-${index}`} className="space-y-3">
        {renderTextBlock(block.value)}
      </div>
    );
  });
}

function renderTextBlock(text) {
  const lines = text.split("\n");
  const parts = [];
  let listBuffer = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    parts.push(
      <ul key={`list-${parts.length}`} className="list-disc space-y-1 pl-5 text-app-muted">
        {listBuffer.map((item, index) => (
          <li key={`item-${index}`}>{item}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }
    if (trimmed.startsWith("- ")) {
      listBuffer.push(trimmed.slice(2));
      return;
    }
    flushList();
    parts.push(
      <p key={`p-${parts.length}`} className="text-app-muted">
        {trimmed}
      </p>
    );
  });

  flushList();
  return parts;
}

/**
 * Renders structured explanation with clean UI
 */
function StructuredExplanation({ data }) {
  const { summary, whyPassedOrFailed, complexity, optimizations, steps } = data;

  return (
    <div className="space-y-4">
      {/* Summary */}
      {summary && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Summary</h4>
          <p className="mt-2 text-sm text-app-muted">{summary}</p>
        </div>
      )}

      {/* Why passed/failed */}
      {whyPassedOrFailed && (
        <div className="rounded-md border border-app-border bg-app-bg p-4">
          <h4 className="text-sm font-semibold text-app-text">Why Your Code Passed/Failed</h4>
          <p className="mt-2 text-sm text-app-muted">{whyPassedOrFailed}</p>
        </div>
      )}

      {/* Complexity */}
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

      {/* Steps */}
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

      {/* Optimizations */}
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
