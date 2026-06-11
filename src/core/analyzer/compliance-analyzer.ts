import { Page } from 'playwright';
import { Finding, FindingCategory, Severity } from '@/types/domain';

export class ComplianceAnalyzer {
  private readonly POLICY_KEYWORDS = {
    privacy: ['privacy policy', 'privacy statement', 'privacy notice'],
    terms: ['terms of service', 'terms and conditions', 'terms of use', 'legal terms'],
    cookies: ['cookie policy', 'cookies notice', 'cookie settings'],
  };

  private readonly BANNER_KEYWORDS = ['cookie', 'consent', 'gdpr', 'privacy-banner', 'cookie-banner'];

  async analyze(page: Page, scanId: string): Promise<{
    findings: Finding[],
    metadata: {
      hasPrivacyPolicy: boolean;
      hasTermsOfService: boolean;
      hasCookiePolicy: boolean;
      hasCookieBanner: boolean;
    }
  }> {
    const findings: Finding[] = [];

    // 1. Detect Legal Documents
    const policies = await this.detectPolicies(page);

    if (!policies.privacy) {
      findings.push(this.createFinding(scanId, 'Missing Privacy Policy', 'High', 'A Privacy Policy is legally required in most jurisdictions (GDPR, CCPA).'));
    }
    if (!policies.terms) {
      findings.push(this.createFinding(scanId, 'Missing Terms of Service', 'Medium', 'Terms of Service protect the provider from liability.'));
    }
    if (!policies.cookies) {
      findings.push(this.createFinding(scanId, 'Missing Cookie Policy', 'Medium', 'A Cookie Policy is required to inform users about tracking technologies.'));
    }

    // 2. Detect Cookie Banner
    const hasBanner = await this.detectCookieBanner(page);
    if (!hasBanner) {
      findings.push(this.createFinding(scanId, 'Missing Cookie Consent Banner', 'High', 'A cookie consent banner is required for GDPR/ePrivacy compliance in many regions.'));
    }

    return {
      findings,
      metadata: {
        hasPrivacyPolicy: policies.privacy,
        hasTermsOfService: policies.terms,
        hasCookiePolicy: policies.cookies,
        hasCookieBanner,
      }
    };
  }

  private async detectPolicies(page: Page) {
    return await page.evaluate((keywords) => {
      const found = { privacy: false, terms: false, cookies: false };
      const links = Array.from(document.querySelectorAll('a'));

      links.forEach(link => {
        const text = link.textContent?.toLowerCase() || '';
        const href = link.href?.toLowerCase() || '';

        if (keywords.privacy.some(k => text.includes(k) || href.includes(k))) found.privacy = true;
        if (keywords.terms.some(k => text.includes(k) || href.includes(k))) found.terms = true;
        if (keywords.cookies.some(k => text.includes(k) || href.includes(k))) found.cookies = true;
      });

      return found;
    }, this.POLICY_KEYWORDS);
  }

  private async detectCookieBanner(page: Page): Promise<boolean> {
    return await page.evaluate((keywords) => {
      const allElements = Array.from(document.querySelectorAll('*'));

      return allElements.some(el => {
        const id = el.id?.toLowerCase() || '';
        const className = typeof el.className === 'string' ? el.className.toLowerCase() : '';
        const text = el.textContent?.toLowerCase() || '';

        return (
          keywords.some(k => id.includes(k) || className.includes(k)) ||
          (text.includes('accept cookies') || text.includes('cookie consent'))
        );
      });
    }, this.BANNER_KEYWORDS);
  }

  private createFinding(scanId: string, message: string, severityStr: string, recommendation: string): Finding {
    return {
      id: Math.random().toString(36).substr(2, 9),
      category: FindingCategory.LEGAL,
      severity: severityStr === 'High' ? Severity.HIGH : Severity.MEDIUM,
      message,
      recommendation,
      scanId,
    };
  }
}
