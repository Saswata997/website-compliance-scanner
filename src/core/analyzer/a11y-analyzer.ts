import { Page } from 'playwright';
import AxeCore from '@axe-core/playwright';
import { Finding, FindingCategory, Severity } from '@/types/domain';

export class A11yAnalyzer {
  async analyze(page: Page, scanId: string): Promise<Finding[]> {
    const findings: Finding[] = [];

    // 1. Run Axe-Core for standard WCAG checks (Contrast, Labels, Alt Text, Keyboard)
    try {
      const results = await new AxeCore(page).analyze();

      results.violations.forEach(violation => {
        // Each violation can have multiple nodes (elements) affected
        violation.nodes.forEach(node => {
          findings.push({
            id: Math.random().toString(36).substr(2, 9),
            category: FindingCategory.A11Y,
            severity: this.mapAxeSeverity(violation.impact),
            message: violation.description,
            recommendation: violation.help,
            scanId: scanId,
            selector: node.target, // Precise CSS selector for the violation
          });
        });
      });
    } catch (e) {
      console.error('Axe-core analysis failed:', e);
    }

    // 2. Custom Check: Heading Hierarchy
    const hierarchyFindings = await this.analyzeHeadingHierarchy(page, scanId);
    findings.push(...hierarchyFindings);

    return findings;
  }

  private async analyzeHeadingHierarchy(page: Page, scanId: string): Promise<Finding[]> {
    const findings: Finding[] = [];

    const headings = await page.evaluate(() => {
      const hElements = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      return hElements.map(el => ({
        tag: el.tagName.toLowerCase(),
        text: el.textContent?.trim() || '',
        selector: getUniqueSelector(el)
      }));
    });

    if (headings.length === 0) return [];

    // Check for missing H1
    const hasH1 = headings.some(h => h.tag === 'h1');
    if (!hasH1) {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.A11Y,
        severity: Severity.HIGH,
        message: 'Page is missing an H1 heading.',
        recommendation: 'Every page should have exactly one H1 to define the primary topic of the page.',
        scanId,
        selector: 'body',
      });
    }

    // Check for skipped levels (e.g., H1 -> H3)
    for (let i = 0; i < headings.length - 1; i++) {
      const currentLevel = parseInt(headings[i].tag.substring(1));
      const nextLevel = parseInt(headings[i+1].tag.substring(1));

      if (nextLevel > currentLevel + 1) {
        findings.push({
          id: Math.random().toString(36).substr(2, 9),
          category: FindingCategory.A11Y,
          severity: Severity.MEDIUM,
          message: `Heading level skipped: ${headings[i].tag} followed by ${headings[i+1].tag}.`,
          recommendation: 'Avoid skipping heading levels to maintain a logical document structure for screen readers.',
          scanId,
          selector: headings[i+1].selector,
        });
      }
    }

    return findings;
  }

  private mapAxeSeverity(impact?: string): Severity {
    switch (impact) {
      case 'critical': return Severity.CRITICAL;
      case 'serious': return Severity.HIGH;
      case 'moderate': return Severity.MEDIUM;
      case 'minor': return Severity.LOW;
      default: return Severity.LOW;
    }
  }
}

// Helper function injected into the browser context to generate a unique selector
function getUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;

  const path: string[] = [];
  while (el.nodeType === Node.ELEMENT_NODE) {
    let selector = el.nodeName.toLowerCase();
    let sibling = el;
    let nth = 1;
    while (sibling = sibling.previousElementSibling) {
      if (sibling.nodeName === el.nodeName) nth++;
    }
    selector += `:nth-of-type(${nth})`;
    path.unshift(selector);
    el = el.parentNode as HTMLElement;
    if (!el) break;
  }
  return path.join(' > ');
}
