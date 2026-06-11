import { test, expect } from '@playwright/test';
import { ImageLicenseAnalyzer } from '@/core/analyzer/image-license-analyzer';

test.describe('Image License Analyzer', () => {
  const analyzer = new ImageLicenseAnalyzer();

  test('should detect Shutterstock watermarked images', async () => {
    const mockImage = {
      id: '1',
      url: 'https://images.shutterstock.com/image-preview/12345.jpg',
      scanId: 'scan-1',
    } as any;

    const { analysis, findings } = await analyzer.analyze(mockImage);

    expect(analysis.provider).toBe('shutterstock');
    expect(analysis.hasWatermarkFlag).toBe(true);
    expect(analysis.licenseStatus).toBe('UNLICENSED');
    expect(analysis.riskLevel).toBe('HIGH');
    expect(findings.length).toBe(1);
    expect(findings[0].severity).toBe('HIGH');
  });

  test('should detect Getty Images without explicit watermark flags', async () => {
    const mockImage = {
      id: '2',
      url: 'https://media.gettyimages.com/id/12345/photo/image.jpg',
      scanId: 'scan-1',
    } as any;

    const { analysis } = await analyzer.analyze(mockImage);

    expect(analysis.provider).toBe('getty');
    expect(analysis.hasWatermarkFlag).toBe(false);
    expect(analysis.licenseStatus).toBe('UNKNOWN');
    expect(analysis.riskLevel).toBe('MEDIUM');
  });

  test('should treat self-hosted images as low risk', async () => {
    const mockImage = {
      id: '3',
      url: 'https://example.com/assets/logo.png',
      scanId: 'scan-1',
    } as any;

    const { analysis, findings } = await analyzer.analyze(mockImage);

    expect(analysis.provider).toBe('none');
    expect(analysis.riskLevel).toBe('LOW');
    expect(findings.length).toBe(0);
  });

  test('should detect Adobe Stock images', async () => {
    const mockImage = {
      id: '4',
      url: 'https://stock.adobe.com/preview/adobe-stock-image.jpg',
      scanId: 'scan-1',
    } as any;

    const { analysis } = await analyzer.analyze(mockImage);

    expect(analysis.provider).toBe('adobe-stock');
    expect(analysis.hasWatermarkFlag).toBe(true);
  });
});
