'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BookOpen, 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  Layers, 
  Code2, 
  Compass
} from 'lucide-react';

export const DocGenerator: React.FC = () => {
  const { currentProject } = useApp();
  const [activeDocType, setActiveDocType] = useState<'readme' | 'api' | 'architecture'>('readme');
  const [copied, setCopied] = useState(false);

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
`;

  const getDocContent = () => {
    if (activeDocType === 'readme') return README_DOC;
    if (activeDocType === 'api') return API_DOC;
    return README_DOC;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getDocContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = activeDocType === 'readme' ? 'README.md' : 'API_DOCS.md';
    const blob = new Blob([getDocContent()], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-white/40 dark:bg-slate-900/40 p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Documentation Studio
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 font-medium transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Doc Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveDocType('readme')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeDocType === 'readme'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          Project README.md
        </button>
        <button
          onClick={() => setActiveDocType('api')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            activeDocType === 'api'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          API Specification
        </button>
      </div>

      {/* Markdown Preview Area */}
      <div className="flex-1 rounded-2xl bg-slate-950 border border-slate-800 p-6 overflow-y-auto text-xs font-mono text-slate-200 leading-relaxed shadow-lg">
        <pre className="whitespace-pre-wrap">
          <code>{getDocContent()}</code>
        </pre>
      </div>
    </div>
  );
};
