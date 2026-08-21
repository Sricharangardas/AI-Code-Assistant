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
  setCurrentProject: (project: Project) => void;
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
  const [currentProject, setCurrentProjectState] = useState<Project>(MOCK_PROJECT);
  const [selectedFile, setSelectedFile] = useState<CodeFile | null>(MOCK_PROJECT.files[0]);
  const [activeLineHighlight, setActiveLineHighlight] = useState<{ filePath: string; line: number } | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [user, setUser] = useState<AuthUser | null>({
    id: 'u1',
    name: 'Sri Charan',
    email: 'sricharan@dev.io',
    role: 'Developer'
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Keyboard shortcut: Ctrl/Cmd+K → open semantic search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
      // Quick action shortcuts
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        addChatMessage({ sender: 'user', text: 'Explain the main code structure of this project.' });
        setActiveTab('chat');
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        addChatMessage({ sender: 'user', text: 'Find bugs and security vulnerabilities in this project.' });
        setActiveTab('chat');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  // When a new project is loaded, update the selected file and reset chat
  const setCurrentProject = (project: Project) => {
    setCurrentProjectState(project);
    if (project.files.length > 0) {
      setSelectedFile(project.files[0]);
    }
  };

  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: 'msg_' + Date.now() + Math.random(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, newMsg]);
  };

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
