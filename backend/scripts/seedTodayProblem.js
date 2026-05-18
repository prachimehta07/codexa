/**
 * seedTodayProblem.js
 *
 * Inserts (or replaces) a unique daily problem scheduled for TODAY (IST) into
 * the database.  Run with:
 *
 *   npm run seed:today
 *
 * Safe to re-run: if a problem already exists for today's IST date, the old
 * one is removed first so the fresh unique problem takes its place.
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { getISTDayKey } from "../src/utils/date.util.js";
import Problem from "../src/models/Problem.model.js";

dotenv.config();

/* ─────────────────────────────────────────────────────────────────────────── *
 *  UNIQUE DAILY PROBLEM – "Longest Alternating Parity Subarray"              *
 *  A simple scan with parity checks; distinct from common array basics.       *
 * ─────────────────────────────────────────────────────────────────────────── */
const todayIST = getISTDayKey(new Date());

const UNIQUE_PROBLEM = {
  title: `Daily Challenge ${todayIST}: Longest Alternating Parity Subarray`,
  description:
    "Given an array of integers, find the length of the longest contiguous subarray " +
    "where the parity (even/odd) alternates at every step. A single element counts as length 1.\n\n" +
    "Input format:\n" +
    "  Line 1: integer n (size of array)\n" +
    "  Line 2: n integers separated by spaces\n\n" +
    "Output format:\n" +
    "  A single integer — the maximum length of an alternating-parity subarray.\n\n" +
    "Example:\n" +
    "  Input:\n" +
    "  7\n" +
    "  1 2 3 4 5 6 7\n" +
    "  Output:\n" +
    "  7",
  difficulty: "easy",
  constraints:
    "1 ≤ n ≤ 2 * 10^5\n" +
    "0 ≤ a_i ≤ 10^9\n" +
    "Time limit: 2 s | Memory limit: 256 MB",
  testCases: [
    // ── visible ──────────────────────────────────────────────────────────
    { input: "5\n1 2 4 7 8", output: "3", isHidden: false, size: "small" },
    { input: "6\n2 4 6 8 10 12", output: "1", isHidden: false, size: "small" },
    { input: "7\n1 2 3 4 5 6 7", output: "7", isHidden: false, size: "small" },
    // ── hidden (judge) ────────────────────────────────────────────────────
    { input: "1\n9", output: "1", isHidden: true, size: "small" },
    { input: "4\n9 8 7 6", output: "4", isHidden: true, size: "small" },
    { input: "8\n1 1 2 2 3 3 4 4", output: "2", isHidden: true, size: "medium" },
    { input: "10\n0 1 0 1 0 1 0 1 0 1", output: "10", isHidden: true, size: "medium" },
    { input: "12\n5 6 7 8 10 12 14 15 17 18 20 21", output: "4", isHidden: true, size: "large" }
  ],
  scheduledDayIST: todayIST,
  scheduledDate: new Date(`${todayIST}T00:00:00+05:30`)
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Remove any existing problem for today so we get a clean slate
    const removed = await Problem.deleteOne({ scheduledDayIST: todayIST });
    if (removed.deletedCount > 0) {
      console.log(
        `🗑️  Removed previous problem scheduled for ${todayIST} IST`
      );
    }

    const problem = await Problem.create(UNIQUE_PROBLEM);

    console.log("\n🎉 Today's problem seeded successfully!");
    console.log(`   _id            : ${problem._id}`);
    console.log(`   title          : ${problem.title}`);
    console.log(`   difficulty     : ${problem.difficulty}`);
    console.log(`   scheduledDayIST: ${problem.scheduledDayIST}`);
    console.log(`   test cases     : ${problem.testCases.length} (${
      problem.testCases.filter((t) => !t.isHidden).length
    } visible, ${
      problem.testCases.filter((t) => t.isHidden).length
    } hidden)`);
    console.log("\n➡️  Now hit GET /api/problems/today to fetch it.\n");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

seed();
