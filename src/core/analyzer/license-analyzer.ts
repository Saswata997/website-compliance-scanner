import { prisma } from '@/lib/prisma';
import { FontAsset } from '@/types/domain';
import { Severity, FindingCategory } from '@prisma/client';

export interface LicenseAnalysis {
  licenseType: 'OPEN_SOURCE' | 'COMMERCIAL' | 'UNKNOWN';
  riskScore: number;
  recommendation: string;
  licenseUrl?: string;
}

export class LicenseAnalyzer {
  async analyze(font: FontAsset): Promise<LicenseAnalysis> {
    // 1. Check the knowledge base in DB
    const licenseData = await prisma.fontLicense.findUnique({
      where: { fontFamily: font.fontFamily },
    });

    if (licenseData) {
      return this.mapLicenseToAnalysis(licenseData);
    }

    // 2. Fallback heuristics if not in DB
    return this.analyzeByHeuristics(font);
  }

  private mapLicenseToAnalysis(data: any): LicenseAnalysis {
    switch (data.licenseType) {
      case 'OPEN_SOURCE':
        return {
          licenseType: 'OPEN_SOURCE',
          riskScore: 0,
          recommendation: 'This font is open source and safe to use.',
          licenseUrl: data.licenseUrl,
        };
      case 'COMMERCIAL':
        return {
          licenseType: 'COMMERCIAL',
          riskScore: 80,
          recommendation: `This is a commercial font. ${data.recommendedAlternative ? `Consider using ${data.recommendedAlternative} as a free alternative.` : 'Verify that you have a valid commercial license.'}`,
          licenseUrl: data.licenseUrl,
        };
      default:
        return {
          licenseType: 'UNKNOWN',
          riskScore: 40,
          recommendation: 'License status unknown. Please verify the license for this font.',
        };
    }
  }

  private analyzeByHeuristics(font: FontAsset): LicenseAnalysis {
    // If source is google, it's generally open source (OFL)
    if (font.source === 'google') {
      return {
        licenseType: 'OPEN_SOURCE',
        riskScore: 0,
        recommendation: 'This font is provided by Google Fonts and is typically open source.',
      };
    }

    // If it's adobe or flagged as commercial, high risk
    if (font.source === 'adobe' || font.isCommercial) {
      return {
        licenseType: 'COMMERCIAL',
        riskScore: 80,
        recommendation: 'This font appears to be from a commercial provider. Verify licensing.',
      };
    }

    // System fonts are generally safe
    if (font.source === 'system') {
      return {
        licenseType: 'OPEN_SOURCE',
        riskScore: 0,
        recommendation: 'This is a system font, generally safe for web use.',
      };
    }

    return {
      licenseType: 'UNKNOWN',
      riskScore: 40,
      recommendation: 'Unable to determine license source automatically. Manual verification required.',
    };
  }
}
