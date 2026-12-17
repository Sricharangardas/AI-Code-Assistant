import { Project } from '@/lib/types';

/** Helper to get auth header (JWT) */
const getAuthHeader = async (): Promise<HeadersInit> => {
  // Assuming token stored in localStorage after login
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/** POST /api/v1/ingest – upload ZIP */
export const postIngest = async (formData: FormData): Promise<Project> => {
  const headers = await getAuthHeader();
  const response = await fetch('/api/v1/ingest', {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to ingest project');
  }
  return (await response.json()) as Project;
};

/** POST /api/v1/chat – get answer */
export const postChat = async (payload: {
  prompt: string;
  project_id: string;
  top_k?: number;
  context_chunks?: Array<{
    content: string;
    file_path: string;
    start_line: number;
    end_line: number;
  }>;
}): Promise<{ answer: string; citations: any[]; codeBlock?: string }> => {
  const headers = { 'Content-Type': 'application/json', ...(await getAuthHeader()) };
  let response: Response;
  try {
    response = await fetch('/api/v1/chat', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(150_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Error('The AI request took too long. Please retry; the free backend may be waking up or Gemini may be busy.');
    }
    throw new Error('Could not connect to the AI backend. Please retry in a moment.');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Chat request failed');
  }
  return (await response.json()) as any;
};

/** POST /api/v1/generate-docs – generate Markdown documentation */
export const postGenerateDocs = async (payload: {
  file_path: string;
  project_id?: string;
  context_chunks?: Array<{
    content: string;
    file_path: string;
    start_line: number;
    end_line: number;
  }>;
}): Promise<{ markdown: string; citations: any[] }> => {
  const headers = { 'Content-Type': 'application/json', ...(await getAuthHeader()) };
  const response = await fetch('/api/v1/generate-docs', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Documentation generation failed');
  }
  return (await response.json()) as any;
};

/** POST /api/v1/generate-tests – generate unit test stub */
export const postGenerateTests = async (payload: {
  file_path: string;
  function_name?: string;
  context_chunks?: Array<{
    content: string;
    file_path: string;
    start_line: number;
    end_line: number;
  }>;
}): Promise<{ test_code: string }> => {
  const headers = { 'Content-Type': 'application/json', ...(await getAuthHeader()) };
  const response = await fetch('/api/v1/generate-tests', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Test generation failed');
  }
  return (await response.json()) as any;
};

/** POST /api/v1/auth/login – authenticate user */
export const postLogin = async (payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: any }> => {
  const response = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Login failed');
  }
  const data = await response.json();
  // Persist JWT token to localStorage
  if (typeof window !== 'undefined' && data.token) {
    localStorage.setItem('authToken', data.token);
  }
  return data;
};

/** POST /api/v1/auth/register – create account */
export const postRegister = async (payload: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<{ token: string; user: any }> => {
  const response = await fetch('/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Registration failed');
  }
  const data = await response.json();
  // Persist JWT token to localStorage
  if (typeof window !== 'undefined' && data.token) {
    localStorage.setItem('authToken', data.token);
  }
  return data;
};

/** Clear JWT token from localStorage */
export const logout = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
};

const apiClient = { postIngest, postChat, postGenerateDocs, postGenerateTests, postLogin, postRegister, logout };
export default apiClient;
