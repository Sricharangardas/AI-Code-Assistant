'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { MOCK_CODE_REVIEW } from '@/lib/mockData';
import { 
  FileCheck2, 
  ShieldCheck, 
  Award, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  Layers,
  Zap
} from 'lucide-react';

export const CodeReview: React.FC = () => {
  const { currentProject, setActiveTab, addChatMessage } = useApp();

  const handleRequestRefactor = () => {
    setActiveTab('chat');
    addChatMessage({
      sender: 'user',
      text: 'Perform an automated architectural code review on the full project and suggest optimization refactors.'
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 overflow-y-auto h-full">
      {/* Overview Hero Score Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-50 via-blue-50 to-slate-50 dark:from-purple-950/40 dark:via-blue-950/40 dark:to-slate-900/40 border border-purple-200 dark:border-purple-500/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-mac-card">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              AI Code Review Audit Report
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {currentProject.name} Review Analysis
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            {MOCK_CODE_REVIEW.summary}
          </p>
        </div>

        {/* Circular Overall Quality Score Gauge */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-4 shadow-inner">
          <div className="w-20 h-20 rounded-full border-4 border-purple-500 flex items-center justify-center bg-purple-500/10 text-white font-extrabold text-2xl shadow-mac-glow">
            {MOCK_CODE_REVIEW.overallScore}
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Overall Quality Score</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Production Ready
            </span>
            <button
              onClick={handleRequestRefactor}
              className="mt-2 text-[10px] font-bold px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Auto Refactor
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_CODE_REVIEW.metrics.map((metric, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {metric.category}
              </h4>
              <span
                className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                  metric.score >= 90
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                }`}
              >
                {metric.score}/100
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  metric.score >= 90 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${metric.score}%` }}
              ></div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              {metric.details}
            </p>
          </div>
        ))}
      </div>

      {/* Strategic AI Recommendations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" /> Executive Recommendations
        </h3>
        <ul className="space-y-2">
          {MOCK_CODE_REVIEW.recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
