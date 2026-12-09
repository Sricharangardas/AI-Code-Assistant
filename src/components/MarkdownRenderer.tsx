'use client';

import React, { useState } from 'react';
import { Copy, Check, Terminal, FileCode } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  // Split content into blocks: code blocks vs text blocks
  const parts: Array<{ type: 'code' | 'text'; lang?: string; text: string }> = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        text: content.slice(lastIndex, match.index),
      });
    }
    parts.push({
      type: 'code',
      lang: match[1] || 'python',
      text: match[2].trim(),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      text: content.slice(lastIndex),
    });
  }

  return (
    <div className="space-y-3 font-sans text-slate-200 leading-relaxed text-xs">
      {parts.map((part, idx) => {
        if (part.type === 'code') {
          return <CodeSnippet key={idx} language={part.lang || 'python'} code={part.text} />;
        }
        return <FormattedText key={idx} text={part.text} />;
      })}
    </div>
  );
};

const CodeSnippet: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl border border-[#252E42] bg-[#0A0D14] overflow-hidden shadow-lg group">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#121723] border-b border-[#1E2536] text-[11px]">
        <div className="flex items-center gap-1.5 text-indigo-400 font-mono">
          <Terminal className="w-3.5 h-3.5" />
          <span className="uppercase text-[10px] tracking-wider font-bold">{language || 'code'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-[#1A2130] hover:bg-[#252E42] text-slate-300 transition"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-slate-400" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 font-mono text-[11px] leading-5 text-slate-200 overflow-x-auto whitespace-pre selection:bg-indigo-900 selection:text-white">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Horizontal Rule
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={idx} className="border-[#1E2536] my-3" />;
        }

        // H1 Heading
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={idx} className="text-base font-bold text-white pt-2 pb-1 border-b border-[#1E2536] flex items-center gap-2">
              <span className="text-indigo-400">#</span>
              <span>{renderInlineStyles(trimmed.slice(2))}</span>
            </h1>
          );
        }

        // H2 Heading
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-sm font-bold text-indigo-300 pt-2 pb-1 flex items-center gap-1.5">
              <span className="text-purple-400">##</span>
              <span>{renderInlineStyles(trimmed.slice(3))}</span>
            </h2>
          );
        }

        // H3 Heading
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-xs font-bold text-purple-300 pt-1.5 pb-0.5 flex items-center gap-1.5">
              <span className="text-indigo-400">###</span>
              <span>{renderInlineStyles(trimmed.slice(4))}</span>
            </h3>
          );
        }

        // H4 Heading
        if (trimmed.startsWith('#### ')) {
          return (
            <h4 key={idx} className="text-xs font-semibold text-slate-200 pt-1">
              {renderInlineStyles(trimmed.slice(5))}
            </h4>
          );
        }

        // Blockquote
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote key={idx} className="border-l-2 border-indigo-500 bg-indigo-950/20 px-3 py-1.5 rounded-r text-indigo-200 my-1 text-xs">
              {renderInlineStyles(trimmed.slice(2))}
            </blockquote>
          );
        }

        // Unordered list item
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2 my-0.5">
              <span className="text-indigo-400 font-bold leading-5 select-none">•</span>
              <div className="flex-1 leading-5">{renderInlineStyles(trimmed.slice(2))}</div>
            </div>
          );
        }

        // Numbered list item (e.g., 1. , 2. )
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2 my-0.5">
              <span className="font-mono text-indigo-400 font-bold text-[11px] select-none leading-5 min-w-[18px]">
                {numMatch[1]}.
              </span>
              <div className="flex-1 leading-5">{renderInlineStyles(numMatch[2])}</div>
            </div>
          );
        }

        // Normal paragraph line
        return (
          <p key={idx} className="leading-relaxed">
            {renderInlineStyles(line)}
          </p>
        );
      })}
    </div>
  );
};

// Parse bold (**text**), inline code (`code`), citations ([Chunk X]), and italics (*text*)
function renderInlineStyles(text: string): React.ReactNode {
  // Regex to match code, bold, chunk citations
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[Chunk\s*\d+\])/g);

  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#1A2130] text-indigo-300 font-mono text-[11px] border border-[#252E42]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('[Chunk') && part.endsWith(']')) {
      return (
        <span
          key={i}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-purple-950/60 text-purple-300 border border-purple-800/40 text-[10px] font-mono mx-1 select-none font-semibold"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}
