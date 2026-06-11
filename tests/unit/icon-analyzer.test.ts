import { test, expect, chromium } from '@playwright/test';
import { IconAnalyzer } from '@/core/analyzer/icon-analyzer';

test.describe('Icon Detection Engine', () => {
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

  test('should detect Font Awesome icons via classes', async () => {
    await page.setContent('<i class="fas fa-user"></i>');

    const analyzer = new IconAnalyzer();
    const icons = await analyzer.analyze(page, 'test-scan');

    expect(icons.some(i => i.library === 'font-awesome')).toBe(true);
  });

  test('should detect Material Icons via classes', async () => {
    await page.setContent('<span class="material-icons">face</span>');

    const analyzer = new IconAnalyzer();
    const icons = await analyzer.analyze(page, 'test-scan');

    expect(icons.some(i => i.library === 'material-icons')).toBe(true);
  });

  test('should detect Bootstrap Icons via classes', async () => {
    await page.setContent('<i class="bi bi-alarm"></i>');

    const analyzer = new IconAnalyzer();
    const icons = await analyzer.analyze(page, 'test-scan');

    expect(icons.some(i => i.library === 'bootstrap-icons')).toBe(true);
  });

  test('should deduplicate detected libraries', async () => {
    await page.setContent(`
      <i class="fas fa-user"></i>
      <i class="fas fa-envelope"></i>
    `);

    const analyzer = new IconAnalyzer();
    const icons = await analyzer.analyze(page, 'test-scan');

    const faIcons = icons.filter(i => i.library === 'font-awesome');
    expect(faIcons.length).toBe(1);
  });
});
