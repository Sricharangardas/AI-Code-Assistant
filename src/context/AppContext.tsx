'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  ThemeMode, 
  ActiveTab, 
  Project, 
  CodeFile, 
  ChatMessage, 
  AuthUser 
} from '@/lib/types';
import { MOCK_PROJECT } from '@/lib/mockData';
import api from '@/lib/api';
import { generateRAGAnswer, retrieveRelevantChunks } from '@/lib/ragEngine';

interface AppContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentProject: Project;
  setCurrentProject: (project: Project) => void;
  selectedFile: CodeFile | null;
  setSelectedFile: (file: CodeFile | null) => void;
  chatMessages: ChatMessage[];
  isGenerating: boolean;
  sendChatPrompt: (prompt: string) => Promise<void>;
  generateTestsForSelectedFile: () => Promise<void>;
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  authReady: boolean;
  requireAuth: () => boolean;
  handleAuthError: (error: unknown) => boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  jumpToCitation: (filePath: string, startLine: number) => void;
  activeLineHighlight: { filePath: string; line: number } | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [currentProject, setCurrentProjectState] = useState<Project>(MOCK_PROJECT);
  const [selectedFile, setSelectedFile] = useState<CodeFile | null>(MOCK_PROJECT.files[0]);
  const [activeLineHighlight, setActiveLineHighlight] = useState<{ filePath: string; line: number } | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const requireAuth = useCallback(() => {
    // Public preview: AI features do not require an account.
    return true;
  }, []);

  const handleAuthError = useCallback((error: unknown) => {
    void error;
    return false;
  }, []);

  useEffect(() => {
    try {
      // Do not reuse a previous account identity in this public app.
      window.localStorage.removeItem('authToken');
      window.localStorage.removeItem('authUser');

      // Every browser session gets a private scope for the built-in sample
      // project, so shared backend retrieval cannot mix visitors' uploads.
      const scopeKey = 'ai-code-assistant-session-project-id';
      let sessionProjectId = window.sessionStorage.getItem(scopeKey);
      if (!sessionProjectId) {
        sessionProjectId = `guest_${globalThis.crypto.randomUUID()}`;
        window.sessionStorage.setItem(scopeKey, sessionProjectId);
      }
      setCurrentProjectState((project) => ({ ...project, id: sessionProjectId! }));
    } catch {
      // Storage may be blocked; the app still works without it.
    } finally {
      setAuthReady(true);
    }
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  // When a new project is loaded, update the selected file and reset chat
  const setCurrentProject = (project: Project) => {
    setCurrentProjectState(project);
    if (project.files.length > 0) {
      setSelectedFile(project.files[0]);
    }
  };

  const addChatMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: 'msg_' + Date.now() + Math.random(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, newMsg]);
  }, []);

  const sendChatPrompt = useCallback(async (prompt: string) => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isGenerating) return;
    if (!requireAuth()) return;

    addChatMessage({ sender: 'user', text: trimmedPrompt });
    setIsGenerating(true);
    const allChunks = currentProject.chunks || [];
    const normalizedPrompt = trimmedPrompt.toLowerCase();
    const namedFile = currentProject.files.find((file) =>
      normalizedPrompt.includes(file.path.toLowerCase())
    ) || currentProject.files.find((file) =>
      normalizedPrompt.includes(file.name.toLowerCase())
    );
    const fileTarget = namedFile || selectedFile;
    const isFileSpecific = Boolean(namedFile || (
      selectedFile && /\b(this|selected|current)\s+file\b/.test(normalizedPrompt)
    ));
    const scopedChunks = isFileSpecific && fileTarget
      ? allChunks.filter((chunk) => chunk.filePath === fileTarget.path)
      : allChunks;
    const rankedChunks = retrieveRelevantChunks(trimmedPrompt, scopedChunks, 20);

    // For project questions, keep context across files instead of letting the
    // currently highlighted editor file dominate every chat request.
    const chosenChunks: typeof rankedChunks = [];
    const chunksPerFile = new Map<string, number>();
    for (const chunk of rankedChunks) {
      const count = chunksPerFile.get(chunk.filePath) || 0;
      if (count >= (isFileSpecific ? 8 : 2)) continue;
      chosenChunks.push(chunk);
      chunksPerFile.set(chunk.filePath, count + 1);
      if (chosenChunks.length >= (isFileSpecific ? 8 : 10)) break;
    }

    if (!isFileSpecific && chosenChunks.length < 8) {
      const firstChunkByFile = new Map<string, (typeof allChunks)[number]>();
      for (const chunk of allChunks) {
        if (!firstChunkByFile.has(chunk.filePath)) firstChunkByFile.set(chunk.filePath, chunk);
      }
      const candidates = Array.from(firstChunkByFile.values());
      const sampleCount = Math.min(8 - chosenChunks.length, candidates.length);
      for (let index = 0; index < sampleCount; index += 1) {
        const sampleIndex = sampleCount === 1
          ? Math.floor((candidates.length - 1) / 2)
          : Math.round(index * (candidates.length - 1) / (sampleCount - 1));
        const candidate = candidates[sampleIndex];
        if (candidate && !chosenChunks.some((chunk) => chunk.filePath === candidate.filePath)) {
          chosenChunks.push(candidate);
        }
      }
    }

    const contextChunks = [
      ...(!isFileSpecific ? [{
        content: `Project: ${currentProject.name}\nFiles in this project:\n${currentProject.files
          .slice(0, 100)
          .map((file) => `- ${file.path}`)
          .join('\n')}`,
        file_path: '[project file index]',
        start_line: 1,
        end_line: Math.min(currentProject.files.length, 100),
      }] : []),
      ...(isFileSpecific && fileTarget ? [{
        content: fileTarget.content.slice(0, 15000),
        file_path: fileTarget.path,
        start_line: 1,
        end_line: fileTarget.lineCount,
      }] : []),
      ...chosenChunks.map((chunk) => ({
        content: chunk.content,
        file_path: chunk.filePath,
        start_line: chunk.startLine,
        end_line: chunk.endLine,
      })),
    ];

    try {
      const response = await api.postChat({
        prompt: trimmedPrompt,
        project_id: currentProject.id,
        top_k: 5,
        context_chunks: contextChunks,
      });
      addChatMessage({ sender: 'assistant', text: response.answer, citations: response.citations });
    } catch (error: any) {
      if (handleAuthError(error)) {
        addChatMessage({ sender: 'assistant', text: 'Your sign-in expired. Please sign in again to continue.' });
        return;
      }
      const isGeminiBusy = /gemini.*temporarily busy|gemini.*could not complete/i.test(error?.message || '');
      try {
        const relevant = retrieveRelevantChunks(trimmedPrompt, currentProject.chunks || [], 4);
        const fallback = generateRAGAnswer(trimmedPrompt, relevant, currentProject.files || []);
        addChatMessage({
          sender: 'assistant',
          text: `${isGeminiBusy ? '⚠️ Gemini is temporarily overloaded, so this is a local code-context fallback rather than a Gemini answer.' : "⚠️ I couldn't reach the AI service, so this is a local code-context fallback rather than a Gemini answer."}\n\n${fallback.text}\n\nDetails: ${error?.message || 'The AI request failed.'}`,
          citations: fallback.citations,
          codeBlock: fallback.codeBlock,
        });
      } catch {
        addChatMessage({
          sender: 'assistant',
          text: `⚠️ Could not complete request: ${error?.message || 'Server unreachable'}. Make sure the FastAPI backend is running on port 8000.`,
        });
      }
    } finally {
      setIsGenerating(false);
    }
  }, [addChatMessage, currentProject, handleAuthError, isGenerating, requireAuth, selectedFile]);

  const generateTestsForSelectedFile = useCallback(async () => {
    if (isGenerating) return;
    if (!requireAuth()) return;
    if (!selectedFile) {
      addChatMessage({ sender: 'assistant', text: 'Select a file before generating tests.' });
      return;
    }
    setIsGenerating(true);
    addChatMessage({ sender: 'user', text: `Generate pytest tests for ${selectedFile.name}.` });
    try {
      const result = await api.postGenerateTests({
        file_path: selectedFile.path,
        project_id: currentProject.id,
        context_chunks: [{
          content: selectedFile.content,
          file_path: selectedFile.path,
          start_line: 1,
          end_line: selectedFile.lineCount,
        }],
      });
      addChatMessage({
        sender: 'assistant',
        text: `Generated pytest tests for \`${selectedFile.name}\`. Review the imports and assumptions before running them.`,
        codeBlock: { language: 'python', code: result.test_code, filePath: `test_${selectedFile.name}` },
      });
    } catch (error: any) {
      if (handleAuthError(error)) {
        addChatMessage({ sender: 'assistant', text: 'Your sign-in expired. Please sign in again to continue.' });
        return;
      }
      addChatMessage({ sender: 'assistant', text: `Test generation failed: ${error?.message || 'Unknown error'}` });
    } finally {
      setIsGenerating(false);
    }
  }, [addChatMessage, currentProject.id, handleAuthError, isGenerating, requireAuth, selectedFile]);

  // Keyboard shortcuts use the same request path as the visible chat actions.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
      const shortcuts: Record<string, string> = {
        e: 'Explain the main code structure of this project.',
        b: 'Find bugs and security vulnerabilities in this project.',
        d: 'Generate full documentation and docstrings for the selected file.',
      };
      const prompt = shortcuts[e.key.toLowerCase()];
      if ((e.ctrlKey || e.metaKey) && prompt) {
        e.preventDefault();
        setActiveTab('chat');
        void sendChatPrompt(prompt);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sendChatPrompt]);

  const clearChat = () => setChatMessages([]);

  const jumpToCitation = (filePath: string, startLine: number) => {
    const matchedFile = currentProject.files.find(
      (f) => f.path === filePath || f.name === filePath || f.path.endsWith(filePath)
    );
    if (matchedFile) setSelectedFile(matchedFile);
    setActiveLineHighlight({ filePath, line: startLine });
    setActiveTab('code');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        currentProject,
        setCurrentProject,
        selectedFile,
        setSelectedFile,
        chatMessages,
        isGenerating,
        sendChatPrompt,
        generateTestsForSelectedFile,
        addChatMessage,
        clearChat,
        user,
        setUser,
        authReady,
        requireAuth,
        handleAuthError,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isSearchModalOpen,
        setIsSearchModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        jumpToCitation,
        activeLineHighlight,
      }}
    >
      <div className={theme === 'dark' ? 'dark' : ''}>{children}</div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
