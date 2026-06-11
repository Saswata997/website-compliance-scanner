import { ImageAsset } from '@/types/domain';

export class ImageLicenseAnalyzer {
  private readonly PROVIDER_CONFIG = {
    shutterstock: {
      domains: ['shutterstock.com'],
      watermarkKeywords: ['preview', 'thumb', 'watermark', 'shutterstock_logo'],
      recommendation: 'This image is hosted on Shutterstock. Please provide a valid license key or replace with a royalty-free asset.',
    },
    getty: {
      domains: ['gettyimages.com', 'gettyimagescontent.com'],
      watermarkKeywords: ['preview', 'gettyimages'],
      recommendation: 'Getty Images assets require strict licensing. Verify the license for this specific image ID.',
    },
    'adobe-stock': {
      domains: ['adobe.stock', 'stock.adobe.com'],
      watermarkKeywords: ['preview', 'adobe-stock'],
      recommendation: 'Adobe Stock image detected. Ensure the license is tied to the company account.',
    },
    istock: {
      domains: ['istockphoto.com'],
      watermarkKeywords: ['preview', 'istock'],
      recommendation: 'iStock image detected. Verify the purchase order for this asset.',
    },
  };

  async analyze(image: ImageAsset): Promise<{
    analysis: any,
    findings: any[]
  }> {
    const url = image.url;
    const domain = this.extractDomain(url);
    let detectedProvider: string = 'none';
    let hasWatermarkFlag = false;

    // 1. Identify Provider
    for (const [provider, config] of Object.entries(this.PROVIDER_CONFIG)) {
      if (config.domains.some(d => domain.includes(d))) {
        detectedProvider = provider;

        // 2. Check for "Watermark" flags in the URL
        // Stock providers typically use specific URL patterns for un-licensed previews
        if (config.watermarkKeywords.some(keyword => url.toLowerCase().includes(keyword))) {
          hasWatermarkFlag = true;
        }
        break;
      }
    }

    // 3. Determine Status
    let licenseStatus: 'LICENSED' | 'UNLICENSED' | 'UNKNOWN' = 'UNKNOWN';
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    let recommendation = 'No license issues detected.';

    if (detectedProvider !== 'none') {
      if (hasWatermarkFlag) {
        licenseStatus = 'UNLICENSED';
        riskLevel = 'HIGH';
        recommendation = this.PROVIDER_CONFIG[detectedProvider as keyof typeof this.PROVIDER_CONFIG].recommendation;
      } else {
        licenseStatus = 'UNKNOWN'; // Host is a stock site, but no preview flag found
        riskLevel = 'MEDIUM';
        recommendation = 'Image is hosted on a stock provider. Please verify if it is a licensed version.';
      }
    }

    const analysis = {
      provider: detectedProvider,
      hasWatermarkFlag,
      licenseStatus,
      riskLevel,
      recommendation,
    };

    // Generate Findings
    const findings: any[] = [];
    if (riskLevel !== 'LOW') {
      findings.push({
        id: Math.random().toString(36).substr(2, 9),
        category: 'LEGAL',
        severity: riskLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
        message: `Image license risk: ${detectedProvider === 'none' ? 'Unknown source' : detectedProvider}. ${hasWatermarkFlag ? 'Watermark flags detected in URL.' : ''}`,
        recommendation,
        imageAssetId: image.id,
      });
    }

    return { analysis, findings };
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }
}
