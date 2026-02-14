import OpenAI from 'openai';
import type { AIAdapter, GenerateBidResult } from './types.js';
import type { BidRequest, BidDocument } from '../types.js';
import { SYSTEM_PROMPT, buildUserPrompt } from '../prompts/bid-generator.js';
import { classifyError, MalformedResponseError } from './errors.js';

export class OpenAIAdapter implements AIAdapter {
  readonly provider = 'openai';
  readonly modelName: string;
  private client: OpenAI;
  private model: string;

  constructor(apiKey?: string, model: string = 'gpt-4o') {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY is required for OpenAIAdapter');
    }
    this.client = new OpenAI({ apiKey: key });
    this.model = model;
    this.modelName = model;
  }

  async generateBid(request: BidRequest): Promise<GenerateBidResult> {
    const userPrompt = buildUserPrompt(request);

    let response;
    try {
      response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 8192,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      });
    } catch (err) {
      throw classifyError(err, this.provider);
    }

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new MalformedResponseError(this.provider, 'No content in response');
    }

    let parsed;
    try {
      const raw = content.trim();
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
        input_tokens: response.usage?.prompt_tokens || 0,
        output_tokens: response.usage?.completion_tokens || 0,
        total_tokens: response.usage?.total_tokens || 0,
      },
    };
  }
}
