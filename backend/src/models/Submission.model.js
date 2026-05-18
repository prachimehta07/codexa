//backend/src/models/Submission.model.js
import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      required: true
    },
    code: {
      type: String,
      required: true
    },
    language: {
      type: String,
      enum: ["python"],
      required: true
    },
status: {
  type: String,
  enum: [
    "Pending",
    "Accepted",
    "Wrong Answer",
    "Time Limit Exceeded",
    "Runtime Error",
    "Compilation Error",
    "Rejected" // 🔥 ADD THIS
  ],
  default: "Pending"
},

    results: [// Update results array to include memory:

  {
    input: String,
    expectedOutput: String,
    userOutput: String,
    isHidden: Boolean,
    passed: Boolean,
    executionTimeMs: Number,
    memoryUsedKB: Number  // ← ADD THIS
  }
],

    metrics: {
      totalExecutionTimeMs: {
        type: Number,
        default: 0
      },
      maxMemoryUsedKB: {    // ← ADD THIS
    type: Number,
    default: 0
  }
    },
    performance: {
  executionTimes: {
    type: {
      small: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      large: { type: Number, default: 0 }
    },
    default: {}
  },
  inferredComplexity: {
    type: String,
    enum: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)", "O(n^3)", "O(2^n)", "O(n!)", "Unknown"]
  },
  
  complexityScore: Number
},

//Add score field:
score: {              // ← ADD THIS
  type: Number,
  default: 0
},
rejectionReason: {
  type: String,
  default: null
},
errorMessage: {
  type: String,
  default: null
},
performanceAnalysis: {
  timeComplexity: { type: String },
  spaceComplexity: { type: String },
  explanation: { type: String },
  bottlenecks: [{ type: String }],
  optimizationSuggestions: [{ type: String }],
  generatedAt: { type: Date }
}


  },
  { timestamps: true }
);

export default mongoose.model("Submission", submissionSchema);


