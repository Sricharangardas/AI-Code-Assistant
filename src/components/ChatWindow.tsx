'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import api from '@/lib/api';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Paperclip, 
  Code, 
  ThumbsUp, 
  ThumbsDown, 
  RotateCcw, 
  FileText,
  HelpCircle
} from 'lucide-react';

export const ChatWindow: React.FC = () => {
  const { 
    chatMessages, 
    addChatMessage, 
    currentProject, 
  } = useApp();
  
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    if (!inputPrompt.trim() || isGenerating) return;

    const userText = inputPrompt.trim();
    setInputPrompt('');

    addChatMessage({
      sender: 'user',
      text: userText
    });

    setIsGenerating(true);

    // Call backend API for answer
    api
      .postChat({
        prompt: userText,
        project_id: currentProject.id,
        top_k: 5,
      })
      .then((resp) => {
        addChatMessage({
          sender: 'assistant',
          text: resp.answer,
          citations: resp.citations,
          codeBlock: resp.codeBlock,
        });
      })
      .catch((err) => {
        addChatMessage({
          sender: 'assistant',
          text: 'Failed to get response from server.',
        });
      })
      .finally(() => {
        setIsGenerating(false);
      });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const QUICK_ACTIONS = [
    { title: 'Explain Code', desc: 'Understand any code', icon: '💡' },
    { title: 'Find Bugs', desc: 'Detect issues', icon: '🐞' },
    { title: 'Generate Code', desc: 'Write code for you', icon: '⚡' },
    { title: 'Generate Docs', desc: 'Create documentation', icon: '📄' },
    { title: 'Write Tests', desc: 'Generate unit tests', icon: '🧪' },
    { title: 'Refactor Code', desc: 'Improve code quality', icon: '🛠️' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#0D111A] text-slate-100 flex-1 overflow-hidden font-sans">
      {/* Scrollable Center Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Welcome Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            Hello, <span className="text-indigo-400">Sri Charan</span>! 👋
          </h1>
          <p className="text-xs text-slate-400">
            Ask anything about your codebase. I'm here to help you code, debug and understand.
          </p>
        </div>

        {/* 6 Quick Action Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((act, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputPrompt(`${act.title} for auth.py`);
              }}
              className="p-3.5 rounded-2xl bg-[#121723] hover:bg-[#181E2E] border border-[#1E2536] text-left transition space-y-1 group shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{act.icon}</span>
                <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300">
                  {act.title}
                </span>
              </div>
              <p className="text-[10px] text-slate-500">{act.desc}</p>
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="space-y-6 pt-2">
          {/* Default Reference Chat Example 1: User */}
          <div className="flex items-start gap-3 justify-end">
            <div className="p-3.5 rounded-2xl bg-[#181E2E] border border-[#252E42] text-xs text-slate-200 max-w-xl space-y-1 shadow-sm">
              <div className="flex items-center justify-between gap-4 text-[10px] text-indigo-400 font-semibold mb-1">
                <span>You</span>
                <span className="text-slate-500 font-mono">10:30 AM</span>
              </div>
              <p>Explain the purpose of auth.py in this project.</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              SC
            </div>
          </div>

          {/* Assistant Response */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
              <Bot className="w-4 h-4" />
            </div>

            <div className="flex-1 max-w-2xl p-4 rounded-2xl bg-[#121723] border border-[#1E2536] text-xs leading-relaxed space-y-3 shadow-md">
              <span className="text-[10px] font-bold text-purple-400 block">AI Assistant</span>
              <p className="text-slate-200">
                The <code className="px-1.5 py-0.5 rounded bg-[#1A2130] text-indigo-300 font-mono text-[11px]">auth.py</code> file handles user authentication and authorization.
              </p>
              <p className="text-slate-300">It provides the following functionality:</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                <li>User registration</li>
                <li>User login</li>
                <li>Password hashing</li>
                <li>JWT token generation and validation</li>
                <li>Role-based access control</li>
              </ul>

              {/* Code Snippet Card */}
              <div className="rounded-xl border border-[#1E2536] bg-[#0A0D14] font-mono text-[11px] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#121723] border-b border-[#1E2536]">
                  <span className="text-slate-200 font-semibold">auth.py</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#1A2130] text-slate-400 font-sans">Python</span>
                </div>
                <pre className="p-3 text-slate-300 leading-6 overflow-x-auto">
                  <code>
                    <span className="text-slate-600 mr-4 select-none">1</span><span className="text-purple-400">from</span> fastapi <span className="text-purple-400">import</span> APIRouter, Depends, HTTPException{'\n'}
                    <span className="text-slate-600 mr-4 select-none">2</span><span className="text-purple-400">from</span> passlib.context <span className="text-purple-400">import</span> CryptContext{'\n'}
                    <span className="text-slate-600 mr-4 select-none">3</span><span className="text-purple-400">from</span> jose <span className="text-purple-400">import</span> JWTError, jwt{'\n'}
                    <span className="text-slate-600 mr-4 select-none">4</span><span className="text-purple-400">from</span> datetime <span className="text-purple-400">import</span> datetime, timedelta{'\n'}
                    <span className="text-slate-600 mr-4 select-none">5</span><span className="text-purple-400">from</span> .database <span className="text-purple-400">import</span> get_user{'\n'}
                    <span className="text-slate-600 mr-4 select-none">6</span><span className="text-purple-400">from</span> .schemas <span className="text-purple-400">import</span> UserCreate
                  </code>
                </pre>
              </div>

              {/* Feedback & Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-[#1E2536] text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <button className="p-1 hover:text-slate-200 transition"><ThumbsUp className="w-3.5 h-3.5" /></button>
                  <button className="p-1 hover:text-slate-200 transition"><ThumbsDown className="w-3.5 h-3.5" /></button>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A2130] hover:bg-[#222A3E] text-slate-200 border border-[#252E42] transition">
                    <RotateCcw className="w-3 h-3" />
                    <span>Regenerate</span>
                  </button>
                  <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A2130] hover:bg-[#222A3E] text-slate-200 border border-[#252E42] transition">
                    <FileText className="w-3 h-3" />
                    <span>Explain more</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Bar */}
      <div className="p-4 border-t border-[#1E2536] bg-[#0A0D14] space-y-2">
        <div className="relative flex items-center bg-[#121723] border border-[#1E2536] rounded-2xl p-2 focus-within:border-indigo-500/80 transition">
          <textarea
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your code..."
            rows={1}
            className="flex-1 bg-transparent px-3 text-xs text-slate-100 focus:outline-none resize-none font-sans"
          />

          <div className="flex items-center gap-2 pr-2">
            <button className="p-1.5 text-slate-400 hover:text-slate-200 transition" title="Attach file">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-1.5 text-slate-400 hover:text-slate-200 transition" title="Insert code tag">
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={handleSend}
              disabled={!inputPrompt.trim() || isGenerating}
              className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white disabled:opacity-40 transition shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[10px] text-center text-slate-500">
          AI can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
};
