/**
 * AI Response Post-Processor
 *
 * Converts raw AI markdown responses into clean, structured JSON
 * that's easy to render in the UI.
 *
 * @module aiResponseProcessor
 */

/**
 * Strips ALL markdown symbols and cleans text completely
 * @param {string} text - Raw text with markdown
 * @returns {string} Cleaned text
 */
export function stripMarkdown(text) {
  if (!text) return "";

  let cleaned = text;

  // Remove ALL headers (##, ###, ####, #####, ######)
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, "");

  // Remove bold (**text** or __text__) - capture and preserve content
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, "$1");
  cleaned = cleaned.replace(/__(.+?)__/g, "$1");

  // Remove italic (*text* or _text_) - but be careful with list items
  cleaned = cleaned.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "$1");
  cleaned = cleaned.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, "$1");

  // Remove inline code backticks
  cleaned = cleaned.replace(/`([^`]+)`/g, "$1");

  // Remove code fences (``` or ~~~)
  cleaned = cleaned.replace(/^```[\s\S]*?^```/gm, "");
  cleaned = cleaned.replace(/^~~~[\s\S]*?^~~~/gm, "");
  cleaned = cleaned.replace(/```[\s\S]*?```/g, "");
  cleaned = cleaned.replace(/~~~[\s\S]*?~~~/g, "");

  // Remove horizontal rules
  cleaned = cleaned.replace(/^---+$/gm, "");
  cleaned = cleaned.replace(/^\*\*\*+$/gm, "");

  // Remove any remaining ** symbols that weren't captured
  cleaned = cleaned.replace(/\*\*/g, "");

  // Remove bullet markers at start of lines (- , * , 1. )
  // Keep actual bullet content but clean the markers
  cleaned = cleaned.replace(/^[\s]*[-*•]\s+/gm, "");
  cleaned = cleaned.replace(/^[\s]*\d+\.\s+/gm, "");

  // Clean up extra whitespace
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  cleaned = cleaned.replace(/[ \t]+\n/g, "\n");
  cleaned = cleaned.trim();

  return cleaned;
}

function normalizeLine(line) {
  return stripMarkdown(line || "").replace(/\s+/g, " ").trim();
}

function splitIntoSections(rawText, headerMap) {
  const sections = {};
  let currentKey = "other";
  const buffer = [];

  const lines = stripMarkdown(rawText).split("\n");

  const flush = () => {
    if (buffer.length > 0) {
      sections[currentKey] = buffer.join("\n").trim();
      buffer.length = 0;
    }
  };

  lines.forEach((line) => {
    const normalized = normalizeLine(line);
    const headerMatch = normalized.match(/^([A-Za-z\s\-/]+):\s*(.*)$/);
    if (headerMatch) {
      const header = headerMatch[1].toLowerCase();
      const mapped = headerMap[header];
      if (mapped) {
        flush();
        currentKey = mapped;
        if (headerMatch[2]) {
          buffer.push(headerMatch[2]);
        }
        return;
      }
    }

    if (normalized) {
      buffer.push(line);
    }
  });

  flush();
  return sections;
}

function extractBullets(text) {
  if (!text) return [];
  const lines = stripMarkdown(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const bullets = lines
    .filter((line) => line.startsWith("-") || line.startsWith("*") || line.startsWith("•"))
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);

  if (bullets.length) return bullets;

  // Fallback: split by semicolon or period for simple lists
  const joined = lines.join(" ").trim();
  if (!joined) return [];
  return joined
    .split(/\s*;\s*|\.\s+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Extracts a summary (first 1-2 lines) from text
 * @param {string} text - Raw text
 * @returns {string} Summary text
 */
function extractSummary(text) {
  if (!text) return "";

  const lines = text.split("\n").filter(line => line.trim());
  const firstMeaningfulLine = lines.find(line =>
    line.trim().length > 10 && !line.startsWith("#")
  );

  if (!firstMeaningfulLine) return "";

  // Take first 50 chars or less if line is short
  const summary = firstMeaningfulLine.trim();
  return summary.length > 80 ? summary.substring(0, 80) + "..." : summary;
}

/**
 * Parses explanation response into structured format
 * @param {string} rawResponse - Raw AI response
 * @param {object} options - Parsing options
 * @returns {object} Structured explanation
 */
export function parseExplanationResponse(rawResponse, options = {}) {
  const { includeRaw = false } = options;

  if (!rawResponse) {
    return {
      success: false,
      summary: "",
      whyPassedOrFailed: "",
      complexity: { time: "", space: "", explanation: "" },
      optimizations: [],
      raw: includeRaw ? rawResponse : undefined
    };
  }

  const headerMap = {
    "summary": "summary",
    "why your code passed/failed": "whyPassedOrFailed",
    "why your code passed": "whyPassedOrFailed",
    "why your code failed": "whyPassedOrFailed",
    "why it works": "whyPassedOrFailed",
    "why it failed": "whyPassedOrFailed",
    "time complexity": "timeComplexity",
    "space complexity": "spaceComplexity",
    "optimizations": "optimizations",
    "suggestions": "optimizations",
    "main bottleneck": "bottleneck",
    "how it works": "steps"
  };

  const sections = splitIntoSections(rawResponse, headerMap);

  // Extract complexity info
  const timeLine = sections.timeComplexity || "";
  const spaceLine = sections.spaceComplexity || "";
  const complexityExplanation = [timeLine, spaceLine].filter(Boolean).join("\n");

  const timeMatch = timeLine.match(/O\([^\)]+\)/i) || timeLine.match(/O\w+/i);
  const spaceMatch = spaceLine.match(/O\([^\)]+\)/i) || spaceLine.match(/O\w+/i);

  const optimizationLines = extractBullets(sections.optimizations || "");

  return {
    success: true,
    summary: stripMarkdown(sections.summary || extractSummary(rawResponse)),
    whyPassedOrFailed: stripMarkdown(sections.whyPassedOrFailed || ""),
    complexity: {
      time: timeMatch ? timeMatch[0].trim() : stripMarkdown(timeLine),
      space: spaceMatch ? spaceMatch[0].trim() : stripMarkdown(spaceLine),
      explanation: stripMarkdown(complexityExplanation)
    },
    steps: sections.steps ? parseSteps(sections.steps) : [],
    optimizations: optimizationLines.length > 0 ? optimizationLines : [],
    bottleneck: stripMarkdown(sections.bottleneck || ""),
    raw: includeRaw ? stripMarkdown(rawResponse) : undefined
  };
}

/**
 * Parses step-by-step explanations
 * @param {string} stepsText - Raw steps text
 * @returns {array} Array of step objects
 */
function parseSteps(stepsText) {
  const steps = [];
  const stepPattern = /step\s*(\d+)[\s—–-]*\s*(.+?)(?=\n|$)/gi;
  let match;

  while ((match = stepPattern.exec(stepsText)) !== null) {
    steps.push({
      number: match[1],
      title: stripMarkdown(match[2].trim()),
      details: ""
    });
  }

  // If no numbered steps found, try paragraph approach
  if (steps.length === 0) {
    const paragraphs = stepsText.split(/\n\n+/).filter(p => p.trim());
    paragraphs.forEach((para, index) => {
      const lines = para.split("\n");
      const title = lines[0]?.replace(/^[-*]\s*/, "").trim() || `Step ${index + 1}`;
      steps.push({
        number: index + 1,
        title: stripMarkdown(title),
        details: stripMarkdown(lines.slice(1).join("\n"))
      });
    });
  }

  return steps.slice(0, 5); // Limit to 5 steps max
}

/**
 * Parses comparison response into structured format
 * @param {string} rawResponse - Raw AI comparison response
 * @returns {object} Structured comparison
 */
export function parseComparisonResponse(rawResponse) {
  if (!rawResponse) {
    return {
      success: false,
      summary: "",
      keyDifferences: "",
      performanceReasoning: "",
      realWorldReasoning: "",
      improvements: [],
      learningPoint: "",
      raw: rawResponse
    };
  }

  const headerMap = {
    "summary": "summary",
    "key differences": "keyDifferences",
    "performance": "performanceReasoning",
    "real-world": "realWorldReasoning",
    "real world": "realWorldReasoning",
    "improvements": "improvements",
    "learning point": "learningPoint"
  };

  const sections = splitIntoSections(rawResponse, headerMap);

  return {
    success: true,
    summary: stripMarkdown(sections.summary || extractSummary(rawResponse)),
    keyDifferences: stripMarkdown(sections.keyDifferences || ""),
    performanceReasoning: stripMarkdown(sections.performanceReasoning || ""),
    realWorldReasoning: stripMarkdown(sections.realWorldReasoning || ""),
    improvements: extractBullets(sections.improvements),
    learningPoint: stripMarkdown(sections.learningPoint || ""),
    raw: stripMarkdown(rawResponse)
  };
}

/**
 * Generates a clean explanation response directly (for when AI fails or for simple cases)
 * @param {object} data - Submission data
 * @returns {object} Clean explanation object
 */
export function generateCleanExplanation(data) {
  const { verdict, testResults, code, problemTitle } = data;

  const passed = verdict === "Accepted";
  const totalTests = testResults?.length || 0;
  const passedTests = testResults?.filter(t => t.passed).length || 0;

  let whyPassedOrFailed = "";
  if (passed) {
    whyPassedOrFailed = `Your solution correctly handles all ${totalTests} test cases. The logic produces the expected output for each input.`;
  } else {
    const failedTest = testResults?.find(t => !t.passed);
    if (failedTest) {
      whyPassedOrFailed = `Test case ${testResults.indexOf(failedTest) + 1} failed. Expected: ${failedTest.expectedOutput}, Got: ${failedTest.userOutput}`;
    } else {
      whyPassedOrFailed = "Some test cases failed. Check your logic against the expected outputs.";
    }
  }

  return {
    success: true,
    summary: passed
      ? `✓ Accepted: ${passedTests}/${totalTests} tests passed`
      : `✗ Failed: ${passedTests}/${totalTests} tests passed`,
    whyPassedOrFailed,
    complexity: {
      time: "See analysis",
      space: "See analysis",
      explanation: "Run performance analysis to see complexity details."
    },
    optimizations: [],
    steps: []
  };
}