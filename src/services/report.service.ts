import { prisma } from '@/lib/prisma';
import { chromium } from 'playwright';

export class ReportService {
  async generatePdfReport(scanId: string) {
    // 1. Fetch all necessary data for the report
    const scan = await prisma.scan.findUnique({
      where: { id: scanId },
      include: {
        project: true,
        report: true,
        findings: {
          include: {
            fontAsset: true,
            imageAsset: true,
            screenshot: true,
          },
        },
      },
    });

    if (!scan) throw new Error('Scan not found');

    // 2. Launch Playwright to render a PDF-optimized page
    const browser = await chromium.launch();
    const page = await browser.newPage();

    // We use a special print route that we'll implement in Next.js
    // In a real production env, we'd use an internal URL or a hosted PDF service
    const printUrl = `http://localhost:3000/reports/${scanId}/print`;

    try {
      await page.goto(printUrl, { waitUntil: 'networkidle' });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' },
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  async getReportData(scanId: string) {
    return await prisma.scan.findUnique({
      where: { id: scanId },
      include: {
        project: true,
        report: true,
        findings: {
          include: {
            fontAsset: true,
            imageAsset: true,
            screenshot: true,
          },
        },
      },
    });
  }
}
