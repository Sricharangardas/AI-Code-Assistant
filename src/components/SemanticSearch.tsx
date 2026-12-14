'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { retrieveRelevantChunks, generateCodeChunks } from '@/lib/ragEngine';
import { CodeChunk } from '@/lib/types';
import { Search, FileCode, X, ExternalLink, Sparkles } from 'lucide-react';

export const SemanticSearch: React.FC = () => {
  const { isSearchModalOpen, setIsSearchModalOpen, currentProject, jumpToCitation } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CodeChunk[]>([]);

  if (!isSearchModalOpen) return null;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      return;
    }
    const allChunks = generateCodeChunks(currentProject.files);
    const matched = retrieveRelevantChunks(val, allChunks, 5);
    setResults(matched);
  };

  const handleSelectChunk = (chunk: CodeChunk) => {
    jumpToCitation(chunk.filePath, chunk.startLine);
    setIsSearchModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-purple-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={handleSearch}
            placeholder="Search codebase by natural language (e.g. 'Show authentication', 'Where is CORS configured?')..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
          />
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className="p-1 rounded-lg text-[#64748B] hover:text-[#64748B] dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-2">
          {results.length > 0 ? (
            results.map((chunk) => (
              <button
                key={chunk.id}
                onClick={() => handleSelectChunk(chunk)}
                className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-purple-500/10 border border-slate-200 dark:border-slate-800 hover:border-purple-500/40 transition space-y-1.5 group"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-purple-600 dark:text-purple-400 font-semibold flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5" />
                    {chunk.filePath}
                  </span>
                  <span className="text-[#64748B]">
                    Lines {chunk.startLine}-{chunk.endLine}
                  </span>
                </div>
                <p className="text-xs font-mono text-[#64748B] dark:text-slate-300 line-clamp-2 bg-slate-100 dark:bg-slate-950 p-2 rounded">
                  {chunk.content}
                </p>
              </button>
            ))
          ) : query.trim() ? (
            <p className="text-xs text-[#64748B] text-center py-6">
              No matching semantic vector chunks found for &quot;{query}&quot;.
            </p>
          ) : (
            <div className="text-xs text-[#64748B] text-center py-6 space-y-1">
              <Sparkles className="w-6 h-6 text-purple-400 mx-auto mb-1 animate-pulse" />
              <p>Type a natural language query to retrieve relevant code snippets.</p>
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[10px] text-[#64748B] flex items-center justify-between font-mono">
          <span>Press ESC to exit modal</span>
          <span>ChromaDB Cosine Retrieval Engine</span>
        </div>
      </div>
    </div>
  );
};
