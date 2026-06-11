import { Page } from 'playwright';
import { Finding, FindingCategory, Severity, ResponsiveViolation } from '@/types/domain';

export class ResponsiveAnalyzer {
  private readonly VIEWPORTS = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1920, height: 1080 },
  ];

  async analyze(page: Page, scanId: string): Promise<{
    violations: ResponsiveViolation[],
    findings: Finding[]
  }> {
    const allViolations: ResponsiveViolation[] = [];

    for (const vp of this.VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // We must reload or wait for networkidle after resize to ensure CSS media queries trigger
      await page.waitForLoadState('networkidle');

      const viewportViolations = await this.checkViewport(page, vp.name);
      allViolations.push(...viewportViolations);
    }

    // Reset to default
    await page.setViewportSize({ width: 1920, height: 1080 });

    const findings: Finding[] = allViolations.map(v => ({
      id: Math.random().toString(36).substr(2, 9),
      category: FindingCategory.DESIGN,
      severity: v.type === 'overflow' ? Severity.HIGH : Severity.MEDIUM,
      message: `[${v.viewport}] ${v.message}`,
      recommendation: v.recommendation,
      scanId,
      selector: v.selector,
    }));

    return {
      violations: allViolations,
      findings,
    };
  }

  private async checkViewport(page: Page, viewportName: string): Promise<ResponsiveViolation[]> {
    const violations: ResponsiveViolation[] = [];

    const data = await page.evaluate(() => {
      const results: any[] = [];

      // 1. Check for Horizontal Overflow
      const hasOverflow = document.body.scrollWidth > window.innerWidth;
      if (hasOverflow) {
        results.push({
          type: 'overflow',
          message: 'Page has horizontal overflow (horizontal scroll detected).',
          recommendation: 'Use "max-width: 100%" on images and containers, or "overflow-x: hidden" on the body.',
          selector: 'body',
        });
      }

      // 2. Check for elements positioned outside the viewport
      const allElements = Array.from(document.querySelectorAll('*'));
      const offScreen = allElements.filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.left < 0 || rect.right > window.innerWidth;
      });

      if (offScreen.length > 0) {
        results.push({
          type: 'hidden-content',
          message: `Detected ${offScreen.length} elements partially or fully off-screen.`,
          recommendation: 'Check for fixed widths or absolute positioning that exceeds viewport bounds.',
          selector: offScreen[0].id ? `#${offScreen[0].id}` : 'multiple elements',
        });
      }

      // 3. Layout Breaks (Elements with 0 width/height but have content)
      const broken = allElements.filter(el => {
        const rect = el.getBoundingClientRect();
        return (rect.width === 0 || rect.height === 0) && el.textContent?.trim().length > 0;
      });

      if (broken.length > 0) {
        results.push({
          type: 'layout-break',
          message: `Detected ${broken.length} elements with zero dimensions despite having content.`,
          recommendation: 'Verify CSS display properties and parent container constraints.',
          selector: broken[0].id ? `#${broken[0].id}` : 'multiple elements',
        });
      }

      return results;
    });

    return data.map(v => ({
      ...v,
      viewport: viewportName as any,
    }));
  }
}
