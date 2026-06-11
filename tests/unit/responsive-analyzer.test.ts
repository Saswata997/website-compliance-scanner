import { test, expect, chromium } from '@playwright/test';
import { ResponsiveAnalyzer } from '@/core/analyzer/responsive-analyzer';

test.describe('Responsive Scanner', () => {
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

  test('should detect horizontal overflow', async () => {
    await page.setContent(`
      <style>
        .wide { width: 2000px; height: 100px; background: red; }
      </style>
      <div class="wide">This is too wide</div>
    `);

    const analyzer = new ResponsiveAnalyzer();
    const { violations } = await analyzer.analyze(page, 'test-scan');

    expect(violations.some(v => v.type === 'overflow')).toBe(true);
  });

  test('should detect off-screen content', async () => {
    await page.setContent(`
      <div style="position: absolute; left: 2000px;">I am off screen</div>
    `);

    const analyzer = new ResponsiveAnalyzer();
    const { violations } = await analyzer.analyze(page, 'test-scan');

    expect(violations.some(v => v.type === 'hidden-content')).toBe(true);
  });

  test('should detect layout breaks (0 dimension)', async () => {
    await page.setContent(`
      <div style="width: 0; height: 0; overflow: hidden;">Invisible but has content</div>
    `);

    const analyzer = new ResponsiveAnalyzer();
    const { violations } = await analyzer.analyze(page, 'test-scan');

    expect(violations.some(v => v.type === 'layout-break')).toBe(true);
  });
});
