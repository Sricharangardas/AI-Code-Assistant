'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Sun, 
  Moon, 
  Search, 
  Sparkles,
  ChevronDown
} from 'lucide-react';

export const MacHeader: React.FC = () => {
  const { 
    theme, 
    toggleTheme, 
    user, 
    setIsAuthModalOpen, 
    setIsSearchModalOpen,
  } = useApp();

  return (
    <header className="h-14 border-b border-[#1E2536] bg-[#0A0D14] flex items-center justify-between px-4 select-none text-slate-100">
      {/* Left: App Logo & Branding */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-base tracking-tight text-white">
          AI Code Assistant
        </span>
      </div>

      {/* Center: Search Bar */}
      <button
        onClick={() => setIsSearchModalOpen(true)}
        className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-xl bg-[#121723] border border-[#1E2536] text-slate-400 hover:border-indigo-500/50 hover:text-slate-200 transition text-xs w-96 shadow-inner"
      >
        <Search className="w-4 h-4 text-slate-400" />
        <span className="flex-1 text-left font-sans">Search in your project...</span>
        <div className="flex items-center gap-1 font-mono text-[10px] bg-[#1A2130] text-slate-400 px-1.5 py-0.5 rounded border border-[#252E42]">
          <span>Ctrl</span>
          <span>K</span>
        </div>
      </button>

      {/* Right: Theme Toggle & User Profile */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#121723] transition"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {/* User Profile Pill */}
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="flex items-center gap-2.5 hover:opacity-90 transition"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            SC
          </div>
          <span className="text-xs font-semibold text-slate-200">
            {user?.name || 'Sri Charan'}
          </span>
        </button>
      </div>
    </header>
  );
};
