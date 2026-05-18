// backend/src/services/ollama/comparison.service.js
import BaseOllamaService from "./base.service.js";
import { parseComparisonResponse, stripMarkdown } from "../../utils/aiResponseProcessor.js";

class ComparisonService extends BaseOllamaService {
  constructor() {
    super();
  }

  /**
   * Compare two code submissions and provide AI insights
   */
  async compareCode(yourCode, theirCode, problemTitle, yourMetrics, theirMetrics) {
    const prompt = this.buildComparisonPrompt(
      yourCode,
      theirCode,
      problemTitle,
      yourMetrics,
      theirMetrics,
      false
    );

    console.log("📢 Sending comparison prompt to Ollama");
    const startTime = Date.now();

    let result = await this.generateCompletion(prompt);

    if (!result.success) {
      return {
        success: false,
        explanation: result.message,
        structured: null
      };
    }

    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    if (process.env.NODE_ENV !== 'production') {
      console.log("📢 Ollama comparison completed in", processingTime + "s");
    }

    // Post-process the AI response into structured format
    let structured = parseComparisonResponse(result.response);
    let cleanedExplanation = stripMarkdown(result.response || "");

    if (this.shouldRetry(cleanedExplanation, structured)) {
      const retryPrompt = this.buildComparisonPrompt(
        yourCode,
        theirCode,
        problemTitle,
        yourMetrics,
        theirMetrics,
        true
      );
      const retryResult = await this.generateCompletion(retryPrompt);
      if (retryResult.success && retryResult.response) {
        structured = parseComparisonResponse(retryResult.response);
        cleanedExplanation = stripMarkdown(retryResult.response || "");
      }
    }

    return {
      success: true,
      explanation: cleanedExplanation,
      processingTime: `${processingTime}s`,
      model: result.model,
      structured
    };
  }

  shouldRetry(cleanedExplanation, structured) {
    if (!cleanedExplanation) return true;
    const wordCount = cleanedExplanation.split(/\s+/).filter(Boolean).length;
    const hasSections = Boolean(
      structured?.keyDifferences ||
      structured?.performanceReasoning ||
      structured?.realWorldReasoning ||
      (structured?.improvements && structured.improvements.length > 0) ||
      structured?.learningPoint
    );
    return wordCount < 140 || !hasSections;
  }

  /**
   * Build comparison prompt for Ollama
   */
  buildComparisonPrompt(yourCode, theirCode, problemTitle, yourMetrics, theirMetrics, isRetry) {
    return "Compare these two solutions for: " + problemTitle + "\n\n" +
      "YOUR SOLUTION:\n" +
      "Score: " + yourMetrics.score + "/100\n" +
      "Time: " + yourMetrics.executionTimeMs + "ms | Memory: " + yourMetrics.memoryUsedKB + "KB\n" +
      "Complexity: " + yourMetrics.complexity + "\n\n" +
      "Code:\n" + yourCode + "\n\n" +
      "TOP SOLUTION:\n" +
      "Score: " + theirMetrics.score + "/100\n" +
      "Time: " + theirMetrics.executionTimeMs + "ms | Memory: " + theirMetrics.memoryUsedKB + "KB\n" +
      "Complexity: " + theirMetrics.complexity + "\n\n" +
      "Code:\n" + theirCode + "\n\n" +
      "STRICT RULES - FOLLOW EXACTLY:\n" +
      "1. DO NOT use any markdown: NO **, NO ##, NO ###, NO __, NO *, NO backticks, NO ---\n" +
      "2. Use ONLY plain text with simple line breaks\n" +
      "3. Use plain text headers like 'Key differences:' (no # symbols)\n" +
      "4. Use simple dashes for lists like '- item' (no ** or * prefixes)\n\n" +
      "Structure your response exactly like this:\n\n" +
      "Key differences: [What's different in the algorithms? Or say 'No major difference']\n\n" +
      "Performance: [Based on metrics and code, which is faster/why? Be specific]\n\n" +
      "Real-world: [Any readability or edge case differences worth noting?]\n\n" +
      "Improvements: [3 specific things to learn, each on its own line with dash]\n\n" +
      "Learning point: [One clear takeaway for the beginner]\n\n" +
      (isRetry
        ? "Your response was too short. Expand each section with 2-3 sentences. Minimum 180 words."
        : "Keep it practical and beginner-friendly (160-220 words). No invented code structures.");
  }
}

export default new ComparisonService();
