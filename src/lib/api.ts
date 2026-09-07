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
}): Promise<{ answer: string; citations: any[]; codeBlock?: string }> => {
  const headers = { 'Content-Type': 'application/json', ...(await getAuthHeader()) };
  const response = await fetch('/api/v1/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Chat request failed');
  }
  return (await response.json()) as any;
};

/** POST /api/v1/generate-tests – generate unit test stub */
export const postGenerateTests = async (payload: {
  file_path: string;
  function_name?: string;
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

export default { postIngest, postChat, postGenerateTests };
