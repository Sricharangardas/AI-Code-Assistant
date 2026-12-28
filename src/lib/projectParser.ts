import { Project, CodeFile, FileTreeNode, CodeChunk } from './types';
import { generateCodeChunks } from './ragEngine';

// =========================================================
// PHASE 2: Smart Ignore Filter & Binary Detector
// =========================================================
const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '__pycache__',
  '.next',
  '.idea',
  '.vscode',
  'target',
  'bin',
  'obj',
  '.gradle',
  'vendor',
  'coverage',
  '.cache',
  'out',
  '.DS_Store',
  'Thumbs.db',
];

const BINARY_EXTENSIONS = [
  'png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg', 'ico', 'webp',
  'exe', 'dll', 'so', 'dylib',
  'pyc', 'pyo', 'class',
  'zip', 'tar', 'gz', 'rar', '7z',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'mp3', 'mp4', 'avi', 'mov', 'wav',
  'ttf', 'otf', 'woff', 'woff2', 'eot',
  'map', 'lock',
];

const MAX_FILE_SIZE_BYTES = 500 * 1024; // 500KB per file limit

// =========================================================
// PHASE 2: Language Extension Map
// =========================================================
export function getLanguageFromExt(ext: string): string {
  const map: { [key: string]: string } = {
    py: 'python',
    js: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    jsx: 'javascript',
    java: 'java',
    cpp: 'cpp',
    cc: 'cpp',
    c: 'c',
    h: 'c',
    cs: 'csharp',
    go: 'go',
    php: 'php',
    rs: 'rust',
    kt: 'kotlin',
    swift: 'swift',
    rb: 'ruby',
    html: 'html',
    htm: 'html',
    css: 'css',
    scss: 'css',
    less: 'css',
    json: 'json',
    xml: 'xml',
    yaml: 'yaml',
    yml: 'yaml',
    md: 'markdown',
    mdx: 'markdown',
    sh: 'bash',
    bash: 'bash',
    zsh: 'bash',
    sql: 'sql',
    graphql: 'graphql',
    gql: 'graphql',
    toml: 'toml',
    ini: 'ini',
    env: 'bash',
    dockerfile: 'dockerfile',
    txt: 'text',
  };
  return map[ext.toLowerCase()] || 'text';
}

// =========================================================
// PHASE 2: Smart File Filter — should we ignore this path?
// =========================================================
export function shouldIgnoreFile(filePath: string, ext: string, sizeBytes: number): boolean {
  const normalizedPath = filePath.replace(/\\/g, '/');

  // Ignore by directory pattern
  const pathSegments = normalizedPath.split('/');
  const isIgnoredDir = pathSegments.some((segment) =>
    IGNORE_PATTERNS.some((pattern) => segment.toLowerCase() === pattern.toLowerCase())
  );
  if (isIgnoredDir) return true;

  // Ignore binary files
  if (BINARY_EXTENSIONS.includes(ext.toLowerCase())) return true;

  // Ignore files that are too large
  if (sizeBytes > MAX_FILE_SIZE_BYTES) return true;

  // Ignore hidden files (starting with .)
  const fileName = pathSegments[pathSegments.length - 1];
  if (fileName.startsWith('.') && fileName !== '.env' && fileName !== '.gitignore') return true;

  return false;
}

// =========================================================
// PHASE 2: Real File Content Reader (Browser File API)
// =========================================================
export async function readFileContent(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve((e.target?.result as string) || '');
    };
    reader.onerror = () => resolve('// Could not read file content');
    reader.readAsText(file, 'UTF-8');
  });
}

// =========================================================
// PHASE 2: Process Real Uploaded Files (Folder / Single Files)
// =========================================================
export async function processProjectFiles(
  uploadedFiles: File[],
  projectName: string
): Promise<Project> {
  const parsedFiles: CodeFile[] = [];
  let fileIdx = 0;

  for (const file of uploadedFiles) {
    const filePath = (file as any).webkitRelativePath || file.name;
    const ext = filePath.split('.').pop()?.toLowerCase() || '';

    if (shouldIgnoreFile(filePath, ext, file.size)) continue;

    // Read actual file content from the browser File API
    const content = await readFileContent(file);
    const lines = content.split('\n');

    parsedFiles.push({
      id: `file_${fileIdx++}`,
      name: file.name,
      path: filePath,
      language: getLanguageFromExt(ext),
      content: content,
      sizeBytes: file.size,
      lineCount: lines.length,
    });
  }

  return buildProject(parsedFiles, projectName);
}

// =========================================================
// PHASE 2: Process ZIP File (using JSZip in browser)
// =========================================================
export async function processZipFile(zipFile: File): Promise<Project> {
  try {
    // Dynamically import JSZip to avoid SSR issues
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(zipFile);
    const parsedFiles: CodeFile[] = [];
    let fileIdx = 0;

    const fileEntries = Object.entries(zip.files).filter(([_, entry]) => !entry.dir);

    for (const [relativePath, zipEntry] of fileEntries) {
      const ext = relativePath.split('.').pop()?.toLowerCase() || '';
      const estimatedSize = 1024; // JSZip doesn't expose size before extraction

      if (shouldIgnoreFile(relativePath, ext, estimatedSize)) continue;

      try {
        const content = await zipEntry.async('string');
        const lines = content.split('\n');

        parsedFiles.push({
          id: `zip_${fileIdx++}`,
          name: relativePath.split('/').pop() || relativePath,
          path: relativePath,
          language: getLanguageFromExt(ext),
          content: content,
          sizeBytes: content.length,
          lineCount: lines.length,
        });
      } catch {
        // Skip files that can't be decoded as text (binary files)
        continue;
      }
    }

    const projectName = zipFile.name.replace('.zip', '').replace(/_/g, ' ');
    return buildProject(parsedFiles, projectName);
  } catch (error) {
    throw new Error('Failed to extract ZIP file. Please ensure it is a valid ZIP archive.');
  }
}

// =========================================================
// PHASE 2: Git URL parser (simulated — real Git clone needs backend)
// =========================================================
export function parseGitUrl(repoUrl: string): Project {
  const repoName = repoUrl
    .replace(/\.git$/, '')
    .split('/')
    .pop() || 'git-repository';

  const mockFiles: CodeFile[] = [
    {
      id: 'git_1',
      name: 'main.py',
      path: `${repoName}/main.py`,
      language: 'python',
      sizeBytes: 1200,
      lineCount: 38,
      content: `from fastapi import FastAPI\nfrom app.routers import auth, users, products\n\napp = FastAPI(title="${repoName} API")\n\napp.include_router(auth.router, prefix="/auth", tags=["auth"])\napp.include_router(users.router, prefix="/users", tags=["users"])\napp.include_router(products.router, prefix="/products", tags=["products"])\n\n@app.get("/health")\ndef health_check():\n    return {"status": "online", "repo": "${repoName}"}`
    },
    {
      id: 'git_2',
      name: 'auth.py',
      path: `${repoName}/app/routers/auth.py`,
      language: 'python',
      sizeBytes: 2100,
      lineCount: 55,
      content: `from fastapi import APIRouter, Depends, HTTPException, status\nfrom jose import JWTError, jwt\nfrom datetime import datetime, timedelta\nfrom passlib.context import CryptContext\n\nrouter = APIRouter()\npwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")\n\nSECRET_KEY = "your-secret-key"\nALGORITHM = "HS256"\n\ndef create_access_token(data: dict):\n    to_encode = data.copy()\n    expire = datetime.utcnow() + timedelta(minutes=30)\n    to_encode.update({"exp": expire})\n    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)\n\n@router.post("/login")\nasync def login(email: str, password: str):\n    user = authenticate_user(email, password)\n    if not user:\n        raise HTTPException(status_code=401, detail="Invalid credentials")\n    token = create_access_token({"sub": user.email})\n    return {"access_token": token, "token_type": "bearer"}`
    },
    {
      id: 'git_3',
      name: 'requirements.txt',
      path: `${repoName}/requirements.txt`,
      language: 'text',
      sizeBytes: 300,
      lineCount: 8,
      content: `fastapi>=0.100.0\nuvicorn>=0.22.0\npython-jose>=3.3.0\npasslib>=1.7.4\nbcrypt>=4.0.0\npydantic>=2.0\nsqlalchemy>=2.0\nalembic>=1.11.0`
    },
    {
      id: 'git_4',
      name: 'README.md',
      path: `${repoName}/README.md`,
      language: 'markdown',
      sizeBytes: 850,
      lineCount: 30,
      content: `# ${repoName}\n\nA modern full-stack backend API built with FastAPI.\n\n## Installation\n\`\`\`bash\npip install -r requirements.txt\nuvicorn main:app --reload\n\`\`\`\n\n## Features\n- JWT Authentication\n- Role-based access control\n- RESTful API design`
    },
  ];

  return buildProject(mockFiles, repoName, repoUrl);
}

// =========================================================
// PHASE 2: Core Project Builder — assembles the full project
// =========================================================
function buildProject(files: CodeFile[], projectName: string, repoUrl?: string): Project {
  const tree = buildFileTree(files);
  const chunks = generateCodeChunks(files);
  const frameworks = detectFrameworks(files);
  const languages = calculateLanguages(files);
  const totalLines = files.reduce((acc, f) => acc + f.lineCount, 0);
  const healthScore = calculateHealthScore(files);

  return {
    id: `proj_${globalThis.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2)}`}`,
    name: projectName || 'Uploaded Project',
    description: `Parsed ${files.length} source code files. ${chunks.length} code chunks indexed for RAG retrieval.`,
    uploadDate: new Date().toISOString().split('T')[0],
    files,
    tree,
    chunks,
    stats: {
      totalFiles: files.length,
      totalLines,
      totalChunks: chunks.length,
      languages,
      frameworks,
      healthScore,
    },
    ...(repoUrl ? { repoUrl } : {}),
  };
}

// =========================================================
// PHASE 2: Dynamic File Tree Builder
// =========================================================
export function buildFileTree(files: CodeFile[]): FileTreeNode[] {
  const rootNodes: FileTreeNode[] = [];

  files.forEach((file) => {
    const parts = file.path.replace(/\\/g, '/').split('/');
    let currentLevel = rootNodes;

    parts.forEach((part, idx) => {
      const isFile = idx === parts.length - 1;
      const existing = currentLevel.find((node) => node.name === part);

      if (existing) {
        if (!isFile && existing.children) {
          currentLevel = existing.children;
        }
      } else {
        const newNode: FileTreeNode = {
          id: `node_${Math.random().toString(36).substr(2, 9)}`,
          name: part,
          path: parts.slice(0, idx + 1).join('/'),
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          language: isFile ? file.language : undefined,
          lineCount: isFile ? file.lineCount : undefined,
          sizeBytes: isFile ? file.sizeBytes : undefined,
        };
        currentLevel.push(newNode);
        if (!isFile && newNode.children) {
          currentLevel = newNode.children;
        }
      }
    });
  });

  return rootNodes;
}

// =========================================================
// PHASE 2: Framework Auto-Detector (from filenames + content)
// =========================================================
export function detectFrameworks(files: CodeFile[]): string[] {
  const frameworks = new Set<string>();

  files.forEach((f) => {
    const contentLower = f.content.toLowerCase();
    const pathLower = f.path.toLowerCase();

    // Python Frameworks
    if (contentLower.includes('from fastapi') || contentLower.includes('import fastapi')) frameworks.add('FastAPI');
    if (contentLower.includes('from django') || contentLower.includes('import django')) frameworks.add('Django');
    if (contentLower.includes('from flask') || contentLower.includes('import flask')) frameworks.add('Flask');
    if (pathLower.includes('celery') || contentLower.includes('from celery')) frameworks.add('Celery');

    // JS/TS Frameworks
    if (contentLower.includes('from react') || contentLower.includes('import react')) frameworks.add('React');
    if (contentLower.includes('from next') || pathLower.includes('next.config')) frameworks.add('Next.js');
    if (contentLower.includes('from vue') || contentLower.includes('createapp')) frameworks.add('Vue.js');
    if (contentLower.includes('from angular') || contentLower.includes('@angular')) frameworks.add('Angular');
    if (contentLower.includes("require('express')") || contentLower.includes('from express')) frameworks.add('Express.js');
    if (contentLower.includes('nestfactory') || contentLower.includes('@nestjs')) frameworks.add('NestJS');

    // Java / Kotlin
    if (contentLower.includes('springapplication') || contentLower.includes('@springbootapplication')) frameworks.add('Spring Boot');
    if (pathLower.includes('build.gradle') || contentLower.includes('org.springframework')) frameworks.add('Gradle/Spring');

    // Databases
    if (contentLower.includes('sqlalchemy') || contentLower.includes('from sqlalchemy')) frameworks.add('SQLAlchemy');
    if (contentLower.includes('mongoose') || contentLower.includes('from mongoose')) frameworks.add('MongoDB');
    if (contentLower.includes('prisma') || pathLower.includes('schema.prisma')) frameworks.add('Prisma ORM');

    // File name based hints
    if (f.name === 'docker-compose.yml' || f.name === 'Dockerfile') frameworks.add('Docker');
    if (pathLower.includes('kubernetes') || f.name.includes('.k8s.')) frameworks.add('Kubernetes');
  });

  return frameworks.size > 0 ? Array.from(frameworks) : ['Custom Architecture'];
}

// =========================================================
// PHASE 2: Language Distribution Calculator
// =========================================================
function calculateLanguages(files: CodeFile[]): { [key: string]: number } {
  const counts: { [key: string]: number } = {};
  files.forEach((f) => {
    if (f.language !== 'text') {
      counts[f.language] = (counts[f.language] || 0) + 1;
    }
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const pcts: { [key: string]: number } = {};
  Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5) // Top 5 languages only
    .forEach(([lang, count]) => {
      pcts[lang] = Math.round((count / total) * 100);
    });

  return pcts;
}

// =========================================================
// PHASE 2: Health Score Calculator
// =========================================================
function calculateHealthScore(files: CodeFile[]): number {
  let score = 100;

  // Check for README
  const hasReadme = files.some((f) => f.name.toLowerCase().includes('readme'));
  if (!hasReadme) score -= 10;

  // Check for tests
  const hasTests = files.some((f) => f.path.includes('test') || f.name.includes('.test.') || f.name.includes('_test'));
  if (!hasTests) score -= 10;

  // Check for .env or config
  const hasConfig = files.some((f) => f.name.includes('config') || f.name.includes('.env'));
  if (!hasConfig) score -= 5;

  // Penalize very small projects (< 3 files)
  if (files.length < 3) score -= 15;

  return Math.max(score, 40);
}
