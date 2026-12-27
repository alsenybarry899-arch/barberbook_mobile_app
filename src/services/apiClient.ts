import { buildApiUrl, getApiBaseUrl } from './backendContract';

export interface ApiErrorPayload {
  statusCode: number;
  message: string;
  details?: unknown;
}

export class BarberBookApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'BarberBookApiError';
    this.statusCode = payload.statusCode;
    this.details = payload.details;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

/**
 * Indique si une URL d'API NestJS 12 est configurée via VITE_API_BASE_URL.
 * Permet de basculer proprement entre mode autonome et connexion backend réelle.
 */
export function isBackendConfigured(): boolean {
  return getApiBaseUrl().length > 0;
}

/**
 * Client HTTP centralisé aligné sur les conventions du backend NestJS 12 :
 * - Enveloppe de réponse { data, message } ou réponse directe
 * - Gestion des erreurs HttpExceptionFilter ({ statusCode, message })
 * - Authentification Bearer JWT (version_jeton vérifié côté serveur)
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, token, signal } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(buildApiUrl(endpoint), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    const errObj =
      parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : {};
    const rawMessage = errObj['message'];
    const message = Array.isArray(rawMessage)
      ? rawMessage.map(String).join(' · ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : `Erreur HTTP ${response.status}`;

    throw new BarberBookApiError({
      statusCode: response.status,
      message,
      details: parsed,
    });
  }

  if (
    parsed &&
    typeof parsed === 'object' &&
    'data' in (parsed as Record<string, unknown>)
  ) {
    return (parsed as { data: T }).data;
  }

  return parsed as T;
}
