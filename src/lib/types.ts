export type ThemeMode = 'dark' | 'light';

export type ActiveTab = 
  | 'chat'
  | 'code'
  | 'bugs'
  | 'review'
  | 'docs'
  | 'tests'
  | 'search'
  | 'projects';

export interface CodeFile {
  id: string;
  name: string;
  path: string;
  language: string;
  content: string;
  sizeBytes: number;
  lineCount: number;
  isBinary?: boolean;
}

export interface FileTreeNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileTreeNode[];
  language?: string;
  sizeBytes?: number;
  lineCount?: number;
}

export interface CodeChunk {
  id: string;
  filePath: string;
  startLine: number;
  endLine: number;
  content: string;
  embeddingVector?: number[];
  score?: number;
}

export interface ProjectStats {
  totalFiles: number;
  totalLines: number;
  totalChunks: number;
  languages: { [key: string]: number };
  frameworks: string[];
  healthScore: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  uploadDate: string;
  files: CodeFile[];
  tree: FileTreeNode[];
  chunks: CodeChunk[];
  stats: ProjectStats;
  repoUrl?: string;
}

export interface Citation {
  filePath: string;
  startLine: number;
  endLine: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citations?: Citation[];
  codeBlock?: {
    language: string;
    code: string;
    filePath?: string;
  };
}

export interface BugItem {
  id: string;
  filePath: string;
  line: number;
  severity: 'critical' | 'warning' | 'info';
  category: 'Syntax' | 'Security' | 'Performance' | 'Logic' | 'Unused';
  title: string;
  description: string;
  suggestedFix: string;
}

export interface CodeReviewMetric {
  category: string;
  score: number; // 0 - 100
  status: 'excellent' | 'good' | 'warning' | 'critical';
  details: string;
}

export interface ReviewReport {
  overallScore: number; // 0 - 100
  summary: string;
  metrics: CodeReviewMetric[];
  keyIssues: BugItem[];
  recommendations: string[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'Developer' | 'AI Engineer' | 'Tech Lead';
}
