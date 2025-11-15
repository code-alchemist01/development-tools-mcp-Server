import type { CodeFile } from '../types/index.js';
import { CodeAnalyzer } from './code-analyzer.js';

export class ComplexityAnalyzer {
  private codeAnalyzer: CodeAnalyzer;

  constructor() {
    this.codeAnalyzer = new CodeAnalyzer();
  }

  /**
   * Calculate cyclomatic complexity for a file
   */
  calculateCyclomaticComplexity(code: string): number {
    return this.codeAnalyzer.calculateComplexity(code);
  }

  /**
   * Calculate cognitive complexity (simplified)
   */
  calculateCognitiveComplexity(code: string): number {
    // Cognitive complexity is similar to cyclomatic but penalizes nesting more
    const lines = code.split('\n');
    let complexity = 0;
    let nestingLevel = 0;

    for (const line of lines) {
      const trimmed = line.trim();

      // Increase complexity for control flow
      if (this.isControlFlow(trimmed)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      }

      // Decrease nesting when closing
      if (trimmed.includes('}')) {
        nestingLevel = Math.max(0, nestingLevel - 1);
      }
    }

    return complexity;
  }

  /**
   * Check if line contains control flow statement
   */
  private isControlFlow(line: string): boolean {
    const controlFlowPatterns = [
      /^\s*if\s*\(/,
      /^\s*else\s*{/,
      /^\s*for\s*\(/,
      /^\s*while\s*\(/,
      /^\s*switch\s*\(/,
      /^\s*case\s+/,
      /^\s*catch\s*\(/,
      /^\s*try\s*{/,
    ];

    return controlFlowPatterns.some((pattern) => pattern.test(line));
  }

  /**
   * Analyze complexity for multiple files
   */
  analyzeComplexity(files: CodeFile[]): {
    average: number;
    max: number;
    min: number;
    files: Array<{ path: string; complexity: number }>;
  } {
    if (files.length === 0) {
      return {
        average: 0,
        max: 0,
        min: 0,
        files: [],
      };
    }

    const complexities = files.map((file) => ({
      path: file.path,
      complexity: this.calculateCyclomaticComplexity(file.content),
    }));

    const values = complexities.map((c) => c.complexity);
    const average = values.reduce((sum, val) => sum + val, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    return {
      average: Math.round(average * 100) / 100,
      max,
      min,
      files: complexities,
    };
  }
}

