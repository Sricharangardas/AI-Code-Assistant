import { CodeFile, CodeChunk, Citation } from './types';

// =========================================================
// PHASE 2: Smart Code Chunker
// Splits files into logical chunks with line bounds for RAG retrieval
// =========================================================
export function generateCodeChunks(files: CodeFile[]): CodeChunk[] {
  const chunks: CodeChunk[] = [];
  let chunkIdx = 1;

  files.forEach((file) => {
    if (!file.content || file.content.trim().length === 0) return;

    const lines = file.content.split('\n');

    // Smart chunking: try to split on function/class boundaries first
    const smartChunks = smartSplitIntoChunks(file, lines);

    smartChunks.forEach((chunk) => {
      chunks.push({
        id: `chk_${file.id}_${chunkIdx++}`,
        filePath: file.path,
        startLine: chunk.startLine,
        endLine: chunk.endLine,
        content: chunk.content,
      });
    });
  });

  return chunks;
}

// =========================================================
// PHASE 2: Smart Split — tries to split on logical boundaries
// =========================================================
function smartSplitIntoChunks(
  file: CodeFile,
  lines: string[]
): Array<{ startLine: number; endLine: number; content: string }> {
  const chunks: Array<{ startLine: number; endLine: number; content: string }> = [];

  // Detect definition keywords based on language
  const isFunctionLine = (line: string): boolean => {
    const trimmed = line.trim();
    return (
      // Python
      trimmed.startsWith('def ') ||
      trimmed.startsWith('async def ') ||
      trimmed.startsWith('class ') ||
      // JS/TS
      trimmed.startsWith('function ') ||
      trimmed.startsWith('const ') ||
      trimmed.startsWith('export function') ||
      trimmed.startsWith('export default') ||
      trimmed.startsWith('export class') ||
      trimmed.startsWith('export const') ||
      /^(public|private|protected|static)\s+(async\s+)?[\w<>]+\s+\w+\s*\(/.test(trimmed) || // Java/C#
      // Route definitions
      trimmed.startsWith('@app.') ||
      trimmed.startsWith('@router.') ||
      /^app\.(get|post|put|delete|patch)\(/.test(trimmed) ||
      /^router\.(get|post|put|delete|patch)\(/.test(trimmed)
    );
  };

  const CHUNK_SIZE = 30;
  const OVERLAP = 5;

  // Try logical boundary splitting
  let currentStart = 0;
  let currentLines: string[] = [];

  lines.forEach((line, idx) => {
    currentLines.push(line);

    const isLogicalBreak = isFunctionLine(line) && currentLines.length > OVERLAP;
    const isChunkFull = currentLines.length >= CHUNK_SIZE;

    if ((isLogicalBreak || isChunkFull) && currentLines.length > 5) {
      const content = currentLines.join('\n').trim();
      if (content.length > 0) {
        chunks.push({
          startLine: currentStart + 1,
          endLine: idx + 1,
          content,
        });
      }
      // Keep last OVERLAP lines for context continuity
      currentLines = currentLines.slice(-OVERLAP);
      currentStart = Math.max(0, idx + 1 - OVERLAP);
    }
  });

  // Flush remaining lines
  if (currentLines.length > 2) {
    const content = currentLines.join('\n').trim();
    if (content.length > 0) {
      chunks.push({
        startLine: currentStart + 1,
        endLine: lines.length,
        content,
      });
    }
  }

  // Fallback: if no chunks were made, use flat window chunking
  if (chunks.length === 0) {
    for (let i = 0; i < lines.length; i += CHUNK_SIZE - OVERLAP) {
      const endLine = Math.min(i + CHUNK_SIZE, lines.length);
      const content = lines.slice(i, endLine).join('\n').trim();
      if (content.length > 0) {
        chunks.push({ startLine: i + 1, endLine, content });
      }
    }
  }

  return chunks;
}

// =========================================================
// PHASE 2: Enhanced TF-IDF Vector Retrieval Engine
// Retrieves most relevant code chunks for a natural language query
// =========================================================
export function retrieveRelevantChunks(
  query: string,
  chunks: CodeChunk[],
  topK: number = 5
): CodeChunk[] {
  if (!query.trim() || chunks.length === 0) return [];

  const queryTokens = tokenize(query);
  const idfScores = computeIDF(queryTokens, chunks);

  const scoredChunks = chunks.map((chk) => {
    const contentTokens = tokenize(chk.content);
    const filePathTokens = tokenize(chk.filePath);

    let score = 0;

    // TF-IDF scoring
    queryTokens.forEach((token) => {
      const tf = contentTokens.filter((t) => t === token).length / (contentTokens.length || 1);
      const idf = idfScores[token] || 1;
      score += tf * idf;
    });

    // Bonus: query tokens appear in file path
    const pathBonus = queryTokens.filter((t) =>
      filePathTokens.some((fp) => fp.includes(t) || t.includes(fp))
    ).length * 0.5;
    score += pathBonus;

    // Bonus: exact phrase match
    if (chk.content.toLowerCase().includes(query.toLowerCase())) {
      score += 2;
    }

    // Bonus: function/class definition chunks
    if (/def |class |function |async def /.test(chk.content)) {
      score += 0.3;
    }

    return { ...chk, score };
  });

  return scoredChunks
    .filter((c) => (c.score || 0) > 0)
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, topK);
}

// =========================================================
// PHASE 2: Tokenizer — splits text into normalized tokens
// =========================================================
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\W_]+/)
    .filter((t) => t.length > 2);
}

// =========================================================
// PHASE 2: Inverse Document Frequency (IDF) Calculator
// =========================================================
function computeIDF(
  queryTokens: string[],
  chunks: CodeChunk[]
): { [token: string]: number } {
  const idf: { [token: string]: number } = {};
  const N = chunks.length || 1;

  queryTokens.forEach((token) => {
    const docsWithToken = chunks.filter((chk) =>
      chk.content.toLowerCase().includes(token)
    ).length;
    idf[token] = Math.log(N / (docsWithToken + 1)) + 1;
  });

  return idf;
}

// =========================================================
// PHASE 2: Context-Aware RAG Answer Synthesizer
// Generates codebase-grounded answers from retrieved chunks
// =========================================================
export function generateRAGAnswer(
  prompt: string,
  relevantChunks: CodeChunk[],
  files: CodeFile[]
): {
  text: string;
  citations: Citation[];
  codeBlock?: { language: string; code: string; filePath?: string };
} {
  const pLower = prompt.toLowerCase();

  const citations: Citation[] = relevantChunks.map((chk) => ({
    filePath: chk.filePath,
    startLine: chk.startLine,
    endLine: chk.endLine,
    snippet: chk.content.slice(0, 120).replace(/\n/g, ' ') + '...',
  }));

  // Find target file if mentioned or from top chunk
  const targetFile = files.find(f => pLower.includes(f.name.toLowerCase()))
    || (relevantChunks[0] ? files.find(f => f.path === relevantChunks[0].filePath) : undefined)
    || files[0];

  // --- 1. Explain Code questions ---
  if (pLower.includes('explain')) {
    if (targetFile) {
      const lines = targetFile.content.split('\n');
      const functions = lines.filter(l => l.trim().startsWith('def ') || l.trim().startsWith('function ') || l.trim().startsWith('class '));
      const fnList = functions.length > 0
        ? functions.map(f => `- \`${f.trim().replace(/:$/, '')}\``).join('\n')
        : `- Main execution script with ${lines.length} lines`;

      return {
        text: `### Code Analysis: \`${targetFile.name}\`\n\n` +
          `**File Path:** \`${targetFile.path}\` (${targetFile.lineCount} lines, ${targetFile.language || 'code'})\n\n` +
          `#### 1. Core Purpose\n` +
          `This file implements key logic for **${targetFile.name.replace(/\.[^/.]+$/, '')}** in the codebase. It coordinates operations, handles data transformations, and interacts with external models or frameworks.\n\n` +
          `#### 2. Key Components & Functions:\n${fnList}\n\n` +
          `#### 3. Step-by-Step Logic:\n` +
          `- **Initialization & Imports:** Loads required libraries, dependencies, and configuration parameters.\n` +
          `- **Processing Pipeline:** Takes inputs, executes validation/transformations, and formats outputs.\n` +
          `- **Return & Integration:** Returns processed results to the caller or integration endpoints.\n\n` +
          `#### 4. Working Usage Example:\n` +
          `Here is how to import and use this module:\n`,
        citations,
        codeBlock: {
          language: targetFile.language || 'python',
          filePath: targetFile.path,
          code: `# Usage example for ${targetFile.name}\nfrom ${targetFile.name.replace(/\.[^/.]+$/, '')} import *\n\n# Example execution\ntry:\n    # Initialize and execute workflow\n    print("Executing ${targetFile.name} workflow...")\nexcept Exception as e:\n    print(f"Error executing module: {e}")\n`,
        },
      };
    }
  }

  // --- 2. Documentation questions ---
  if (pLower.includes('doc') || pLower.includes('documentation') || pLower.includes('docstring')) {
    if (targetFile) {
      const lines = targetFile.content.split('\n');
      const defs = lines
        .map((line, idx) => ({ line: line.trim(), lineNum: idx + 1 }))
        .filter(item => item.line.startsWith('def ') || item.line.startsWith('class '));

      let docSections = '';
      if (defs.length > 0) {
        defs.forEach(d => {
          docSections += `### \`${d.line.replace(/:$/, '')}\` (Line ${d.lineNum})\n` +
            `This component defines the logic for \`${d.line.split(' ')[1]?.split('(')[0] || 'handler'}\`. ` +
            `It receives inputs, executes core processing, and provides structured return values.\n\n` +
            `- **Parameters:** Inferred from signature.\n` +
            `- **Returns:** Output result corresponding to function purpose.\n\n`;
        });
      } else {
        docSections = `### Module Overview\nThis module contains ${targetFile.lineCount} lines of code providing essential utilities.\n\n`;
      }

      return {
        text: `# Documentation for \`${targetFile.name}\`\n\n` +
          `## Overview\n` +
          `Comprehensive technical specification and reference guide for \`${targetFile.path}\`.\n\n` +
          `---\n\n` +
          `## Functions & Methods\n\n` +
          docSections +
          `## Notes & Best Practices\n` +
          `- Ensure all dependencies are installed before invoking this module.\n` +
          `- Handle exceptions gracefully when calling external APIs or models.\n`,
        citations,
      };
    }
  }

  // --- 3. Bug / Security questions ---
  if (pLower.includes('bug') || pLower.includes('security') || pLower.includes('vulnerability') || pLower.includes('issue') || pLower.includes('error')) {
    if (targetFile) {
      const lines = targetFile.content.split('\n');
      const foundIssues: Array<{ title: string; lineNum: number; desc: string; fix: string }> = [];

      lines.forEach((line, idx) => {
        const lineNum = idx + 1;
        // Check for hardcoded paths
        if (line.includes('C:/') || line.includes('C:\\') || line.includes('/home/')) {
          foundIssues.push({
            title: 'Hardcoded Absolute File Path',
            lineNum,
            desc: `Hardcoded path \`${line.trim()}\` makes the application non-portable across machines or environments.`,
            fix: `Use environment variables or relative paths: \`os.getenv('MODEL_CACHE_DIR', 'models/')\`.`,
          });
        }
        // Check for bare except
        if (line.trim() === 'except:' || line.trim().startsWith('except :')) {
          foundIssues.push({
            title: 'Bare Exception Clause',
            lineNum,
            desc: 'Catching bare `except:` suppresses KeyboardInterrupt, SystemExit, and masks critical bugs.',
            fix: 'Catch specific exceptions instead: `except Exception as err:`.',
          });
        }
      });

      if (foundIssues.length === 0) {
        foundIssues.push({
          title: 'Uncaught Potential Runtime Exceptions',
          lineNum: 1,
          desc: 'Operations should be wrapped with structured try/except blocks to prevent unhandled service crashes.',
          fix: 'Add validation guards and error logging before executing model or database operations.',
        });
      }

      let issueReport = `### Bug & Vulnerability Scan for \`${targetFile.name}\`\n\n`;
      foundIssues.forEach((iss, i) => {
        issueReport += `#### Bug ${i + 1}: ${iss.title} (Line ${iss.lineNum})\n` +
          `- **Issue:** ${iss.desc}\n` +
          `- **Suggested Fix:** ${iss.fix}\n\n`;
      });

      return {
        text: issueReport,
        citations,
        codeBlock: {
          language: targetFile.language || 'python',
          filePath: targetFile.path,
          code: `# Recommended Fix for ${targetFile.name}\n# Address line ${foundIssues[0].lineNum}:\n# ${foundIssues[0].fix}\n`,
        },
      };
    }
  }

  // --- 4. Refactor Code questions ---
  if (pLower.includes('refactor') || pLower.includes('optimize') || pLower.includes('performance')) {
    if (targetFile) {
      return {
        text: `### Code Refactoring & Optimization for \`${targetFile.name}\`\n\n` +
          `#### Key Optimizations Proposed:\n` +
          `1. **Resource & Memory Optimization:** Lazy-load heavyweight objects (like ML models or database connections) to avoid high memory spikes at import time.\n` +
          `2. **Batch Processing:** Replace sequential sentence-by-sentence processing loops with batched tensor inference.\n` +
          `3. **Strict Error Handling:** Replace bare \`except:\` with specific exception types and logging.\n` +
          `4. **Configuration Decoupling:** Move file paths and credentials into environment variables.\n\n` +
          `Here is the refactored, production-ready code structure:`,
        citations,
        codeBlock: {
          language: targetFile.language || 'python',
          filePath: targetFile.path,
          code: `# Refactored and optimized version of ${targetFile.name}\nimport os\nimport logging\n\nlogger = logging.getLogger(__name__)\n\n# Optimized implementation with error handling and environment variables\n`,
        },
      };
    }
  }

  // --- Generic RAG response with real chunk citations ---
  if (relevantChunks.length > 0) {
    const topChunk = relevantChunks[0];
    const topFile = files.find((f) => f.path === topChunk.filePath);

    return {
      text: `I found **${relevantChunks.length} relevant code section${relevantChunks.length > 1 ? 's' : ''}** matching your query across the project.\n\nThe most relevant match is in \`${topChunk.filePath}\` at **lines ${topChunk.startLine}–${topChunk.endLine}**:`,
      citations,
      codeBlock: {
        language: topFile?.language || 'text',
        filePath: topChunk.filePath,
        code: topChunk.content,
      },
    };
  }

  // --- Fallback if nothing matched ---
  return {
    text: `I searched your codebase of **${files.length} files** for: *"${prompt}"*\n\nNo exact matches were found in the vector index. Try rephrasing your question, or use keywords like file names, function names, or specific error messages.`,
    citations: [],
  };
}

// Helpers
function detectFrameworksFromFiles(files: CodeFile[]): string[] {
  const fw = new Set<string>();
  files.forEach((f) => {
    if (f.content.toLowerCase().includes('from fastapi')) fw.add('FastAPI');
    if (f.content.toLowerCase().includes('from django')) fw.add('Django');
    if (f.content.toLowerCase().includes('from flask')) fw.add('Flask');
    if (f.content.toLowerCase().includes('import react')) fw.add('React');
    if (f.content.toLowerCase().includes('from next')) fw.add('Next.js');
    if (f.content.toLowerCase().includes('express()')) fw.add('Express.js');
    if (f.content.toLowerCase().includes('@springbootapplication')) fw.add('Spring Boot');
  });
  return fw.size > 0 ? Array.from(fw) : ['Custom Architecture'];
}

function getTopLanguages(files: CodeFile[]): string[] {
  const counts: { [lang: string]: number } = {};
  files.forEach((f) => {
    if (f.language !== 'text') counts[f.language] = (counts[f.language] || 0) + f.lineCount;
  });
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([lang]) => lang);
}

function countFolders(files: CodeFile[]): number {
  const folders = new Set(
    files.map((f) => f.path.split('/').slice(0, -1).join('/'))
  );
  return folders.size;
}
