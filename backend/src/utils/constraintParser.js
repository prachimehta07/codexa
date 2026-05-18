/**
 * Constraint Parser Utility
 * Parses problem constraint strings into structured data for verdict generation
 */

/**
 * Parse a constraints string into structured data
 * @param {string|null} constraints - The constraints string from the problem (e.g., "1 <= n <= 10^5")
 * @returns {Object} Parsed constraints with maxInputSize, minInputSize, and raw values
 */
export function parseConstraints(constraints) {
  const result = {
    raw: constraints || "",
    maxInputSize: null,
    minInputSize: null,
    constraintsList: [],
    isValid: false,
    error: null
  };

  if (!constraints || typeof constraints !== "string") {
    result.error = "No constraints provided or invalid type";
    return result;
  }

  try {
    // Clean up the constraints string
    const cleaned = constraints.trim();

    if (!cleaned) {
      result.error = "Empty constraints string";
      return result;
    }

    result.isValid = true;

    // Parse individual constraints (e.g., "1 <= n <= 10^5", "2 <= arr[i] <= 1000")
    // Match patterns like: number <= variable <= number or number <= number
    const constraintRegex = /(\d+(?:\.\d+)?)\s*<=\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*<=\s*(\d+(?:\.\d+)?(?:\^\d+)?)/gi;
    const simpleRangeRegex = /(\d+(?:\.\d+)?)\s*<=\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*<=\s*(\d+(?:\.\d+)?(?:\^\d+)?)/gi;

    let match;
    while ((match = simpleRangeRegex.exec(cleaned)) !== null) {
      const minVal = parseNumberString(match[1]);
      const varName = match[2];
      const maxVal = parseNumberString(match[3]);

      result.constraintsList.push({
        variable: varName,
        min: minVal,
        max: maxVal
      });

      // Track global min/max
      if (result.minInputSize === null || minVal < result.minInputSize) {
        result.minInputSize = minVal;
      }
      if (result.maxInputSize === null || maxVal > result.maxInputSize) {
        result.maxInputSize = maxVal;
      }
    }

    // Also try to find standalone numbers >= 100 (likely input size limits)
    if (result.maxInputSize === null) {
      const numberMatches = cleaned.match(/\b([1-9][0-9]{2,7})\b/g);
      if (numberMatches) {
        const numbers = numberMatches.map(n => parseInt(n, 10));
        result.maxInputSize = Math.max(...numbers);
      }
    }

    // Try to extract n/N from simple patterns like "n <= 1000"
    if (result.constraintsList.length === 0) {
      const nMatch = cleaned.match(/(?:n|N)\s*<=\s*(\d+(?:\.\d+)?(?:\^\d+)?)/i);
      if (nMatch) {
        result.maxInputSize = parseNumberString(nMatch[1]);
        result.constraintsList.push({ variable: "n", max: result.maxInputSize });
      }
    }

  } catch (err) {
    result.error = `Parse error: ${err.message}`;
    result.isValid = false;
  }

  return result;
}

/**
 * Parse a number string that may contain scientific notation or exponents
 * @param {string} numStr - Number string like "10^5", "1e5", "100000"
 * @returns {number} Parsed number
 */
function parseNumberString(numStr) {
  if (!numStr) return 0;

  // Handle 10^5 format
  if (numStr.includes("^")) {
    const [base, exp] = numStr.split("^");
    return Math.pow(parseFloat(base), parseInt(exp, 10));
  }

  // Handle 1e5 format (scientific notation)
  if (numStr.toLowerCase().includes("e")) {
    return parseFloat(numStr);
  }

  return parseFloat(numStr);
}

/**
 * Check if the submission's inferred complexity is acceptable for the given constraints
 * @param {string} complexity - The inferred complexity (e.g., "O(n^2)")
 * @param {Object} parsedConstraints - Result from parseConstraints
 * @returns {Object} Suitability assessment
 */
export function assessComplexitySuitability(complexity, parsedConstraints) {
  const result = {
    suitable: "Unknown",
    reason: "Cannot assess without constraints",
    recommendation: "Constraints not provided or invalid"
  };

  if (!parsedConstraints || !parsedConstraints.isValid || parsedConstraints.maxInputSize === null) {
    return result;
  }

  const maxN = parsedConstraints.maxInputSize;
  const complexityLower = (complexity || "").toLowerCase();

  // Estimate worst-case operations at max input size
  const estimateOps = (complexity, n) => {
    if (complexity.includes("o(1)") || complexity.includes("o(1)")) return n * 1;
    if (complexity.includes("o(log") || complexity.includes("o(logn)")) return n * Math.log2(n);
    if (complexity.includes("o(n)") && !complexity.includes("o(nlog") && !complexity.includes("o(n log")) return n;
    if (complexity.includes("o(n log") || complexity.includes("o(nlog)") || complexity.includes("o(nlogn)")) return n * Math.log2(n);
    if (complexity.includes("o(n^2)") || complexity.includes("o(n²)") || complexity.includes("o(n**2)")) return n * n;
    if (complexity.includes("o(n^3)") || complexity.includes("o(n³)") || complexity.includes("o(n**3)")) return n * n * n;
    if (complexity.includes("o(2^n)") || complexity.includes("o(2**n)")) return Math.pow(2, n);
    if (complexity.includes("o(n!)")) return 1; // Factorial is too large to compute
    return n * n; // Default to quadratic
  };

  const estimatedOps = estimateOps(complexityLower, maxN);

  // Heuristic thresholds (rough estimates of acceptable operations)
  if (maxN <= 100) {
    // Very small input - almost anything goes
    result.suitable = "Always";
    result.reason = `Small input size (n <= ${maxN}) can handle most algorithms`;
    result.recommendation = "Focus on correctness over optimization";
  } else if (maxN <= 1000) {
    // Small input - up to O(n^2) is generally okay
    if (complexityLower.includes("o(n^2)") || complexityLower.includes("o(n²)") || complexityLower.includes("o(n**2)")) {
      result.suitable = "Acceptable";
      result.reason = `O(n²) at n=${maxN} ≈ ${estimatedOps.toLocaleString()} operations is acceptable`;
      result.recommendation = "Consider optimization if timing out";
    } else if (complexityLower.includes("o(n^3)") || complexityLower.includes("o(n³)")) {
      result.suitable = "Risky";
      result.reason = `O(n³) at n=${maxN} ≈ ${estimatedOps.toLocaleString()} operations may be slow`;
      result.recommendation = "Optimize to O(n²) or better";
    } else {
      result.suitable = "Optimal";
      result.reason = `Your ${complexity} should handle this input size easily`;
      result.recommendation = "Good choice!";
    }
  } else if (maxN <= 100000) {
    // Medium input - need O(n) or better
    if (complexityLower.includes("o(n^2)") || complexityLower.includes("o(n²)")) {
      result.suitable = "Not Suitable";
      result.reason = `O(n²) at n=${maxN} ≈ ${estimatedOps.toLocaleString()} operations will likely timeout`;
      result.recommendation = "Must optimize to O(n log n) or O(n)";
    } else if (complexityLower.includes("o(n log") || complexityLower.includes("o(nlogn)")) {
      result.suitable = "Acceptable";
      result.reason = `O(n log n) should handle n=${maxN} efficiently`;
      result.recommendation = "Consider further optimization if needed";
    } else if (complexityLower.includes("o(n)")) {
      result.suitable = "Optimal";
      result.reason = `O(n) is optimal for this problem size`;
      result.recommendation = "Great choice!";
    }
  } else {
    // Large input - need O(n) or O(log n)
    if (complexityLower.includes("o(n^2)") || complexityLower.includes("o(n²)")) {
      result.suitable = "Not Suitable";
      result.reason = `O(n²) at n=${maxN} will definitely timeout`;
      result.recommendation = "Critical: Must optimize to O(n) or better";
    } else if (complexityLower.includes("o(n log") || complexityLower.includes("o(nlogn)")) {
      result.suitable = "Risky";
      result.reason = `O(n log n) may be borderline for n=${maxN}`;
      result.recommendation = "Consider constant-factor optimizations";
    } else if (complexityLower.includes("o(n)") || complexityLower.includes("o(log")) {
      result.suitable = "Optimal";
      result.reason = `Your ${complexity} will scale well`;
      result.recommendation = "Excellent choice!";
    }
  }

  return result;
}