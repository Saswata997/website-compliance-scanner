import { Page } from 'playwright';
import { Asset, AssetType, RawPageData, NetworkRequest } from '@/types/domain';

export class Extractor {
  async extractPageData(page: Page, url: string): Promise<RawPageData> {
    const networkRequests: NetworkRequest[] = [];

    page.on('response', response => {
      networkRequests.push({
        url: response.url(),
        method: response.request().method(),
        status: response.status(),
        mimeType: response.headers()['content-type'] || 'unknown',
        timestamp: Date.now(),
      });
    });

    const html = await page.content();
    const css = await this.extractCSS(page);
    const assets = await this.extractAssets(page);

    return {
      url,
      html,
      css,
      assets,
      networkRequests,
    };
  }

  private async extractCSS(page: Page): Promise<string[]> {
    return await page.evaluate(() => {
      const styles: string[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          const rules = Array.from(sheet.cssRules).map(rule => rule.cssText).join('\\n');
          styles.push(rules);
        } catch (e) {
          styles.push(`/* Could not extract style from ${sheet.href} due to CORS */`);
        }
      }
      return styles;
    });
  }

  private async extractAssets(page: Page): Promise<Asset[]> {
    const assets: Asset[] = [];

    // Extract rich image data using page.evaluate
    const imageData = await page.evaluate(() => {
      const images = Array.from(document.querySelectorAll('img'));
      return images.map(img => {
        const el = img as HTMLImageElement;
        return {
          src: el.src,
          alt: el.alt,
          width: el.naturalWidth,
          height: el.naturalHeight,
        };
      });
    });

    imageData.forEach(img => {
      assets.push({
        id: Math.random().toString(36).substr(2, 9),
        url: img.src,
        type: AssetType.IMAGE,
        // We temporarily store extra metadata in a way the analyzer can use,
        // since the Asset interface is shared.
        // In a production app, we'd use a separate internal data transfer object (DTO).
        scanId: '',
        ...(img.alt && { altText: img.alt }),
        ...(img.width && { width: img.width }),
        ...(img.height && { height: img.height }),
      } as any);
    });

    return assets;
  }
}
