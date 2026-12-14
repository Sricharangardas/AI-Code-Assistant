'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  TestTube2, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  CheckCircle2,
  Code2
} from 'lucide-react';

export const UnitTestGenerator: React.FC = () => {
  const { currentProject, selectedFile } = useApp();
  const [testFramework, setTestFramework] = useState<'pytest' | 'jest' | 'junit' | 'mocha'>('pytest');
  const [copied, setCopied] = useState(false);

  const PYTEST_CODE = `import pytest
from app.auth import create_jwt_token, get_current_user
from fastapi import HTTPException

def test_create_jwt_token_valid():
    """Verify signed JWT token creation and expiration structure."""
    token = create_jwt_token(user_id="usr_123", email="test@domain.com")
    assert token is not None
    assert isinstance(token, str)

def test_invalid_jwt_token_raises_exception():
    """Verify invalid Bearer credentials trigger 401 Unauthorized."""
    with pytest.raises(HTTPException) as exc_info:
        # Pass dummy invalid token credentials
        class DummyCredentials:
            credentials = "INVALID_TOKEN_STRING"
        get_current_user(credentials=DummyCredentials())
    assert exc_info.value.status_code == 401
`;

  const JEST_CODE = `import { useAuth } from '../hooks/useAuth';
import { renderHook, act } from '@testing-library/react-hooks';

describe('useAuth Hook Unit Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('should initialize session with null', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.session).toBeNull();
  });

  test('should login user and store JWT token', () => {
    const { result } = renderHook(() => useAuth());
    act(() => {
      result.current.login('MOCK_JWT_TOKEN', 'user@test.com');
    });
    expect(result.current.session?.token).toBe('MOCK_JWT_TOKEN');
    expect(localStorage.getItem('jwt_auth_token')).toBe('MOCK_JWT_TOKEN');
  });
});
`;

  const getTestCode = () => {
    if (testFramework === 'pytest') return PYTEST_CODE;
    if (testFramework === 'jest') return JEST_CODE;
    return PYTEST_CODE;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getTestCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = testFramework === 'pytest' ? 'py' : 'ts';
    const blob = new Blob([getTestCode()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test_suite.${ext}`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-white/40 dark:bg-slate-900/40 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TestTube2 className="w-5 h-5 text-blue-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Unit Test Suite Generator
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 font-medium transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Test Suite'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Test File</span>
          </button>
        </div>
      </div>

      {/* Framework Selector */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setTestFramework('pytest')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            testFramework === 'pytest'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          PyTest (Python)
        </button>
        <button
          onClick={() => setTestFramework('jest')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            testFramework === 'jest'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          Jest / Vitest (React)
        </button>
      </div>

      {/* Generated Code Area */}
      <div className="flex-1 rounded-2xl bg-slate-950 border border-slate-800 p-6 overflow-y-auto text-xs font-mono text-emerald-400 leading-relaxed shadow-lg">
        <pre>
          <code>{getTestCode()}</code>
        </pre>
      </div>
    </div>
  );
};
