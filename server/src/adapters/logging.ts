import type { AIAdapter, GenerateBidResult } from './types.js';
import type { BidRequest } from '../types.js';

/**
 * LoggingAdapter wraps any AIAdapter and captures timing + usage metadata.
 * NOTE: Actual logging to database happens in the route handler after bid insertion,
 * to avoid foreign key constraint issues.
 */
export class LoggingAdapter implements AIAdapter {
  readonly provider: string;
  readonly modelName: string;
  private underlying: AIAdapter;
  latencyMs?: number;
  errorMessage?: string;

  constructor(underlying: AIAdapter) {
    this.underlying = underlying;
    this.provider = underlying.provider;
    this.modelName = (underlying as any).modelName || underlying.provider;
  }

  async generateBid(request: BidRequest): Promise<GenerateBidResult> {
    const startMs = Date.now();

    try {
      const result = await this.underlying.generateBid(request);
      this.latencyMs = Date.now() - startMs;
      return result;
    } catch (err) {
      this.latencyMs = Date.now() - startMs;
      this.errorMessage = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }
}
