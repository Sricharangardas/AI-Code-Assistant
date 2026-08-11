'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  ThemeMode, 
  ActiveTab, 
  Project, 
  CodeFile, 
  ChatMessage, 
  AuthUser 
} from '@/lib/types';
import { MOCK_PROJECT } from '@/lib/mockData';

interface AppContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentProject: Project;
  setCurrentProject: React.Dispatch<React.SetStateAction<Project>>;
  selectedFile: CodeFile | null;
  setSelectedFile: (file: CodeFile | null) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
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
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [currentProject, setCurrentProject] = useState<Project>(MOCK_PROJECT);
  const [selectedFile, setSelectedFile] = useState<CodeFile | null>(MOCK_PROJECT.files[0]);
  const [activeLineHighlight, setActiveLineHighlight] = useState<{ filePath: string; line: number } | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: `Welcome to **AI Code Assistant**! 🚀\n\nI have parsed and indexed your codebase **"${MOCK_PROJECT.name}"** containing **${MOCK_PROJECT.stats.totalFiles} files** and **${MOCK_PROJECT.stats.totalLines} lines of code**.\n\nYou can ask me questions about authentication, API routes, security vulnerabilities, generate documentation, or create unit tests!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      citations: [
        {
          filePath: 'backend/app/main.py',
          startLine: 1,
          endLine: 48,
          snippet: 'FastAPI core application entry point'
        },
        {
          filePath: 'backend/app/auth.py',
          startLine: 1,
          endLine: 62,
          snippet: 'JWT token generation & Bearer verification'
        }
      ]
    }
  ]);

  const [user, setUser] = useState<AuthUser | null>({
    id: 'u1',
    name: 'Alex Rivera',
    email: 'alex@dev.io',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    role: 'Tech Lead'
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Keyboard shortcut listener (Cmd+K or Ctrl+K for search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: 'msg_' + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, newMsg]);
  };

  const clearChat = () => {
    setChatMessages([]);
  };

  const jumpToCitation = (filePath: string, startLine: number) => {
    const matchedFile = currentProject.files.find((f) => f.path === filePath || f.name === filePath);
    if (matchedFile) {
      setSelectedFile(matchedFile);
    }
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
        addChatMessage,
        clearChat,
        user,
        setUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isSearchModalOpen,
        setIsSearchModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        jumpToCitation,
        activeLineHighlight
      }}
    >
      <div className={theme === 'dark' ? 'dark' : ''}>{children}</div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
