/** FastAPI client for the published Phase-1 backend routes. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export const API_ENDPOINTS = {
  health: '/health',
  fields: '/api/v1/fields',
  field: (id: string) => `/api/v1/fields/${encodeURIComponent(id)}`,
  assets: '/api/v1/assets',
  asset: (id: string) => `/api/v1/assets/${encodeURIComponent(id)}`,
  csvUploads: '/api/v1/csv-uploads',
  csvUpload: (id: string) => `/api/v1/csv-uploads/${encodeURIComponent(id)}`,
  models: '/api/v1/models',
  predictions: '/api/v1/predictions',
} as const;

export class ApiError extends Error {
  status: number;
  details: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function apiUrl(path: string) {
  if (!API_URL) throw new Error('Backend URL is not configured. Add NEXT_PUBLIC_API_URL to .env.local.');
  return `${API_URL}${path}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const raw = await response.text();
  let body: any = null;
  try { body = raw ? JSON.parse(raw) : null; } catch { body = raw; }
  if (!response.ok) {
    const detail = body?.detail ?? body?.message ?? body;
    const message = typeof detail === 'string' ? detail : `Backend request failed (${response.status}).`;
    throw new ApiError(message, response.status, body);
  }
  return body as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  return parseResponse<T>(await fetch(apiUrl(path), { method: 'GET', headers: { Accept: 'application/json' } }));
}

export async function apiPostJson<T>(path: string, payload: unknown): Promise<T> {
  return parseResponse<T>(await fetch(apiUrl(path), {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  }));
}

/** Uploads the actual browser File; do not set Content-Type manually for FormData. */
export async function uploadAsset<T = Record<string, unknown>>(file: File): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  return parseResponse<T>(await fetch(apiUrl(API_ENDPOINTS.assets), { method: 'POST', body: form }));
}

export async function uploadCsv<T = Record<string, unknown>>(file: File): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  return parseResponse<T>(await fetch(apiUrl(API_ENDPOINTS.csvUploads), { method: 'POST', body: form }));
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 501) return 'The backend has reserved the prediction endpoint, but AI inference is not enabled yet. Your file may be uploaded, but no prediction was generated.';
    if (error.status === 422) return `The backend rejected the submitted data: ${error.message}`;
    return error.message;
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}
