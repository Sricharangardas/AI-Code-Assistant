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

  const userInitials = user
    ? user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : 'SI';

  return (
    <header className="h-14 shrink-0 border border-[#E2E8F0] bg-white rounded-2xl flex items-center justify-between px-5 select-none text-[#1E293B] shadow-[0_4px_18px_rgba(25,45,75,0.04)]">
      {/* Left: App Logo & Branding */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-base tracking-tight text-[#1E293B]">
          AI Code Assistant
        </span>
      </div>

      {/* Center: Search Bar */}
      <button
        onClick={() => setIsSearchModalOpen(true)}
        className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F8FAFD] border border-[#E2E8F0] text-[#64748B] hover:border-blue-300 hover:text-[#334155] transition text-xs w-96"
      >
        <Search className="w-4 h-4 text-[#64748B]" />
        <span className="flex-1 text-left font-sans">Search in your project...</span>
        <div className="flex items-center gap-1 font-mono text-[10px] bg-white text-[#64748B] px-1.5 py-0.5 rounded border border-[#E2E8F0]">
          <span>Ctrl</span>
          <span>K</span>
        </div>
      </button>

      {/* Right: Theme Toggle & User Profile */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[#64748B] hover:text-blue-600 hover:bg-[#F1F5F9] transition"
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
            {userInitials}
          </div>
          <span className="text-xs font-semibold text-[#334155]">
            {user?.name || 'Sign in'}
          </span>
        </button>
      </div>
    </header>
  );
};
