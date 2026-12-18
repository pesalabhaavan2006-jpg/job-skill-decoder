import type { DecodedJobAnalysis } from '@shared/types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL?.trim() || '').replace(/\/$/, '');

export interface ApiHealthStatus {
  ok: boolean;
  geminiConfigured: boolean;
  model: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function handleJsonResponse<T>(res: Response): Promise<T> {
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      payload?.error || `Request failed with status ${res.status}`,
      res.status,
      payload?.code
    );
  }
  return payload as T;
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  const res = await fetch(`${API_BASE}/api/health`);
  return handleJsonResponse<ApiHealthStatus>(res);
}

export async function analyzeJobWithApi(
  jobDescription: string,
  existingSkills: string[]
): Promise<{ analysis: DecodedJobAnalysis; analyzedAt: string }> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobDescription, existingSkills }),
  });
  return handleJsonResponse<{ analysis: DecodedJobAnalysis; analyzedAt: string }>(res);
}

export async function recalculateSkillGapWithApi(
  jobTitle: string,
  requiredSkills: string[],
  existingSkills: string[]
): Promise<{ skillGapAnalysis: DecodedJobAnalysis['skillGapAnalysis'] }> {
  const res = await fetch(`${API_BASE}/api/skill-gap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobTitle, requiredSkills, existingSkills }),
  });
  return handleJsonResponse<{ skillGapAnalysis: DecodedJobAnalysis['skillGapAnalysis'] }>(res);
}
