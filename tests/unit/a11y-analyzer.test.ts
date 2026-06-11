import { test, expect, chromium } from '@playwright/test';
import { A11yAnalyzer } from '@/core/analyzer/a11y-analyzer';

test.describe('Accessibility Scanner', () => {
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

  test('should detect missing alt text and contrast issues', async () => {
    await page.setContent(`
      <html>
        <body>
          <img src="test.jpg" /> <!-- Missing alt -->
          <div style="background: white; color: #eee; padding: 10px;">Low Contrast</div>
        </body>
      </html>
    `);

    const analyzer = new A11yAnalyzer();
    const findings = await analyzer.analyze(page, 'test-scan');

    expect(findings.length).toBeGreaterThan(0);

    const altFinding = findings.find(f => f.message.toLowerCase().includes('alt'));
    expect(altFinding).toBeDefined();
    expect(altFinding?.selector).toBeDefined();
  });

  test('should detect heading hierarchy violations', async () => {
    await page.setContent(`
      <html>
        <body>
          <h1>Main Title</h1>
          <h3>Skipped H2</h3>
        </body>
      </html>
    `);

    const analyzer = new A11yAnalyzer();
    const findings = await analyzer.analyze(page, 'test-scan');

    const hierarchyFinding = findings.find(f => f.message.includes('Heading level skipped'));
    expect(hierarchyFinding).toBeDefined();
    expect(hierarchyFinding?.severity).toBe('MEDIUM');
  });

  test('should flag missing H1', async () => {
    await page.setContent(`
      <html>
        <body>
          <h2>Just a subtitle</h2>
        </body>
      </html>
    `);

    const analyzer = new A11yAnalyzer();
    const findings = await analyzer.analyze(page, 'test-scan');

    const h1Finding = findings.find(f => f.message.includes('missing an H1'));
    expect(h1Finding).toBeDefined();
    expect(h1Finding?.severity).toBe('HIGH');
  });
});
