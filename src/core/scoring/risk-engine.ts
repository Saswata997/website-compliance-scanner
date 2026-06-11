import { Finding, Severity } from '@/types/domain';

export class RiskScoringEngine {
  private readonly WEIGHTS = {
    LEGAL: 0.5,    // Legal/Compliance is most critical (lawsuits/fines)
    A11Y: 0.3,     // Accessibility is important for regulation/UX
    DESIGN: 0.2,   // Design/UI affects brand perception
  };

  private readonly SEVERITY_PENALTY = {
    CRITICAL: 20,
    HIGH: 10,
    MEDIUM: 5,
    LOW: 2,
  };

  calculateOverallScore(findings: Finding[]): {
    overallScore: number;
    overallLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    categoryScores: any[];
    summary: string;
  } {
    const categoryFindings = {
      LEGAL: findings.filter(f => f.category === 'LEGAL'),
      A11Y: findings.filter(f => f.category === 'A11Y'),
      DESIGN: findings.filter(f => f.category === 'DESIGN'),
    };

    // 1. Calculate Individual Category Scores
    const scores = {
      LEGAL: this.calculateCategoryScore(categoryFindings.LEGAL),
      A11Y: this.calculateCategoryScore(categoryFindings.A11Y),
      DESIGN: this.calculateCategoryScore(categoryFindings.DESIGN),
    };

    // 2. Weighted Overall Score
    const overallScore = Math.round(
      (scores.LEGAL * this.WEIGHTS.LEGAL) +
      (scores.A11Y * this.WEIGHTS.A11Y) +
      (scores.DESIGN * this.WEIGHTS.DESIGN)
    );

    const overallLevel = this.determineLevel(overallScore);

    return {
      overallScore,
      overallLevel,
      categoryScores: [
        {
          category: 'Legal & Compliance',
          score: scores.LEGAL,
          level: this.determineLevel(scores.LEGAL),
          findingsCount: categoryFindings.LEGAL.length
        },
        {
          category: 'Accessibility',
          score: scores.A11Y,
          level: this.determineLevel(scores.A11Y),
          findingsCount: categoryFindings.A11Y.length
        },
        {
          category: 'Design & UI',
          score: scores.DESIGN,
          level: this.determineLevel(scores.DESIGN),
          findingsCount: categoryFindings.DESIGN.length
        },
      ],
      summary: this.generateSummary(overallScore, overallLevel),
    };
  }

  private calculateCategoryScore(findings: Finding[]): number {
    let penalty = 0;
    for (const f of findings) {
      penalty += this.SEVERITY_PENALTY[f.severity as keyof typeof this.SEVERITY_PENALTY] || 0;
    }
    return Math.max(0, 100 - penalty);
  }

  private determineLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (score >= 90) return 'LOW';
    if (score >= 70) return 'MEDIUM';
    if (score >= 40) return 'HIGH';
    return 'CRITICAL';
  }

  private generateSummary(score: number, level: string): string {
    if (level === 'LOW') return 'The website is highly compliant with minimal risks.';
    if (level === 'MEDIUM') return 'The website has some compliance gaps that should be addressed.';
    if (level === 'HIGH') return 'Significant compliance risks detected. Urgent remediation recommended.';
    return 'Critical compliance failure. Immediate legal and technical action required.';
  }
}
