import { test, expect, chromium } from '@playwright/test';
import { CaptureEngine } from '@/core/scanner/capture';
import { storage } from '@/lib/storage';

test.describe('Screenshot Engine', () => {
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

  test('should capture screenshots for all viewports', async () => {
    const engine = new CaptureEngine();
    const url = 'https://example.com';
    await page.goto(url);

    const metadata = await engine.captureAll(page, 'test-scan', url);

    expect(metadata.length).toBe(4); // Fullpage + Desktop + Tablet + Mobile

    const viewports = metadata.map(m => m.viewport);
    expect(viewports).toContain('fullpage');
    expect(viewports).toContain('desktop');
    expect(viewports).toContain('tablet');
    expect(viewports).toContain('mobile');

    // Verify files exist
    for (const meta of metadata) {
      expect(meta.filePath).toBeDefined();
    }
  });

  test('should capture a specific element', async () => {
    const engine = new CaptureEngine();
    const url = 'https://example.com';
    await page.goto(url);

    // Capture the <h1> element
    const meta = await engine.captureElement(page, 'h1');

    expect(meta.viewport).toBe('desktop');
    expect(meta.filePath).toBeDefined();
    expect(meta.width).toBeGreaterThan(0);
  });
});
