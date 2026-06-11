import { prisma } from '@/lib/prisma';
import { chromium } from 'playwright';
import { Crawler } from '@/core/scanner/crawler';
import { Extractor } from '@/core/scanner/extractor';
import { A11yAnalyzer } from '@/core/analyzer/a11y-analyzer';
import { CaptureEngine } from '@/core/scanner/capture';
import { LicenseAnalyzer } from '@/core/analyzer/license-analyzer';
import { ImageAnalyzer } from '@/core/analyzer/image-analyzer';
import { ImageLicenseAnalyzer } from '@/core/analyzer/image-license-analyzer';
import { IconAnalyzer } from '@/core/analyzer/icon-analyzer';
import { DesignAnalyzer } from '@/core/analyzer/design-analyzer';
import { ResponsiveAnalyzer } from '@/core/analyzer/responsive-analyzer';
import { ComplianceAnalyzer } from '@/core/analyzer/compliance-analyzer';
import { RiskScoringEngine } from '@/core/scoring/risk-engine';
import { ScanStatus, Severity, FindingCategory } from '@prisma/client';

export class ScanService {
  async triggerScan(projectId: string, url: string) {
    const scan = await prisma.scan.create({
      data: {
        url,
        projectId,
        status: ScanStatus.PENDING,
      },
    });

    this.runScanPipeline(scan.id, url).catch(err => {
      console.error(`Scan ${scan.id} failed:`, err);
      prisma.scan.update({
        where: { id: scan.id },
        data: { status: ScanStatus.FAILED },
      });
    });

    return scan;
  }

  private async runScanPipeline(scanId: string, url: string) {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      await prisma.scan.update({
        where: { id: scanId },
        data: { status: ScanStatus.CRAWLING },
      });

      const crawler = new Crawler(url);
      await crawler.crawl(page);
      const visitedUrls = crawler.getVisitedUrls();

      let allFonts: any[] = [];
      let allImages: any[] = [];
      let allFindings: any[] = [];
      let allScreenshots: any[] = [];

      const extractor = new Extractor();
      const a11y = new A11yAnalyzer();
      const capture = new CaptureEngine();
      const fontLA = new LicenseAnalyzer();
      const imgA = new ImageAnalyzer();
      const imgLA = new ImageLicenseAnalyzer();
      const iconA = new IconAnalyzer();
      const designA = new DesignAnalyzer();
      const respA = new ResponsiveAnalyzer();
      const compA = new ComplianceAnalyzer();
      const riskEngine = new RiskScoringEngine();

      for (const pageUrl of visitedUrls) {
        await page.goto(pageUrl, { waitUntil: 'networkidle' });

        const pageScreenshots = await capture.captureAll(page, scanId, pageUrl);
        pageScreenshots.forEach(meta => {
          allScreenshots.push({ url: meta.url, id: meta.id });
        });

        const assets = await extractor.extractAssets(page);

        assets.filter(a => a.type === 'FONT').forEach(font => {
          allFonts.push({ ...font, scanId });
        });

        const rawImages = assets.filter(a => a.type === 'IMAGE');
        for (const rawImg of rawImages) {
          const { asset, findings: imgFindings } = await imgA.analyze(rawImg, url);
          allImages.push({ ...asset, scanId });
          allFindings.push(...imgFindings.map(f => ({ ...f, scanId })));

          const { findings: licFindings } = await imgLA.analyze(asset);
          allFindings.push(...licFindings.map(f => ({ ...f, scanId })));
        }

        const icons = await iconA.analyze(page, scanId);
        icons.forEach(icon => {
          allFindings.push({
            id: Math.random().toString(36).substr(2, 9),
            category: FindingCategory.DESIGN,
            severity: Severity.LOW,
            message: `Icon library detected: ${icon.library}. License: ${icon.licenseType}.`,
            recommendation: 'Ensure the icon library is properly licensed and optimized.',
            scanId,
          });
        });

        const a11yFindings = await a11y.analyze(page);
        for (const finding of a11yFindings) {
          let screenshotId = null;
          if (finding.selector) {
            try {
              const elementMeta = await capture.captureElement(page, finding.selector);
              allScreenshots.push({ url: pageUrl, id: elementMeta.id });
              screenshotId = elementMeta.id;
            } catch (e) {
              console.warn(`Could not capture element ${finding.selector}:`, e);
            }
          }
          allFindings.push({ ...finding, scanId, screenshotId });
        }

        const { findings: designFindings } = await designA.analyze(page, scanId);
        allFindings.push(...designFindings.map(f => ({ ...f, scanId })));

        const { findings: respFindings } = await respA.analyze(page, scanId);
        allFindings.push(...respFindings.map(f => ({ ...f, scanId })));

        const { findings: compFindings } = await compA.analyze(page, scanId);
        allFindings.push(...compFindings.map(f => ({ ...f, scanId })));
      }

      await prisma.scan.update({
        where: { id: scanId },
        data: { status: ScanStatus.ANALYZING },
      });

      await prisma.fontAsset.createMany({ data: allFonts });
      await prisma.imageAsset.createMany({ data: allImages });

      const detectedFonts = await prisma.fontAsset.findMany({ where: { scanId } });
      for (const font of detectedFonts) {
        const analysis = await fontLA.analyze(font);
        if (analysis.licenseType === 'COMMERCIAL' || analysis.licenseType === 'UNKNOWN') {
          allFindings.push({
            id: Math.random().toString(36).substr(2, 9),
            category: FindingCategory.LEGAL,
            severity: analysis.licenseType === 'COMMERCIAL' ? Severity.HIGH : Severity.MEDIUM,
            message: `Font ${font.fontFamily} identified as ${analysis.licenseType}.`,
            recommendation: analysis.recommendation,
            scanId,
            fontAssetId: font.id,
          });
        }
      }

      await prisma.screenshot.createMany({
        data: allScreenshots.map(s => ({ id: s.id, url: s.url }))
      });
      await prisma.finding.createMany({ data: allFindings });

      // Generate Final Risk Score
      const { overallScore, overallLevel, categoryScores, summary } = riskEngine.calculateOverallScore(allFindings);

      await prisma.report.create({
        data: {
          scanId,
          riskScore: overallScore,
          criticalCount: allFindings.filter(f => f.severity === 'CRITICAL').length,
          highCount: allFindings.filter(f => f.severity === 'HIGH').length,
          mediumCount: allFindings.filter(f => f.severity === 'MEDIUM').length,
          lowCount: allFindings.filter(f => f.severity === 'LOW').length,
          summary: summary,
        }
      });

      await prisma.scan.update({
        where: { id: scanId },
        data: { status: ScanStatus.COMPLETED },
      });

    } finally {
      await browser.close();
    }
  }

  private calculateInitialRisk(findings: any[]): number {
    // Deprecated in favor of RiskScoringEngine
    return Math.max(0, 100 - (findings.length * 5));
  }
}
