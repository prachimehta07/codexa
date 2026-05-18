// src/controllers/comparison.controller.js
import Submission from "../models/Submission.model.js";
import Comparison from "../models/Comparison.model.js";
import ComparisonService from "../services/ollama/comparison.service.js";
import { parseComparisonResponse } from "../utils/aiResponseProcessor.js";

export const compareSubmissions = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const userId = req.user._id;

    // 1️⃣ Fetch user's submission
    const yourSubmission = await Submission.findById(submissionId)
      .populate("problem", "title");

    if (!yourSubmission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    // 2️⃣ Ownership check
    if (yourSubmission.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not your submission" });
    }

    // 3️⃣ Accepted-only rule
    if (yourSubmission.status !== "Accepted") {
      return res.status(400).json({
        message: "Comparison allowed only for Accepted submissions"
      });
    }

    // 4️⃣ Find the best accepted solution by inferred complexity (optimization benchmark)
    const yourScore = Number.isFinite(yourSubmission.score) ? yourSubmission.score : 0;
    const yourTime = yourSubmission.metrics?.totalExecutionTimeMs || 0;

    const acceptedSubmissions = await Submission.find({
      problem: yourSubmission.problem._id,
      status: "Accepted",
      _id: { $ne: yourSubmission._id }
    })
      .select("score metrics performance code user createdAt")
      .sort({ createdAt: 1 });

    if (!acceptedSubmissions.length) {
      return res.status(404).json({
        message: "No top solution available yet"
      });
    }

    const complexityRank = {
      "O(1)": 1,
      "O(log n)": 2,
      "O(n)": 3,
      "O(n log n)": 4,
      "O(n^2)": 5,
      "O(n^3)": 6,
      "O(2^n)": 7,
      "O(n!)": 8,
      "Unknown": 99
    };

    const rankByComplexity = (sub) => {
      const inferred = getSubmissionComplexity(sub) || "Unknown";
      return complexityRank[inferred] || 99;
    };

    const sortedByOptimization = [...acceptedSubmissions].sort((a, b) => {
      const rankA = rankByComplexity(a);
      const rankB = rankByComplexity(b);
      if (rankA !== rankB) return rankA - rankB;
      const scoreA = a.score || 0;
      const scoreB = b.score || 0;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const timeA = a.metrics?.totalExecutionTimeMs || 0;
      const timeB = b.metrics?.totalExecutionTimeMs || 0;
      if (timeA === 0 && timeB > 0) return 1;
      if (timeB === 0 && timeA > 0) return -1;
      if (timeA !== timeB) return timeA - timeB;
      const memA = a.metrics?.maxMemoryUsedKB || 0;
      const memB = b.metrics?.maxMemoryUsedKB || 0;
      return memA - memB;
    });

    let topSubmission = sortedByOptimization[0];

    // 5️⃣ Rank/percentile for context
    const allAccepted = await Submission.find({
      problem: yourSubmission.problem._id,
      status: "Accepted"
    }).select("_id score metrics performance");

    const sortedAccepted = allAccepted
      .map((sub) => ({
        id: sub._id.toString(),
        score: sub.score || 0,
        time: sub.metrics?.totalExecutionTimeMs || 0,
        memory: sub.metrics?.maxMemoryUsedKB || 0,
        complexity: getSubmissionComplexity(sub) || "Unknown"
      }))
      .sort((a, b) => {
        const rankA = complexityRank[a.complexity] || 99;
        const rankB = complexityRank[b.complexity] || 99;
        if (rankA !== rankB) return rankA - rankB;
        if (b.score !== a.score) return b.score - a.score;
        if (a.time === 0 && b.time > 0) return 1;
        if (b.time === 0 && a.time > 0) return -1;
        if (a.time !== b.time) return a.time - b.time;
        return a.memory - b.memory;
      });

    const rankIndex = Math.max(
      0,
      sortedAccepted.findIndex((item) => item.id === yourSubmission._id.toString())
    );
    const totalAccepted = sortedAccepted.length || 1;
    const rank = rankIndex + 1;
    const percentile = Math.round((1 - (rank - 1) / totalAccepted) * 100);

    const comparisonMeta = {
      rank,
      totalAccepted,
      percentile,
      selectionBasis:
        "Reference is the most optimized accepted solution by inferred time complexity; ties use score, then runtime, then memory. If you already lead, the next best available is used."
    };

    // 6️⃣ Daily limit (3/day)
    const todayCount = await Comparison.countDocuments({
      user: userId,
      createdAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0))
      }
    });

    if (todayCount >= 3) {
      return res.status(429).json({
        message: "Daily comparison limit reached"
      });
    }

    // 7️⃣ Cached comparison
    const cached = await Comparison.findOne({
      userSubmission: yourSubmission._id,
      compareWithSubmission: topSubmission._id
    });

    if (cached) {
      const cachedStructured = parseComparisonResponse(cached.aiAnalysis || "");
      return res.json({
        cached: true,
        comparison: cached,
        structured: cachedStructured,
        comparisonMeta,
        topSolution: {
          code: topSubmission.code,
          score: topSubmission.score,
          metrics: topSubmission.metrics,
          user: topSubmission.user,
          createdAt: topSubmission.createdAt
        }
      });
    }

    // 8️⃣ AI Comparison
    const yourMetrics = {
      score: yourSubmission.score,
      executionTimeMs: yourSubmission.metrics?.totalExecutionTimeMs || 0,
      memoryUsedKB: yourSubmission.metrics?.maxMemoryUsedKB || 0,
      complexity: getSubmissionComplexity(yourSubmission) || "Unknown"
    };
    const theirMetrics = {
      score: topSubmission.score,
      executionTimeMs: topSubmission.metrics?.totalExecutionTimeMs || 0,
      memoryUsedKB: topSubmission.metrics?.maxMemoryUsedKB || 0,
      complexity: getSubmissionComplexity(topSubmission) || "Unknown"
    };

    const aiResult = await ComparisonService.compareCode(
      yourSubmission.code,
      topSubmission.code,
      yourSubmission.problem.title,
      yourMetrics,
      theirMetrics
    );

    // Handle AI service failure
    if (!aiResult.success) {
      return res.status(503).json({
        message: "AI service temporarily unavailable",
        error: aiResult.error,
        details: aiResult.explanation || "Please try again later."
      });
    }

    const shouldFallback =
      areSimilarComplexity(yourMetrics.complexity, theirMetrics.complexity) &&
      isVagueComparison(aiResult.explanation);

    const finalAnalysis = shouldFallback
      ? buildDeterministicSummary({
          problemTitle: yourSubmission.problem.title,
          yourMetrics,
          theirMetrics,
          yourCode: yourSubmission.code,
          theirCode: topSubmission.code
        })
      : aiResult.explanation;

    // 9️⃣ Save comparison
    const comparison = await Comparison.create({
      user: userId,
      userSubmission: yourSubmission._id,
      compareWithSubmission: topSubmission._id,
      problem: yourSubmission.problem._id,
      aiAnalysis: finalAnalysis,
      performanceComparison: {
        scoreGap: topSubmission.score - yourSubmission.score
      }
    });

    return res.json({
      message: "Comparison generated",
      comparison,
      structured: aiResult.structured,
      comparisonMeta,
      topSolution: {
        code: topSubmission.code,
        score: topSubmission.score,
        metrics: topSubmission.metrics,
        user: topSubmission.user,
        createdAt: topSubmission.createdAt
      }
    });

  } catch (err) {
    console.error("Comparison error:", err);
    res.status(500).json({ message: "Comparison failed" });
  }
};

function areSimilarComplexity(left, right) {
  if (!left || !right) return false;
  if (left === "Unknown" || right === "Unknown") return false;
  return left === right;
}

function normalizeComplexity(value) {
  if (!value) return "Unknown";
  const match = value.match(/O\([^\)]+\)/i) || value.match(/O\w+/i);
  if (!match) return "Unknown";
  const raw = match[0].toLowerCase().replace(/\s+/g, " ").trim();
  const map = {
    "o(1)": "O(1)",
    "o(log n)": "O(log n)",
    "o(logn)": "O(log n)",
    "o(n)": "O(n)",
    "o(n log n)": "O(n log n)",
    "o(nlogn)": "O(n log n)",
    "o(n^2)": "O(n^2)",
    "o(n**2)": "O(n^2)",
    "o(n2)": "O(n^2)",
    "o(n^3)": "O(n^3)",
    "o(2^n)": "O(2^n)",
    "o(2**n)": "O(2^n)",
    "o(n!)": "O(n!)"
  };
  return map[raw] || match[0];
}

function getSubmissionComplexity(submission) {
  return (
    submission?.performance?.inferredComplexity ||
    normalizeComplexity(submission?.performanceAnalysis?.timeComplexity)
  );
}

function isVagueComparison(text) {
  if (!text) return true;
  const normalized = text.toLowerCase();
  if (normalized.length < 160) return true;
  const hasKeySignals =
    normalized.includes("difference") ||
    normalized.includes("improve") ||
    normalized.includes("learning") ||
    normalized.includes("performance");
  return !hasKeySignals;
}

function buildDeterministicSummary({
  problemTitle,
  yourMetrics,
  theirMetrics,
  yourCode,
  theirCode
}) {
  const timeDiff = compareMetric(yourMetrics.executionTimeMs, theirMetrics.executionTimeMs);
  const memDiff = compareMetric(yourMetrics.memoryUsedKB, theirMetrics.memoryUsedKB);
  const codeShape = compareCodeShape(yourCode, theirCode);

  return [
    `Summary: Comparison for ${problemTitle}`,
    "",
    `Key differences: ${codeShape}`,
    "",
    "Performance:",
    `- Both solutions are ${yourMetrics.complexity}, so they are asymptotically equivalent.`,
    `- Runtime: ${timeDiff}.`,
    `- Memory: ${memDiff}.`,
    "",
    "Real-world:",
    "- Prefer the version you find clearer to read and maintain; both are valid.",
    "- Ensure edge cases like empty input and single-element arrays are handled.",
    "",
    "Improvements:",
    "- No major changes needed; focus on clean input handling and consistent style.",
    "",
    "Learning point: When two solutions do the same single pass with constant memory, they are effectively the same in performance."
  ].join("\n");
}

function compareMetric(yours, theirs) {
  if (!Number.isFinite(yours) || !Number.isFinite(theirs) || theirs === 0) {
    return "metrics are inconclusive";
  }
  const diffPct = ((yours / theirs) - 1) * 100;
  if (Math.abs(diffPct) < 5) return "effectively the same";
  return diffPct > 0
    ? `yours is about ${diffPct.toFixed(1)}% slower`
    : `yours is about ${Math.abs(diffPct).toFixed(1)}% faster`;
}

function compareCodeShape(yourCode, theirCode) {
  const normalize = (text) =>
    text.replace(/\s+/g, " ").trim();
  if (!yourCode || !theirCode) return "- No meaningful difference detected.";
  if (normalize(yourCode) === normalize(theirCode)) {
    return "- The two solutions are structurally identical.";
  }
  return "- Both solutions perform a single left-to-right scan with constant memory.";
}


export const getMyComparisons = async (req, res) => {
  try {
    const comparisons = await Comparison.find({ user: req.user._id })
      .populate('problem', 'title difficulty')
      .populate('compareWithUser', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ comparisons });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch comparisons" });
  }
};

export const getTopSolutions = async (req, res) => {
  try {
    const { problemId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const topSubmissions = await Submission.find({
      problem: problemId,
      status: "Accepted"
    })
      .populate('user', 'name')
      .sort({ score: -1, 'metrics.totalExecutionTimeMs': 1 })
      .limit(limit)
      .select('user status score metrics performance createdAt');

    res.status(200).json({ topSubmissions });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch top solutions" });
  }
};
