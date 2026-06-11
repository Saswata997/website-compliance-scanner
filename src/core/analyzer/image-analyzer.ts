import { ImageAsset, ImageRiskMetadata, Finding, FindingCategory, Severity } from '@/types/domain';

export class ImageAnalyzer {
  private readonly STOCK_DOMAINS = ['shutterstock', 'gettyimages', 'adobe-stock', 'istockphoto', 'pixabay', 'pexels', 'unsplash'];
  private readonly CDN_DOMAINS = ['cloudinary', 'imgix', 'fastly', 'akamai', 'cloudfront'];

  async analyze(image: any, baseUrl: string): Promise<{
    asset: ImageAsset,
    findings: Finding[]
  }> {
    const url = image.url;
    const domain = this.extractDomain(url);

    // 1. Determine Source
    let source: ImageAsset['source'] = 'unknown';
    if (domain === new URL(baseUrl).hostname) {
      source = 'self-hosted';
    } else if (this.STOCK_DOMAINS.some(d => domain.includes(d))) {
      source = 'stock';
    } else if (this.CDN_DOMAINS.some(d => domain.includes(d))) {
      source = 'cdn';
    } else {
      source = 'third-party';
    }

    // 2. Generate Risk Metadata
    const riskMetadata: ImageRiskMetadata = {
      isStockImage: source === 'stock',
      isThirdParty: source === 'third-party' || source === 'stock',
      isCdnImage: source === 'cdn',
      hasAltText: !!image.altText,
      optimizationRisk: this.calculateOptimizationRisk(image),
    };

    // 3. Generate Findings
    const findings: Finding[] = [];

    if (source === 'stock') {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.LEGAL,
        severity: Severity.HIGH,
        message: `Image hosted on a stock provider (${domain}). Verify commercial license.`,
        recommendation: 'Ensure you have a license for this stock image or replace it with a royalty-free asset.',
        scanId: image.scanId,
        imageAssetId: image.id,
      });
    }

    if (source === 'third-party') {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.LEGAL,
        severity: Severity.MEDIUM,
        message: `Image hosted on a third-party domain (${domain}).`,
        recommendation: 'Host images locally or use a trusted CDN to avoid broken links and potential licensing issues.',
        scanId: image.scanId,
        imageAssetId: image.id,
      });
    }

    if (!riskMetadata.hasAltText) {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.A11Y,
        severity: Severity.MEDIUM,
        message: `Image is missing an alt attribute.`,
        recommendation: 'Add a descriptive alt text to improve accessibility for screen readers.',
        scanId: image.scanId,
        imageAssetId: image.id,
      });
    }

    if (riskMetadata.optimizationRisk === 'HIGH') {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: FindingCategory.DESIGN,
        severity: Severity.LOW,
        message: `Image may be unoptimized (large dimensions).`,
        recommendation: 'Resize the image to match the display area or use a responsive image set (srcset).',
        scanId: image.scanId,
        imageAssetId: image.id,
      });
    }

    return {
      asset: {
        ...image,
        source,
        riskMetadata,
      },
      findings,
    };
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }

  private calculateOptimizationRisk(image: any): ImageRiskMetadata['optimizationRisk'] {
    if (!image.width || !image.height) return 'UNKNOWN' as any;

    const area = image.width * image.height;
    if (area > 4000 * 4000) return 'HIGH'; // Extremely large images
    if (area > 2000 * 2000) return 'MEDIUM';
    return 'LOW';
  }
}
