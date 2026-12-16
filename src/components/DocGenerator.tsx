'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import api from '@/lib/api';
import { 
  BookOpen, 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  Layers, 
  Code2, 
  Compass,
  Loader2,
  Wand2
} from 'lucide-react';

export const DocGenerator: React.FC = () => {
  const { currentProject, selectedFile, requireAuth, handleAuthError } = useApp();
  const [activeDocType, setActiveDocType] = useState<'readme' | 'api' | 'ai-generated'>('readme');
  const [copied, setCopied] = useState(false);
  const [aiDoc, setAiDoc] = useState<string>('');
  const [aiCitations, setAiCitations] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const README_DOC = `# ${currentProject.name} Documentation

> **Tagline**: Understand. Debug. Build.

## Overview
${currentProject.description}

## Project Statistics
- **Total Files**: ${currentProject.stats.totalFiles}
- **Total Lines of Code**: ${currentProject.stats.totalLines}
- **Frameworks Detected**: ${currentProject.stats.frameworks.join(', ')}

## System Architecture

\`\`\`mermaid
graph TD
    A[Client Next.js SPA] -->|JWT Auth| B[FastAPI REST Backend]
    B -->|Query Vectors| C[ChromaDB Local Store]
    C -->|Embeddings| D[SentenceTransformers Model]
    B -->|Context Augmentation| E[LLM RAG Synthesizer]
\`\`\`

## Installation & Setup
\`\`\`bash
# Install frontend dependencies
npm install

# Run development server
npm run dev

# Start FastAPI RAG backend
uvicorn backend.app.main:app --reload
\`\`\`
`;

  const API_DOC = `# REST API Specification (OpenAPI 3.0)

## Endpoints

### 1. Health Check
- **GET** \`/health\`
- **Response**: \`{"status": "online", "rag_engine": "ChromaDB"}\`

### 2. RAG Codebase Query
- **POST** \`/api/v1/chat\`
- **Headers**: \`Authorization: Bearer <JWT_TOKEN>\`
- **Request Body**:
\`\`\`json
{
  "prompt": "Explain authentication",
  "project_id": "${currentProject.id}",
  "top_k": 5
}
\`\`\`
- **Response**:
\`\`\`json
{
  "answer": "Authentication is implemented in auth.py using JWT tokens...",
  "citations": [
    { "filePath": "backend/app/auth.py", "startLine": 7, "endLine": 20 }
  ]
}
\`\`\`

### 3. Generate Documentation
- **POST** \`/api/v1/generate-docs\`
- **Headers**: \`Authorization: Bearer <JWT_TOKEN>\`
- **Request Body**:
\`\`\`json
{
  "file_path": "utils/encryptor.py",
  "project_id": "${currentProject.id}"
}
\`\`\`
- **Response**:
\`\`\`json
{
  "markdown": "# encryptor.py Documentation\\n\\n## Overview...",
  "citations": [...]
}
\`\`\`

### 4. Generate Tests
- **POST** \`/api/v1/generate-tests\`
- **Headers**: \`Authorization: Bearer <JWT_TOKEN>\`
- **Request Body**:
\`\`\`json
{
  "file_path": "utils/encryptor.py"
}
\`\`\`
`;

  const handleGenerateAIDocs = async () => {
    if (!requireAuth()) return;
    if (!selectedFile) {
      setGenError('Please select a file from the project tree first.');
      return;
    }
    setIsGenerating(true);
    setGenError(null);
    try {
      const contextChunks = [{
        content: selectedFile.content.slice(0, 4000),
        file_path: selectedFile.path,
        start_line: 1,
        end_line: Math.min(selectedFile.lineCount, 120),
      }];

      const result = await api.postGenerateDocs({
        file_path: selectedFile.path,
        project_id: currentProject.id,
        context_chunks: contextChunks,
      });
      setAiDoc(result.markdown);
      setAiCitations(result.citations);
      setActiveDocType('ai-generated');
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setGenError(err?.message || 'Failed to generate documentation');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const getDocContent = () => {
    if (activeDocType === 'readme') return README_DOC;
    if (activeDocType === 'api') return API_DOC;
    if (activeDocType === 'ai-generated') return aiDoc || 'Click "Generate AI Docs" to create documentation for the selected file.';
    return README_DOC;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getDocContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filenames: Record<string, string> = {
      readme: 'README.md',
      api: 'API_DOCS.md',
      'ai-generated': `${selectedFile?.name || 'file'}_DOCS.md`,
    };
    const filename = filenames[activeDocType] || 'DOCS.md';
    const blob = new Blob([getDocContent()], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="flex flex-col h-full min-w-0 bg-white/40 dark:bg-slate-900/40 p-3 md:p-6 space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Documentation Studio
          </h2>
        </div>

        <div className="flex flex-col gap-2 w-full lg:w-auto lg:flex-row">
          <button
            onClick={handleGenerateAIDocs}
            disabled={isGenerating}
            className="w-full lg:w-auto min-w-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5" />
            )}
            <span className="truncate">{isGenerating ? 'Generating…' : `Generate AI Docs${selectedFile ? ` for ${selectedFile.name}` : ''}`}</span>
          </button>
          <button
            onClick={handleCopy}
            className="w-full lg:w-auto flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 font-medium transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="w-full lg:w-auto flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {genError && (
        <div className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
          ⚠️ {genError}
        </div>
      )}

      {/* Doc Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveDocType('readme')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeDocType === 'readme'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          Project README.md
        </button>
        <button
          onClick={() => setActiveDocType('api')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeDocType === 'api'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          API Specification
        </button>
        <button
          onClick={() => setActiveDocType('ai-generated')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            activeDocType === 'ai-generated'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          AI Generated {selectedFile ? `(${selectedFile.name})` : ''}
        </button>
      </div>

      {/* Citations for AI Generated Docs */}
      {activeDocType === 'ai-generated' && aiCitations.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider">
            ALL USED SOURCES:
          </span>
          {aiCitations.map((cite, i) => (
            <span
              key={i}
              className="text-[10px] px-2 py-1 rounded bg-[#F1F5F9] text-indigo-700 font-mono border border-[#DCE4EF] flex items-center gap-1"
            >
              <FileText className="w-3 h-3 text-indigo-400" />
              {cite.filePath?.split('/').pop() || 'unknown'} :{cite.startLine}
            </span>
          ))}
        </div>
      )}

      {/* Markdown Preview Area */}
      <div className="flex-1 rounded-2xl bg-slate-950 border border-slate-800 p-6 overflow-y-auto text-xs font-mono text-slate-200 leading-relaxed shadow-lg">
        {isGenerating ? (
          <div className="flex items-center justify-center h-full gap-3 text-purple-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-sm font-medium">Generating documentation with AI…</span>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap">
            <code>{getDocContent()}</code>
          </pre>
        )}
      </div>
    </div>
  );
};
