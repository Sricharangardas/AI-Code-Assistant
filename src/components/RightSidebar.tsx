'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Folder, 
  FolderOpen, 
  FileCode, 
  ChevronRight, 
  ChevronDown, 
  RotateCcw,
  Sparkles,
  Command
} from 'lucide-react';

export const RightSidebar: React.FC = () => {
  const { setSelectedFile, selectedFile } = useApp();
  const [openFolders, setOpenFolders] = useState<{ [key: string]: boolean }>({
    'E-Commerce-Backend': true,
    'app': true,
  });

  const toggleFolder = (folderName: string) => {
    setOpenFolders((prev) => ({ ...prev, [folderName]: !prev[folderName] }));
  };

  const handleSelectFile = (fileName: string, path: string) => {
    setSelectedFile({
      id: fileName,
      name: fileName,
      path: path,
      language: fileName.endsWith('.py') ? 'python' : 'text',
      content: `from fastapi import APIRouter, Depends, HTTPException\nfrom passlib.context import CryptContext\nfrom jose import JWTError, jwt\nfrom datetime import datetime, timedelta\nfrom .database import get_user\nfrom .schemas import UserCreate`,
      sizeBytes: 2420,
      lineCount: 62
    });
  };

  return (
    <aside className="w-72 border-l border-[#1E2536] bg-[#0A0D14] flex flex-col justify-between select-none h-[calc(100vh-3.5rem)] text-slate-300 p-3 space-y-4 overflow-y-auto">
      <div className="space-y-4">
        {/* Project Overview Card */}
        <div className="p-3.5 rounded-2xl bg-[#121723] border border-[#1E2536] space-y-3">
          <span className="text-xs font-bold text-slate-100 block">Project Overview</span>

          <div className="flex items-center justify-between bg-[#1A2130] p-2 rounded-xl border border-[#252E42]">
            <span className="text-xs font-medium text-slate-200">E-Commerce-Backend</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
              Python
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Language</span>
              <span className="font-semibold text-slate-200">Python</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Framework</span>
              <span className="font-semibold text-slate-200">FastAPI</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Files</span>
              <span className="font-semibold text-slate-200">128</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Lines of Code</span>
              <span className="font-semibold text-slate-200">24,531</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Last Indexed</span>
              <span className="font-semibold text-slate-200">Today, 10:20 AM</span>
            </div>
          </div>

          <button className="w-full py-2 rounded-xl bg-[#1A2130] hover:bg-[#222A3E] text-slate-200 text-xs font-medium border border-[#252E42] transition flex items-center justify-center gap-2">
            <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
            <span>Re-index Project</span>
          </button>
        </div>

        {/* Project Structure Folder Tree */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-100 block">Project Structure</span>

          <div className="text-xs space-y-1 font-mono">
            {/* Root Folder */}
            <div>
              <button
                onClick={() => toggleFolder('E-Commerce-Backend')}
                className="flex items-center gap-1.5 py-1 text-amber-400 font-semibold w-full text-left"
              >
                {openFolders['E-Commerce-Backend'] ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
                <Folder className="w-4 h-4 fill-amber-400/20" />
                <span>E-Commerce-Backend</span>
              </button>

              {openFolders['E-Commerce-Backend'] && (
                <div className="pl-4 space-y-1 border-l border-[#1E2536] ml-2">
                  {/* app folder */}
                  <div>
                    <button
                      onClick={() => toggleFolder('app')}
                      className="flex items-center gap-1.5 py-1 text-slate-300 w-full text-left"
                    >
                      {openFolders['app'] ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <Folder className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                      <span>app</span>
                    </button>

                    {openFolders['app'] && (
                      <div className="pl-4 space-y-1 border-l border-[#1E2536] ml-2 text-slate-400">
                        <div className="flex items-center gap-1.5 py-0.5"><ChevronRight className="w-3 h-3 text-slate-500" /><Folder className="w-3.5 h-3.5 text-amber-400" />routers</div>
                        <div className="flex items-center gap-1.5 py-0.5"><ChevronRight className="w-3 h-3 text-slate-500" /><Folder className="w-3.5 h-3.5 text-amber-400" />models</div>
                        <div className="flex items-center gap-1.5 py-0.5"><ChevronRight className="w-3 h-3 text-slate-500" /><Folder className="w-3.5 h-3.5 text-amber-400" />schemas</div>
                        <div className="flex items-center gap-1.5 py-0.5"><ChevronRight className="w-3 h-3 text-slate-500" /><Folder className="w-3.5 h-3.5 text-amber-400" />services</div>
                        <div className="flex items-center gap-1.5 py-0.5"><ChevronRight className="w-3 h-3 text-slate-500" /><Folder className="w-3.5 h-3.5 text-amber-400" />utils</div>

                        <button onClick={() => handleSelectFile('main.py', 'app/main.py')} className="flex items-center gap-1.5 py-1 text-slate-400 hover:text-white w-full text-left">
                          <FileCode className="w-3.5 h-3.5 text-blue-400" />
                          <span>main.py</span>
                        </button>

                        <button onClick={() => handleSelectFile('auth.py', 'app/auth.py')} className="flex items-center gap-1.5 py-1 px-1.5 rounded bg-indigo-600/30 text-indigo-300 font-semibold w-full text-left">
                          <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                          <span>auth.py</span>
                        </button>

                        <button onClick={() => handleSelectFile('database.py', 'app/database.py')} className="flex items-center gap-1.5 py-1 text-slate-400 hover:text-white w-full text-left">
                          <FileCode className="w-3.5 h-3.5 text-blue-400" />
                          <span>database.py</span>
                        </button>

                        <button onClick={() => handleSelectFile('config.py', 'app/config.py')} className="flex items-center gap-1.5 py-1 text-slate-400 hover:text-white w-full text-left">
                          <FileCode className="w-3.5 h-3.5 text-blue-400" />
                          <span>config.py</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 py-1 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-500" />requirements.txt</div>
                  <div className="flex items-center gap-1.5 py-1 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-500" />README.md</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Commands Section */}
        <div className="p-3.5 rounded-2xl bg-[#121723] border border-[#1E2536] space-y-2">
          <span className="text-xs font-bold text-slate-100 block">Top Commands</span>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Explain Code</span>
              <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#1A2130] text-slate-300 border border-[#252E42] font-mono">Ctrl E</kbd>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Find Bugs</span>
              <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#1A2130] text-slate-300 border border-[#252E42] font-mono">Ctrl B</kbd>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Generate Code</span>
              <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#1A2130] text-slate-300 border border-[#252E42] font-mono">Ctrl G</kbd>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Generate Docs</span>
              <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#1A2130] text-slate-300 border border-[#252E42] font-mono">Ctrl D</kbd>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
