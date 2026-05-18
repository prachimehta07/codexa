// backend/src/controllers/submission.controller.js

import Submission from "../models/Submission.model.js";
import Problem from "../models/Problem.model.js";
import { runPythonCode } from "../services/codeRunner.service.js";
import { checkOutput } from "../services/outputCheckers/index.js";
import { validatePythonCode } from "../services/sandbox/pythonSandbox.js";
import { wrapPythonCode } from "../utils/pythonWrapper.js";
import { calculateProblemScore } from "../utils/score.util.js";
import { getISTDayKey } from "../utils/date.util.js";
import PerformanceAnalysisService from "../services/performanceAnalysis.service.js";
import ExplanationService from "../services/ai/explanation.service.js";
import { parsePagination } from "../utils/pagination.util.js";
import crypto from "crypto";


import { emitLeaderboardUpdate, emitSubmissionStatus } from "../services/socketEmitters.js";

// --- IST helper ---
function getISTDateString() {
  const now = new Date();
  now.setUTCHours(now.getUTCHours() + 5, now.getUTCMinutes() + 30);
  return now.toISOString().slice(0, 10); // Format: 'YYYY-MM-DD'
}

/* ------------------- SUBMIT CODE ------------------- */
export const submitCode = async (req, res) => {
  try {
    const { problemId, code, language } = req.body;
    const userId = req.user.id;
    const userName = req.user.name; // for leaderboard broadcast

    if (!problemId || !code || !language) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    // === DEADLINE ENFORCEMENT ===
    const todayIST = getISTDateString();
    const scheduledDayIST = problem.scheduledDayIST ||
      (problem.scheduledDate ? getISTDayKey(problem.scheduledDate) : null);
    if (!scheduledDayIST || todayIST !== scheduledDayIST) {
      return res.status(403).json({ message: "You can only submit today's problem." });
    }

    // 1. Notify status: "running"
    emitSubmissionStatus(userId, { status: "running", problemId });

    const submission = await Submission.create({
      user: userId,
      problem: problemId,
      code,
      language,
      status: "Pending",
      results: []
    });

    let finalVerdict = "Accepted";
    let totalExecutionTime = 0;
    let maxMemoryUsed = 0;

    // Pre-validate raw user code in parallel (avoid wrapper introducing blocked calls)
    const validations = await Promise.all(
      problem.testCases.map(() => validatePythonCode(code))
    );

    // Check for rejection first
    const firstRejected = validations.findIndex(v => !v.allowed);
    if (firstRejected !== -1) {
      const block = validations[firstRejected];
      const verdict = block.kind || "Rejected";
      console.log("[SANDBOX] rejected:", block.reason);
      submission.status = verdict;
      if (verdict === "Compilation Error") {
        submission.errorMessage = block.reason;
      } else {
        submission.rejectionReason = block.reason;
      }
      await submission.save();
      emitSubmissionStatus(userId, { status: "complete", verdict, problemId });
      return res.status(200).json({
        verdict,
        reason: block.reason,
        submissionId: submission._id
      });
    }

    // Execute all test cases in parallel (wrapPythonCode already called in runPythonCode)
    const executions = await Promise.all(
      problem.testCases.map(tc => runPythonCode(code, tc.input))
    );

    // Check for no output (common mistake: solve() defined but not called)
    const noOutputDetected = executions.some(ex => ex.output === "" && ex.verdict === "OK");
    if (noOutputDetected) {
      submission.status = "Rejected";
      submission.rejectionReason = "No output produced. Make sure your code prints the answer using print().";
      await submission.save();
      emitSubmissionStatus(userId, { status: "complete", verdict: "Rejected", problemId });
      return res.status(200).json({
        verdict: "Rejected",
        reason: "No output produced. Make sure your code prints the answer using print().",
        submissionId: submission._id
      });
    }

    // Process results
    for (let i = 0; i < problem.testCases.length; i++) {
      const testCase = problem.testCases[i];
      const execution = executions[i];

      if (execution.verdict !== "OK") {
        finalVerdict = execution.verdict;
        submission.errorMessage = execution.output || "Execution error";
        break;
      }

      totalExecutionTime += execution.executionTimeMs;
      maxMemoryUsed = Math.max(maxMemoryUsed, execution.memoryUsedKB);

      const passed = checkOutput(
        execution.output,
        testCase.output,
        problem.outputMeta || {}
      );

      submission.results.push({
        input: testCase.input,
        expectedOutput: testCase.output,
        userOutput: execution.output,
        isHidden: testCase.isHidden,
        passed,
        executionTimeMs: execution.executionTimeMs,
        memoryUsedKB: execution.memoryUsedKB
      });

      if (!passed) finalVerdict = "Wrong Answer";
    }

    // Save metrics
    submission.metrics = {
      totalExecutionTimeMs: totalExecutionTime,
      maxMemoryUsedKB: maxMemoryUsed
    };

    // 2. Notify status: "ai_analysing"
    emitSubmissionStatus(userId, { status: "ai_analysing", problemId });

    // Scoring and AI analysis if Accepted
    if (finalVerdict === "Accepted") {
      const problemDifficulty = problem.difficulty;
      // Fetch best benchmarks
      const bestSubmission = await Submission.findOne({
        problem: problemId,
        status: "Accepted"
      })
        .sort({
          "metrics.totalExecutionTimeMs": 1,
          "metrics.maxMemoryUsedKB": 1
        })
        .select("metrics.totalExecutionTimeMs metrics.maxMemoryUsedKB");

      const bestTime = bestSubmission?.metrics?.totalExecutionTimeMs || totalExecutionTime;
      const bestMemory = bestSubmission?.metrics?.maxMemoryUsedKB || maxMemoryUsed;

      const score = calculateProblemScore({
        verdict: finalVerdict,
        userTime: totalExecutionTime,
        bestTime,
        userMemory: maxMemoryUsed,
        bestMemory,
        difficulty: problemDifficulty
      });

      submission.score = Number.isFinite(score) ? score : 0;

      // Performance analysis via AI (pass problem constraints for verdict generation)
      const analysis = await PerformanceAnalysisService.analyzeSubmission(submission, problem.constraints);
      submission.performanceAnalysis = {
        ...analysis,
        generatedAt: new Date()
      };

      const inferred = normalizeComplexity(
        analysis?.timeComplexity || analysis?.structured?.complexity?.time
      );
      if (!submission.performance) {
        submission.performance = {};
      }
      if (!submission.performance.executionTimes) {
        submission.performance.executionTimes = {};
      }
      submission.performance.inferredComplexity = inferred;
    }

    submission.status = finalVerdict;
    await submission.save();

    // 3. Notify status: "complete"
    emitSubmissionStatus(userId, { status: "complete", verdict: finalVerdict, problemId });

    // 4. Update leaderboard if accepted
    if (finalVerdict === "Accepted") {
      emitLeaderboardUpdate({
        problemId,
        userId,
        score: submission.score,
        time: totalExecutionTime,
        userName
      });
    }

    return res.status(200).json({
      verdict: finalVerdict,
      submission
    });
  } catch (error) {
    console.error("Submission error:", error);
    const errorId = crypto.randomUUID();
    emitSubmissionStatus(req.user?.id, { status: "error", problemId: req.body.problemId });
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      errorId,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack })
    });
  }
};

/* ------------------- EXPLAIN SUBMISSION ------------------- */
export const explainSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findById(id).populate("problem");
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });

    // 🚨 Ownership check
    if (submission.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    // Call AI explanation service
    const aiResult = await ExplanationService.explainSubmission({
      problemTitle: submission.problem.title,
      problemStatement: submission.problem.statement || submission.problem.description,
      testResults: submission.results,
      userCode: submission.code,
      verdict: submission.status,
      language: submission.language
    });

    // Handle AI service failure
    if (!aiResult.success) {
      return res.status(503).json({
        success: false,
        message: "AI explanation unavailable",
        error: aiResult.error,
        details: aiResult.explanation || "Please try again later."
      });
    }

    return res.status(200).json({
      success: true,
      explanation: aiResult.explanation,
      structured: aiResult.structured
    });
  } catch (error) {
    console.error("❌ EXPLAIN ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to generate explanation" });
  }
};

/* ------------------- GET MY SUBMISSIONS ------------------- */
export const getMySubmissions = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20);

    const [submissions, total] = await Promise.all([
      Submission.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Submission.countDocuments({ user: req.user.id })
    ]);

    res.status(200).json({
      data: submissions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch submissions" });
  }
};

/* ------------------- GET SUBMISSION BY ID ------------------- */
export const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    // 🚨 Ownership check
    if (submission.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(submission);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch submission" });
  }
};





// POST /api/submissions/compare
export const compareSubmissions = async (req, res) => {
  try {
    const { submissionId1, submissionId2 } = req.body;
    if (!submissionId1 || !submissionId2) {
      return res.status(400).json({
        success: false,
        message: "Both submissionId1 and submissionId2 are required."
      });
    }

    // Fetch both submissions in parallel
    const [sub1, sub2] = await Promise.all([
      Submission.findById(submissionId1),
      Submission.findById(submissionId2)
    ]);

    if (!sub1 || !sub2) {
      return res.status(404).json({
        success: false,
        message: "One or both submissions not found."
      });
    }

    // Decide which is more optimized
    // Example separation: submission1 = the user's, submission2 = reference/top solution; you can adapt logic as needed
    const feedback = generateOptimizationFeedback(sub1, sub2);

    return res.json({
      success: true,
      submission1: sub1,
      submission2: sub2,
      feedback // <-- Actionable advice field!
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

function sanitizeTestResults(results = []) {
  return results.map((result) => {
    if (!result.isHidden) return result;
    return {
      ...result,
      input: "Hidden",
      expectedOutput: "Hidden",
      userOutput: "Hidden"
    };
  });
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

/* ------------------- GET PUBLIC SUBMISSION BY ID ------------------- */
export const getPublicSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate("user", "name")
      .populate("problem", "title");
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    const response = {
      _id: submission._id,
      user: submission.user,
      problem: submission.problem,
      code: submission.code,
      language: submission.language,
      status: submission.status,
      score: submission.score,
      metrics: submission.metrics,
      performance: submission.performance,
      createdAt: submission.createdAt,
      results: sanitizeTestResults(submission.results || [])
    };

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch submission" });
  }
};

/* ------------------- EXPLAIN PUBLIC SUBMISSION ------------------- */
export const explainPublicSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findById(id).populate("problem");
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });

    const aiResult = await ExplanationService.explainSubmission({
      problemTitle: submission.problem.title,
      problemStatement: submission.problem.statement || submission.problem.description,
      testResults: sanitizeTestResults(submission.results || []),
      userCode: submission.code,
      verdict: submission.status,
      language: submission.language
    });

    if (!aiResult.success) {
      return res.status(503).json({
        success: false,
        message: "AI explanation unavailable",
        error: aiResult.error,
        details: aiResult.explanation || "Please try again later."
      });
    }

    return res.status(200).json({
      success: true,
      explanation: aiResult.explanation,
      structured: aiResult.structured
    });
  } catch (error) {
    console.error("❌ EXPLAIN PUBLIC ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to generate explanation" });
  }
};

/* ------------------- GET PUBLIC SOLUTIONS FOR PROBLEM ------------------- */
export const getPublicSolutionsForProblem = async (req, res) => {
  try {
    const { problemId } = req.params;

    const submissions = await Submission.find({
      problem: problemId,
      status: "Accepted"
    })
      .populate("user", "name")
      .select("user code language score metrics performance performanceAnalysis createdAt")
      .sort({ createdAt: 1 });

    if (!submissions.length) {
      return res.status(200).json({ solutions: [] });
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

    const isBetter = (candidate, current) => {
      if (!current) return true;
      const rankA = complexityRank[getSubmissionComplexity(candidate) || "Unknown"] || 99;
      const rankB = complexityRank[getSubmissionComplexity(current) || "Unknown"] || 99;
      if (rankA !== rankB) return rankA < rankB;

      const scoreA = candidate.score || 0;
      const scoreB = current.score || 0;
      if (scoreA !== scoreB) return scoreA > scoreB;

      const timeA = candidate.metrics?.totalExecutionTimeMs || 0;
      const timeB = current.metrics?.totalExecutionTimeMs || 0;
      if (timeA === 0 && timeB > 0) return false;
      if (timeB === 0 && timeA > 0) return true;
      if (timeA !== timeB) return timeA < timeB;

      const memA = candidate.metrics?.maxMemoryUsedKB || 0;
      const memB = current.metrics?.maxMemoryUsedKB || 0;
      return memA < memB;
    };

    const bestByUser = new Map();
    submissions.forEach((submission) => {
      const userId = submission.user?._id?.toString() || "unknown";
      const current = bestByUser.get(userId);
      if (isBetter(submission, current)) {
        bestByUser.set(userId, submission);
      }
    });

    const solutions = Array.from(bestByUser.values()).sort((a, b) => {
      const rankA = complexityRank[getSubmissionComplexity(a) || "Unknown"] || 99;
      const rankB = complexityRank[getSubmissionComplexity(b) || "Unknown"] || 99;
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

    const response = solutions.map((solution) => ({
      ...solution.toObject(),
      displayComplexity: getSubmissionComplexity(solution) || "Unknown"
    }));

    return res.status(200).json({ solutions: response });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch public solutions" });
  }
};