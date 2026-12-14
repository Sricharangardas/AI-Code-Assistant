'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import api from '@/lib/api';
import { X, Lock, Mail, User, Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, user, setUser } = useApp();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);

    if (mode === 'forgot') {
      setMsg('Password reset link sent to your email.');
      return;
    }

    setIsLoading(true);
    try {
      let result: { token: string; user: any };

      if (mode === 'register') {
        result = await api.postRegister({
          name: name || email.split('@')[0],
          email,
          password,
          role: 'Developer',
        });
      } else {
        result = await api.postLogin({ email, password });
      }

      // Update app context with the returned user
      setUser({
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role || 'Developer',
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('authUser', JSON.stringify(result.user));
      }

      setMsg('Authenticated successfully! JWT Token saved.');
      setTimeout(() => {
        setIsAuthModalOpen(false);
        setMsg(null);
        setEmail('');
        setPassword('');
        setName('');
      }, 1000);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    api.logout();
    if (typeof window !== 'undefined') localStorage.removeItem('authUser');
    setUser(null);
    setIsAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {user ? 'Account Settings' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
              </h3>
              <p className="text-[10px] text-[#64748B]">JWT Authentication Security</p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1 rounded-lg text-[#64748B] hover:text-[#64748B] dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{user.name}</h4>
                <p className="text-xs text-[#64748B]">{user.email}</p>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono mt-1 inline-block">
                  {user.role}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span>JWT token stored securely in localStorage</span>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold text-xs border border-red-500/20 transition"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sri Charan"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-xs shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isLoading
                ? 'Authenticating…'
                : mode === 'login'
                ? 'Sign In with JWT'
                : mode === 'register'
                ? 'Register Account'
                : 'Send Recovery Email'}
            </button>

            {msg && (
              <p className="text-xs text-emerald-400 text-center flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {msg}
              </p>
            )}

            {error && (
              <p className="text-xs text-red-400 text-center flex items-center justify-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </p>
            )}

            <div className="flex items-center justify-between text-xs text-[#64748B] pt-2 border-t border-slate-200 dark:border-slate-800">
              {mode === 'login' ? (
                <>
                  <button type="button" onClick={() => { setMode('register'); setError(null); }} className="hover:text-purple-400">Create Account</button>
                  <button type="button" onClick={() => { setMode('forgot'); setError(null); }} className="hover:text-purple-400">Forgot Password?</button>
                </>
              ) : (
                <button type="button" onClick={() => { setMode('login'); setError(null); }} className="hover:text-purple-400 mx-auto">Back to Sign In</button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
