'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { generateCodeChunks, retrieveRelevantChunks, generateRAGAnswer } from '@/lib/ragEngine';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Copy, 
  Check, 
  FileCode, 
  ExternalLink, 
  Download, 
  Terminal,
  RotateCcw,
  Zap
} from 'lucide-react';

export const ChatWindow: React.FC = () => {
  const { 
    chatMessages, 
    addChatMessage, 
    currentProject, 
    jumpToCitation,
    clearChat 
  } = useApp();
  
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isGenerating]);

  const handleSend = () => {
    if (!inputPrompt.trim() || isGenerating) return;

    const userText = inputPrompt.trim();
    setInputPrompt('');

    // Add user message
    addChatMessage({
      sender: 'user',
      text: userText
    });

    setIsGenerating(true);

    setTimeout(() => {
      // Execute RAG Retrieval & Answer Synthesis
      const chunks = generateCodeChunks(currentProject.files);
      const relevant = retrieveRelevantChunks(userText, chunks, 4);
      const ragResult = generateRAGAnswer(userText, relevant, currentProject.files);

      addChatMessage({
        sender: 'assistant',
        text: ragResult.text,
        citations: ragResult.citations,
        codeBlock: ragResult.codeBlock
      });

      setIsGenerating(false);
    }, 900);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportChatHistory = () => {
    const jsonStr = JSON.stringify(chatMessages, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_export_${Date.now()}.json`;
    a.click();
  };

  const QUICK_PROMPTS = [
    'Explain this project architecture',
    'Where is JWT authentication implemented?',
    'Find security vulnerabilities & CORS issues',
    'Generate API documentation for main.py'
  ];

  return (
    <div className="flex flex-col h-full bg-white/50 dark:bg-[#0B0F19]/50 backdrop-blur-md">
      {/* Header Bar */}
      <div className="h-11 px-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-purple-500" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Cursor AI / Copilot RAG Stream
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-mono">
            {currentProject.files.length} Files Vectorized
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportChatHistory}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title="Export Chat as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
                  : 'bg-gradient-to-tr from-purple-600 to-pink-600 text-white'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Message Body */}
            <div
              className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none space-y-3'
              }`}
            >
              {/* Message Text with Simple Markdown formatting */}
              <div className="whitespace-pre-wrap font-sans">
                {msg.text.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    return <h3 key={idx} className="font-bold text-sm text-purple-400 mt-2 mb-1">{line.replace('### ', '')}</h3>;
                  }
                  return <p key={idx} className="mb-1">{line}</p>;
                })}
              </div>

              {/* Code Citation Pills */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <FileCode className="w-3 h-3 text-purple-400" /> Grounded Codebase Citations
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {msg.citations.map((cit, idx) => (
                      <button
                        key={idx}
                        onClick={() => jumpToCitation(cit.filePath, cit.startLine)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 font-mono text-[10px] border border-purple-500/20 transition group"
                        title={cit.snippet}
                      >
                        <span>{cit.filePath}</span>
                        <span className="text-purple-400">L{cit.startLine}-L{cit.endLine}</span>
                        <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Formatted Code Block */}
              {msg.codeBlock && (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 font-mono text-[11px] text-slate-100 shadow-md">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-slate-400">
                    <span className="text-[10px] uppercase font-bold text-purple-400">
                      {msg.codeBlock.language} • {msg.codeBlock.filePath || 'snippet'}
                    </span>
                    <button
                      onClick={() => handleCopyCode(msg.codeBlock!.code, msg.id)}
                      className="flex items-center gap-1 text-[10px] hover:text-white transition"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === msg.id ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  </div>
                  <pre className="p-3 overflow-x-auto text-emerald-400">
                    <code>{msg.codeBlock.code}</code>
                  </pre>
                </div>
              )}

              <span className="text-[9px] text-slate-400 block text-right mt-1 font-mono">
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white text-xs">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>Querying vector chunks in ChromaDB...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-bold uppercase text-slate-400 whitespace-nowrap flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-400" /> Prompts:
        </span>
        {QUICK_PROMPTS.map((promptText, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputPrompt(promptText);
            }}
            className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 hover:border-purple-500/50 hover:text-purple-600 dark:hover:text-purple-400 transition whitespace-nowrap"
          >
            {promptText}
          </button>
        ))}
      </div>

      {/* Input Form Bar */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-[#0B0F19]/80 backdrop-blur-md">
        <div className="relative flex items-center">
          <textarea
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI Assistant about your codebase, bugs, or API structure... (Shift+Enter for new line)"
            rows={2}
            className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-12 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/50 resize-none transition"
          />
          <button
            onClick={handleSend}
            disabled={!inputPrompt.trim() || isGenerating}
            className="absolute right-3 p-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
