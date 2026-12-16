'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import api from '@/lib/api';
import { Lock, Mail, User, X, Loader2, AlertCircle } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authReady, isAuthModalOpen, setIsAuthModalOpen, user, setUser } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!authReady) {
    return <div className="fixed inset-0 z-50 bg-[#F3F4F6]" aria-label="Loading account" />;
  }

  if (user && !isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = mode === 'register'
        ? await api.postRegister({
            name: name.trim(),
            email: email.trim(),
            password,
            role: 'Developer',
          })
        : await api.postLogin({ email: email.trim(), password });

      setUser({
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role || 'Developer',
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('authUser', JSON.stringify(result.user));
      }
      setIsAuthModalOpen(false);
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

  if (user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
        <section className="relative w-full max-w-md rounded-[28px] bg-white p-8 shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
          <button
            type="button"
            aria-label="Close account settings"
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 className="text-xl font-bold text-slate-900">Account</h2>
          <p className="mt-1 text-sm text-slate-500">You are signed in to AI Code Assistant.</p>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-800">{user.name}</p>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 w-full rounded-2xl border border-red-200 bg-red-50 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            Sign Out
          </button>
        </section>
      </div>
    );
  }

  return (
    <main className="fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-y-auto bg-[#F3F4F6] p-5 sm:p-8">
      <section className="my-auto w-full max-w-[504px] rounded-[36px] bg-[#FEFEFF] px-8 py-9 shadow-[0_18px_55px_rgba(15,23,42,0.055)] sm:px-9 sm:py-10">
        <header className="mb-8 text-center">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em] text-[#111827]">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="mt-2 text-sm leading-5 text-[#6B7280]">
            {mode === 'login'
              ? 'Enter your credentials to access your AI Code Assistant'
              : 'Create an account to start working with your codebase'}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="mb-2 block text-sm font-semibold text-[#334155]">Full Name</label>
              <div className="relative">
                <User aria-hidden="true" className="pointer-events-none absolute left-[18px] top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#8FA3BF]" />
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Smith"
                  className="h-[52px] w-full rounded-[19px] border border-[#E1E1E1] bg-white pl-[50px] pr-4 text-[15px] text-[#1F2937] outline-none transition placeholder:text-[#94A0B2] focus:border-[#1680F8] focus:ring-4 focus:ring-blue-100/70"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-2 block text-sm font-semibold text-[#334155]">Email Address</label>
            <div className="relative">
              <Mail aria-hidden="true" className="pointer-events-none absolute left-[18px] top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#8FA3BF]" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@apple.com"
                className="h-[52px] w-full rounded-[19px] border border-[#E1E1E1] bg-white pl-[50px] pr-4 text-[15px] text-[#1F2937] outline-none transition placeholder:text-[#94A0B2] focus:border-[#1680F8] focus:ring-4 focus:ring-blue-100/70"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-2 block text-sm font-semibold text-[#334155]">Password</label>
            <div className="relative">
              <Lock aria-hidden="true" className="pointer-events-none absolute left-[19px] top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#8FA3BF]" />
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'register' ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'login' ? '••••••••' : 'Min. 8 characters'}
                className="h-[52px] w-full rounded-[19px] border border-[#E1E1E1] bg-white pl-[50px] pr-4 text-[15px] text-[#1F2937] outline-none transition placeholder:text-[#94A0B2] focus:border-[#1680F8] focus:ring-4 focus:ring-blue-100/70"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#087CF5] text-[15px] font-semibold text-white shadow-[0_10px_22px_rgba(8,124,245,0.22)] transition hover:bg-[#0672E7] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Register'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-[#71717A]">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
            className="font-semibold text-[#087CF5] hover:text-[#0567CB]"
          >
            {mode === 'login' ? 'Register for Free' : 'Log In'}
          </button>
        </p>
      </section>
    </main>
  );
};
