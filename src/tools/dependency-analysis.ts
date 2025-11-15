import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { DependencyAnalyzer } from '../analyzers/dependency-analyzer.js';
import { Formatters } from '../utils/formatters.js';
import type { DependencyAnalysisOptions } from '../types/index.js';

export const dependencyAnalysisTools: Tool[] = [
  {
    name: 'analyze_dependencies',
    description: 'Analyze project dependencies including unused, outdated, and vulnerable packages',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root (defaults to current directory)',
        },
        checkUnused: {
          type: 'boolean',
          description: 'Check for unused dependencies',
          default: true,
        },
        checkOutdated: {
          type: 'boolean',
          description: 'Check for outdated packages',
          default: true,
        },
        checkVulnerabilities: {
          type: 'boolean',
          description: 'Check for security vulnerabilities',
          default: true,
        },
        checkBundleSize: {
          type: 'boolean',
          description: 'Check bundle size',
          default: false,
        },
      },
    },
  },
  {
    name: 'find_unused_dependencies',
    description: 'Find unused dependencies in project',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root',
        },
      },
    },
  },
  {
    name: 'check_vulnerabilities',
    description: 'Check for security vulnerabilities in dependencies',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root',
        },
      },
    },
  },
  {
    name: 'check_outdated_packages',
    description: 'Check for outdated packages',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root',
        },
      },
    },
  },
  {
    name: 'analyze_bundle_size',
    description: 'Analyze bundle size of dependencies',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root',
        },
      },
    },
  },
  {
    name: 'suggest_dependency_updates',
    description: 'Suggest dependency updates based on analysis',
    inputSchema: {
      type: 'object',
      properties: {
        projectPath: {
          type: 'string',
          description: 'Path to project root',
        },
      },
    },
  },
];

export async function handleDependencyAnalysisTool(name: string, args: unknown): Promise<unknown> {
  const analyzer = new DependencyAnalyzer();
  const params = args as Record<string, unknown>;
  const projectPath = (params.projectPath as string) || process.cwd();

  switch (name) {
    case 'analyze_dependencies': {
      const options: DependencyAnalysisOptions = {
        checkUnused: params.checkUnused as boolean,
        checkOutdated: params.checkOutdated as boolean,
        checkVulnerabilities: params.checkVulnerabilities as boolean,
        checkBundleSize: params.checkBundleSize as boolean,
      };
      const report = await analyzer.analyzeDependencies(projectPath, options);
      return Formatters.formatDependencyReport(report);
    }

    case 'find_unused_dependencies': {
      const report = await analyzer.analyzeDependencies(projectPath, {
        checkUnused: true,
        checkOutdated: false,
        checkVulnerabilities: false,
      });
      return {
        unused: report.unused,
        total: report.unused.length,
      };
    }

    case 'check_vulnerabilities': {
      const report = await analyzer.analyzeDependencies(projectPath, {
        checkUnused: false,
        checkOutdated: false,
        checkVulnerabilities: true,
      });
      return {
        vulnerabilities: report.vulnerabilities,
        total: report.vulnerabilities.length,
        critical: report.vulnerabilities.filter((v) => v.severity === 'critical').length,
        high: report.vulnerabilities.filter((v) => v.severity === 'high').length,
      };
    }

    case 'check_outdated_packages': {
      const report = await analyzer.analyzeDependencies(projectPath, {
        checkUnused: false,
        checkOutdated: true,
        checkVulnerabilities: false,
      });
      return {
        outdated: report.outdated,
        total: report.outdated.length,
      };
    }

    case 'analyze_bundle_size': {
      const size = await analyzer.analyzeBundleSize(projectPath);
      return {
        bundleSize: size,
        formatted: size ? Formatters.formatBytes(size) : 'N/A',
      };
    }

    case 'suggest_dependency_updates': {
      const report = await analyzer.analyzeDependencies(projectPath, {
        checkUnused: true,
        checkOutdated: true,
        checkVulnerabilities: true,
      });
      return {
        suggestions: [
          ...report.unused.map((dep) => ({
            package: dep,
            action: 'remove',
            reason: 'Unused dependency',
          })),
          ...report.outdated.map((pkg) => ({
            package: pkg.name,
            action: 'update',
            current: pkg.current,
            latest: pkg.latest,
            reason: 'Outdated version',
          })),
          ...report.vulnerabilities.map((vuln) => ({
            package: vuln.name,
            action: 'update',
            reason: `Security vulnerability: ${vuln.title}`,
            severity: vuln.severity,
          })),
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
