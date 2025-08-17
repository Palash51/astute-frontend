type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface ApiRequestOptions {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
  message?: string;
  detail?: string;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  // Helper method to get user-friendly error messages
  getUserMessage(): string {
    switch (this.status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Authentication required. Please log in.';
      case 403:
        return 'Access denied. You don\'t have permission for this action.';
      case 404:
        return 'Data not found. It may have been removed or moved.';
      case 409:
        return 'Conflict detected. The data may have been changed by another user.';
      case 422:
        return 'Validation error. Please check your input.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'Server error. Please try again later.';
      case 502:
      case 503:
      case 504:
        return 'Service temporarily unavailable. Please try again later.';
      default:
        return this.message || 'An unexpected error occurred.';
    }
  }
}

interface ProcessLike {
  env?: Record<string, string>;
}

interface GlobalWithProcess {
  process?: ProcessLike;
}

// Type-safe environment variable access
function getEnvVar(key: string): string | undefined {
  // Vite environment variables
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return (import.meta.env as Record<string, string>)[key];
  }
  // Node.js environment variables (fallback)
  if (typeof globalThis !== 'undefined') {
    const globalWithProcess = globalThis as GlobalWithProcess;
    return globalWithProcess.process?.env?.[key];
  }
  return undefined;
}

const BASE_URL = getEnvVar('VITE_API_BASE_URL') ?? '';

// Get auth token (placeholder for future implementation)
function getAuthToken(): string | null {
  // For now, return null. In the future, this could get from localStorage, cookies, etc.
  return null;
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Add auth header if token is available
  const authToken = getAuthToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const resp = await fetch(url, { 
      ...options, 
      headers,
      mode: 'cors', // Explicitly set CORS mode
      credentials: 'include', // Include cookies for authentication if needed
    });

    const isJson = resp.headers.get('content-type')?.includes('application/json');
    const payload = isJson ? await resp.json().catch(() => undefined) : undefined;

    if (!resp.ok) {
      const errPayload = (payload ?? {}) as ApiErrorPayload;
      
      // Try different error message formats from different backend frameworks
      const message =
        errPayload?.error?.message ||
        errPayload?.message ||
        errPayload?.detail ||
        (typeof payload === 'string' ? payload : resp.statusText) ||
        'Request failed';
      
      const code = errPayload?.error?.code;
      const details = errPayload?.error?.details || errPayload;
      
      throw new ApiError(resp.status, message, code, details);
    }

    return payload as T;
  } catch (error) {
    // Handle network errors, timeouts, etc.
    if (error instanceof ApiError) {
      throw error;
    }

    // Convert network errors to ApiError for consistent handling
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError(0, 'Network error. Please check your connection.', 'NETWORK_ERROR');
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(0, 'Request was cancelled.', 'CANCELLED');
    }

    // Generic error fallback
    throw new ApiError(0, 'An unexpected error occurred.', 'UNKNOWN_ERROR', error);
  }
}

// Health check function to test backend connectivity
export async function healthCheck(): Promise<{ status: string; timestamp: string }> {
  try {
    return await apiFetch('/api/v1/health');
  } catch (error) {
    // If no health endpoint, try a simple GET to see if server is responding
    try {
      await apiFetch('/api/v1/parts?page=1&page_size=1');
      return { status: 'ok', timestamp: new Date().toISOString() };
    } catch {
      throw error; // Throw original health check error
    }
  }
}
