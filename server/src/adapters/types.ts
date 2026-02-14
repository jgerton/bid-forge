import type { BidRequest, BidDocument } from '../types.js';

export interface AIAdapter {
  readonly provider: string;
  generateBid(request: BidRequest): Promise<BidDocument>;
}
