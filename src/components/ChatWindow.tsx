'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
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
import { MarkdownRenderer } from './MarkdownRenderer';

export const ChatWindow: React.FC = () => {
  const {
    chatMessages,
    isGenerating,
    sendChatPrompt,
    generateTestsForSelectedFile,
    currentProject,
    selectedFile,
    jumpToCitation
  } = useApp();

  const [inputPrompt, setInputPrompt] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isGenerating]);

  const sendQuery = (queryText: string) => sendChatPrompt(queryText);

  const handleSend = () => {
    const text = inputPrompt.trim();
    if (!text) return;
    setInputPrompt('');
    sendQuery(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const targetFileName = selectedFile?.name || (currentProject.files[0]?.name) || 'codebase';

  const QUICK_ACTIONS = [
    {
      title: 'Explain Code',
      desc: 'Full code explanation & example',
      icon: '💡',
      prompt: `Explain the entire code in ${targetFileName} step by step with clear explanations and a complete working example.`
    },
    {
      title: 'Find Bugs',
      desc: 'Detect issues with line numbers',
      icon: '🐞',
      prompt: `Find all bugs, errors, and vulnerabilities in ${targetFileName}. Show the exact line number for each bug, explain why it fails, and provide the suggested code fix.`
    },
    {
      title: 'Generate Code',
      desc: 'Write code for you',
      icon: '⚡',
      prompt: `Generate a new helper function or extension for ${targetFileName} with full implementation and comments.`
    },
    {
      title: 'Generate Docs',
      desc: 'Paragraph docs per function',
      icon: '📄',
      prompt: `Generate comprehensive documentation for ${targetFileName} with clear-cut paragraphs for each function and method explaining what happens, parameters, and return types.`
    },
    {
      title: 'Write Tests',
      desc: 'Generate unit tests',
      icon: '🧪',
      prompt: `Write comprehensive unit tests with pytest for ${targetFileName}.`
    },
    {
      title: 'Refactor Code',
      desc: 'Optimize & improve code',
      icon: '🛠️',
      prompt: `Refactor and optimize the code in ${targetFileName} for performance, efficiency, cleaner error handling, and best practices, showing before and after code.`
    },
  ];

  const runQuickAction = (title: string, prompt: string) => {
    if (title === 'Write Tests') {
      void generateTestsForSelectedFile();
      return;
    }
    void sendChatPrompt(prompt);
  };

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
            Ask anything about your codebase ({currentProject.name}). I&apos;m here to help you code, debug and understand.
          </p>
        </div>

        {/* 6 Quick Action Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((act, idx) => (
            <button
              key={idx}
              onClick={() => runQuickAction(act.title, act.prompt)}
              className="p-3.5 rounded-2xl bg-[#121723] hover:bg-[#181E2E] border border-[#1E2536] text-left transition space-y-1 group shadow-sm active:scale-[0.98]"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{act.icon}</span>
                <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300">
                  {act.title}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 truncate">{act.prompt}</p>
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="space-y-6 pt-2">
          {/* If no chat messages yet, show a clean prompt */}
          {chatMessages.length === 0 && (
            <div className="text-center py-8 text-slate-500 space-y-2">
              <Sparkles className="w-8 h-8 mx-auto text-indigo-400/50 animate-pulse" />
              <p className="text-xs text-slate-400 font-medium">
                No questions yet. Click any quick action above or ask a question below!
              </p>
              <p className="text-[11px] text-slate-600">
                Currently loaded: <span className="text-indigo-300 font-mono">{currentProject.name}</span> ({currentProject.files.length} files)
              </p>
            </div>
          )}

          {/* Render real dynamic messages */}
          {chatMessages.map((msg) => (
            <div key={msg.id} className="space-y-3">
              {msg.sender === 'user' ? (
                /* User Message */
                <div className="flex items-start gap-3 justify-end">
                  <div className="p-3.5 rounded-2xl bg-[#181E2E] border border-[#252E42] text-xs text-slate-200 max-w-2xl xl:max-w-3xl space-y-1 shadow-sm">
                    <div className="flex items-center justify-between gap-4 text-[10px] text-indigo-400 font-semibold mb-1">
                      <span>You</span>
                      <span className="text-slate-500 font-mono">{msg.timestamp}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    SC
                  </div>
                </div>
              ) : (
                /* Assistant Message */
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>

                  <div className="flex-1 max-w-4xl xl:max-w-5xl 2xl:max-w-6xl p-5 rounded-2xl bg-[#121723] border border-[#1E2536] text-xs leading-relaxed space-y-3 shadow-md">
                    <span className="text-[10px] font-bold text-purple-400 block">AI Assistant</span>
                    <MarkdownRenderer content={msg.text} />

                    {/* Citations if available */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#1E2536]">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                          Relevant Sources:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.citations.map((cite, i) => (
                            <button
                              key={i}
                              onClick={() => jumpToCitation(cite.filePath, cite.startLine)}
                              className="text-[10px] px-2 py-1 rounded bg-[#1A2130] hover:bg-[#222A3E] text-indigo-300 font-mono border border-[#252E42] transition flex items-center gap-1"
                              title={`Lines ${cite.startLine}-${cite.endLine}`}
                            >
                              <FileText className="w-3 h-3 text-indigo-400" />
                              <span>{cite.filePath.split('/').pop()}</span>
                              <span className="text-slate-500">:{cite.startLine}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Code Snippet Card */}
                    {msg.codeBlock && (
                      <div className="rounded-xl border border-[#1E2536] bg-[#0A0D14] font-mono text-[11px] overflow-hidden">
                        <div className="flex items-center justify-between px-3 py-1.5 bg-[#121723] border-b border-[#1E2536]">
                          <span className="text-slate-200 font-semibold">{msg.codeBlock.filePath || 'code'}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1A2130] text-slate-400 font-sans">
                            {msg.codeBlock.language}
                          </span>
                        </div>
                        <pre className="p-3 text-slate-300 leading-6 overflow-x-auto">
                          <code>{msg.codeBlock.code}</code>
                        </pre>
                      </div>
                    )}

                    {/* Feedback & Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#1E2536] text-[11px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <button className="p-1 hover:text-slate-200 transition"><ThumbsUp className="w-3.5 h-3.5" /></button>
                        <button className="p-1 hover:text-slate-200 transition"><ThumbsDown className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => sendQuery(`Explain more about the previous response.`)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A2130] hover:bg-[#222A3E] text-slate-200 border border-[#252E42] transition"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Explain more</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator when waiting for answer */}
          {isGenerating && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-[#121723] border border-[#1E2536] text-xs text-indigo-300 flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>AI Assistant is analyzing codebase & reasoning...</span>
              </div>
            </div>
          )}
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
            placeholder={`Ask anything about ${currentProject.name}...`}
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
