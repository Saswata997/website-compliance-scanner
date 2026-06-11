import { test, expectL } from '@playwright/test';
import { DesignAnalyzer } from '@/core/analyzer/design-analyzer';
import { chromium } from 'playwright';

test.describe('Color Analysis Engine', () => {
  let browser;
  let context;
  let page;

  test.beforeAll(async () => {
    browser = await chromium.launch();
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterAll(async () => {
    await browser.close();
  });

  test('should extract primary and secondary colors', async () => {
    await page.setContent(`
      <div style="background-color: rgb(0, 0, 255); color: white; padding: 20px;">
        <h1 style="color: rgb(0, 0, 255);">Blue Header</h1>
        <p style="color: rgb(0, 0, 255);">Blue text</p>
      </div>
    `);

    const analyzer = new DesignAnalyzer();
    const { report } = await analyzer.analyze(page, 'test-scan');

    expect(report.palette.length).toBeGreaterThan(0);
    expect(report.palette[0].role).toBe('primary');
  });

  test('should detect contrast violations', async () => {
    await page.setContent(`
      <div style="background-color: white; color: #eeeeee;">Low Contrast Text</div>
    `);

    const analyzer = new DesignAnalyzer();
    const { report } = await analyzer.analyze(page, 'test-scan');

    expect(report.contrastViolations).toBeGreaterThan(0);
  });
});
