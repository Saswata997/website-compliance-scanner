import { Page } from 'playwright';
import { ScreenshotMetadata } from '@/types/domain';
import { storage } from '@/lib/storage';
import path from 'path';

export interface ViewportConfig {
  name: 'desktop' | 'tablet' | 'mobile';
  width: number;
  height: number;
  deviceScaleFactor?: number;
  isMobile?: boolean;
  hasTouch?: boolean;
}

const VIEWPORTS: ViewportConfig[] = [
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 667, isMobile: true, hasTouch: true },
];

export class CaptureEngine {
  async captureAll(page: Page, scanId: string, url: string): Promise<ScreenshotMetadata[]> {
    const metadata: ScreenshotMetadata[] = [];

    // 1. Full Page Screenshot (Default Viewport)
    const fullPageMeta = await this.takeScreenshot(page, scanId, url, 'fullpage', { fullPage: true });
    metadata.push(fullPageMeta);

    // 2. Device Specific Screenshots
    for (const config of VIEWPORTS) {
      // We create a new context or resize the current one
      // To avoid affecting the main crawler, we resize the viewport
      await page.setViewportSize({ width: config.width, height: config.height });

      const meta = await this.takeScreenshot(page, scanId, url, config.name);
      metadata.push(meta);
    }

    // Reset to desktop
    await page.setViewportSize({ width: 1920, height: 1080 });

    return metadata;
  }

  async captureElement(page: Page, selector: string, scanId: string): Promise<ScreenshotMetadata> {
    const element = await page.$(selector);
    if (!element) throw new Error(`Element ${selector} not found for screenshot`);

    const fileName = `element_${scanId}_${Date.now()}.png`;
    const buffer = await element.screenshot();
    const filePath = await storage.saveFile(fileName, buffer);

    return {
      id: Math.random().toString(36).substr(2, 9),
      url: page.url(),
      viewport: 'desktop', // Elements are usually captured in current viewport
      filePath,
      width: (await element.boundingBox())?.width || 0,
      height: (await element.boundingBox())?.height || 0,
      timestamp: Date.now(),
    };
  }

  private async takeScreenshot(
    page: Page,
    scanId: string,
    url: string,
    type: 'desktop' | 'tablet' | 'mobile' | 'fullpage',
    options: { fullPage?: boolean } = {}
  ): Promise<ScreenshotMetadata> {
    const fileName = `scan_${scanId}_${type}_${Date.now()}.png`;
    const buffer = await page.screenshot({
      fullPage: options.fullPage || false,
      type: 'png'
    });

    const filePath = await storage.saveFile(fileName, buffer);
    const dimensions = await page.viewportSize();

    return {
      id: Math.random().toString(36).substr(2, 9),
      url,
      viewport: type,
      filePath,
      width: dimensions?.width || 0,
      height: dimensions?.height || 0,
      timestamp: Date.now(),
    };
  }
}
