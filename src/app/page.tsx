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
    <div className="flex flex-col h-screen overflow-hidden bg-[#F2F4F8] text-[#26334A] p-3 gap-3">
      {/* Top macOS HIG Control Header */}
      <MacHeader />

      {/* Main 3-Column SaaS Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden gap-3">
        {/* Left Navigation & Chat History */}
        <LeftSidebar />

        {/* Center Main Workspace Canvas */}
        <main className="flex-1 min-w-0 flex overflow-hidden bg-white border border-[#E2E8F0] rounded-[24px] shadow-[0_8px_30px_rgba(25,45,75,0.05)]">
          {activeTab === 'chat' && <ChatWindow />}
          {activeTab === 'code' && <CodeViewer />}
          {activeTab === 'bugs' && <BugDetector />}
          {activeTab === 'review' && <CodeReview />}
          {activeTab === 'docs' && <DocGenerator />}
          {activeTab === 'tests' && <UnitTestGenerator />}
          {activeTab === 'projects' && <ProjectUploader />}
        </main>

        {/* Right Codebase Inspector & File Tree */}
        <div className="hidden xl:flex min-h-0">
          <RightSidebar />
        </div>
      </div>

      {/* Modals */}
      <SemanticSearch />
      <AuthModal />
      <SettingsModal />
    </div>
  );
}
