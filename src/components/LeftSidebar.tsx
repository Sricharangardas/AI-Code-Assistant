'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { ActiveTab } from '@/lib/types';
import { 
  MessageSquare, 
  Code2, 
  ShieldAlert, 
  FileCheck2, 
  BookOpen, 
  TestTube2, 
  Search, 
  FolderGit2, 
  UploadCloud, 
  Sparkles,
  PlusCircle,
  FileCode,
  CheckCircle2,
  Trash2
} from 'lucide-react';

export const LeftSidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    currentProject, 
    chatMessages, 
    clearChat, 
    setIsSearchModalOpen 
  } = useApp();

  const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }> = [
    { id: 'chat', label: 'AI Assistant', icon: <MessageSquare className="w-4 h-4" />, badge: 'RAG' },
    { id: 'code', label: 'Code Inspector', icon: <Code2 className="w-4 h-4" /> },
    { id: 'bugs', label: 'Bug Scanner', icon: <ShieldAlert className="w-4 h-4" />, badge: '3 Bugs' },
    { id: 'review', label: 'Code Review', icon: <FileCheck2 className="w-4 h-4" />, badge: '89/100' },
    { id: 'docs', label: 'Doc Studio', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'tests', label: 'Test Studio', icon: <TestTube2 className="w-4 h-4" /> },
    { id: 'projects', label: 'Upload Project', icon: <FolderGit2 className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#111726]/80 backdrop-blur-md flex flex-col justify-between select-none h-[calc(100vh-3.5rem)] transition-colors">
      {/* Top Section: Active Project Card & Navigation Items */}
      <div className="p-3 space-y-4 overflow-y-auto">
        {/* Active Project Switcher Pill */}
        <div className="p-3 rounded-xl bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 dark:border-purple-500/20 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Active Workspace
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              {currentProject.stats.totalFiles} files
            </span>
          </div>
          <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate mt-1">
            {currentProject.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            {currentProject.stats.frameworks.map((fw) => (
              <span
                key={fw}
                className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono"
              >
                {fw}
              </span>
            ))}
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Workspace Tools
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-mac-glow'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Recent Chats Section */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between px-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Chat History
            </span>
            {chatMessages.length > 0 && (
              <button
                onClick={clearChat}
                className="text-slate-400 hover:text-red-400 transition"
                title="Clear Chat History"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('chat')}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 flex items-center gap-2 truncate"
            >
              <MessageSquare className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
              <span className="truncate">Explain authentication flow</span>
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 flex items-center gap-2 truncate"
            >
              <MessageSquare className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
              <span className="truncate">Find CORS security issues</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Upload Quick Action */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40">
        <button
          onClick={() => setActiveTab('projects')}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium text-xs shadow-md transition"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Project (ZIP / Folder)</span>
        </button>
      </div>
    </aside>
  );
};
