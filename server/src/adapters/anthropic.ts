import Anthropic from '@anthropic-ai/sdk';
import type { AIAdapter, GenerateBidResult } from './types.js';
import type { BidRequest, BidDocument } from '../types.js';
import { SYSTEM_PROMPT, buildUserPrompt } from '../prompts/bid-generator.js';
import { classifyError, MalformedResponseError } from './errors.js';

export class AnthropicAdapter implements AIAdapter {
  readonly provider = 'anthropic';
  readonly modelName: string;
  private client: Anthropic;
  private model: string;

  constructor(apiKey?: string, model: string = 'claude-sonnet-4-5-20250929') {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) {
      throw new Error('ANTHROPIC_API_KEY is required for AnthropicAdapter');
    }
    this.client = new Anthropic({ apiKey: key });
    this.model = model;
    this.modelName = model;
  }

  async generateBid(request: BidRequest): Promise<GenerateBidResult> {
    const userPrompt = buildUserPrompt(request);

    let response;
    try {
      response = await this.client.messages.create({
        model: this.model,
        max_tokens: 8192,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      });
    } catch (err) {
      throw classifyError(err, this.provider);
    }

    const textBlock = response.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new MalformedResponseError(this.provider, 'No text content in response');
    }

    let parsed;
    try {
      const raw = textBlock.text.trim();
      parsed = JSON.parse(raw);
    } catch {
      throw new MalformedResponseError(this.provider, 'Response is not valid JSON');
    }

    const bidDoc: BidDocument = parsed.bid || parsed;

    if (!bidDoc.bid_number || !bidDoc.line_items || !bidDoc.cost_summary) {
      throw new MalformedResponseError(this.provider, 'Missing required bid fields');
    }

    return {
      document: bidDoc,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        total_tokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }
}
