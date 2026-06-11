import { Page } from 'playwright';
import { RawPageData } from '@/types/domain';
import { Extractor } from './extractor';

export class Crawler {
  private visitedUrls: Set<string> = new Set();
  private extractor: Extractor = new Extractor();

  constructor(private baseUrl: string, private maxDepth: number = 2) {}

  async crawl(page: Page, currentUrl: string = this.baseUrl, depth: number = 0): Promise<RawPageData[]> {
    if (depth > this.maxDepth || this.visitedUrls.has(currentUrl)) {
      return [];
    }

    this.visitedUrls.add(currentUrl);
    const pagesData: RawPageData[] = [];

    try {
      this.validateUrl(currentUrl);

      await page.goto(currentUrl, {
        waitUntil: 'networkidle',
        timeout: 30000
      });

      const pageData = await this.extractor.extractPageData(page, currentUrl);
      pagesData.push(pageData);

      const links = await page.$$eval('a[href]', (elements) =>
        elements.map(el => (el as HTMLAnchorElement).href)
      );

      const internalLinks = links.filter(url => {
        try {
          const parsed = new URL(url);
          return parsed.origin === new URL(this.baseUrl).origin;
        } catch {
          return false;
        }
      });

      for (const link of internalLinks) {
        const nestedData = await this.crawl(page, link, depth + 1);
        pagesData.push(...nestedData);
      }
    } catch (error) {
      console.error(`Failed to crawl ${currentUrl}:`, error);
    }

    return pagesData;
  }

  private validateUrl(url: string): void {
    try {
      new URL(url);
    } catch (e) {
      throw new Error(`Invalid URL provided: ${url}`);
    }
  }

  getVisitedUrls() {
    return Array.from(this.visitedUrls);
  }
}
