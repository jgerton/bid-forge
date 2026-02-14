import { describe, it, expect, vi } from 'vitest';
import { withRetry } from '../src/adapters/retry.js';
import { RateLimitError, AuthenticationError, AdapterError } from '../src/adapters/errors.js';

describe('withRetry', () => {
  it('returns result on first success', async () => {
    const fn = vi.fn().mockResolvedValue('success');
    const result = await withRetry(fn, { maxRetries: 3, baseDelayMs: 1 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledOnce();
  });

  it('retries on retryable errors and succeeds', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockResolvedValue('success');

    const result = await withRetry(fn, { maxRetries: 3, baseDelayMs: 1 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('does not retry non-retryable errors', async () => {
    const fn = vi.fn().mockRejectedValue(new AuthenticationError('test'));

    await expect(withRetry(fn, { maxRetries: 3, baseDelayMs: 1 })).rejects.toThrow(
      AuthenticationError
    );
    expect(fn).toHaveBeenCalledOnce();
  });

  it('throws after max retries exhausted', async () => {
    const fn = vi.fn().mockRejectedValue(new RateLimitError('test'));

    await expect(withRetry(fn, { maxRetries: 2, baseDelayMs: 1 })).rejects.toThrow(
      RateLimitError
    );
    expect(fn).toHaveBeenCalledTimes(3); // initial + 2 retries
  });

  it('uses exponential backoff delays', async () => {
    const delays: number[] = [];
    const originalSetTimeout = globalThis.setTimeout;
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((
      fn: (...args: unknown[]) => void,
      ms: number
    ) => {
      delays.push(ms);
      return originalSetTimeout(fn, 0); // Execute immediately for testing
    }) as typeof setTimeout);

    const fn = vi
      .fn()
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockResolvedValue('success');

    await withRetry(fn, { maxRetries: 3, baseDelayMs: 100, maxDelayMs: 10000 });

    // First retry: 100 * 2^0 = 100ms
    // Second retry: 100 * 2^1 = 200ms
    expect(delays[0]).toBe(100);
    expect(delays[1]).toBe(200);

    vi.restoreAllMocks();
  });

  it('caps delay at maxDelayMs', async () => {
    const delays: number[] = [];
    const originalSetTimeout = globalThis.setTimeout;
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((
      fn: (...args: unknown[]) => void,
      ms: number
    ) => {
      delays.push(ms);
      return originalSetTimeout(fn, 0);
    }) as typeof setTimeout);

    const fn = vi
      .fn()
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockRejectedValueOnce(new RateLimitError('test'))
      .mockResolvedValue('success');

    await withRetry(fn, { maxRetries: 4, baseDelayMs: 1000, maxDelayMs: 2500 });

    // Attempt 0: 1000 * 2^0 = 1000
    // Attempt 1: 1000 * 2^1 = 2000
    // Attempt 2: 1000 * 2^2 = 4000 -> capped to 2500
    expect(delays[0]).toBe(1000);
    expect(delays[1]).toBe(2000);
    expect(delays[2]).toBe(2500);

    vi.restoreAllMocks();
  });
});
