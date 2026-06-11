import { Page } from 'playwright';
import { FontAsset } from '@/types/domain';

export class FontAnalyzer {
  async analyze(page: Page, scanId: string): Promise<FontAsset[]> {
    const fontsMap = new Map<string, FontAsset>();

    // 1. Extract from Computed Styles (What is actually rendered)
    const computedFonts = await this.extractFromComputedStyles(page);
    computedFonts.forEach(f => this.addToMap(fontsMap, f, scanId));

    // 2. Extract from CSS @font-face rules (What is defined)
    const cssFonts = await this.extractFromCSSRules(page);
    cssFonts.forEach(f => this.addToMap(fontsMap, f, scanId));

    // 3. Cross-reference with Network Requests (What was downloaded)
    // This is handled by mapping the identified fonts to actual URLs found in network traffic
    const networkFonts = await this.extractFromNetwork(page);
    networkFonts.forEach(f => this.addToMap(fontsMap, f, scanId));

    return Array.from(fontsMap.values());
  }

  private async extractFromComputedStyles(page: Page): Promise<Partial<FontAsset>[]> {
    return await page.evaluate(() => {
      const families = new Set<string>();
      const allElements = document.querySelectorAll('*');

      for (const el of allElements) {
        const style = window.getComputedStyle(el);
        const family = style.fontFamily;
        if (family) {
          // Split family string like "Open Sans", "Helvetica", sans-serif
          family.split(',').forEach(f => families.add(f.trim().replace(/['"]/g, '')));
        }
      }

      return Array.from(families).map(family => ({
        fontFamily: family,
        detectionLocation: 'computed',
        source: 'unknown', // Will be refined by other methods
      }));
    });
  }

  private async extractFromCSSRules(page: Page): Promise<Partial<FontAsset>[]> {
    return await page.evaluate(() => {
      const fonts: any[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          const rules = Array.from(sheet.cssRules);
          for (const rule of rules) {
            if (rule instanceof CSSFontFaceRule) {
              const family = rule.style.fontFamily.replace(/['"]/g, '');
              const src = rule.style.src || '';
              fonts.push({
                fontFamily: family,
                url: src,
                detectionLocation: 'css',
              });
            }
          }
        } catch (e) {
          // CORS restriction
        }
      }
      return fonts;
    });
  }

  private async extractFromNetwork(page: Page): Promise<Partial<FontAsset>[]> {
    // We query the page for all network requests that matched font mime-types
    // This requires the service to have captured requests, but for a standalone analyzer
    // we can check the DOM for sources or just use a proxy.
    // For now, we'll use the CSS source mapping as the primary URL source.
    return [];
  }

  private addToMap(map: Map<string, FontAsset>, data: Partial<FontAsset>, scanId: string) {
    const key = data.fontFamily?.toLowerCase() || 'unknown';
    if (!data.fontFamily) return;

    const existing = map.get(key);

    // Determine source based on URL
    let source: FontAsset['source'] = 'unknown';
    const url = data.url || '';
    if (url.includes('fonts.googleapis.com') || url.includes('gstatic.com')) source = 'google';
    else if (url.includes('usefont.adobe.com') || url.includes('adobe.com')) source = 'adobe';
    else if (url.startsWith('http') || url.startsWith('/')) source = 'self-hosted';
    else if (this.isSystemFont(data.fontFamily)) source = 'system';

    const font: FontAsset = {
      id: Math.random().toString(36).substr(2, 9),
      fontFamily: data.fontFamily,
      url: data.url || 'N/A',
      source: source,
      detectionLocation: data.detectionLocation as any,
      isCommercial: source === 'adobe' || (source === 'self-hosted' && this.checkCommercialDb(data.fontFamily)),
      scanId,
    };

    // Update existing if we found a more specific source (e.g. computed -> css rule)
    if (!existing || (existing.source === 'unknown' && source !== 'unknown')) {
      map.set(key, font);
    }
  }

  private isSystemFont(family: string): boolean {
    const systemFonts = ['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Georgia', 'Comic Sans MS', 'Trebuchet MS', 'Verdana', 'Geneva', 'sans-serif', 'serif', 'monospace'];
    return systemFonts.some(f => family.toLowerCase().includes(f.toLowerCase()));
  }

  private checkCommercialDb(family: string): boolean {
    // Mock database of known commercial fonts
    const commercialFonts = ['Helvetica Now', 'Futura', 'Gotham', 'Proxima Nova', 'Circular'];
    return commercialFonts.some(f => family.toLowerCase().includes(f.toLowerCase()));
  }
}
