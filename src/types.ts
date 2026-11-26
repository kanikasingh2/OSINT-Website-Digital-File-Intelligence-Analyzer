export interface WebsiteScanResult {
  target: string;
  host: string;
  scanTime: string;
  isSample: boolean;
  aiSummary?: string;
  pageMeta: {
    title: string;
    description: string;
    keywords: string;
    canonical: string;
    language: string;
    charset: string;
    generator: string;
    author: string;
    favicon: string;
    openGraph: Record<string, string>;
    twitter: Record<string, string>;
    counts: {
      internalLinks: number;
      externalLinks: number;
      images: number;
      scripts: number;
      stylesheets: number;
      forms: number;
    };
    emails: string[];
    phones: string[];
    socialLinks: string[];
  };
  techStack: string[];
  securityHeaders: Record<string, string>;
  rawHeaders: Record<string, string>;
  dns: {
    A: string[];
    AAAA: string[];
    MX: string[];
    TXT: string[];
    NS: string[];
  };
  ssl: {
    subject?: string;
    issuer?: string;
    valid_from?: string;
    valid_to?: string;
    serialNumber?: string;
    fingerprint?: string;
    bits?: number;
    protocol?: string;
    error?: string;
  };
  whois: {
    registrar: string;
    created: string;
    expires: string;
    raw: string;
  };
  geoIP: {
    ip: string;
    country: string;
    countryCode: string;
    regionName?: string;
    city?: string;
    zip?: string;
    lat?: number;
    lon?: number;
    isp?: string;
    org?: string;
    as?: string;
  };
  robots?: {
    exists: boolean;
    status: number;
    size: number;
    content: string;
  };
  sitemap?: {
    exists: boolean;
    status: number;
    size: number;
    content: string;
  };
  httpsStatus: {
    isHttps: boolean;
    certificateValid: boolean;
  };
}

export interface FileScanResult {
  filename: string;
  extension: string;
  sizeBytes: number;
  sizeFriendly: string;
  mimeType: string;
  category?: string;
  hashes: {
    md5: string;
    sha1: string;
    sha256: string;
  };
  scanDate: string;
  details: {
    // Image Properties & EXIF
    cameraMake?: string;
    cameraModel?: string;
    deviceManufacturer?: string;
    deviceModel?: string;
    software?: string;
    resolution?: string;
    orientation?: string;
    creationDate?: string;
    altitude?: number | null;
    colorSpace?: string | null;
    gps?: {
      latitude: number;
      longitude: number;
      mapsLink: string;
    } | null;

    // Document Properties (PDF, Word)
    title?: string | null;
    author?: string | null;
    creator?: string | null;
    producer?: string | null;
    subject?: string | null;
    keywords?: string | null;
    modificationDate?: string | null;
    pageCount?: string;
    pdfVersion?: string;
    lastModifiedBy?: string | null;
    revision?: string | null;
    application?: string | null;
    template?: string | null;
    pages?: string;
    words?: string;
    characters?: string;
    lines?: string;
    company?: string | null;
    manager?: string | null;
    category?: string | null;

    // ZIP specific properties
    fileCount?: number;
    folderCount?: number;
    totalUncompressedSize?: number;
    fileTypes?: string[];
    largestFile?: { name: string; size: number } | null;
    suspiciousFilesCount?: number;
    suspiciousFiles?: string[];
    filesList?: Array<{
      name: string;
      size: number;
      compressedSize: number;
      isDirectory: boolean;
      time: string;
    }>;

    // General text leak detection & OSINT extraction
    leakAnalysis?: {
      emailsFound: number;
      ipsFound: number;
      urlsFound: number;
      hasPrivateKey: boolean;
      hasAwsSecret: boolean;
      hasApiKey: boolean;
    };
    extracted?: {
      emails: string[];
      ips: string[];
      urls: string[];
      domains?: string[];
      phones?: string[];
      socialLinks?: string[];
    };

    // Security Assessment flags
    securityAnalysis?: {
      hiddenMetadataDetected: boolean;
      passwordProtected: boolean;
      digitalSignatureStatus: string;
      hasMacros: boolean;
      isExecutableWarning: boolean;
      isSuspiciousExtensionWarning: boolean;
    };

    linesCount?: number;
    wordsCount?: number;
    message?: string;
    error?: string;
  };
}

export interface ScanHistoryItem {
  id: string;
  type: "website" | "file";
  name: string;
  timestamp: string;
  target: string;
  result: WebsiteScanResult | FileScanResult;
}
