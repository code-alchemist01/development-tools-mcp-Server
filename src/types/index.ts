// Code Analysis Types

export interface CodeQualityMetrics {
  complexity: number;
  maintainabilityIndex: number;
  technicalDebt: string;
  codeSmells: CodeSmell[];
  duplications: Duplication[];
  linesOfCode: number;
  cyclomaticComplexity: number;
  cognitiveComplexity?: number;
}

export interface CodeSmell {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: string;
  line?: number;
  column?: number;
  description: string;
  suggestion?: string;
}

export interface Duplication {
  lines: number;
  tokens: number;
  firstFile: string;
  secondFile: string;
  startLine1: number;
  endLine1: number;
  startLine2: number;
  endLine2: number;
}

export interface DependencyReport {
  dependencies: Dependency[];
  unused: string[];
  outdated: OutdatedPackage[];
  vulnerabilities: Vulnerability[];
  bundleSize?: number;
  totalDependencies: number;
}

export interface Dependency {
  name: string;
  version: string;
  type: 'dependencies' | 'devDependencies' | 'peerDependencies';
  latest?: string;
  license?: string;
}

export interface OutdatedPackage {
  name: string;
  current: string;
  wanted: string;
  latest: string;
  location: string;
}

export interface Vulnerability {
  name: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  title: string;
  url: string;
  dependencyOf?: string;
  fixAvailable?: boolean;
}

export interface LintResult {
  file: string;
  messages: LintMessage[];
  errorCount: number;
  warningCount: number;
  fixableErrorCount: number;
  fixableWarningCount: number;
}

export interface LintMessage {
  ruleId: string | null;
  severity: 0 | 1 | 2;
  message: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  fix?: LintFix;
}

export interface LintFix {
  range: [number, number];
  text: string;
}

export interface FormatResult {
  file: string;
  formatted: boolean;
  original: string;
  formattedContent: string;
}

export interface TypeScriptCheckResult {
  errors: TypeScriptError[];
  warnings: TypeScriptError[];
  totalErrors: number;
  totalWarnings: number;
}

export interface TypeScriptError {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
  category: 'error' | 'warning' | 'suggestion';
}

export interface SecurityIssue {
  type: 'secret' | 'weak_auth' | 'insecure_dependency' | 'permission' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: string;
  description: string;
  recommendation: string;
  detectedAt: Date;
}

export interface TestCoverage {
  file: string;
  statements: CoverageMetrics;
  branches: CoverageMetrics;
  functions: CoverageMetrics;
  lines: CoverageMetrics;
}

export interface CoverageMetrics {
  total: number;
  covered: number;
  percentage: number;
}

export interface RefactoringSuggestion {
  type: 'extract_function' | 'extract_variable' | 'simplify_condition' | 'remove_duplicate' | 'improve_naming' | 'other';
  location: string;
  description: string;
  before: string;
  after: string;
  priority: 'low' | 'medium' | 'high';
}

// Web Scraping Types

export interface ScrapingConfig {
  url: string;
  selectors?: string[];
  waitFor?: string;
  timeout?: number;
  headers?: Record<string, string>;
  useBrowser?: boolean;
  waitForSelector?: string;
  waitForTimeout?: number;
  followRedirects?: boolean;
  maxRedirects?: number;
}

export interface ScrapedData {
  url: string;
  title?: string;
  text?: string;
  html?: string;
  links?: string[];
  images?: string[];
  tables?: TableData[];
  metadata?: Record<string, unknown>;
  scrapedAt: Date;
}

export interface TableData {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface APIDiscoveryResult {
  endpoints: APIEndpoint[];
  schemas?: Record<string, unknown>;
  authentication?: AuthInfo;
  baseUrl?: string;
}

export interface APIEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';
  path: string;
  fullUrl: string;
  parameters?: APIParameter[];
  requestBody?: unknown;
  response?: unknown;
  statusCode?: number;
  headers?: Record<string, string>;
}

export interface APIParameter {
  name: string;
  type: string;
  required: boolean;
  location: 'query' | 'path' | 'header' | 'body';
  description?: string;
}

export interface AuthInfo {
  type: 'bearer' | 'basic' | 'api_key' | 'oauth' | 'none';
  location?: 'header' | 'query' | 'cookie';
  name?: string;
}

export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  requestHeaders?: Record<string, string>;
  responseTime?: number;
  size?: number;
  type?: string;
}

export interface ParsedData {
  format: 'json' | 'xml' | 'csv' | 'html';
  data: unknown;
  errors?: string[];
}

// File System Types

export interface FileInfo {
  path: string;
  name: string;
  size: number;
  type: 'file' | 'directory';
  extension?: string;
  modifiedAt: Date;
  createdAt: Date;
}

export interface CodeFile {
  path: string;
  content: string;
  language?: string;
  lines: number;
}

// Analysis Options

export interface CodeAnalysisOptions {
  includePatterns?: string[];
  excludePatterns?: string[];
  maxComplexity?: number;
  checkDuplicates?: boolean;
  checkCodeSmells?: boolean;
  minLinesForDuplication?: number;
}

export interface DependencyAnalysisOptions {
  checkUnused?: boolean;
  checkOutdated?: boolean;
  checkVulnerabilities?: boolean;
  checkBundleSize?: boolean;
  depth?: number;
}

export interface ScrapingOptions {
  retries?: number;
  delay?: number;
  userAgent?: string;
  cookies?: Record<string, string>;
  proxy?: string;
  screenshot?: boolean;
}

// Error Types

export interface AnalysisError {
  code: string;
  message: string;
  file?: string;
  line?: number;
  column?: number;
  stack?: string;
}

export interface ScrapingError {
  code: string;
  message: string;
  url: string;
  statusCode?: number;
  retries?: number;
}

// Report Types

export interface AnalysisReport {
  id: string;
  type: 'code_quality' | 'dependency' | 'security' | 'linting' | 'comprehensive';
  generatedAt: Date;
  summary: ReportSummary;
  details: unknown;
  format: 'json' | 'markdown' | 'html';
}

export interface ReportSummary {
  totalFiles: number;
  totalIssues: number;
  errors: number;
  warnings: number;
  score?: number;
}

