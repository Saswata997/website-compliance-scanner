import { test, expect } from '@playwright/test';
import { RiskScoringEngine } from '@/core/scoring/risk-engine';
import { Finding, FindingCategory, Severity } from '@/types/domain';

test.describe('Risk Scoring Engine', () => {
  const engine = new RiskScoringEngine();

  test('should return 100 for no findings', () => {
    const result = engine.calculateOverallScore([]);
    expect(result.overallScore).toBe(100);
    expect(result.overallLevel).toBe('LOW');
  });

  test('should calculate weighted score for mixed findings', () => {
    const findings: Finding[] = [
      { id: '1', category: FindingCategory.LEGAL, severity: Severity.HIGH, message: 'Legal error', scanId: 's1' }, // -10 * 0.5 = -5
      { id: '2', category: FindingCategory.A11Y, severity: Severity.MEDIUM, message: 'A11y error', scanId: 's1' }, // -5 * 0.3 = -1.5
      { id: '3', category: FindingCategory.DESIGN, severity: Severity.LOW, message: 'Design error', scanId: 's1' }, // -2 * 0.2 = -0.4
    ];

    const result = engine.calculateOverallScore(findings);

    // Legal: 90, A11y: 95, Design: 98
    // (90 * 0.5) + (95 * 0.3) + (98 * 0.2) = 45 + 28.5 + 19.6 = 93.1 -> 93
    expect(result.overallScore).toBe(93);
    expect(result.overallLevel).toBe('LOW');
  });

  test('should flag critical level for severe findings', () => {
    const findings: Finding[] = Array(10).fill({
      id: '1', category: FindingCategory.LEGAL, severity: Severity.CRITICAL, message: 'Critical', scanId: 's1'
    });

    const result = engine.calculateOverallScore(findings);
    expect(result.overallLevel).toBe('CRITICAL');
    expect(result.overallScore).toBeLessThan(40);
  });
});
