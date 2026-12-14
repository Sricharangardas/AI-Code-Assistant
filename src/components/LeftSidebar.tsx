'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { ActiveTab } from '@/lib/types';
import { 
  Plus, 
  Home, 
  Code2, 
  FolderTree, 
  FileText, 
  History, 
  Settings, 
  UploadCloud, 
  MessageSquare
} from 'lucide-react';

export const LeftSidebar: React.FC = () => {
  const { activeTab, setActiveTab, clearChat } = useApp();

  const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'chat', label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
    { id: 'code', label: 'Code Assistant', icon: <Code2 className="w-4 h-4" /> },
    { id: 'projects', label: 'Project Explorer', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'docs', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'review', label: 'History', icon: <History className="w-4 h-4" /> },
    { id: 'bugs', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const RECENT_CHATS = [
    { title: 'Explain auth.py', time: '2 mins ago' },
    { title: 'Bug in user service', time: '1 hour ago' },
    { title: 'Optimize this code', time: '3 hours ago' },
    { title: 'How payment works?', time: '1 day ago' },
  ];

  return (
    <aside className="w-14 md:w-60 shrink-0 border border-[#E2E8F0] bg-white rounded-[24px] flex flex-col justify-between select-none h-full min-h-0 text-[#475569] p-1.5 md:p-4 space-y-4 shadow-[0_8px_30px_rgba(25,45,75,0.05)]">
      <div className="space-y-4 overflow-y-auto">
        {/* Top Primary Button: + New Chat */}
        <button
          onClick={clearChat}
          aria-label="New Chat"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-2 md:px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden md:inline">New Chat</span>
        </button>

        {/* Navigation List */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id || (item.id === 'code' && activeTab === 'chat');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                className={`w-full flex items-center justify-center md:justify-start gap-0 md:gap-3 px-2 md:px-3 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#EAF1FF] text-blue-600 font-semibold'
                    : 'text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#334155]'
                }`}
              >
                {item.icon}
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Recent Chats Section */}
        <div className="hidden md:block space-y-2 pt-3 border-t border-[#E2E8F0]">
          <span className="text-[11px] font-semibold text-[#64748B] px-2 block">
            Recent Chats
          </span>
          <div className="space-y-1">
            {RECENT_CHATS.map((chat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab('chat')}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-[#64748B] hover:bg-[#F8FAFD] hover:text-[#334155] transition group text-left"
              >
                <span className="truncate max-w-[120px]">{chat.title}</span>
                <span className="text-[10px] text-[#64748B] group-hover:text-[#64748B]">{chat.time}</span>
              </button>
            ))}
            <button
              onClick={() => setActiveTab('chat')}
              className="px-2 text-[11px] text-indigo-400 hover:underline pt-1 block"
            >
              View all
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Card: Upload Project */}
      <div
        onClick={() => setActiveTab('projects')}
        className="hidden md:block p-3.5 rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] text-center space-y-1.5 cursor-pointer hover:border-blue-300 transition"
      >
        <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
          <UploadCloud className="w-4 h-4" />
        </div>
        <h4 className="text-xs font-semibold text-[#1E293B]">Upload Project</h4>
        <p className="text-[10px] text-indigo-400 font-medium">
          Drag & drop or <span className="underline">click to upload</span>
        </p>
        <p className="text-[9px] text-[#64748B] font-mono">
          Supports: ZIP, GIT, FOLDER
        </p>
      </div>
    </aside>
  );
};
