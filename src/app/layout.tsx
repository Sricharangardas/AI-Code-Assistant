import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

export const metadata: Metadata = {
  title: 'AI Code Assistant - Understand. Debug. Build.',
  description: 'Enterprise AI Software Engineering Assistant inspired by Cursor AI and GitHub Copilot Chat.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#F2F4F8] text-[#26334A] antialiased min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
