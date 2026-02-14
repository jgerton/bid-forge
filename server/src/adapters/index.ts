import type { AIAdapter } from './types.js';
import type { BidRequest } from '../types.js';
import { MockAdapter } from './mock.js';
import { AnthropicAdapter } from './anthropic.js';
import { OpenAIAdapter } from './openai.js';
import { LoggingAdapter } from './logging.js';
import { routeRequest, getModelForTier, getOpenAIModelForTier } from './router.js';

export type { AIAdapter, GenerateBidResult } from './types.js';
export { MockAdapter } from './mock.js';
export { AnthropicAdapter } from './anthropic.js';
export { OpenAIAdapter } from './openai.js';
export { LoggingAdapter } from './logging.js';
export { routeRequest, type ModelTier } from './router.js';

export function getAdapter(provider?: string, request?: BidRequest): AIAdapter {
  const selected = provider || process.env.MODEL_PROVIDER || 'mock';

  let adapter: AIAdapter;
  switch (selected) {
    case 'mock':
      adapter = new MockAdapter();
      break;
    case 'anthropic': {
      // Route to optimal model based on complexity
      const modelTier = request ? routeRequest(request) : 'sonnet';
      const model = getModelForTier(modelTier);
      adapter = new AnthropicAdapter(undefined, model);
      break;
    }
    case 'openai': {
      // Route to optimal model based on complexity
      const modelTier = request ? routeRequest(request) : 'sonnet';
      const model = getOpenAIModelForTier(modelTier);
      adapter = new OpenAIAdapter(undefined, model);
      break;
    }
    default:
      throw new Error(`Unknown model provider: ${selected}`);
  }

  // Always wrap with LoggingAdapter to capture timing and usage metrics
  return new LoggingAdapter(adapter);
}
