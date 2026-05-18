/**
 * Complexity Rule Engine
 * Reconciles static rules, AI analysis, and runtime metrics to produce a final verdict
 * Returns structured findings with confidence levels and recommended actions
 */

class ComplexityRuleEngineService {
  /**
   * Generate a final verdict by merging all analysis sources
   * @param {Object} analysis - Result from performanceAnalysis.analyzeSubmission
   * @param {Object} submission - Submission document with code, language, metrics
   * @returns {Object} Final verdict with score, recommendation, and explanation
   */
  generateVerdict(analysis, submission, problemConstraints) {
    // Step 2: Integrate problem constraints (max input size)
    if (!analysis || !submission) {
      return {
        complexity: 'Unknown',
        reason: 'Insufficient data',
        confidence: 'Unknown',
        scalability: 'Unknown',
        growthBehavior: 'Unknown',
        runtimeObservation: 'Unknown',
        finalVerdict: 'Unknown',
        issues: [],
        strengths: [],
        actionItems: []
      };
    }

    const { ruleFindings, analysisConfidence, warningLevel, timeComplexity } = analysis;
    const { metrics } = submission;

    // Complexity and reason
    let complexity = timeComplexity || 'Unknown';
    let reason = '';
    if (ruleFindings?.patterns?.length) {
      reason = ruleFindings.patterns.map(p => p.type).join(', ');
    }

    // Confidence
    let confidence = 'High';
    if (analysisConfidence && analysisConfidence < 0.85) confidence = 'Medium';
    if (analysisConfidence && analysisConfidence < 0.7) confidence = 'Low';

    // Parse max input size from constraints string (simple regex for numbers)
    let maxInputSize = null;
    if (typeof problemConstraints === 'string') {
      const match = problemConstraints.match(/\b([1-9][0-9]{2,7})\b/); // find a number >= 100
      if (match) maxInputSize = parseInt(match[1], 10);
    } else if (typeof problemConstraints === 'number') {
      maxInputSize = problemConstraints;
    }

    // Scalability and growth behavior
    let scalability = 'Unknown';
    let growthBehavior = 'Unknown';
    let finalVerdict = 'Unknown';

    if (complexity.includes('O(n^2)') || complexity.includes('O(n²)')) {
      growthBehavior = 'O(n) grows linearly, O(n²) grows quadratically and becomes inefficient quickly';
      if (maxInputSize !== null) {
        if (maxInputSize <= 1000) {
          scalability = 'Acceptable for small inputs (n ≤ 1,000)';
          finalVerdict = 'Acceptable for this problem size, but not scalable for larger inputs';
        } else if (maxInputSize <= 10000) {
          scalability = 'Risky for medium inputs (n ≤ 10,000)';
          finalVerdict = 'May be too slow for upper constraint; consider optimizing';
        } else {
          scalability = 'Not suitable for large inputs (n > 10,000)';
          finalVerdict = 'Will likely fail or timeout at this problem size; must optimize';
        }
      } else {
        scalability = 'Suitable for small inputs, not for large inputs';
        finalVerdict = 'Works for small inputs, not scalable for large inputs';
      }
    } else if (complexity.includes('O(n)')) {
      scalability = 'Scalable for large inputs';
      growthBehavior = 'O(n) grows linearly';
      finalVerdict = 'Scalable and efficient for large inputs';
    }

    // Runtime observation
    let runtimeObservation = 'Unknown';
    if (metrics) {
      if (metrics.totalExecutionTimeMs > 2000) {
        runtimeObservation = 'High runtime observed';
      } else if (metrics.totalExecutionTimeMs > 500) {
        runtimeObservation = 'Moderate runtime observed';
      } else {
        runtimeObservation = 'Current execution appears fast, but this does not reflect true scalability';
      }
    }

    return {
      complexity,
      reason,
      confidence,
      scalability,
      growthBehavior,
      runtimeObservation,
      finalVerdict,
      issues: ruleFindings?.patterns?.map(p => p.description) || [],
      strengths: [],
      actionItems: ruleFindings?.recommendations || []
    };
  }

  /**
   * Check if a submission should be promoted to a reference/top solution
   * Returns true only if high confidence that it's genuinely optimal
   */
  canPromoteToReference(analysis, submission) {
    if (!analysis || !submission) return false;

    const { ruleFindings, analysisConfidence, warningLevel, timeComplexity } = analysis;

    // Must have no critical or high-risk patterns
    if (ruleFindings?.riskLevel === 'critical' || ruleFindings?.riskLevel === 'high') {
      return false;
    }

    // Must have high confidence
    if (analysisConfidence < 0.85) {
      return false;
    }

    // Must have good complexity
    if (!timeComplexity || timeComplexity.includes('O(n²)') || timeComplexity.includes('O(n³)')) {
      return false;
    }

    // Must have reasonable runtime
    if (submission.metrics?.totalExecutionTimeMs > 2000) {
      return false;
    }

    return true;
  }

  /**
   * Compare two solutions and determine which is better
   * Takes into account both AI analysis and static rules
   */
  compare(submission1Analysis, submission2Analysis, submission1Metrics, submission2Metrics) {
    const verdict1 = this.generateVerdict(submission1Analysis, { metrics: submission1Metrics });
    const verdict2 = this.generateVerdict(submission2Analysis, { metrics: submission2Metrics });

    const comparison = {
      better: null,  // 1 or 2
      score1: verdict1.score,
      score2: verdict2.score,
      reason: '',
      details: {
        verdict1,
        verdict2
      }
    };

    // Score-based comparison (higher is better)
    if (verdict1.score > verdict2.score + 5) {
      comparison.better = 1;
      comparison.reason = `Solution 1 is better (score ${verdict1.score} vs ${verdict2.score}). ${verdict1.issues[0] || ''} vs ${verdict2.issues[0] || ''}`;
    } else if (verdict2.score > verdict1.score + 5) {
      comparison.better = 2;
      comparison.reason = `Solution 2 is better (score ${verdict2.score} vs ${verdict1.score}). ${verdict2.issues[0] || ''} vs ${verdict1.issues[0] || ''}`;
    } else {
      comparison.reason = `Solutions are comparable (both around score ${(verdict1.score + verdict2.score) / 2}).`;
    }

    return comparison;
  }
}

export default new ComplexityRuleEngineService();
