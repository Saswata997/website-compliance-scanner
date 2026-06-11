export type ScanStatus = 'PENDING' | 'CRAWLING' | 'ANALYZING' | 'COMPLETED' | 'FAILED';

export enum FindingCategory {
  LEGAL = 'LEGAL',
  A11Y = 'A11Y',
  DESIGN = 'DESIGN',
  SEO = 'SEO',
}

export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface FontAsset {
  id: string;
  url: string;
  fontFamily: string;
  fontStyle?: string;
  fontWeight?: string;
  source: 'google' | 'adobe' | 'self-hosted' | 'system' | 'unknown';
  detectionLocation: 'css' | 'computed' | 'network';
  isCommercial: boolean;
  licenseSource?: string;
  scanId: string;
}

export interface ImageLicenseAnalysis {
  provider: 'shutterstock' | 'getty' | 'adobe-stock' | 'istock' | 'none' | 'unknown';
  hasWatermarkFlag: boolean;
  licenseStatus: 'LICENSED' | 'UNLICENSED' | 'UNKNOWN';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendation: string;
}

export interface IconAsset {
  id: string;
  library: 'font-awesome' | 'heroicons' | 'material-icons' | 'bootstrap-icons' | 'unknown';
  version?: string;
  licenseType: 'MIT' | 'Apache' | 'Commercial' | 'Unknown';
  detectionLocation: 'css' | 'dom' | 'network';
  url?: string; // For CDN links
  scanId: string;
}

export interface ColorMetric {
  hex: string;
  rgb: string;
  count: number;
  usage: 'background' | 'text' | 'border';
  role: 'primary' | 'secondary' | 'accent' | 'neutral' | 'unknown';
}

export interface DesignReport {
  palette: ColorMetric[];
  inconsistentColors: { color: string; similarTo: string }[];
  contrastViolations: number;
}

export interface ComplianceMetadata {
  hasPrivacyPolicy: boolean;
  hasTermsOfService: boolean;
  hasCookiePolicy: boolean;
  hasCookieBanner: boolean;
  missingPolicies: string[];
}

export interface ResponsiveViolation {
  viewport: 'mobile' | 'tablet' | 'desktop';
  type: 'overflow' | 'hidden-content' | 'layout-break';
  message: string;
  selector?: string;
  recommendation: string;
}

export interface CategoryScore {
  category: string;
  score: number;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  findingsCount: number;
}

export interface RiskScoreReport {
  overallScore: number;
  overallLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  categoryScores: CategoryScore[];
  summary: string;
}

export interface ImageRiskMetadata {
  isStockImage: boolean;
  isThirdParty: boolean;
  isCdnImage: boolean;
  hasAltText: boolean;
  optimizationRisk: 'LOW' | 'MEDIUM' | 'HIGH'; // Based on size/dimensions
}

export interface ImageAsset {
  id: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
  fileSize?: number;
  mimeType?: string;
  source: 'self-hosted' | 'cdn' | 'third-party' | 'stock' | 'unknown';
  riskMetadata?: ImageRiskMetadata;
  scanId: string;
}

export interface Finding {
  id: string;
  category: FindingCategory;
  severity: Severity;
  message: string;
  recommendation?: string;
  scanId: string;
  fontAssetId?: string;
  imageAssetId?: string;
  screenshotId?: string;
  selector?: string; // Added for accessibility/design pinpointing
}

export interface ScanReport {
  id: string;
  scanId: string;
  riskScore: number;
  summary?: string;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export interface ScanResult {
  scanId: string;
  url: string;
  riskScore: number;
  findings: Finding[];
  fonts: FontAsset[];
  images: ImageAsset[];
}

export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  mimeType: string;
  timestamp: number;
}

export interface ScreenshotMetadata {
  id: string;
  url: string;
  viewport: 'desktop' | 'tablet' | 'mobile' | 'fullpage';
  filePath: string;
  width: number;
  height: number;
  timestamp: number;
}
