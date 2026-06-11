import { test, expect, chromium } from '@playwright/test';
import { ImageAnalyzer } from '@/core/analyzer/image-analyzer';

test.describe('Image Detection Engine', () => {
  const analyzer = new ImageAnalyzer();
  const baseUrl = 'https://example.com';

  test('should identify self-hosted images', async () => {
    const mockImage = {
      id: '1',
      url: 'https://example.com/logo.png',
      altText: 'Logo',
      width: 100,
      height: 100,
      scanId: 'scan-1',
    };

    const result = await analyzer.analyze(mockImage, baseUrl);
    expect(result.asset.source).toBe('self-hosted');
    expect(result.findings).toHaveLength(0);
  });

  test('should identify stock images and generate legal findings', async () => {
    const mockImage = {
      id: '2',
      url: 'https://images.shutterstock.com/photo-123.jpg',
      altText: 'Stock Photo',
      width: 800,
      height: 600,
      scanId: 'scan-1',
    };

    const result = await analyzer.analyze(mockImage, baseUrl);
    expect(result.asset.source).toBe('stock');
    expect(result.asset.riskMetadata.isStockImage).toBe(true);
    expect(result.findings.some(f => f.category === 'LEGAL')).toBe(true);
  });

  test('should detect missing alt text for a11y', async () => {
    const mockImage = {
      id: '3',
      url: 'https://example.com/pic.jpg',
      altText: '',
      width: 100,
      height: 100,
      scanId: 'scan-1',
    };

    const result = await analyzer.analyze(mockImage, baseUrl);
    expect(result.findings.some(f => f.category === 'A11Y')).toBe(true);
  });

  test('should detect oversized images', async () => {
    const mockImage = {
      id: '4',
      url: 'https://example.com/huge.jpg',
      altText: 'Huge',
      width: 5000,
      height: 5000,
      scanId: 'scan-1',
    };

    const result = await analyzer.analyze(mockImage, baseUrl);
    expect(result.asset.riskMetadata.optimizationRisk).toBe('HIGH');
    expect(result.findings.some(f => f.category === 'DESIGN')).toBe(true);
  });
});
