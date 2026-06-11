import { test, expect, chromium } from '@playwright/test';
import { Crawler } from '@/core/scanner/crawler';
import { Extractor } from '@/core/scanner/extractor';

test.describe('Scanning Engine', () => {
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

  test('Crawler should validate URLs', async () => {
    const crawler = new Crawler('https://example.com');
    // @ts-expect-error - testing invalid input
    await expect(crawler.crawl(page, 'not-a-url')).rejects.toThrow('Invalid URL provided');
  });

  test('Extractor should capture HTML, CSS and Network Requests', async () => {
    const url = 'https://example.com';
    await page.goto(url, { waitUntil: 'networkidle' });

    const extractor = new Extractor();
    const data = await extractor.extractPageData(page, url);

    expect(data.url).toBe(url);
    expect(data.html).toContain('<!DOCTYPE html>');
    expect(Array.isArray(data.css)).toBe(true);
    expect(data.networkRequests.length).toBeGreaterThan(0);
  });

  test('Crawler should discover internal links', async () => {
    // Use a known site with links or a mock page
    const url = 'https://example.com';
    const crawler = new Crawler(url, 1);
    const data = await crawler.crawl(page, url);

    expect(data.length).toBeGreaterThan(0);
    expect(crawler.getVisitedUrls()).toContain(url);
  });
});
