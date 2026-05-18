// backend/src/services/ai/explanation.service.js

import BaseOllamaService from "../ollama/base.service.js";
import { parseExplanationResponse, stripMarkdown } from "../../utils/aiResponseProcessor.js";

class ExplanationService extends BaseOllamaService {
  constructor() {
    super();
  }

  async explainSubmission({
    problemTitle,
    problemStatement,
    testResults,
    userCode,
    verdict,
    language
  }) {
    const prompt = this.buildPrompt({
      problemTitle,
      problemStatement,
      testResults,
      userCode,
      verdict,
      language
    });

    console.log("🦙 Sending explanation prompt to Ollama");

    const result = await this.generateCompletion(prompt);

    if (!result.success) {
      console.error("❌ OLLAMA ERROR:", result.error);
      return {
        success: false,
        explanation: result.message || "AI service is temporarily unavailable. Please try again later.",
        structured: null
      };
    }

    if (process.env.NODE_ENV !== 'production') {
      console.log("🦙 Ollama explanation completed successfully");
    }

    // Post-process the AI response into structured format
    const structured = parseExplanationResponse(result.response, { includeRaw: true });
    const cleanedExplanation = stripMarkdown(result.response || "");

    return {
      success: true,
      explanation: cleanedExplanation || "AI did not return an explanation.",
      structured
    };
  }

  buildPrompt({
    problemTitle,
    problemStatement,
    testResults,
    userCode,
    verdict,
    language
  }) {
    const testResultsJson = JSON.stringify(testResults, null, 2);
    return "You are a friendly coding tutor helping beginners understand their code.\n\n" +
      "Explain the following submission in a clean, beginner-friendly way.\n\n" +
      "STRICT RULES - FOLLOW EXACTLY:\n" +
      "1. DO NOT use any markdown symbols: NO **, NO ##, NO ###, NO __, NO *, NO backticks, NO ---\n" +
      "2. Use ONLY plain text with simple line breaks\n" +
      "3. Use plain text headers like 'Summary:' or 'Why it works:' (no # symbols)\n" +
      "4. Use simple dashes for lists like '- item' (no ** or * prefixes)\n\n" +
      "Structure your response exactly like this:\n\n" +
      "Summary: [1-2 lines about what happened - did tests pass or fail?]\n\n" +
      "Why your code passed/failed: [Explain the root cause in simple terms]\n\n" +
      "Time Complexity: [What is the Big-O? Explain simply like 'This runs through the list once, so O(n)']\n\n" +
      "Space Complexity: [What is the Big-O? Explain simply like 'We only store a few variables, so O(1)']\n\n" +
      "Optimizations: [List 2-3 suggestions, each on its own line starting with dash]\n\n" +
      "Keep explanations SHORT (under 200 words total). Use plain English. Assume the reader is a beginner.\n\n" +
      "Context:\n" +
      "Problem: " + problemTitle + "\n" +
      "Verdict: " + verdict + "\n" +
      "Test results: " + testResultsJson + "\n" +
      "Your code (" + language + "):\n" +
      userCode;
  }
}

export default new ExplanationService();
