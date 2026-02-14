import type { BidRequest, BidDocument, UsageMetadata } from '../types.js';

export interface GenerateBidResult {
  document: BidDocument;
  usage: UsageMetadata;
}

export interface AIAdapter {
  readonly provider: string;
  generateBid(request: BidRequest): Promise<GenerateBidResult>;
}
