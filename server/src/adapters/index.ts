import type { AIAdapter } from './types.js';
import { MockAdapter } from './mock.js';

export type { AIAdapter } from './types.js';
export { MockAdapter } from './mock.js';

export function getAdapter(provider?: string): AIAdapter {
  const selected = provider || process.env.MODEL_PROVIDER || 'mock';

  switch (selected) {
    case 'mock':
      return new MockAdapter();
    case 'anthropic':
      throw new Error('AnthropicAdapter not yet implemented');
    case 'openai':
      throw new Error('OpenAIAdapter not yet implemented');
    default:
      throw new Error(`Unknown model provider: ${selected}`);
  }
}
