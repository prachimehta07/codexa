// src/services/performanceAnalysis.service.js
import BaseOllamaService from "./ollama/base.service.js";
import { parseExplanationResponse, stripMarkdown } from "../utils/aiResponseProcessor.js";
import staticAnalyzer from "./staticAnalyzer.service.js";
import { parseConstraints, assessComplexitySuitability } from "../utils/constraintParser.js";
import complexityRuleEngine from "./complexityRuleEngine.service.js";

class PerformanceAnalysisService extends BaseOllamaService {
  constructor() {
    super();
  }

  /**
   * Analyze a single submission
   * @param {Object} submission - MongoDB submission document
   * @param {string|null} problemConstraints - Optional constraints string from the problem
   */
  async analyzeSubmission(submission, problemConstraints = null) {
    if (!submission) throw new Error("Submission is required");

    const { code, language, metrics } = submission;

    // Parse problem constraints if provided
    let parsedConstraints = null;
    if (problemConstraints && typeof problemConstraints === "string") {
      parsedConstraints = parseConstraints(problemConstraints);
    }

    // 1. Run static analysis first (deterministic, rule-based)
    let ruleFindings = { patterns: [], riskLevel: 'low', confidence: 1.0, overrideComplexity: null, recommendations: [] };
    if (language && language.toLowerCase() === 'python') {
      ruleFindings = staticAnalyzer.analyzeCode(code);
    }

    // Build constraint info for the AI prompt
    let constraintInfo = "";
    if (parsedConstraints && parsedConstraints.isValid) {
      constraintInfo = `\nProblem constraints: ${parsedConstraints.raw}\nMax input size (n): ${parsedConstraints.maxInputSize}\n`;
    }

    const prompt = "Analyze the following " + language + " code for time and space complexity." + constraintInfo + "\n\n" +
      "Code:\n" + code + "\n\n" +
      "Observed metrics:\n" +
      "Execution time: " + (metrics?.totalExecutionTimeMs || 0) + "ms\n" +
      "Memory used: " + (metrics?.maxMemoryUsedKB || 0) + "KB\n\n" +
      "STRICT RULES:\n" +
      "1. NO markdown symbols: NO **, NO ##, NO ###, NO *, NO backticks, NO ---\n" +
      "2. Use plain text only with simple headers\n" +
      "3. Use dashes for lists\n\n" +
      "Structure exactly like this:\n\n" +
      "Time complexity: [What is the Big-O? One simple sentence]\n\n" +
      "Space complexity: [What is the Big-O? One simple sentence]\n\n" +
      "Main bottleneck: [What part is slowest, or 'None']\n\n" +
      "Suggestions: [2-3 tips, each on its own line starting with dash]\n\n" +
      "Keep it beginner-friendly and under 150 words.";

    const result = await this.generateCompletion(prompt);

    if (!result.success) {
      return {
        timeComplexity: ruleFindings.overrideComplexity || "Unknown",
        spaceComplexity: "Unknown",
        explanation: "Failed to analyze code",
        bottlenecks: [],
        optimizationSuggestions: ruleFindings.recommendations || [],
        structured: null,
        ruleFindings: ruleFindings,
        analysisConfidence: ruleFindings.confidence
      };
    }

    // 2. Parse AI response
    const structured = parseExplanationResponse(result.response);
    const cleanedExplanation = stripMarkdown(result.response || "");

    // 3. Merge static rules with AI analysis
    // If static analyzer found critical patterns, override AI complexity with rule-based complexity
    let finalTimeComplexity = structured?.complexity?.time || "See explanation";
    if (ruleFindings.overrideComplexity && ruleFindings.riskLevel === 'critical') {
      finalTimeComplexity = ruleFindings.overrideComplexity + " (critical pattern detected)";
    }

    // 4. Generate verdict using complexity rule engine with constraints
    const ruleEngineAnalysis = {
      ruleFindings,
      analysisConfidence: ruleFindings.confidence,
      warningLevel: ruleFindings.riskLevel,
      timeComplexity: finalTimeComplexity
    };

    const verdict = complexityRuleEngine.generateVerdict(
      ruleEngineAnalysis,
      submission,
      problemConstraints
    );

    // 5. Assess complexity suitability if we have constraints
    let complexitySuitability = null;
    if (parsedConstraints && parsedConstraints.isValid) {
      complexitySuitability = assessComplexitySuitability(finalTimeComplexity, parsedConstraints);
    }

    return {
      timeComplexity: finalTimeComplexity,
      spaceComplexity: structured?.complexity?.space || "See explanation",
      explanation: cleanedExplanation,
      bottlenecks: structured?.bottleneck ? [structured.bottleneck] : [],
      optimizationSuggestions: [
        ...(ruleFindings.recommendations || []),
        ...(structured?.optimizations || [])
      ],
      structured,
      ruleFindings: ruleFindings,
      analysisConfidence: ruleFindings.confidence,
      warningLevel: ruleFindings.riskLevel,  // low, medium, high, critical
      constraints: parsedConstraints,
      verdict,
      complexitySuitability
    };
  }
}
export default new PerformanceAnalysisService();
