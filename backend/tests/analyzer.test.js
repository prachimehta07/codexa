/**
 * Test suite for Static Analyzer and Rule Engine
 * Run: npm test -- tests/analyzer.test.js
 */

import staticAnalyzer from '../src/services/staticAnalyzer.service.js';
import complexityRuleEngine from '../src/services/complexityRuleEngine.service.js';

describe('StaticAnalyzer', () => {
  test('should detect count() inside loop', () => {
    const code = `
s = input()
for i in range(len(s)):
    if s.count(s[i]) == 1:
        print(s[i])
        break
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.length).toBeGreaterThan(0);
    expect(findings.patterns[0].type).toBe('count_in_loop');
    expect(findings.riskLevel).toBe('critical');
    expect(findings.overrideComplexity).toBe('O(n²)');
  });

  test('should detect sorted() inside loop', () => {
    const code = `
arr = [1,2,3]
result = []
for item in arr:
    result.append(sorted(arr)[0])
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.some(p => p.type === 'sort_in_loop')).toBe(true);
    expect(findings.riskLevel).toBe('critical');
  });

  test('should detect .index() inside loop', () => {
    const code = `
items = [1,2,3]
for x in items:
    idx = items.index(x)
    print(idx)
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.some(p => p.type === 'index_in_loop')).toBe(true);
    expect(findings.riskLevel).toBe('high');
  });

  test('should not flag count() outside loop', () => {
    const code = `
from collections import Counter
s = input()
cnt = Counter(s)
for ch in s:
    if cnt[ch] == 1:
        print(ch)
        break
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.some(p => p.type === 'count_in_loop')).toBe(false);
    expect(findings.riskLevel).toBe('low');
  });

  test('should detect deep nesting', () => {
    const code = `
for i in range(10):
    for j in range(10):
        for k in range(10):
            print(i, j, k)
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.some(p => p.type === 'deep_nesting')).toBe(true);
    expect(findings.riskLevel).toBe('high');
  });

  test('should return empty findings for clean code', () => {
    const code = `
def find_first_unique(s):
    from collections import Counter
    cnt = Counter(s)
    for ch in s:
        if cnt[ch] == 1:
            return ch
    return -1
`;
    const findings = staticAnalyzer.analyzeCode(code);
    expect(findings.patterns.length).toBe(0);
    expect(findings.riskLevel).toBe('low');
  });

  test('should handle empty code', () => {
    const findings = staticAnalyzer.analyzeCode('');
    expect(findings.patterns.length).toBe(0);
    expect(findings.riskLevel).toBe('low');
  });

  test('should handle null/undefined code', () => {
    const findings1 = staticAnalyzer.analyzeCode(null);
    const findings2 = staticAnalyzer.analyzeCode(undefined);
    expect(findings1.patterns.length).toBe(0);
    expect(findings2.patterns.length).toBe(0);
  });
});

describe('ComplexityRuleEngine', () => {
  test('should reject solutions with critical pattern violations', () => {
    const analysis = {
      ruleFindings: {
        riskLevel: 'critical',
        patterns: [{ type: 'count_in_loop' }],
        recommendations: ['Use Counter']
      },
      analysisConfidence: 0.99,
      warningLevel: 'critical',
      timeComplexity: 'O(n²) (critical pattern detected)'
    };
    const submission = {
      metrics: { totalExecutionTimeMs: 100, maxMemoryUsedKB: 1000 }
    };

    const verdict = complexityRuleEngine.generateVerdict(analysis, submission);
    expect(verdict.recommendation).toBe('reject');
    expect(verdict.score).toBeLessThan(60);
  });

  test('should mark as acceptable if only medium-risk patterns', () => {
    const analysis = {
      ruleFindings: {
        riskLevel: 'medium',
        patterns: [{ type: 'deep_nesting' }],
        recommendations: []
      },
      analysisConfidence: 0.9,
      warningLevel: 'medium',
      timeComplexity: 'O(n)'
    };
    const submission = {
      metrics: { totalExecutionTimeMs: 500, maxMemoryUsedKB: 5000 }
    };

    const verdict = complexityRuleEngine.generateVerdict(analysis, submission);
    expect(verdict.category).toBe('acceptable');
  });

  test('should mark as optimal for clean code', () => {
    const analysis = {
      ruleFindings: {
        riskLevel: 'low',
        patterns: [],
        recommendations: []
      },
      analysisConfidence: 0.95,
      warningLevel: 'low',
      timeComplexity: 'O(n)'
    };
    const submission = {
      metrics: { totalExecutionTimeMs: 100, maxMemoryUsedKB: 2000 }
    };

    const verdict = complexityRuleEngine.generateVerdict(analysis, submission);
    expect(verdict.category).toBe('optimal');
    expect(verdict.score).toBeGreaterThan(85);
  });

  test('should not promote suboptimal to reference', () => {
    const analysis = {
      ruleFindings: {
        riskLevel: 'critical',
        patterns: [{ type: 'count_in_loop' }]
      },
      analysisConfidence: 0.99,
      timeComplexity: 'O(n²)'
    };
    const submission = {
      metrics: { totalExecutionTimeMs: 500, maxMemoryUsedKB: 5000 }
    };

    const canPromote = complexityRuleEngine.canPromoteToReference(analysis, submission);
    expect(canPromote).toBe(false);
  });

  test('should promote genuinely optimal solutions', () => {
    const analysis = {
      ruleFindings: {
        riskLevel: 'low',
        patterns: []
      },
      analysisConfidence: 0.95,
      timeComplexity: 'O(n)'
    };
    const submission = {
      metrics: { totalExecutionTimeMs: 100, maxMemoryUsedKB: 2000 }
    };

    const canPromote = complexityRuleEngine.canPromoteToReference(analysis, submission);
    expect(canPromote).toBe(true);
  });

  test('should compare two solutions correctly', () => {
    const analysis1 = {
      ruleFindings: { riskLevel: 'critical', patterns: [{ type: 'count_in_loop' }] },
      analysisConfidence: 0.99,
      timeComplexity: 'O(n²)'
    };
    const analysis2 = {
      ruleFindings: { riskLevel: 'low', patterns: [] },
      analysisConfidence: 0.95,
      timeComplexity: 'O(n)'
    };
    const metrics1 = { totalExecutionTimeMs: 1000, maxMemoryUsedKB: 10000 };
    const metrics2 = { totalExecutionTimeMs: 100, maxMemoryUsedKB: 2000 };

    const comparison = complexityRuleEngine.compare(analysis1, analysis2, metrics1, metrics2);
    expect(comparison.better).toBe(2);
  });
});
