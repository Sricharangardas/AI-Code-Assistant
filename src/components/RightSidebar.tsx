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
  RotateCcw,
  Sparkles,
} from 'lucide-react';

// =========================================================
// Recursive Dynamic File Tree Node
// =========================================================
const TreeNode: React.FC<{
  node: FileTreeNode;
  depth?: number;
  onSelectFile: (file: CodeFile) => void;
  selectedFilePath?: string;
  files: CodeFile[];
}> = ({ node, depth = 0, onSelectFile, selectedFilePath, files }) => {
  const [isOpen, setIsOpen] = useState(depth < 2); // auto-open top 2 levels

  if (node.type === 'folder') {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 py-1 text-slate-300 w-full text-left hover:text-white transition"
          style={{ paddingLeft: `${depth * 12}px` }}
        >
          {isOpen ? (
            <ChevronDown className="w-3 h-3 text-slate-500 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
          )}
          {isOpen ? (
            <FolderOpen className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          ) : (
            <Folder className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          )}
          <span className="text-xs truncate">{node.name}</span>
        </button>
        {isOpen && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                onSelectFile={onSelectFile}
                selectedFilePath={selectedFilePath}
                files={files}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // File node
  const isSelected = selectedFilePath === node.path;
  const targetFile = files.find((f) => f.path === node.path);

  return (
    <button
      onClick={() => targetFile && onSelectFile(targetFile)}
      className={`flex items-center gap-1.5 py-1 w-full text-left transition rounded ${
        isSelected
          ? 'bg-indigo-600/30 text-indigo-300 font-semibold'
          : 'text-slate-400 hover:text-white'
      }`}
      style={{ paddingLeft: `${depth * 12 + 16}px` }}
    >
      <FileCode className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-indigo-400' : 'text-blue-400'}`} />
      <span className="text-xs truncate">{node.name}</span>
    </button>
  );
};

// =========================================================
// Right Sidebar — Live Project Inspector
// =========================================================
export const RightSidebar: React.FC = () => {
  const { currentProject, selectedFile, setSelectedFile, setActiveTab, addChatMessage } = useApp();

  const handleQuickPrompt = (prompt: string) => {
    setActiveTab('chat');
    addChatMessage({ sender: 'user', text: prompt });
  };

  const totalLines = currentProject.stats.totalLines;
  const healthScore = currentProject.stats.healthScore;
  const topLanguage = Object.entries(currentProject.stats.languages)[0];

  return (
    <aside className="w-72 border-l border-[#1E2536] bg-[#0A0D14] flex flex-col select-none h-[calc(100vh-3.5rem)] text-slate-300 overflow-y-auto">
      <div className="p-3 space-y-4">

        {/* ── Project Overview Card ── */}
        <div className="p-3.5 rounded-2xl bg-[#121723] border border-[#1E2536] space-y-3">
          <span className="text-xs font-bold text-slate-100 block">Project Overview</span>

          {/* Project Name + Language Badge */}
          <div className="flex items-center justify-between bg-[#1A2130] p-2 rounded-xl border border-[#252E42]">
            <span className="text-xs font-medium text-slate-200 truncate max-w-[150px]">
              {currentProject.name}
            </span>
            {topLanguage && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400 capitalize flex-shrink-0">
                {topLanguage[0]}
              </span>
            )}
          </div>

          {/* Stats Grid */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Language</span>
              <span className="font-semibold text-slate-200 capitalize">{topLanguage?.[0] || 'Mixed'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Framework</span>
              <span className="font-semibold text-slate-200 truncate max-w-[120px] text-right">
                {currentProject.stats.frameworks[0] || 'Custom'}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Files</span>
              <span className="font-semibold text-slate-200">{currentProject.stats.totalFiles.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Lines of Code</span>
              <span className="font-semibold text-slate-200">{totalLines.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>RAG Chunks</span>
              <span className="font-semibold text-emerald-400">{currentProject.stats.totalChunks}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Last Indexed</span>
              <span className="font-semibold text-slate-200">
                {new Date(currentProject.uploadDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Health Score Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Health Score</span>
              <span className={`font-bold ${healthScore >= 80 ? 'text-emerald-400' : healthScore >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                {healthScore}/100
              </span>
            </div>
            <div className="w-full bg-[#1A2130] h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  healthScore >= 80 ? 'bg-emerald-500' : healthScore >= 60 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
          </div>

          {/* Re-index Button */}
          <button
            onClick={() => handleQuickPrompt('Explain the full project architecture and structure.')}
            className="w-full py-2 rounded-xl bg-[#1A2130] hover:bg-[#222A3E] text-slate-200 text-xs font-medium border border-[#252E42] transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
            <span>Re-index Project</span>
          </button>
        </div>

        {/* ── Project Structure Tree ── */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-100 block">Project Structure</span>
          <div className="text-xs bg-[#121723] rounded-xl border border-[#1E2536] p-2 overflow-y-auto max-h-64">
            {currentProject.tree.length > 0 ? (
              currentProject.tree.map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  onSelectFile={setSelectedFile}
                  selectedFilePath={selectedFile?.path}
                  files={currentProject.files}
                />
              ))
            ) : (
              <p className="text-slate-500 text-[11px] text-center py-4">
                Upload a project to see the file tree
              </p>
            )}
          </div>
        </div>

        {/* ── Top Commands ── */}
        <div className="p-3.5 rounded-2xl bg-[#121723] border border-[#1E2536] space-y-2">
          <span className="text-xs font-bold text-slate-100 block flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Top Commands
          </span>
          <div className="space-y-2 text-xs">
            {[
              { label: 'Explain Code', shortcut: 'Ctrl E', prompt: 'Explain the main code structure of this project.' },
              { label: 'Find Bugs', shortcut: 'Ctrl B', prompt: 'Find bugs and security vulnerabilities in this project.' },
              { label: 'Generate Code', shortcut: 'Ctrl G', prompt: 'Generate a new REST API endpoint for this project.' },
              { label: 'Generate Docs', shortcut: 'Ctrl D', prompt: 'Generate full README documentation for this project.' },
            ].map((cmd) => (
              <button
                key={cmd.label}
                onClick={() => handleQuickPrompt(cmd.prompt)}
                className="flex justify-between items-center w-full text-slate-400 hover:text-slate-200 transition group"
              >
                <span className="group-hover:text-indigo-300">{cmd.label}</span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#1A2130] text-slate-300 border border-[#252E42] font-mono">
                  {cmd.shortcut}
                </kbd>
              </button>
            ))}
          </div>
        </div>

      </div>
    </aside>
  );
};
