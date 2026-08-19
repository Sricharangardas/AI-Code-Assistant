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
    <aside className="w-60 border-r border-[#1E2536] bg-[#0A0D14] flex flex-col justify-between select-none h-[calc(100vh-3.5rem)] text-slate-300 p-3 space-y-4">
      <div className="space-y-4 overflow-y-auto">
        {/* Top Primary Button: + New Chat */}
        <button
          onClick={clearChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>

        {/* Navigation List */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id || (item.id === 'code' && activeTab === 'chat');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#181E2E] text-indigo-400 font-semibold border-l-2 border-indigo-500'
                    : 'text-slate-400 hover:bg-[#121723] hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Recent Chats Section */}
        <div className="space-y-2 pt-3 border-t border-[#1E2536]">
          <span className="text-[11px] font-semibold text-slate-500 px-2 block">
            Recent Chats
          </span>
          <div className="space-y-1">
            {RECENT_CHATS.map((chat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab('chat')}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-[#121723] hover:text-slate-200 transition group text-left"
              >
                <span className="truncate max-w-[120px]">{chat.title}</span>
                <span className="text-[10px] text-slate-600 group-hover:text-slate-500">{chat.time}</span>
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
        className="p-3.5 rounded-2xl bg-[#121723] border border-[#1E2536] text-center space-y-1.5 cursor-pointer hover:border-indigo-500/50 transition"
      >
        <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
          <UploadCloud className="w-4 h-4" />
        </div>
        <h4 className="text-xs font-semibold text-slate-100">Upload Project</h4>
        <p className="text-[10px] text-indigo-400 font-medium">
          Drag & drop or <span className="underline">click to upload</span>
        </p>
        <p className="text-[9px] text-slate-500 font-mono">
          Supports: ZIP, GIT, FOLDER
        </p>
      </div>
    </aside>
  );
};
