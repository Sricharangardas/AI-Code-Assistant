'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FileTreeNode, CodeFile } from '@/lib/types';
import { 
  Folder, 
  FolderOpen, 
  FileCode, 
  ChevronRight, 
  ChevronDown, 
  Database, 
  Sparkles, 
  Activity,
  Code,
  ShieldAlert,
  Terminal
} from 'lucide-react';

interface TreeNodeProps {
  node: FileTreeNode;
  onSelectFile: (file: CodeFile) => void;
  selectedFilePath?: string;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, onSelectFile, selectedFilePath }) => {
  const [isOpen, setIsOpen] = useState(true);
  const { currentProject } = useApp();

  if (node.type === 'folder') {
    return (
      <div className="space-y-0.5">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-1.5 px-2 py-1 rounded text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition font-medium"
        >
          {isOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          )}
          {isOpen ? (
            <FolderOpen className="w-4 h-4 text-blue-500" />
          ) : (
            <Folder className="w-4 h-4 text-blue-500" />
          )}
          <span className="truncate">{node.name}</span>
        </button>
        {isOpen && node.children && (
          <div className="pl-3.5 space-y-0.5 border-l border-slate-200 dark:border-slate-800 ml-2">
            {node.children.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                onSelectFile={onSelectFile}
                selectedFilePath={selectedFilePath}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isSelected = selectedFilePath === node.path;
  const targetFile = currentProject.files.find((f) => f.path === node.path);

  return (
    <button
      onClick={() => {
        if (targetFile) onSelectFile(targetFile);
      }}
      className={`w-full flex items-center justify-between px-2 py-1 rounded text-xs transition ${
        isSelected
          ? 'bg-purple-600 text-white font-medium shadow-sm'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
      }`}
    >
      <div className="flex items-center gap-1.5 truncate">
        <FileCode
          className={`w-3.5 h-3.5 ${
            isSelected ? 'text-white' : 'text-purple-400'
          }`}
        />
        <span className="truncate">{node.name}</span>
      </div>
      {node.lineCount && (
        <span
          className={`text-[9px] font-mono ${
            isSelected ? 'text-purple-100' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {node.lineCount}L
        </span>
      )}
    </button>
  );
};

export const RightSidebar: React.FC = () => {
  const { currentProject, selectedFile, setSelectedFile, setActiveTab, addChatMessage } = useApp();
  const [activeRightTab, setActiveRightTab] = useState<'tree' | 'chunks' | 'stats'>('tree');

  const handleQuickPrompt = (prompt: string) => {
    setActiveTab('chat');
    addChatMessage({
      sender: 'user',
      text: prompt
    });
  };

  return (
    <aside className="w-72 border-l border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#111726]/80 backdrop-blur-md flex flex-col justify-between select-none h-[calc(100vh-3.5rem)] transition-colors">
      {/* Top Header & Tab Toggle */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Project Inspector
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            RAG Indexed
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-900/60 text-xs">
          <button
            onClick={() => setActiveRightTab('tree')}
            className={`py-1 rounded font-medium transition text-[11px] ${
              activeRightTab === 'tree'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Files
          </button>
          <button
            onClick={() => setActiveRightTab('chunks')}
            className={`py-1 rounded font-medium transition text-[11px] ${
              activeRightTab === 'chunks'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Chunks
          </button>
          <button
            onClick={() => setActiveRightTab('stats')}
            className={`py-1 rounded font-medium transition text-[11px] ${
              activeRightTab === 'stats'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Stats
          </button>
        </div>
      </div>

      {/* Center Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeRightTab === 'tree' && (
          <div className="space-y-2">
            {currentProject.tree.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                onSelectFile={setSelectedFile}
                selectedFilePath={selectedFile?.path}
              />
            ))}
          </div>
        )}

        {activeRightTab === 'chunks' && (
          <div className="space-y-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Vector chunks stored in local ChromaDB memory for instant RAG lookup:
            </p>
            {currentProject.chunks.map((chk) => (
              <div
                key={chk.id}
                className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-purple-600 dark:text-purple-400 truncate">
                    {chk.filePath}
                  </span>
                  <span className="text-slate-400">
                    L{chk.startLine}-L{chk.endLine}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-700 dark:text-slate-300 line-clamp-2 bg-slate-200/50 dark:bg-slate-950 p-1.5 rounded">
                  {chk.content}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeRightTab === 'stats' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Health Score</span>
                <span className="text-sm font-bold text-emerald-500">
                  {currentProject.stats.healthScore}/100
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full"
                  style={{ width: `${currentProject.stats.healthScore}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Language Breakdown
              </span>
              {Object.entries(currentProject.stats.languages).map(([lang, pct]) => (
                <div key={lang} className="flex items-center justify-between text-xs">
                  <span className="capitalize text-slate-700 dark:text-slate-300">{lang}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section: Quick AI Action Chips */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-purple-400" /> Quick Commands
        </span>
        <div className="space-y-1">
          <button
            onClick={() => handleQuickPrompt('Explain this project structure and architecture')}
            className="w-full text-left px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800/60 hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-purple-400 text-xs text-slate-600 dark:text-slate-300 transition truncate flex items-center gap-2"
          >
            <Code className="w-3 h-3 text-blue-400" />
            <span className="truncate">Explain project architecture</span>
          </button>
          <button
            onClick={() => handleQuickPrompt('Find security vulnerabilities and bugs in auth.py')}
            className="w-full text-left px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800/60 hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-purple-400 text-xs text-slate-600 dark:text-slate-300 transition truncate flex items-center gap-2"
          >
            <ShieldAlert className="w-3 h-3 text-amber-400" />
            <span className="truncate">Find security bugs</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
