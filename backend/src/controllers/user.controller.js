// backend/src/controllers/user.controller.js
import User from "../models/User.model.js";
import Submission from "../models/Submission.model.js";
import Problem from "../models/Problem.model.js";
import { getISTDayKey } from "../utils/date.util.js";

// GET logged-in user's profile
export const getMe = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE logged-in user's profile
export const updateMe = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      req.body,
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ============ GET USER'S PROBLEM HISTORY ============ */
// Returns array: {date, problemId, solved, submissionId}
export const getUserHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch this user's submissions and associated problems
    const submissions = await Submission.find({ user: userId })
      .populate("problem", "title scheduledDayIST")
      .select("_id problem status createdAt")
      .sort({ createdAt: -1 });

    // Group by IST date (prefer Accepted, else latest submission for that date)
    const byDate = new Map();
    for (const sub of submissions) {
      const problem = sub.problem;
      const dateKey = problem?.scheduledDayIST || getISTDayKey(sub.createdAt);

      if (!dateKey) continue;

      const existing = byDate.get(dateKey);
      const isAccepted = sub.status === "Accepted";

      if (!existing || (isAccepted && !existing.solved)) {
        byDate.set(dateKey, {
          date: dateKey,
          problemId: problem?._id || null,
          problemTitle: problem?.title || "Unknown problem",
          solved: isAccepted,
          submissionId: sub._id,
          status: sub.status
        });
      }
    }

    const history = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));

    res.status(200).json(history);
  } catch (error) {
    console.error('[USER HISTORY ERROR]', error);  
    res.status(500).json({ message: "Failed to fetch user history" });
  }
};