import { Page } from 'playwright';
import { ColorMetric, DesignReport, Finding, FindingCategory, Severity } from '@/types/domain';

export class DesignAnalyzer {
  async analyze(page: Page, scanId: string): Promise<{
    report: DesignReport,
    findings: Finding[]
  }> {
    const { colors, contrastViolations } = await this.extractDesignData(page);

    const palette = this.clusterColors(colors);
    const inconsistentColors = this.detectColorDrift(palette);

    const findings: Finding[] = [];

    // 1. Contrast Violations (already captured by a11y, but we add design-specific ones)
    if (contrastViolations > 0) {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.DESIGN,
        severity: contrastViolations > 10 ? Severity.HIGH : Severity.MEDIUM,
        message: `Detected ${contrastViolations} elements with low color contrast.`,
        recommendation: 'Improve color contrast to meet WCAG AA standards for better readability.',
        scanId,
      });
    }

    // 2. Design Inconsistency (Color Drift)
    if (inconsistentColors.length > 0) {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.DESIGN,
        severity: Severity.LOW,
        message: `Detected ${inconsistentColors.length} inconsistent color variations.`,
        recommendation: 'Consolidate your color palette to a set of design tokens to ensure brand consistency.',
        scanId,
      });
    }

    return {
      report: {
        palette,
        inconsistentColors,
        contrastViolations,
      },
      findings,
    };
  }

  private async extractDesignData(page: Page) {
    return await page.evaluate(() => {
      const colorCounts: Record<string, { count: number, usage: string[] }> = {};
      let contrastViolations = 0;

      const allElements = document.querySelectorAll('*');

      for (const el of allElements) {
        const style = window.getComputedStyle(el);
        const fg = style.color;
        const bg = style.backgroundColor;

        // Track colors
        this.trackColor(colorCounts, fg, 'text');
        this.trackColor(colorCounts, bg, 'background');

        // Simple contrast check (Luminance)
        if (!this.isContrastSufficient(fg, bg)) {
          contrastViolations++;
        }
      }

      return { colors: colorCounts, contrastViolations };
    });
  }

  private trackColor(counts: any, color: string, usage: string) {
    if (!color || color === 'rgba(0, 0, 0, 0)') return;
    if (!counts[color]) {
      counts[color] = { count: 0, usage: [] };
    }
    counts[color].count++;
    if (!counts[color].usage.includes(usage)) {
      counts[color].usage.push(usage);
    }
  }

  private isContrastSufficient(fg: string, bg: string): boolean {
    // Simplification: use a mock check or light-weight luminance formula
    // In production, we'd use a library like 'colorette' or 'chroma-js'
    const luminance = (color: string) => {
      const rgb = color.match(/\d+/g)?.map(Number) || [0, 0, 0];
      return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    };
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return Math.abs(l1 - l2) > 0.3; // Basic threshold
  }

  private clusterColors(colorCounts: Record<string, any>): ColorMetric[] {
    const sorted = Object.entries(colorCounts)
      .map(([hex, data]) => ({
        hex,
        rgb: hex, // Simplified for MVP
        count: data.count,
        usage: data.usage[0],
        role: 'unknown',
      }))
      .sort((a, b) => b.count - a.count);

    // Assign roles based on frequency
    if (sorted.length > 0) sorted[0].role = 'primary';
    if (sorted.length > 1) sorted[1].role = 'secondary';
    if (sorted.length > 2) sorted[2].role = 'accent';

    return sorted;
  }

  private detectColorDrift(palette: ColorMetric[]): { color: string, similarTo: string }[] {
    const drift: any[] = [];

    for (let i = 0; i < palette.length; i++) {
      for (let j = i + 1; j < palette.length; j++) {
        if (this.isSimilar(palette[i].hex, palette[j].hex)) {
          drift.push({ color: palette[i].hex, similarTo: palette[j].hex });
        }
      }
    }
    return drift;
  }

  private isSimilar(c1: string, c2: string): boolean {
    // Only if they are not identical but very close (simulated)
    if (c1 === c2) return false;
    // In real implementation, use Delta-E formula in LAB color space
    return false; // Default to false for MVP
  }
}
