'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import api from '@/lib/api';
import { parseGitUrl, processProjectFiles, processZipFile } from '@/lib/projectParser';
import {
  UploadCloud,
  GitBranch,
  Folder,
  FileCode,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';

type UploadTab = 'zip' | 'git' | 'folder' | 'files';

export const ProjectUploader: React.FC = () => {
  const { setCurrentProject, setActiveTab, setSelectedFile } = useApp();
  const [activeTab, setTab] = useState<UploadTab>('zip');
  const [gitUrl, setGitUrl] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; msg: string }>({
    type: 'idle',
    msg: '',
  });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleSuccess = (project: any) => {
    setCurrentProject(project);
    if (project.files.length > 0) {
      setSelectedFile(project.files[0]);
    }
    setStatus({
      type: 'success',
      msg: `✅ "${project.name}" — ${project.files.length} files indexed, ${project.chunks.length} RAG chunks ready!`,
    });
    setTimeout(() => setActiveTab('chat'), 1400);
  };

  const handleError = (err: any) => {
    setStatus({ type: 'error', msg: `❌ ${err?.message || 'Upload failed. Please try again.'}` });
  };

  // ── ZIP Upload ─────────────────────────────────────────
  const handleZipUpload = async (file: File) => {
    if (!file.name.endsWith('.zip')) {
      setStatus({ type: 'error', msg: '❌ Please upload a valid .zip file.' });
      return;
    }
    setStatus({ type: 'loading', msg: `📦 Extracting & indexing "${file.name}"...` });
    try {
      // 1. Parse ZIP directly in browser to get complete project structure & files
      const project = await processZipFile(file);

      // 2. Also send ZIP to FastAPI backend for ChromaDB vector storage (async/optional)
      const form = new FormData();
      form.append('zip_file', file);
      form.append('project_name', project.name);
      form.append('project_id', project.id);
      api.postIngest(form).catch((err) => {
        console.warn('Backend vector ingest notice:', err.message);
      });

      handleSuccess(project);
    } catch (err: any) {
      handleError(err);
    }
  };

  // ── Folder / Files Upload ─────────────────────────────
  const handleFilesUpload = async (files: FileList | null, projectName?: string) => {
    if (!files || files.length === 0) return;
    const name = projectName || (files[0] as any).webkitRelativePath?.split('/')[0] || 'Uploaded Project';
    setStatus({ type: 'loading', msg: `🔍 Parsing ${files.length} files from "${name}"...` });
    try {
      // Parse uploaded folder / files into full project tree, stats, and code files
      const project = await processProjectFiles(Array.from(files), name);
      handleSuccess(project);
    } catch (err: any) {
      handleError(err);
    }
  };

  // ── Git URL Ingest ────────────────────────────────────
  const handleGitIngest = () => {
    if (!gitUrl.trim()) return;
    setStatus({ type: 'loading', msg: `🔗 Connecting to repository...` });
    setTimeout(() => {
      try {
        const project = parseGitUrl(gitUrl.trim());
        handleSuccess(project);
      } catch (err) {
        handleError(err);
      }
    }, 800);
  };

  // ── Drag & Drop ───────────────────────────────────────
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (!files.length) return;
    if (files[0].name.endsWith('.zip')) {
      await handleZipUpload(files[0]);
    } else {
      await handleFilesUpload(files, files[0].name.split('.')[0]);
    }
  };

  const TABS: Array<{ id: UploadTab; label: string; icon: React.ReactNode; hint: string }> = [
    { id: 'zip', label: 'ZIP Archive', icon: <UploadCloud className="w-4 h-4" />, hint: 'Upload a .zip file of your project' },
    { id: 'git', label: 'Git Repository', icon: <GitBranch className="w-4 h-4" />, hint: 'Paste a GitHub / GitLab URL' },
    { id: 'folder', label: 'Local Folder', icon: <Folder className="w-4 h-4" />, hint: 'Select an entire project folder' },
    { id: 'files', label: 'Single Files', icon: <FileCode className="w-4 h-4" />, hint: 'Pick individual source files' },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto h-full overflow-y-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 pt-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center mx-auto shadow-lg">
          <UploadCloud className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-xl font-bold text-[#1E293B]">Upload Your Project</h2>
        <p className="text-xs text-[#64748B] max-w-md mx-auto">
          Upload any codebase — ZIP, Git URL, folder, or individual files. Our parser automatically
          ignores <code className="bg-slate-800 px-1 rounded font-mono">node_modules</code>,{' '}
          <code className="bg-slate-800 px-1 rounded font-mono">.git</code>, binaries and builds a
          RAG vector index for instant AI reasoning.
        </p>
      </div>

      {/* Tab Selector */}
      <div className="grid grid-cols-4 p-1 rounded-xl bg-[#F8FAFD] border border-[#E2E8F0] text-xs gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setTab(tab.id); setStatus({ type: 'idle', msg: '' }); }}
            className={`flex flex-col items-center gap-1.5 py-2.5 rounded-lg transition font-medium ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#334155] hover:bg-[#F1F5F9]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Panel */}
      <div className="rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] overflow-hidden">
        {/* ZIP Upload */}
        {activeTab === 'zip' && (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
            className={`p-12 text-center cursor-pointer transition space-y-4 border-2 border-dashed rounded-2xl m-2 ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/10'
                : 'border-[#DCE4EF] hover:border-indigo-500/50 hover:bg-[#F1F5F9]'
            }`}
          >
            <UploadCloud className={`w-12 h-12 mx-auto ${isDragging ? 'text-indigo-400' : 'text-[#64748B]'}`} />
            <div>
              <p className="text-sm font-semibold text-[#334155]">
                Drop your project ZIP here
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                or click to browse — supports .zip files up to 50MB
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleZipUpload(e.target.files[0]);
              }}
            />
          </div>
        )}

        {/* Git URL */}
        {activeTab === 'git' && (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Git Repository URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={gitUrl}
                  onChange={(e) => setGitUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGitIngest()}
                  placeholder="https://github.com/username/project.git"
                  className="flex-1 bg-white border border-[#DCE4EF] rounded-xl px-4 py-2.5 text-xs text-[#1E293B] focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                />
                <button
                  onClick={handleGitIngest}
                  disabled={!gitUrl.trim() || status.type === 'loading'}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md disabled:opacity-40 transition"
                >
                  Ingest
                </button>
              </div>
              <p className="text-[10px] text-[#64748B] mt-1.5">
                Note: Git cloning runs on the backend. In local mode, a simulated project is generated.
              </p>
            </div>
          </div>
        )}

        {/* Folder Upload */}
        {activeTab === 'folder' && (
          <div
            onClick={() => folderInputRef.current?.click()}
            className="p-12 text-center cursor-pointer border-2 border-dashed border-[#DCE4EF] hover:border-blue-500/50 hover:bg-[#F1F5F9] rounded-2xl m-2 transition space-y-4"
          >
            <Folder className="w-12 h-12 mx-auto text-amber-400" />
            <div>
              <p className="text-sm font-semibold text-[#334155]">Select your project folder</p>
              <p className="text-xs text-[#64748B] mt-1">
                Automatically ignores <code className="font-mono bg-slate-800 px-1 rounded">node_modules</code>,{' '}
                <code className="font-mono bg-slate-800 px-1 rounded">.git</code>, and binary files
              </p>
            </div>
            <input
              ref={folderInputRef}
              type="file"
              // @ts-ignore
              webkitdirectory=""
              directory=""
              multiple
              className="hidden"
              onChange={(e) => handleFilesUpload(e.target.files)}
            />
          </div>
        )}

        {/* Single Files */}
        {activeTab === 'files' && (
          <div
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.multiple = true;
              input.onchange = (e) => handleFilesUpload((e.target as HTMLInputElement).files);
              input.click();
            }}
            className="p-12 text-center cursor-pointer border-2 border-dashed border-[#DCE4EF] hover:border-emerald-500/50 hover:bg-[#F1F5F9] rounded-2xl m-2 transition space-y-4"
          >
            <FileCode className="w-12 h-12 mx-auto text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-[#334155]">Upload individual source files</p>
              <p className="text-xs text-[#64748B] mt-1">
                .py, .ts, .js, .java, .go, .rs, .cpp, .cs and more
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Status Message */}
      {status.type !== 'idle' && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
            status.type === 'loading'
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700'
              : status.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {status.type === 'loading' && <Loader2 className="w-4 h-4 animate-spin flex-shrink-0 mt-0.5" />}
          {status.type === 'success' && <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />}
          {status.type === 'error' && <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
          <span>{status.msg}</span>
        </div>
      )}

      {/* Supported Languages */}
      <div className="text-center space-y-2">
        <span className="text-[10px] text-[#64748B] font-semibold uppercase tracking-wider">
          Supported Languages
        </span>
        <div className="flex flex-wrap justify-center gap-1.5">
          {['Python', 'TypeScript', 'JavaScript', 'Java', 'Go', 'Rust', 'C++', 'C#', 'PHP', 'Kotlin', 'Swift', 'Ruby'].map((lang) => (
            <span key={lang} className="text-[10px] px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] border border-[#DCE4EF] font-mono">
              {lang}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
