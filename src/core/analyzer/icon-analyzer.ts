import { Page } from 'playwright';
import { IconAsset } from '@/types/domain';

export class IconAnalyzer {
  private readonly LIBRARY_CONFIG = {
    'font-awesome': {
      classes: ['fa-', 'fas ', 'far ', 'fab '],
      families: ['Font Awesome', 'FontAwesome'],
      domains: ['fontawesome.com'],
      license: 'Commercial' as const, // Basic free version is available, but Pro is commercial
    },
    'material-icons': {
      classes: ['material-icons', 'material-symbols'],
      families: ['Material Icons', 'Material Symbols'],
      domains: ['fonts.googleapis.com/icon', 'material.design.com'],
      license: 'Apache' as const,
    },
    'bootstrap-icons': {
      classes: ['bi-'],
      families: ['bootstrap-icons'],
      domains: ['cdn.jsdelivr.net/npm/bootstrap-icons'],
      license: 'MIT' as const,
    },
    'heroicons': {
      classes: ['h-5 w-5', 'h-6 w-6'], // Common Tailwind sizes used with heroicons
      families: [],
      domains: ['heroicons.com'],
      license: 'MIT' as const,
    },
  };

  async analyze(page: Page, scanId: string): Promise<IconAsset[]> {
    const iconsMap = new Map<string, IconAsset>();

    // 1. Detect via CSS/Network (The most reliable for library identification)
    const networkIcons = await this.extractFromNetwork(page, scanId);
    networkIcons.forEach(icon => this.addToMap(iconsMap, icon));

    // 2. Detect via DOM Classes
    const domIcons = await this.extractFromDOM(page, scanId);
    domIcons.forEach(icon => this.addToMap(iconsMap, icon));

    // 3. Detect via Computed Styles (Font Family)
    const styleIcons = await this.extractFromStyles(page, scanId);
    styleIcons.forEach(icon => this.addToMap(iconsMap, icon));

    return Array.from(iconsMap.values());
  }

  private async extractFromNetwork(page: Page, scanId: string): Promise<Partial<IconAsset>[]> {
    return await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('link[href]')).map(l => (l as HTMLLinkElement).href);
      const results: any[] = [];

      links.forEach(url => {
        for (const [lib, config] of Object.entries(window.CONFIG_LIBRARIES || {})) {
          if (config.domains.some(d => url.includes(d))) {
            results.push({
              library: lib,
              url: url,
              detectionLocation: 'network',
              licenseType: config.license,
            });
          }
        }
      });
      return results;
    }, {
      // We inject the config since evaluate runs in the browser context
      CONFIG_LIBRARIES: this.LIBRARY_CONFIG
    });
  }

  // Since evaluate can't easily take complex objects as arguments in some versions,
  // I'll implement the logic inside the evaluate block by passing a serialized config.
  private async extractFromDOM(page: Page, scanId: string): Promise<Partial<IconAsset>[]> {
    const config = JSON.stringify(this.LIBRARY_CONFIG);
    return await page.evaluate((configStr) => {
      const config = JSON.parse(configStr);
      const icons: any[] = [];
      const allElements = document.querySelectorAll('*');

      for (const el of allElements) {
        const className = el.className;
        if (typeof className !== 'string') continue;

        for (const [lib, cfg] of Object.entries(config)) {
          if (cfg.classes.some(cls => className.includes(cls))) {
            icons.push({
              library: lib,
              detectionLocation: 'dom',
              licenseType: cfg.license,
            });
            break;
          }
        }
      }
      return icons;
    }, config);
  }

  private async extractFromStyles(page: Page, scanId: string): Promise<Partial<IconAsset>[]> {
    const config = JSON.stringify(this.LIBRARY_CONFIG);
    return await page.evaluate((configStr) => {
      const config = JSON.parse(configStr);
      const icons: any[] = [];
      const allElements = document.querySelectorAll('*');

      for (const el of allElements) {
        const style = window.getComputedStyle(el);
        const family = style.fontFamily;
        if (family) {
          for (const [lib, cfg] of Object.entries(config)) {
            if (cfg.families.some(fam => family.includes(fam))) {
              icons.push({
                library: lib,
                detectionLocation: 'css',
                licenseType: cfg.license,
              });
            }
          }
        }
      }
      return icons;
    }, config);
  }

  private addToMap(map: Map<string, IconAsset>, data: Partial<IconAsset>, scanId: string) {
    if (!data.library) return;
    const key = data.library;

    const icon: IconAsset = {
      id: Math.random().toString(36).substr(2, 9),
      library: data.library as any,
      licenseType: data.licenseType as any,
      detectionLocation: data.detectionLocation as any,
      url: data.url,
      scanId: (data as any).scanId || 'pending',
    };

    if (!map.has(key)) {
      map.set(key, icon);
    }
  }
}
