import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { SecurityAnalyzer } from '../analyzers/security-analyzer.js';
import { FileReader } from '../utils/file-reader.js';

export const codeAnalysisTools: Tool[] = [
  {
    name: 'scan_security_issues',
    description: 'Scan code for security issues including secrets, vulnerabilities, and insecure patterns',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to scan',
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'detect_secrets',
    description: 'Detect hardcoded secrets and credentials in code',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to scan',
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'analyze_permissions',
    description: 'Analyze file permissions and access control issues',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to analyze',
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'check_compliance',
    description: 'Check code compliance with security standards (simplified)',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to check',
        },
        standard: {
          type: 'string',
          enum: ['owasp', 'cwe', 'general'],
          description: 'Compliance standard',
          default: 'general',
        },
      },
      required: ['files'],
    },
  },
];

export async function handleCodeAnalysisTool(name: string, args: unknown): Promise<unknown> {
  const securityAnalyzer = new SecurityAnalyzer();
  const params = args as Record<string, unknown>;

  switch (name) {
    case 'scan_security_issues': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const issues = await securityAnalyzer.scanSecurityIssues(codeFiles);
      return {
        total: issues.length,
        critical: issues.filter((i) => i.severity === 'critical').length,
        high: issues.filter((i) => i.severity === 'high').length,
        medium: issues.filter((i) => i.severity === 'medium').length,
        low: issues.filter((i) => i.severity === 'low').length,
        issues,
      };
    }

    case 'detect_secrets': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const issues = await securityAnalyzer.scanSecurityIssues(codeFiles);
      const secretIssues = issues.filter((i) => i.type === 'secret');
      return {
        total: secretIssues.length,
        secrets: secretIssues,
      };
    }

    case 'analyze_permissions': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const issues = await securityAnalyzer.scanSecurityIssues(codeFiles);
      const permissionIssues = issues.filter((i) => i.type === 'permission');
      return {
        total: permissionIssues.length,
        issues: permissionIssues,
      };
    }

    case 'check_compliance': {
      const files = params.files as string[];
      const standard = (params.standard as string) || 'general';
      const codeFiles = await FileReader.readFiles(files.join(','));
      const issues = await securityAnalyzer.scanSecurityIssues(codeFiles);
      
      return {
        standard,
        compliant: issues.length === 0,
        totalIssues: issues.length,
        issues: issues.map((issue) => ({
          type: issue.type,
          severity: issue.severity,
          location: issue.location,
          description: issue.description,
          recommendation: issue.recommendation,
        })),
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
