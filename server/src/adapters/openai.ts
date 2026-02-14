import OpenAI from 'openai';
import type { AIAdapter } from './types.js';
import type { BidRequest, BidDocument } from '../types.js';
import { SYSTEM_PROMPT, buildUserPrompt } from '../prompts/bid-generator.js';

export class OpenAIAdapter implements AIAdapter {
  readonly provider = 'openai';
  private client: OpenAI;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY is required for OpenAIAdapter');
    }
    this.client = new OpenAI({ apiKey: key });
  }

  async generateBid(request: BidRequest): Promise<BidDocument> {
    const userPrompt = buildUserPrompt(request);

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 8192,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    const raw = content.trim();
    const parsed = JSON.parse(raw);

    // The schema wraps in { bid: { ... } }
    const bidDoc: BidDocument = parsed.bid || parsed;

    if (!bidDoc.bid_number || !bidDoc.line_items || !bidDoc.cost_summary) {
      throw new Error('Malformed bid document: missing required fields');
    }

    return bidDoc;
  }
}
