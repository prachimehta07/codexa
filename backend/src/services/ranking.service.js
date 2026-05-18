// src/services/ranking.service.js

import Submission from "../models/Submission.model.js";
import User from "../models/User.model.js";

/**
 * Performance Score Based Leaderboard
 * Ranking priority:
 * 1. totalScore (desc)
 * 2. solvedProblems (desc)
 * 3. avgExecutionTime (asc)
 * 4. avgMemoryUsed (asc)
 */
export async function generatePerformanceScoreLeaderboard() {
  const pipeline = [
    // 1️⃣ Only accepted submissions
    {
      $match: { status: "Accepted" }
    },

    // 2️⃣ Best submission per user per problem
    {
      $group: {
        _id: {
          user: "$user",
          problem: "$problem"
        },
        bestScore: { $max: "$score" },
        bestTime: { $min: "$metrics.totalExecutionTimeMs" },
        bestMemory: { $min: "$metrics.maxMemoryUsedKB" }
      }
    },

    // 3️⃣ Aggregate per user
    {
      $group: {
        _id: "$_id.user",
        totalScore: { $sum: "$bestScore" },
        solvedProblems: { $sum: 1 },
        avgExecutionTime: { $avg: "$bestTime" },
        avgMemoryUsed: { $avg: "$bestMemory" }
      }
    },

    // 4️⃣ Sort = ranking rules
    {
      $sort: {
        totalScore: -1,
        solvedProblems: -1,
        avgExecutionTime: 1,
        avgMemoryUsed: 1
      }
    },

    // 5️⃣ Join user info in same query using $lookup
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "userInfo"
      }
    },
    {
      $unwind: {
        path: "$userInfo",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        _id: 1,
        rank: { $literal: 0 },
        name: { $ifNull: ["$userInfo.name", "Unknown"] },
        totalScore: 1,
        solvedProblems: 1,
        avgExecutionTime: { $round: [{ $ifNull: ["$avgExecutionTime", 0] }, 0] },
        avgMemoryUsed: { $round: [{ $ifNull: ["$avgMemoryUsed", 0] }, 0] }
      }
    }
  ];

  const leaderboard = await Submission.aggregate(pipeline);

  // Assign ranks after aggregation
  return leaderboard.map((entry, index) => ({
    ...entry,
    rank: index + 1,
    userId: entry._id
  }));
}
