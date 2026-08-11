'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  FileCode, 
  Copy, 
  Check, 
  Sparkles, 
  Code, 
  Terminal, 
  Zap, 
  ShieldAlert, 
  CheckCircle2,
  FileText
} from 'lucide-react';

export const CodeViewer: React.FC = () => {
  const { selectedFile, activeLineHighlight, addChatMessage, setActiveTab } = useApp();
  const [copied, setCopied] = useState(false);

  if (!selectedFile) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white/40 dark:bg-slate-900/40">
        <FileCode className="w-12 h-12 text-slate-400 mb-3" />
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          No File Selected
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          Select a file from the project tree on the right sidebar to inspect source code and request line-by-line AI explanations.
        </p>
      </div>
    );
  }

  const lines = selectedFile.content.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExplainFile = () => {
    setActiveTab('chat');
    addChatMessage({
      sender: 'user',
      text: `Explain line by line the code logic in file \`${selectedFile.path}\``
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 font-mono text-xs select-text">
      {/* File Header Bar */}
      <div className="h-11 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-slate-200">{selectedFile.path}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
            {selectedFile.language}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {selectedFile.lineCount} lines • {(selectedFile.sizeBytes / 1024).toFixed(1)} KB
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExplainFile}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs border border-purple-500/30 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explain File</span>
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Code Editor view with Line Numbers */}
      <div className="flex-1 overflow-auto p-4 leading-6">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => {
              const lineNumber = idx + 1;
              const isHighlighted =
                activeLineHighlight &&
                activeLineHighlight.filePath === selectedFile.path &&
                activeLineHighlight.line === lineNumber;

              return (
                <tr
                  key={idx}
                  className={`${
                    isHighlighted
                      ? 'bg-purple-900/40 border-l-4 border-purple-500 font-bold'
                      : 'hover:bg-slate-900/60'
                  }`}
                >
                  <td className="w-12 text-right pr-4 text-slate-600 select-none font-mono text-[11px] border-r border-slate-800">
                    {lineNumber}
                  </td>
                  <td className="pl-4 whitespace-pre text-slate-200">
                    {lineText || ' '}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
