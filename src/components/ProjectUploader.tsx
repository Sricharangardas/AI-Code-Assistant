'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { processProjectFiles, parseGitUrl } from '@/lib/projectParser';
import { 
  UploadCloud, 
  GitBranch, 
  Folder, 
  FileCode, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle,
  FileArchive
} from 'lucide-react';

export const ProjectUploader: React.FC = () => {
  const { setCurrentProject, setActiveTab, setSelectedFile } = useApp();
  const [gitUrl, setGitUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTabTab] = useState<'zip' | 'git' | 'folder' | 'files'>('zip');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const SUPPORTED_LANGUAGES = [
    'Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'C#', 'Go', 'PHP', 'Rust', 'Kotlin', 'Swift'
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    setIsProcessing(true);
    setStatusMsg('Reading files and filtering binaries/node_modules...');

    setTimeout(() => {
      const parsedProject = processProjectFiles(
        Array.from(uploadedFiles),
        'Uploaded Project Workspace'
      );
      setCurrentProject(parsedProject);
      if (parsedProject.files.length > 0) {
        setSelectedFile(parsedProject.files[0]);
      }
      setIsProcessing(false);
      setStatusMsg('Project successfully parsed & indexed in ChromaDB RAG!');
      setTimeout(() => {
        setActiveTab('chat');
      }, 1200);
    }, 1000);
  };

  const handleGitIngest = () => {
    if (!gitUrl.trim()) return;
    setIsProcessing(true);
    setStatusMsg(`Connecting to Git repository: ${gitUrl}...`);

    setTimeout(() => {
      const parsedProject = parseGitUrl(gitUrl);
      setCurrentProject(parsedProject);
      if (parsedProject.files.length > 0) {
        setSelectedFile(parsedProject.files[0]);
      }
      setIsProcessing(false);
      setStatusMsg('Git repository cloned & vectorized into RAG engine!');
      setTimeout(() => {
        setActiveTab('chat');
      }, 1200);
    }, 1500);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-600/10 via-blue-600/10 to-pink-600/10 border border-purple-500/20 text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center mx-auto shadow-mac-glow text-white">
          <UploadCloud className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Upload Software Project
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          Upload an entire project ZIP, folder, or Git repository URL. Our RAG engine automatically parses files, ignores binaries & <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">node_modules</code>, and builds vector chunks for instant AI reasoning.
        </p>

        {/* Supported Languages Badges */}
        <div className="pt-2 flex items-center justify-center gap-1.5 flex-wrap">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <span
              key={lang}
              className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono border border-slate-200 dark:border-slate-700 shadow-sm"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-4 p-1 rounded-xl bg-slate-200 dark:bg-slate-900 text-xs font-medium">
        <button
          onClick={() => setActiveTabTab('zip')}
          className={`py-2 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'zip'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <FileArchive className="w-4 h-4 text-purple-400" />
          <span>ZIP Project</span>
        </button>
        <button
          onClick={() => setActiveTabTab('git')}
          className={`py-2 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'git'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <GitBranch className="w-4 h-4 text-blue-400" />
          <span>Git Repository</span>
        </button>
        <button
          onClick={() => setActiveTabTab('folder')}
          className={`py-2 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'folder'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Folder className="w-4 h-4 text-amber-400" />
          <span>Entire Folder</span>
        </button>
        <button
          onClick={() => setActiveTabTab('files')}
          className={`py-2 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'files'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <FileCode className="w-4 h-4 text-emerald-400" />
          <span>Single Files</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        {activeTab === 'zip' && (
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-8 text-center space-y-3 hover:border-purple-500 transition relative">
            <UploadCloud className="w-10 h-10 text-purple-500 mx-auto animate-bounce" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Drop your project ZIP file here
              </p>
              <p className="text-xs text-slate-400 mt-1">Supports .zip files up to 50MB</p>
            </div>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        )}

        {activeTab === 'git' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Git Repository Clone URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={gitUrl}
                  onChange={(e) => setGitUrl(e.target.value)}
                  placeholder="https://github.com/username/project.git"
                  className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleGitIngest}
                  disabled={!gitUrl.trim() || isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium text-xs shadow-md disabled:opacity-40 transition"
                >
                  Clone & Vectorize
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'folder' && (
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-8 text-center space-y-3 hover:border-blue-500 transition relative">
            <Folder className="w-10 h-10 text-blue-500 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Select Local Directory Folder
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Auto-ignores node_modules, .git, and binary assets
              </p>
            </div>
            <input
              type="file"
              // @ts-ignore
              webkitdirectory=""
              directory=""
              multiple
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        )}

        {activeTab === 'files' && (
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-8 text-center space-y-3 hover:border-emerald-500 transition relative">
            <FileCode className="w-10 h-10 text-emerald-500 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Upload Individual Source Files
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Select .py, .ts, .js, .java, .cpp, .go, .rs files
              </p>
            </div>
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        )}

        {statusMsg && (
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-600 dark:text-purple-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
