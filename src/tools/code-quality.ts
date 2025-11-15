import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { CodeAnalyzer } from '../analyzers/code-analyzer.js';
import { ComplexityAnalyzer } from '../analyzers/complexity-analyzer.js';
import { FileReader } from '../utils/file-reader.js';
import { Formatters } from '../utils/formatters.js';
import type { CodeAnalysisOptions } from '../types/index.js';

export const codeQualityTools: Tool[] = [
  {
    name: 'analyze_code_quality',
    description: 'Analyze overall code quality including complexity, maintainability, code smells, and duplications',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths or glob patterns to analyze',
        },
        includePatterns: {
          type: 'array',
          items: { type: 'string' },
          description: 'File patterns to include',
        },
        excludePatterns: {
          type: 'array',
          items: { type: 'string' },
          description: 'File patterns to exclude',
        },
        maxComplexity: {
          type: 'number',
          description: 'Maximum allowed complexity',
        },
        checkDuplicates: {
          type: 'boolean',
          description: 'Check for duplicate code',
          default: true,
        },
        checkCodeSmells: {
          type: 'boolean',
          description: 'Check for code smells',
          default: true,
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'calculate_complexity',
    description: 'Calculate cyclomatic complexity for code files',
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
    name: 'detect_code_smells',
    description: 'Detect code smells in code files',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to analyze',
        },
        maxComplexity: {
          type: 'number',
          description: 'Maximum allowed complexity',
          default: 10,
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'analyze_maintainability',
    description: 'Calculate maintainability index for code',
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
    name: 'find_duplicate_code',
    description: 'Find duplicate code blocks across files',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to analyze',
        },
        minLines: {
          type: 'number',
          description: 'Minimum lines for duplication detection',
          default: 5,
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'analyze_test_coverage',
    description: 'Analyze test coverage for code files (simplified)',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to analyze',
        },
        testFiles: {
          type: 'array',
          items: { type: 'string' },
          description: 'Test file paths',
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'generate_code_metrics',
    description: 'Generate detailed code metrics report',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'File paths to analyze',
        },
        format: {
          type: 'string',
          enum: ['json', 'markdown'],
          description: 'Output format',
          default: 'markdown',
        },
      },
      required: ['files'],
    },
  },
  {
    name: 'suggest_refactoring',
    description: 'Suggest refactoring opportunities based on code analysis',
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
];

export async function handleCodeQualityTool(name: string, args: unknown): Promise<unknown> {
  const codeAnalyzer = new CodeAnalyzer();
  const complexityAnalyzer = new ComplexityAnalyzer();
  const params = args as Record<string, unknown>;

  switch (name) {
    case 'analyze_code_quality': {
      const files = params.files as string[];
      const options: CodeAnalysisOptions = {
        includePatterns: params.includePatterns as string[],
        excludePatterns: params.excludePatterns as string[],
        maxComplexity: params.maxComplexity as number,
        checkDuplicates: params.checkDuplicates as boolean,
        checkCodeSmells: params.checkCodeSmells as boolean,
      };

      const codeFiles = await FileReader.readFiles(files.join(','), {
        ignore: options.excludePatterns,
      });

      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles, options);
      return Formatters.formatCodeQualityMetrics(metrics);
    }

    case 'calculate_complexity': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const result = complexityAnalyzer.analyzeComplexity(codeFiles);
      return result;
    }

    case 'detect_code_smells': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const options: CodeAnalysisOptions = {
        maxComplexity: params.maxComplexity as number,
        checkCodeSmells: true,
      };
      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles, options);
      return metrics.codeSmells;
    }

    case 'analyze_maintainability': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles);
      return {
        maintainabilityIndex: metrics.maintainabilityIndex,
        complexity: metrics.complexity,
        linesOfCode: metrics.linesOfCode,
      };
    }

    case 'find_duplicate_code': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const options: CodeAnalysisOptions = {
        checkDuplicates: true,
        minLinesForDuplication: params.minLines as number,
      };
      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles, options);
      return metrics.duplications;
    }

    case 'analyze_test_coverage': {
      // Simplified implementation
      const files = params.files as string[];
      const testFiles = (params.testFiles as string[]) || [];
      return {
        message: 'Test coverage analysis is simplified. For full analysis, use coverage tools like Istanbul.',
        filesAnalyzed: files.length,
        testFilesFound: testFiles.length,
        coverage: 'N/A',
      };
    }

    case 'generate_code_metrics': {
      const files = params.files as string[];
      const format = (params.format as string) || 'markdown';
      const codeFiles = await FileReader.readFiles(files.join(','));
      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles);

      if (format === 'json') {
        return metrics;
      }
      return Formatters.formatCodeQualityMetrics(metrics);
    }

    case 'suggest_refactoring': {
      const files = params.files as string[];
      const codeFiles = await FileReader.readFiles(files.join(','));
      const metrics = await codeAnalyzer.analyzeCodeQuality(codeFiles);

      const suggestions = [
        ...metrics.codeSmells.map((smell) => ({
          type: 'code_smell',
          location: smell.location,
          description: smell.description,
          suggestion: smell.suggestion || 'Consider refactoring',
          priority: smell.severity === 'critical' || smell.severity === 'high' ? 'high' : 'medium',
        })),
        ...metrics.duplications.map((dup) => ({
          type: 'duplication',
          location: dup.firstFile,
          description: `Duplicate code found with ${dup.secondFile}`,
          suggestion: 'Extract common code into shared function',
          priority: 'medium',
        })),
      ];

      return suggestions;
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
