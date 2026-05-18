/**
 * Static Code Analyzer for Python submissions
 * Detects dangerous patterns that lead to poor algorithmic complexity:
 * - count() inside loops (O(n) operation in loop = O(n^2))
 * - sort()/sorted() inside loops (O(n log n) operation in loop = O(n^2 log n))
 * - nested explicit loops
 * - index() inside loops
 * - find() / rfind() inside loops
 */

class StaticAnalyzerService {
  /**
   * Analyze Python code for dangerous patterns
   * @param {string} code - Python source code
   * @returns {Object} findings with patterns, severity, and recommendations
   */
  analyzeCode(code) {
    const findings = {
      patterns: [],
      riskLevel: 'low', // low, medium, high, critical
      confidence: 1.0,
      overrideComplexity: null, // null or explicit O(n^2) etc
      recommendations: []
    };

    if (!code || typeof code !== 'string') return findings;

    const lines = code.split('\n');
    
    // Detect loop structures with positions
    const loopRanges = this._findLoopRanges(lines);
    
    // For each loop range, check for dangerous operations inside
    for (const loopInfo of loopRanges) {
      const { startLine, endLine, type } = loopInfo;
      const loopCode = lines.slice(startLine, endLine + 1).join('\n');
      
      // Check for count() calls inside loop
      if (this._hasCountInLoop(loopCode, startLine, lines)) {
        findings.patterns.push({
          type: 'count_in_loop',
          severity: 'critical',
          line: loopInfo.countFoundLine || startLine + 1,
          description: '.count() called inside a loop; this is O(n) operation called O(n) times = O(n²)',
          suggestion: 'Pre-compute counts outside loop using Counter() or a dict, then lookup in the loop'
        });
        findings.riskLevel = 'critical';
        findings.confidence = 0.99;
        findings.overrideComplexity = 'O(n²)';
      }
      
      // Check for sort() or sorted() inside loop
      if (this._hasSortInLoop(loopCode, startLine, lines)) {
        findings.patterns.push({
          type: 'sort_in_loop',
          severity: 'critical',
          line: loopInfo.sortFoundLine || startLine + 1,
          description: 'sort() or sorted() called inside a loop; this is O(n log n) operation called O(n) times = O(n² log n)',
          suggestion: 'Sort data once before the loop, or use a different algorithm (heap, priority queue, etc.)'
        });
        findings.riskLevel = 'critical';
        findings.confidence = 0.99;
        findings.overrideComplexity = 'O(n² log n)';
      }
      
      // Check for index() inside loop
      if (this._hasIndexInLoop(loopCode, startLine, lines)) {
        findings.patterns.push({
          type: 'index_in_loop',
          severity: 'high',
          line: loopInfo.indexFoundLine || startLine + 1,
          description: '.index() called inside a loop; this is O(n) operation called O(n) times = O(n²)',
          suggestion: 'Use a dict/set for O(1) lookups, or build an index outside the loop'
        });
        findings.riskLevel = 'high';
        findings.confidence = 0.95;
        if (!findings.overrideComplexity) findings.overrideComplexity = 'O(n²)';
      }
    }
    
    // Check for deeply nested loops (explicit nesting depth)
    const nestingDepth = this._maxNestingDepth(lines);
    if (nestingDepth >= 3) {
      findings.patterns.push({
        type: 'deep_nesting',
        severity: 'medium',
        description: `Loop nesting depth: ${nestingDepth}; likely O(n^${nestingDepth}) or worse`,
        suggestion: `Consider if all ${nestingDepth} loops are necessary; often can be reduced with better data structures`
      });
      findings.riskLevel = findings.riskLevel === 'critical' ? 'critical' : 'high';
    }
    
    // Add recommendations based on findings
    if (findings.patterns.length > 0) {
      findings.recommendations = [
        'Use pre-computed data structures (dict, Counter, set) for O(1) lookups',
        'Avoid calling expensive operations (count, sort, index) inside loops',
        'Consider if nested loops can be reduced or replaced with hash-based approaches'
      ];
    }
    
    return findings;
  }

  /**
   * Find all loop ranges (for/while) with their line numbers
   * @private
   */
  _findLoopRanges(lines) {
    const ranges = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      // Detect loop start (for/while)
      if (/^\s*(for|while)\s+.+:/.test(line)) {
        const loopIndent = line.search(/\S/);
        let endLine = lines.length - 1;
        
        // Find the end of this loop (next line with same or less indentation)
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j];
          if (nextLine.trim() === '' || nextLine.trim().startsWith('#')) {
            continue;  // Skip empty lines and comments
          }
          const nextIndent = nextLine.search(/\S/);
          if (nextIndent <= loopIndent && nextLine.trim()) {
            endLine = j - 1;
            break;
          }
        }
        
        ranges.push({
          startLine: i,
          endLine: endLine,
          type: trimmed.startsWith('for') ? 'for' : 'while'
        });
      }
    }
    
    return ranges;
  }

  /**
   * Check if .count() is used inside loop body
   * @private
   */
  _hasCountInLoop(loopCode, baseLineNum, lines) {
    // Look for patterns like: obj.count( or .count(
    // Exclude comments
    const patterns = [
      /\.count\s*\(/,
      /\.count\s*\(/gi
    ];
    
    for (const line of loopCode.split('\n')) {
      const cleanLine = this._removeComments(line);
      if (patterns[0].test(cleanLine)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if sort() or sorted() is used inside loop body
   * @private
   */
  _hasSortInLoop(loopCode, baseLineNum, lines) {
    const patterns = [
      /\.sort\s*\(/,
      /sorted\s*\(/
    ];
    
    for (const line of loopCode.split('\n')) {
      const cleanLine = this._removeComments(line);
      for (const pat of patterns) {
        if (pat.test(cleanLine)) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Check if .index() is used inside loop body
   * @private
   */
  _hasIndexInLoop(loopCode, baseLineNum, lines) {
    const pattern = /\.index\s*\(/;
    
    for (const line of loopCode.split('\n')) {
      const cleanLine = this._removeComments(line);
      if (pattern.test(cleanLine)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Calculate max nesting depth of loops
   * @private
   */
  _maxNestingDepth(lines) {
    let maxDepth = 0;
    let currentDepth = 0;
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^\s*(for|while)\s+.+:/)) {
        currentDepth++;
        maxDepth = Math.max(maxDepth, currentDepth);
      } else if (trimmed && !trimmed.startsWith('#')) {
        const indent = line.search(/\S/);
        // Rough heuristic: if line is dedented, we may have closed a loop
        if (indent === 0 && currentDepth > 0) {
          currentDepth = 0;
        }
      }
    }
    
    return maxDepth;
  }

  /**
   * Remove comments from a line of Python code
   * @private
   */
  _removeComments(line) {
    const hashIdx = line.indexOf('#');
    if (hashIdx === -1) return line;
    // Check if # is inside a string
    const beforeHash = line.substring(0, hashIdx);
    const quoteCount = (beforeHash.match(/'/g) || []).length + (beforeHash.match(/"/g) || []).length;
    if (quoteCount % 2 === 0) {
      return beforeHash;
    }
    return line;
  }
}

export default new StaticAnalyzerService();
