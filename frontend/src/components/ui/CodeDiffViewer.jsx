import { useEffect, useRef, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { diffLines } from "diff";

export default function CodeDiffViewer({
  yourCode,
  theirCode,
  yourMetrics,
  theirMetrics,
  aiAnalysis,
  problemTitle,
  comparisonMeta
}) {
  const leftEditorRef = useRef(null);
  const rightEditorRef = useRef(null);

  const { diff, stats } = useMemo(() => {
    const changes = diffLines(yourCode || "", theirCode || "");
    let added = 0;
    let removed = 0;
    changes.forEach((part) => {
      if (part.added) added += part.count || 1;
      if (part.removed) removed += part.count || 1;
    });
    return {
      diff: changes,
      stats: { added, removed, total: (yourCode || "").split("\n").length }
    };
  }, [yourCode, theirCode]);

  // Build highlighted code with line numbers and markers
  const { leftLines, rightLines } = useMemo(() => {
    const left = [];
    const right = [];
    let leftLine = 1;
    let rightLine = 1;

    diff.forEach((part) => {
      const lines = part.value.split("\n");
      // Remove empty string from split if ends with newline
      if (lines[lines.length - 1] === "") lines.pop();

      lines.forEach((line) => {
        if (part.removed) {
          left.push({ number: leftLine++, content: line, type: "removed" });
        } else if (part.added) {
          right.push({ number: rightLine++, content: line, type: "added" });
        } else {
          left.push({ number: leftLine++, content: line, type: "unchanged" });
          right.push({ number: rightLine++, content: line, type: "unchanged" });
        }
      });
    });

    return { leftLines: left, rightLines: right };
  }, [diff]);

  // Synchronized scrolling
  const handleScroll = (source, target) => {
    if (source === "left" && leftEditorRef.current && target) {
      target.getEditor().setScrollTop(source.getScrollTop());
    } else if (source === "right" && rightEditorRef.current && target) {
      target.getEditor().setScrollTop(source.getScrollTop());
    }
  };

  const renderLine = (line, side) => {
    const bgClass =
      line.type === "removed"
        ? "bg-red-500/20 border-l-2 border-red-500"
        : line.type === "added"
        ? "bg-green-500/20 border-l-2 border-green-500"
        : "";

    const marker =
      line.type === "removed" ? "-" : line.type === "added" ? "+" : " ";

    return (
      <div
        key={`${side}-${line.number}`}
        className={`flex min-h-[1.6em] items-center px-2 font-mono text-xs leading-6 ${bgClass}`}
      >
        <span className="w-10 flex-shrink-0 select-none text-right pr-4 text-app-muted">
          {line.number}
        </span>
        <span
          className={`w-5 flex-shrink-0 select-none text-center ${
            line.type === "removed"
              ? "text-red-400"
              : line.type === "added"
              ? "text-green-400"
              : "text-app-muted"
          }`}
        >
          {marker}
        </span>
        <span className="whitespace-pre flex-1 overflow-x-auto">{line.content || " "}</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Metrics Comparison Bar */}
      <div className="grid grid-cols-2 gap-4 rounded-lg border border-app-border bg-app-bg p-4 sm:grid-cols-4">
        <MetricCompare
          label="Time"
          your={yourMetrics?.executionTimeMs}
          their={theirMetrics?.executionTimeMs}
          unit="ms"
          lower={yourMetrics?.executionTimeMs <= theirMetrics?.executionTimeMs}
        />
        <MetricCompare
          label="Memory"
          your={yourMetrics?.memoryUsedKB}
          their={theirMetrics?.memoryUsedKB}
          unit="KB"
          lower={yourMetrics?.memoryUsedKB <= theirMetrics?.memoryUsedKB}
        />
        <MetricCompare
          label="Score"
          your={yourMetrics?.score}
          their={theirMetrics?.score}
          unit="pts"
          higher={yourMetrics?.score >= theirMetrics?.score}
        />
        <div className="text-center">
          <p className="text-xs uppercase text-app-muted">Changes</p>
          <p className="mt-1 flex items-center justify-center gap-2 font-mono text-sm">
            <span className="text-green-400">+{stats.added}</span>
            <span className="text-red-400">-{stats.removed}</span>
          </p>
        </div>
      </div>

      {/* Side-by-Side Code Editors */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Left: Your Code */}
        <div className="overflow-hidden rounded-lg border border-app-border">
          <div className="flex items-center justify-between border-b border-app-border bg-app-bg px-4 py-2">
            <div>
              <p className="text-sm font-medium">Your Solution</p>
              <p className="text-xs text-app-muted">{leftLines.length} lines</p>
            </div>
            <span className="rounded bg-blue-500/20 px-2 py-1 text-xs text-blue-400">
              Yours
            </span>
          </div>
          <div className="max-h-[50vh] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {leftLines.map((line) => renderLine(line, "left"))}
          </div>
        </div>

        {/* Right: Top Solution */}
        <div className="overflow-hidden rounded-lg border border-app-border">
          <div className="flex items-center justify-between border-b border-app-border bg-app-bg px-4 py-2">
            <div>
              <p className="text-sm font-medium">Top Solution</p>
              <p className="text-xs text-app-muted">{rightLines.length} lines</p>
            </div>
            <span className="rounded bg-purple-500/20 px-2 py-1 text-xs text-purple-400">
              Reference
            </span>
          </div>
          <div className="max-h-[50vh] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {rightLines.map((line) => renderLine(line, "right"))}
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      {aiAnalysis && (
        <div className="rounded-lg border border-app-border bg-app-bg p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded bg-cyan-500/20 px-2 py-1 text-xs font-medium text-cyan-400">
              AI Insights
            </span>
            <span className="text-xs text-app-muted">for {problemTitle}</span>
          </div>
          <div className="mb-3 text-xs text-app-muted">
            <p>{comparisonMeta?.selectionBasis || "Reference is the best overall accepted solution (highest score, then fastest runtime, then lowest memory). If you already lead, the next best available is used."}</p>
            {comparisonMeta?.rank && comparisonMeta?.totalAccepted ? (
              <p className="mt-1">
                Your rank: {comparisonMeta.rank} of {comparisonMeta.totalAccepted} accepted solutions.
              </p>
            ) : null}
          </div>
          <StructuredComparison analysis={aiAnalysis} />
        </div>
      )}
    </div>
  );
}

function MetricCompare({ label, your, their, unit, lower, higher }) {
  const hasYour = typeof your === "number";
  const hasTheir = typeof their === "number";
  const isComparable = hasYour && hasTheir;
  const isBetter = isComparable ? (lower !== undefined ? lower : higher) : undefined;
  const yourVal = hasYour ? your.toFixed(1) : "—";
  const theirVal = hasTheir ? their.toFixed(1) : "Not recorded";

  return (
    <div className="text-center">
      <p className="text-xs uppercase text-app-muted">{label}</p>
      <div className="mt-1 flex items-center justify-center gap-1 font-mono text-sm">
        <span className={isBetter ? "text-green-400" : "text-red-400"}>{yourVal}</span>
        <span className="text-app-muted">/</span>
        <span className="text-app-muted">{theirVal}</span>
      </div>
      {isComparable && <p className="mt-1 text-xs text-app-muted">{unit}</p>}
      {isBetter !== undefined && (
        <p className={`text-xs font-medium ${isBetter ? "text-green-400" : "text-red-400"}`}>
          {isBetter ? "Better" : "Slower"}
        </p>
      )}
    </div>
  );
}

/**
 * Renders structured comparison analysis with clean UI
 */
function StructuredComparison({ analysis }) {
  const [showFull, setShowFull] = useState(false);
  // Handle both raw string and structured object
  const isStructured = analysis && typeof analysis === 'object' && (
    analysis.summary ||
    analysis.keyDifferences ||
    analysis.performanceReasoning ||
    analysis.realWorldReasoning ||
    (Array.isArray(analysis.improvements) && analysis.improvements.length > 0) ||
    analysis.learningPoint
  );

  if (!isStructured) {
    // Fallback to raw text display
    return (
      <div className="prose prose-invert prose-sm max-w-none">
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-app-text">
          {typeof analysis === 'string' ? analysis : 'No analysis available'}
        </pre>
      </div>
    );
  }

  const { summary, keyDifferences, performanceReasoning, realWorldReasoning, improvements, learningPoint, raw } = analysis;

  return (
    <div className="space-y-4">
      {/* Summary */}
      {summary && (
        <p className="text-sm font-medium text-app-text">{summary}</p>
      )}

      {/* Key Differences */}
      {keyDifferences && (
        <div>
          <h4 className="text-xs font-semibold text-cyan-400">Key Differences</h4>
          <p className="mt-1 text-sm text-app-muted">{keyDifferences}</p>
        </div>
      )}

      {/* Performance */}
      {performanceReasoning && (
        <div>
          <h4 className="text-xs font-semibold text-cyan-400">Performance</h4>
          <p className="mt-1 text-sm text-app-muted">{performanceReasoning}</p>
        </div>
      )}

      {/* Real World */}
      {realWorldReasoning && (
        <div>
          <h4 className="text-xs font-semibold text-cyan-400">Real-World</h4>
          <p className="mt-1 text-sm text-app-muted">{realWorldReasoning}</p>
        </div>
      )}

      {/* Improvements */}
      {improvements?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-cyan-400">What to Learn</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-app-muted">
            {improvements.map((imp, index) => (
              <li key={index}>{imp}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Learning Point */}
      {learningPoint && (
        <div className="rounded-md bg-purple-500/10 p-3">
          <h4 className="text-xs font-semibold text-purple-400">Learning Point</h4>
          <p className="mt-1 text-sm text-purple-200">{learningPoint}</p>
        </div>
      )}

      {(raw || typeof analysis === "string") && (
        <div>
          <button
            type="button"
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            onClick={() => setShowFull((prev) => !prev)}
          >
            {showFull ? "Hide full analysis" : "Show full analysis"}
          </button>
          {showFull && (
            <pre className="mt-2 whitespace-pre-wrap rounded-md border border-app-border bg-black/30 p-3 text-xs text-app-text">
              {raw || analysis}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
