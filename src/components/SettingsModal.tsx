'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { X, Settings, Key, Cpu, Database, Sparkles, CheckCircle2 } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const { isSettingsModalOpen, setIsSettingsModalOpen, theme, toggleTheme } = useApp();
  const [llmModel, setLlmModel] = useState<'gpt5' | 'gemini'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  if (!isSettingsModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setIsSettingsModalOpen(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-purple-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                System & AI Settings
              </h3>
              <p className="text-[10px] text-[#64748B]">RAG Vector Database & Model Configuration</p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsModalOpen(false)}
            className="p-1 rounded-lg text-[#64748B] hover:text-[#64748B] dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              AI Engine Model Provider
            </label>
            <select
              value={llmModel}
              onChange={(e) => setLlmModel(e.target.value as any)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-purple-500 text-slate-800 dark:text-slate-200"
            >
              <option value="gemini">Google Gemini 2.5 Flash / Pro (Recommended)</option>
              <option value="gpt5">OpenAI GPT-5 Code Engine</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              API Key (Optional for Local Mode)
            </label>
            <div className="relative flex items-center">
              <Key className="w-4 h-4 text-[#64748B] absolute left-3" />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400">
              <span className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" /> Vector DB Store
              </span>
              <span>ChromaDB Embedded</span>
            </div>
            <p className="text-[10px] text-[#64748B] dark:text-slate-400">
              Local SentenceTransformers embedding model <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">all-MiniLM-L6-v2</code> active.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-xs shadow-md transition"
          >
            Save Preferences
          </button>

          {saved && (
            <p className="text-xs text-emerald-400 text-center flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Settings updated successfully!
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
