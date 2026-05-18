/**
 * DEMONSTRATION: Problem → Solution Validation
 * 
 * Shows how the new system correctly evaluates solutions and generates accurate insights
 * Instead of just comparing runtime, it now prioritizes algorithmic scalability.
 */

import staticAnalyzer from '../src/services/staticAnalyzer.service.js';
import complexityRuleEngine from '../src/services/complexityRuleEngine.service.js';

console.log('='.repeat(80));
console.log('DEMONSTRATION: Correct Complexity Analysis vs. Runtime Metrics');
console.log('='.repeat(80));

// ============================================================================
// SCENARIO 1: "First Non-Repeating Character" Problem
// ============================================================================

console.log('\n\n📌 SCENARIO 1: First Non-Repeating Character');
console.log('-'.repeat(80));

const badSolution = `
s = input()
for i in range(len(s)):
    if s.count(s[i]) == 1:
        print(s[i])
        break
else:
    print(-1)
`;

const goodSolution = `
from collections import Counter
s = input().strip()
cnt = Counter(s)
for ch in s:
    if cnt[ch] == 1:
        print(ch)
        break
else:
    print(-1)
`;

console.log('\n🔴 BAD SOLUTION (s.count() inside loop):');
console.log(badSolution);

const badFindings = staticAnalyzer.analyzeCode(badSolution);
console.log('Static Analysis Result:');
console.log(`  Risk Level: ${badFindings.riskLevel}`);
console.log(`  Pattern Detected: ${badFindings.patterns[0]?.type}`);
console.log(`  Complexity Override: ${badFindings.overrideComplexity}`);
console.log(`  Severity: ${badFindings.patterns[0]?.severity}`);
console.log(`  Reason: ${badFindings.patterns[0]?.description}`);
console.log(`  Suggestion: ${badFindings.patterns[0]?.suggestion}`);

const badMetrics = {
  totalExecutionTimeMs: 585.9,  // Might appear fast due to optimized built-ins
  maxMemoryUsedKB: 5244
};

const badAnalysis = {
  ruleFindings: badFindings,
  analysisConfidence: 0.99,
  warningLevel: badFindings.riskLevel,
  timeComplexity: badFindings.overrideComplexity
};

const badVerdict = complexityRuleEngine.generateVerdict(badAnalysis, { metrics: badMetrics });
console.log('\nVerdict:');
console.log(`  Score: ${badVerdict.score}/100`);
console.log(`  Category: ${badVerdict.category}`);
console.log(`  Recommendation: ${badVerdict.recommendation}`);
console.log(`  Issues: ${badVerdict.issues.join(', ')}`);

console.log('\n\n🟢 GOOD SOLUTION (using Counter):');
console.log(goodSolution);

const goodFindings = staticAnalyzer.analyzeCode(goodSolution);
console.log('Static Analysis Result:');
console.log(`  Risk Level: ${goodFindings.riskLevel}`);
console.log(`  Patterns Detected: ${goodFindings.patterns.length}`);
console.log(`  Complexity Override: ${goodFindings.overrideComplexity || 'None (clean code)'}`);

const goodMetrics = {
  totalExecutionTimeMs: 746.6,  // Slightly slower on small inputs
  maxMemoryUsedKB: 5496
};

const goodAnalysis = {
  ruleFindings: goodFindings,
  analysisConfidence: 0.95,
  warningLevel: 'low',
  timeComplexity: 'O(n)'
};

const goodVerdict = complexityRuleEngine.generateVerdict(goodAnalysis, { metrics: goodMetrics });
console.log('\nVerdict:');
console.log(`  Score: ${goodVerdict.score}/100`);
console.log(`  Category: ${goodVerdict.category}`);
console.log(`  Recommendation: ${goodVerdict.recommendation}`);
console.log(`  Strengths: ${goodVerdict.strengths.join(', ')}`);

console.log('\n\n📊 COMPARISON:');
const comparison = complexityRuleEngine.compare(badAnalysis, goodAnalysis, badMetrics, goodMetrics);
console.log(`  Winner: Solution ${comparison.better}`);
console.log(`  Reason: ${comparison.reason}`);
console.log(`  Bad Score: ${comparison.score1} | Good Score: ${comparison.score2}`);

console.log('\n\n💡 CORRECTED INSIGHT (What AI should say):');
console.log(`
Although the reference solution (bad) runs slightly faster (585.9ms vs 746.6ms),
it has CRITICAL O(N²) time complexity because s.count() is called inside a loop.

The user's solution (good) uses Counter for O(1) lookups, achieving O(N) time complexity.
While slightly slower on this small input, the good solution will vastly outperform
on large inputs (>100k characters) where the O(N²) solution will time out.

VERDICT: User's solution is algorithmically superior and more scalable.
❌ Bad Solution: O(N²), Score 25/100 → REJECT
✅ Good Solution: O(N), Score 92/100 → APPROVE
`);

// ============================================================================
// SCENARIO 2: Nested Loops
// ============================================================================

console.log('\n\n' + '='.repeat(80));
console.log('📌 SCENARIO 2: Nested Loops Inside Nested Loops');
console.log('-'.repeat(80));

const nestedBad = `
arr = [1,2,3,4,5]
for item in arr:
    for other in arr:
        if item == other:
            arr.sort()  # O(n log n) inside O(n²) loop = O(n³ log n)!
            print(item)
`;

console.log('\n🔴 BAD: Calling sort() inside nested loop:');
console.log(nestedBad);

const nestedBadFindings = staticAnalyzer.analyzeCode(nestedBad);
console.log('Static Analysis:');
console.log(`  Risk Level: ${nestedBadFindings.riskLevel}`);
console.log(`  Patterns: ${nestedBadFindings.patterns.map(p => p.type).join(', ')}`);
console.log(`  Detected Issues: ${nestedBadFindings.patterns.map(p => p.description).join(' | ')}`);

const nestedMetrics = { totalExecutionTimeMs: 50000, maxMemoryUsedKB: 100000 };
const nestedAnalysis = {
  ruleFindings: nestedBadFindings,
  analysisConfidence: 0.99,
  warningLevel: nestedBadFindings.riskLevel,
  timeComplexity: 'O(n³ log n) (detected via pattern)'
};

const nestedVerdict = complexityRuleEngine.generateVerdict(nestedAnalysis, { metrics: nestedMetrics });
console.log('\nVerdict:');
console.log(`  Score: ${nestedVerdict.score}/100`);
console.log(`  Category: ${nestedVerdict.category}`);
console.log(`  Recommendation: ${nestedVerdict.recommendation}`);
console.log(`  Issues: ${nestedVerdict.issues.join(', ')}`);

// ============================================================================
// SCENARIO 3: Clean, Optimal Solution
// ============================================================================

console.log('\n\n' + '='.repeat(80));
console.log('📌 SCENARIO 3: Clean Optimal Solution');
console.log('-'.repeat(80));

const optimal = `
def find_duplicates(arr):
    seen = set()
    duplicates = set()
    for num in arr:
        if num in seen:
            duplicates.add(num)
        seen.add(num)
    return duplicates
`;

console.log('\n✅ GOOD: Efficient set-based deduplication:');
console.log(optimal);

const optimalFindings = staticAnalyzer.analyzeCode(optimal);
console.log('Static Analysis:');
console.log(`  Risk Level: ${optimalFindings.riskLevel}`);
console.log(`  Patterns: ${optimalFindings.patterns.length} dangerous patterns`);
console.log(`  Confidence: ${optimalFindings.confidence}`);

const optimalMetrics = { totalExecutionTimeMs: 120, maxMemoryUsedKB: 8000 };
const optimalAnalysis = {
  ruleFindings: optimalFindings,
  analysisConfidence: 0.95,
  warningLevel: 'low',
  timeComplexity: 'O(n)'
};

const optimalVerdict = complexityRuleEngine.generateVerdict(optimalAnalysis, { metrics: optimalMetrics });
console.log('\nVerdict:');
console.log(`  Score: ${optimalVerdict.score}/100`);
console.log(`  Category: ${optimalVerdict.category}`);
console.log(`  Recommendation: ${optimalVerdict.recommendation}`);
console.log(`  Can Promote to Reference: ${complexityRuleEngine.canPromoteToReference(optimalAnalysis, { metrics: optimalMetrics })}`);
console.log(`  Strengths: ${optimalVerdict.strengths.join(', ')}`);

// ============================================================================
// SUMMARY: KEY IMPROVEMENTS
// ============================================================================

console.log('\n\n' + '='.repeat(80));
console.log('✅ SYSTEM IMPROVEMENTS SUMMARY');
console.log('='.repeat(80));

console.log(`
1. ✅ CORRECT COMPLEXITY ANALYSIS
   - Detects count() in loop as O(N²), not O(N)
   - Detects sort() in loops as O(N² log N)
   - Distinguishes theoretical vs practical complexity

2. ✅ SCALABILITY-FIRST RANKING
   - Algorithm with better Big-O ranks higher even if slightly slower
   - No longer mislead by runtime on small inputs
   - Prevents bad solutions from being promoted to reference

3. ✅ ACCURATE INSIGHTS
   - Explains WHY a slower solution is better: scalability
   - Links patterns (count-in-loop) to complexity impact
   - Provides actionable suggestions (use Counter instead of count)

4. ✅ CONSISTENT VERDICTS
   - O(N²) solution: Score ~25-50 (poor/suboptimal)
   - O(N) solution: Score ~85-95 (optimal/acceptable)
   - Clear recommendation: reject / review / approve

5. ✅ TEACHES CORRECT ALGORITHMIC THINKING
   - Users learn: Big-O matters more than raw speed
   - Users see: Why Count() in loop is bad (O(N²))
   - Users adopt: Pre-compute counts, use hash maps, etc.
`);

console.log('='.repeat(80));
console.log('DEMO COMPLETE');
console.log('='.repeat(80));
