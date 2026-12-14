'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { MOCK_BUGS } from '@/lib/mockData';
import { BugItem } from '@/lib/types';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Wrench, 
  Sparkles, 
  AlertTriangle, 
  Info, 
  ChevronRight,
  ExternalLink,
  Code
} from 'lucide-react';

export const BugDetector: React.FC = () => {
  const { jumpToCitation, addChatMessage, setActiveTab } = useApp();
  const [bugs, setBugs] = useState<BugItem[]>(MOCK_BUGS);
  const [fixedIds, setFixedIds] = useState<string[]>([]);
  const [selectedBug, setSelectedBug] = useState<BugItem>(MOCK_BUGS[0]);

  const handleApplyFix = (bugId: string) => {
    setFixedIds((prev) => [...prev, bugId]);
  };

  const handleAskAIAboutBug = (bug: BugItem) => {
    setActiveTab('chat');
    addChatMessage({
      sender: 'user',
      text: `Explain how to resolve bug "${bug.title}" in file \`${bug.filePath}\` line ${bug.line}`
    });
  };

  const getSeverityBadge = (severity: BugItem['severity']) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-500 border border-red-500/20 uppercase flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> Critical
          </span>
        );
      case 'warning':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Warning
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20 uppercase flex items-center gap-1">
            <Info className="w-3 h-3" /> Info
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full min-w-0 bg-white/40 dark:bg-slate-900/40">
      {/* Left List of Bugs */}
      <div className="w-full md:w-80 max-h-48 md:max-h-none shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-3 md:p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-500" />
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Bug & Vulnerability Detector
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
            {bugs.length - fixedIds.length} Active
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {bugs.map((bug) => {
            const isFixed = fixedIds.includes(bug.id);
            const isSelected = selectedBug.id === bug.id;

            return (
              <button
                key={bug.id}
                onClick={() => setSelectedBug(bug)}
                className={`w-full text-left p-3 rounded-xl border transition space-y-1.5 ${
                  isSelected
                    ? 'bg-white dark:bg-slate-800 border-purple-500/80 shadow-sm'
                    : 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  {getSeverityBadge(bug.severity)}
                  <span className="text-[10px] font-mono text-[#64748B]">
                    L{bug.line}
                  </span>
                </div>

                <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">
                  {bug.title}
                </h4>

                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-mono text-purple-600 dark:text-purple-400 truncate max-w-[150px]">
                    {bug.filePath}
                  </span>
                  {isFixed && (
                    <span className="text-emerald-500 font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" /> Fixed
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Bug Detail & Fix Inspector */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
        {selectedBug && (
          <>
            {/* Header Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {getSeverityBadge(selectedBug.severity)}
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {selectedBug.category}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedBug.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <button
                    onClick={() => jumpToCitation(selectedBug.filePath, selectedBug.line)}
                    className="flex-1 lg:flex-none justify-center flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View in Code</span>
                  </button>
                  <button
                    onClick={() => handleAskAIAboutBug(selectedBug)}
                    className="flex-1 lg:flex-none justify-center flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition shadow-md"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI Assistant</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedBug.description}
              </p>

              <div className="flex items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
                <span>File: <strong className="text-purple-400">{selectedBug.filePath}</strong></span>
                <span>Line: <strong className="text-slate-700 dark:text-slate-200">{selectedBug.line}</strong></span>
              </div>
            </div>

            {/* AI Suggested Fix Code Diff */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 shadow-lg text-xs font-mono">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-300">
                <span className="font-semibold text-xs text-emerald-400 flex items-center gap-2">
                  <Wrench className="w-4 h-4" /> AI Recommended Refactor & Fix
                </span>
                {fixedIds.includes(selectedBug.id) ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Fix Applied
                  </span>
                ) : (
                  <button
                    onClick={() => handleApplyFix(selectedBug.id)}
                    className="w-full sm:w-auto justify-center flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-sans text-xs font-semibold shadow-md transition"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Apply Automated Fix</span>
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto text-emerald-300">
                <pre><code>{selectedBug.suggestedFix}</code></pre>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
