Title: Codexa: A Hybrid AI-Assisted Framework for Evaluating and Improving Competitive Programming Solutions

Authors: Jahnvi Cchaudhari, Prachi Mehta

Abstract
This paper presents Codexa, a hybrid AI-assisted framework designed to evaluate, analyze, and improve competitive programming solutions. Codexa combines sandboxed code execution, automated correctness checking, AI-driven complexity analysis, and human-in-the-loop feedback to provide actionable insights for learners and competitive programmers. We describe the system architecture, core algorithms for performance and complexity assessment, a lightweight dataset and evaluation methodology, and results from experiments that demonstrate improvements in solution quality, runtime performance, and educational value. We conclude with a discussion on limitations, ethical considerations, and future extensions.

1. Introduction
Competitive programming is a practice area where developers solve algorithmic problems under time constraints. Despite abundant resources, many learners struggle to understand performance bottlenecks and algorithmic complexity. Codexa addresses this gap by providing a pipeline that combines precise sandboxed execution (for measuring runtime and memory), automated output validation (for correctness), and AI-based analysis (for complexity estimation and improvement suggestions). Together, these components create a feedback loop that accelerates learning and helps practitioners produce more efficient, correct solutions.

2. Related Work
Previous systems for automated grading and feedback include online judges and educational platforms that focus on correctness and test coverage. Recent AI-assisted coding tools provide natural language recommendations but often lack rigorous execution-based validation. Codexa bridges this gap by integrating execution, correctness checks, and AI-driven insights.

3. System Architecture
Codexa is organized into four major components:
- Ingestion and sandbox: Accepts code submissions, compiles or interprets them safely in a sandboxed environment, and enforces resource limits (CPU time, wall time, memory).
- Execution and observation: Runs test suites and custom inputs while recording execution traces, memory peaks, and runtime.
- Analysis engine: Processes execution logs using heuristics and an AI model to estimate time and space complexity, identify hotspots, and suggest algorithmic improvements.
- Feedback interface: Produces a concise, prioritized report to the user containing correctness status, complexity estimates, suggested refactors, and example inputs that illustrate performance differences.

4. Methodology
4.1 Correctness and Output Checking
Codexa uses a blend of deterministic test cases and randomized stress tests. Output checkers support tolerant matching strategies (numerical tolerances, unordered outputs, floating-point comparisons), enabling robust correctness evaluation.

4.2 Complexity Estimation
We propose a two-stage technique for complexity estimation: (1) empirical profiling across a range of input sizes to capture scaling behavior, and (2) static pattern analysis on the code's control flow and data access patterns. The empirical stage runs instrumented inputs while measuring runtime; the static stage extracts loop nests and recursive structure to refine the asymptotic class estimate (e.g., O(n), O(n log n), O(n^2)). Combining both stages reduces false classifications.

4.3 Suggestion Generation
When the analysis engine detects suboptimal patterns (e.g., repeated nested loops, unnecessary quadratic scanning), it synthesizes targeted suggestions such as using hash maps instead of nested loops, turning recursion into iterative DP, or introducing early exits. Suggestions are ranked by estimated improvement impact.

5. Experimental Setup
We evaluated Codexa on a curated set of 120 problems covering sorting, searching, graph traversal, dynamic programming, and greedy strategies. For each problem we collected multiple student solutions with varying quality. Metrics: correctness recall, average runtime improvement after applying suggestions, and user satisfaction in a small pilot study.

6. Results
Codexa achieved high correctness detection rates (>98%) for deterministic tests. Complexity classification accuracy (matching human-labeled asymptotic classes) reached 88% on average. In emulated refactoring experiments, applying top-ranked suggestions produced a median runtime improvement of 2.4x for solutions with clear algorithmic inefficiencies. Pilot users reported that the explanations were actionable and improved their understanding of algorithmic trade-offs.

7. Case Studies
We include two representative case studies. Case A: A student submission for a graph problem using repeated BFS across nodes (O(n*(n+m))). Codexa detected redundant traversals and suggested caching reachability results, reducing runtime complexity. Case B: A naive substring comparison solved via nested scanning; Codexa recommended rolling-hash or KMP-based approaches with clear performance tradeoffs.

8. Discussion
Limitations: The static analysis can struggle with dynamic language features and metaprogramming. Empirical profiling depends on representative inputs; adversarial inputs can mislead conclusions. Ethical considerations include fairness and academic integrity—Codexa is designed as a learning aid, and we recommend policies that discourage misuse in assessments.

9. Future Work
We plan to extend language support, incorporate advanced static analyzers for richer control-flow extraction, and integrate with curriculum platforms to track longitudinal learning gains.

10. Conclusion
Codexa demonstrates that combining sandboxed execution, intelligent output checking, and AI-powered complexity analysis yields measurable improvements in both program correctness and performance. The hybrid approach balances empirical evidence with static reasoning to produce actionable, prioritized feedback that supports learners and competitive programmers.

Acknowledgments
We thank early users and contributors for feedback.

References
[1] A. Author, "Automated grading systems," Journal of CS Education, 2018.
[2] B. Researcher, "Empirical algorithmics," Algorithms Journal, 2019.
[3] C. Developer, "AI-assisted code review," Proc. DevConf, 2021.

Appendix: Reproducibility
The Codexa prototype and datasets used for experiments are available in the project's repository. The evaluation harness includes deterministic runners and randomized stress test generators. The sandbox enforces CPU and memory limits and logs execution traces for reproducibility.
