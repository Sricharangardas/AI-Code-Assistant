'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Sun, 
  Moon, 
  Search, 
  Cpu, 
  User, 
  Layers, 
  Settings, 
  ShieldCheck,
  Terminal,
  Sparkles
} from 'lucide-react';

export const MacHeader: React.FC = () => {
  const { 
    theme, 
    toggleTheme, 
    currentProject, 
    user, 
    setIsAuthModalOpen, 
    setIsSearchModalOpen,
    setIsSettingsModalOpen 
  } = useApp();

  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-[#0B0F19]/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 select-none transition-colors">
      {/* Left: macOS Traffic Lights & App Branding */}
      <div className="flex items-center gap-4">
        {/* macOS Traffic Lights */}
        <div className="flex items-center gap-2 group">
          <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition cursor-pointer shadow-sm flex items-center justify-center text-[8px] text-red-950 font-bold opacity-90"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 transition cursor-pointer shadow-sm flex items-center justify-center text-[8px] text-yellow-950 font-bold opacity-90"></div>
          <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 transition cursor-pointer shadow-sm flex items-center justify-center text-[8px] text-green-950 font-bold opacity-90"></div>
        </div>

        <div className="h-4 w-px bg-slate-300 dark:bg-slate-800"></div>

        {/* Title & Tagline */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-mac-glow">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-slate-900 dark:text-slate-100">
                AI Code Assistant
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                macOS v2.4
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 -mt-0.5">
              Understand. Debug. Build.
            </p>
          </div>
        </div>
      </div>

      {/* Center: Command Palette / Search Bar */}
      <button
        onClick={() => setIsSearchModalOpen(true)}
        className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-purple-500/50 hover:text-slate-800 dark:hover:text-slate-200 transition text-xs shadow-inner w-72"
      >
        <Search className="w-3.5 h-3.5 text-slate-400" />
        <span className="flex-1 text-left">Semantic code search...</span>
        <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono border border-slate-300 dark:border-slate-700">
          ⌘K
        </kbd>
      </button>

      {/* Right: RAG Status, Theme Toggle, Auth */}
      <div className="flex items-center gap-3">
        {/* RAG Status Pill */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs">
          <Cpu className="w-3.5 h-3.5 animate-pulse" />
          <span className="font-medium text-[11px]">RAG Vector Active</span>
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Settings */}
        <button
          onClick={() => setIsSettingsModalOpen(true)}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* User Account / Auth Modal Trigger */}
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition text-xs border border-slate-200 dark:border-slate-700"
        >
          {user ? (
            <>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-purple-500"
                />
              ) : (
                <User className="w-4 h-4 text-purple-400" />
              )}
              <span className="font-medium text-slate-700 dark:text-slate-200 max-w-[90px] truncate">
                {user.name}
              </span>
            </>
          ) : (
            <>
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-medium text-slate-700 dark:text-slate-200">Sign In</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
