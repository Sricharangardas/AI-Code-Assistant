'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { MacHeader } from '@/components/MacHeader';
import { LeftSidebar } from '@/components/LeftSidebar';
import { RightSidebar } from '@/components/RightSidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { CodeViewer } from '@/components/CodeViewer';
import { ProjectUploader } from '@/components/ProjectUploader';
import { BugDetector } from '@/components/BugDetector';
import { CodeReview } from '@/components/CodeReview';
import { DocGenerator } from '@/components/DocGenerator';
import { UnitTestGenerator } from '@/components/UnitTestGenerator';
import { SemanticSearch } from '@/components/SemanticSearch';
import { AuthModal } from '@/components/AuthModal';
import { SettingsModal } from '@/components/SettingsModal';

export default function Home() {
  const { activeTab } = useApp();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100">
      {/* Top macOS HIG Control Header */}
      <MacHeader />

      {/* Main 3-Column SaaS Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Navigation & Chat History */}
        <LeftSidebar />

        {/* Center Main Workspace Canvas */}
        <main className="flex-1 flex overflow-hidden bg-white/70 dark:bg-slate-950/60 backdrop-blur-md">
          {activeTab === 'chat' && <ChatWindow />}
          {activeTab === 'code' && <CodeViewer />}
          {activeTab === 'bugs' && <BugDetector />}
          {activeTab === 'review' && <CodeReview />}
          {activeTab === 'docs' && <DocGenerator />}
          {activeTab === 'tests' && <UnitTestGenerator />}
          {activeTab === 'projects' && <ProjectUploader />}
        </main>

        {/* Right Codebase Inspector & File Tree */}
        <RightSidebar />
      </div>

      {/* Modals */}
      <SemanticSearch />
      <AuthModal />
      <SettingsModal />
    </div>
  );
}
