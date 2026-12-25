import type { AnalysisResult } from './types';
import { MOCK_RESULT } from './mock-data';

/**
 * Phase 1 API layer. All reads/writes go through here so that wiring the
 * FastAPI backend later means changing this file only.
 *
 * - apiUrl comes from NEXT_PUBLIC_API_URL (.env.local).
 * - Until the backend exists, runAnalysis falls back to clearly-labelled
 *   MOCK data after simulating latency — no real predictions are made.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

export const API_ENDPOINTS = {
  analyze: '/api/v1/analyze',
  history: '/api/v1/history',
  fields: '/api/v1/fields',
  upload: '/api/v1/upload',
} as const;

export interface AnalyzePayload {
  fieldId: string;
  date: string;
  season: string;
  crop: string;
  fileName?: string;
}

async function request<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Requests a stress analysis. Tries the FastAPI backend first; if it is not
 * configured or unreachable, resolves with mock data so the UI stays usable.
 */
export async function runAnalysis(payload: AnalyzePayload): Promise<AnalysisResult> {
  if (API_URL) {
    try {
      const result = await request<AnalysisResult>(API_ENDPOINTS.analyze, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return result;
    } catch {
      // Backend not running yet — fall through to mock.
    }
  }
  await new Promise((r) => setTimeout(r, 1400));
  return {
    ...MOCK_RESULT,
    fieldId: payload.fieldId,
    date: payload.date,
    season: payload.season as AnalysisResult['season'],
  };
}

export const MOCK_NOTE =
  'Mock data — demonstration only, not a real prediction.';
