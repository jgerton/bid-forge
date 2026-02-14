export class AdapterError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly retryable: boolean = false,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'AdapterError';
  }
}

export class RateLimitError extends AdapterError {
  constructor(provider: string, public readonly retryAfterMs?: number) {
    super('Rate limit exceeded', provider, true, 429);
    this.name = 'RateLimitError';
  }
}

export class TimeoutError extends AdapterError {
  constructor(provider: string) {
    super('Request timed out', provider, true, 408);
    this.name = 'TimeoutError';
  }
}

export class MalformedResponseError extends AdapterError {
  constructor(provider: string, details: string) {
    super(`Malformed response: ${details}`, provider, false);
    this.name = 'MalformedResponseError';
  }
}

export class AuthenticationError extends AdapterError {
  constructor(provider: string) {
    super('Authentication failed — check API key', provider, false, 401);
    this.name = 'AuthenticationError';
  }
}

export function classifyError(err: unknown, provider: string): AdapterError {
  if (err instanceof AdapterError) return err;

  const error = err as { status?: number; message?: string; code?: string };
  const status = error.status;
  const message = error.message || 'Unknown error';
  const code = error.code;

  if (status === 429) {
    return new RateLimitError(provider);
  }
  if (status === 401 || status === 403) {
    return new AuthenticationError(provider);
  }
  if (code === 'ETIMEDOUT' || code === 'ECONNABORTED' || message.includes('timeout')) {
    return new TimeoutError(provider);
  }
  if (status && status >= 500) {
    return new AdapterError(`Server error: ${message}`, provider, true, status);
  }

  return new AdapterError(message, provider, false, status);
}
