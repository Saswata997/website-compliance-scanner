import { test, expect, chromium } from '@playwright/test';
import { FontAnalyzer } from '@/core/analyzer/font-analyzer';

test.describe('Font Detection Module', () => {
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

  test('should detect fonts from a page', async () => {
    const url = 'https://example.com';
    await page.goto(url);

    const analyzer = new FontAnalyzer();
    const fonts = await analyzer.analyze(page, 'test-scan');

    expect(Array.isArray(fonts)).toBe(true);
    expect(fonts.length).toBeGreaterThan(0);

    // Verify structured response
    const font = fonts[0];
    expect(font).toHaveProperty('fontFamily');
    expect(font).toHaveProperty('source');
    expect(font).toHaveProperty('detectionLocation');
  });

  test('should identify system fonts correctly', async () => {
    await page.evaluate(() => {
      const div = document.createElement('div');
      div.style.fontFamily = 'Arial';
      div.id = 'test-font';
      document.body.appendChild(div);
    });

    const analyzer = new FontAnalyzer();
    const fonts = await analyzer.analyze(page, 'test-scan');
    const arial = fonts.find(f => f.fontFamily.toLowerCase().includes('arial'));

    expect(arial?.source).toBe('system');
  });

  test('should deduplicate fonts', async () => {
    await page.evaluate(() => {
      for(let i=0; i<5; i++) {
        const div = document.createElement('div');
        div.style.fontFamily = 'Open Sans';
        document.body.appendChild(div);
      }
    });

    const analyzer = new FontAnalyzer();
    const fonts = await analyzer.analyze(page, 'test-scan');
    const openSans = fonts.filter(f => f.fontFamily.toLowerCase().includes('open sans'));

    expect(openSans.length).toBe(1);
  });
});
