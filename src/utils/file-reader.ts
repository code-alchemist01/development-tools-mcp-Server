import { readFileSync, statSync, readdirSync } from 'fs';
import { join, extname, basename } from 'path';
import { glob } from 'glob';
import type { CodeFile, FileInfo } from '../types/index.js';

export class FileReader {
  /**
   * Read a file and return its content
   */
  static readFile(filePath: string): string {
    try {
      return readFileSync(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to read file ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Read multiple files matching a pattern
   */
  static async readFiles(pattern: string, options?: { cwd?: string; ignore?: string[] }): Promise<CodeFile[]> {
    try {
      const files = await glob(pattern, {
        cwd: options?.cwd || process.cwd(),
        ignore: options?.ignore || ['node_modules/**', 'dist/**', 'build/**'],
        absolute: true,
      });

      return files.map((file) => {
        const content = this.readFile(file);
        const lines = content.split('\n').length;
        const ext = extname(file);
        const language = this.getLanguageFromExtension(ext);

        return {
          path: file,
          content,
          language,
          lines,
        };
      });
    } catch (error) {
      throw new Error(`Failed to read files: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get file information
   */
  static getFileInfo(filePath: string): FileInfo {
    try {
      const stats = statSync(filePath);
      const ext = extname(filePath);
      const name = basename(filePath);

      return {
        path: filePath,
        name,
        size: stats.size,
        type: stats.isDirectory() ? 'directory' : 'file',
        extension: ext || undefined,
        modifiedAt: stats.mtime,
        createdAt: stats.birthtime,
      };
    } catch (error) {
      throw new Error(`Failed to get file info: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Check if file exists
   */
  static fileExists(filePath: string): boolean {
    try {
      statSync(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get language from file extension
   */
  static getLanguageFromExtension(ext: string): string | undefined {
    const languageMap: Record<string, string> = {
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.py': 'python',
      '.java': 'java',
      '.cpp': 'cpp',
      '.c': 'c',
      '.cs': 'csharp',
      '.go': 'go',
      '.rs': 'rust',
      '.php': 'php',
      '.rb': 'ruby',
      '.swift': 'swift',
      '.kt': 'kotlin',
      '.scala': 'scala',
      '.html': 'html',
      '.css': 'css',
      '.scss': 'scss',
      '.json': 'json',
      '.xml': 'xml',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.md': 'markdown',
      '.sql': 'sql',
      '.sh': 'shell',
      '.bash': 'bash',
    };

    return languageMap[ext.toLowerCase()];
  }

  /**
   * List files in a directory
   */
  static listFiles(dirPath: string, recursive = false): FileInfo[] {
    try {
      const files: FileInfo[] = [];
      const entries = readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name);
        const info = this.getFileInfo(fullPath);

        if (entry.isDirectory() && recursive) {
          files.push(...this.listFiles(fullPath, true));
        } else if (entry.isFile()) {
          files.push(info);
        }
      }

      return files;
    } catch (error) {
      throw new Error(`Failed to list files: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

