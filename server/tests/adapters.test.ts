import { describe, it, expect, vi } from 'vitest';
import { MockAdapter, getAdapter } from '../src/adapters/index.js';
import { AnthropicAdapter } from '../src/adapters/anthropic.js';
import { OpenAIAdapter } from '../src/adapters/openai.js';
import {
  classifyError,
  RateLimitError,
  TimeoutError,
  AuthenticationError,
  MalformedResponseError,
  AdapterError,
} from '../src/adapters/errors.js';
import type { BidRequest } from '../src/types.js';

const sampleRequest: BidRequest = {
  project_type: 'Kitchen Remodel',
  project_description: 'Full kitchen remodel with new cabinets and countertops',
  project_location: 'Wasilla, AK',
  square_footage: 200,
  room_count: 1,
  start_date: '2026-05-01',
  contractor_name: 'Test Contractor LLC',
  contractor_license: 'AK-12345',
  contractor_phone: '907-555-1234',
  contractor_email: 'test@example.com',
  contractor_address: '123 Main St, Wasilla, AK 99654',
  client_name: 'John Doe',
  property_address: '456 Elm St, Wasilla, AK 99654',
};

const mockBidResponse = {
  bid: {
    bid_number: 'BF-2026-0001',
    bid_date: '2026-02-14',
    valid_until: '2026-03-16',
    contractor: {
      company_name: 'Test Contractor LLC',
      license_number: 'AK-12345',
      phone: '907-555-1234',
      email: 'test@example.com',
      address: '123 Main St, Wasilla, AK 99654',
    },
    client: { name: 'John Doe', property_address: '456 Elm St, Wasilla, AK 99654' },
    project: {
      title: 'Kitchen Remodel — 456 Elm St, Wasilla',
      type: 'Kitchen Remodel',
      description: 'Full kitchen remodel.',
      location: 'Wasilla, AK',
      square_footage: 200,
      estimated_start: '2026-05-01',
      estimated_completion: '2026-07-15',
      estimated_duration_weeks: 10,
    },
    scope_of_work: ['Remove existing kitchen fixtures'],
    line_items: [
      {
        category: 'Demolition',
        description: 'Remove existing fixtures',
        quantity: 1,
        unit: 'lot',
        unit_cost: 3000,
        total: 3000,
      },
    ],
    cost_summary: {
      subtotal_materials: 8000,
      subtotal_labor: 6000,
      subtotal_permits: 800,
      contingency_percent: 10,
      contingency_amount: 1480,
      total: 16280,
    },
    payment_schedule: [
      { milestone: 'Deposit', percent: 10, amount: 1628, due: 'Upon signing' },
    ],
    timeline: [
      { phase: 'Demolition', duration_weeks: 1, description: 'Remove fixtures' },
    ],
    exclusions: ['Appliance purchase'],
    alaska_considerations: ['Material lead times 2-4 weeks'],
    terms_and_conditions: ['Bid valid for 30 days.'],
    warranty: { workmanship_years: 1, materials: 'Per manufacturer warranty' },
    acceptance: {
      signature_line_client: true,
      signature_line_contractor: true,
      date_line: true,
    },
  },
};

describe('MockAdapter', () => {
  it('returns valid BidDocument structure', async () => {
    const adapter = new MockAdapter();
    const result = await adapter.generateBid(sampleRequest);

    expect(result.document.bid_number).toMatch(/^BF-\d{4}-\d{4}$/);
    expect(result.document.bid_date).toBeDefined();
    expect(result.document.valid_until).toBeDefined();
    expect(result.document.contractor.company_name).toBe('Test Contractor LLC');
    expect(result.document.client.name).toBe('John Doe');
    expect(result.document.project.type).toBe('Kitchen Remodel');
    expect(result.document.project.square_footage).toBe(200);
    expect(result.document.line_items.length).toBeGreaterThan(0);
    expect(result.document.cost_summary.total).toBeGreaterThan(0);
    expect(result.document.payment_schedule.length).toBeGreaterThan(0);
    expect(result.document.timeline.length).toBeGreaterThan(0);
    expect(result.document.exclusions.length).toBeGreaterThan(0);
    expect(result.document.alaska_considerations.length).toBeGreaterThan(0);
    expect(result.document.terms_and_conditions.length).toBeGreaterThan(0);
    expect(result.document.warranty.workmanship_years).toBe(1);
    expect(result.document.acceptance.signature_line_client).toBe(true);
    expect(result.usage.input_tokens).toBe(0);
    expect(result.usage.output_tokens).toBe(0);
  });

  it('has provider set to mock', () => {
    const adapter = new MockAdapter();
    expect(adapter.provider).toBe('mock');
  });
});

describe('AnthropicAdapter', () => {
  it('throws when no API key provided', () => {
    const origKey = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    expect(() => new AnthropicAdapter()).toThrow('ANTHROPIC_API_KEY is required');
    if (origKey) process.env.ANTHROPIC_API_KEY = origKey;
  });

  it('calls SDK with correct prompt and parses response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      content: [{ type: 'text', text: JSON.stringify(mockBidResponse) }],
      usage: { input_tokens: 1500, output_tokens: 500 },
    });

    const adapter = new AnthropicAdapter('test-key');
    // Mock the client's messages.create method
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    const result = await adapter.generateBid(sampleRequest);

    expect(mockCreate).toHaveBeenCalledOnce();
    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.model).toBe('claude-sonnet-4-5-20250929');
    expect(callArgs.system).toContain('BidForge');
    expect(callArgs.messages[0].role).toBe('user');
    expect(callArgs.messages[0].content).toContain('Kitchen Remodel');

    expect(result.document.bid_number).toBe('BF-2026-0001');
    expect(result.document.contractor.company_name).toBe('Test Contractor LLC');
    expect(result.document.line_items).toHaveLength(1);
    expect(result.document.cost_summary.total).toBe(16280);
    expect(result.usage.input_tokens).toBe(1500);
    expect(result.usage.output_tokens).toBe(500);
  });

  it('handles malformed response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      content: [{ type: 'text', text: '{"invalid": true}' }],
    });

    const adapter = new AnthropicAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(MalformedResponseError);
  });

  it('handles empty response content', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      content: [],
    });

    const adapter = new AnthropicAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(MalformedResponseError);
  });

  it('classifies rate limit errors', async () => {
    const mockCreate = vi.fn().mockRejectedValue({ status: 429, message: 'Rate limited' });

    const adapter = new AnthropicAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(RateLimitError);
  });

  it('classifies authentication errors', async () => {
    const mockCreate = vi.fn().mockRejectedValue({ status: 401, message: 'Unauthorized' });

    const adapter = new AnthropicAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(AuthenticationError);
  });

  it('handles non-JSON response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      content: [{ type: 'text', text: 'This is not JSON at all' }],
    });

    const adapter = new AnthropicAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { messages: { create: mockCreate } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow('not valid JSON');
  });
});

describe('getAdapter', () => {
  it('returns MockAdapter when provider=mock', () => {
    const adapter = getAdapter('mock');
    expect(adapter.provider).toBe('mock');
  });

  it('throws for unknown provider', () => {
    expect(() => getAdapter('unknown')).toThrow('Unknown model provider: unknown');
  });

  it('returns AnthropicAdapter when provider=anthropic and key is set', () => {
    const origKey = process.env.ANTHROPIC_API_KEY;
    process.env.ANTHROPIC_API_KEY = 'test-key';
    const adapter = getAdapter('anthropic');
    expect(adapter.provider).toBe('anthropic');
    if (origKey) {
      process.env.ANTHROPIC_API_KEY = origKey;
    } else {
      delete process.env.ANTHROPIC_API_KEY;
    }
  });

  it('returns OpenAIAdapter when provider=openai and key is set', () => {
    const origKey = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = 'test-key';
    const adapter = getAdapter('openai');
    expect(adapter.provider).toBe('openai');
    if (origKey) {
      process.env.OPENAI_API_KEY = origKey;
    } else {
      delete process.env.OPENAI_API_KEY;
    }
  });
});

describe('MODEL_PROVIDER env var switching', () => {
  it('defaults to mock when MODEL_PROVIDER is not set', () => {
    const origProvider = process.env.MODEL_PROVIDER;
    delete process.env.MODEL_PROVIDER;
    const adapter = getAdapter();
    expect(adapter.provider).toBe('mock');
    if (origProvider) process.env.MODEL_PROVIDER = origProvider;
  });

  it('uses MODEL_PROVIDER env var when no argument passed', () => {
    const origProvider = process.env.MODEL_PROVIDER;
    const origKey = process.env.ANTHROPIC_API_KEY;
    process.env.MODEL_PROVIDER = 'anthropic';
    process.env.ANTHROPIC_API_KEY = 'test-key';

    const adapter = getAdapter();
    expect(adapter.provider).toBe('anthropic');

    if (origProvider) {
      process.env.MODEL_PROVIDER = origProvider;
    } else {
      delete process.env.MODEL_PROVIDER;
    }
    if (origKey) {
      process.env.ANTHROPIC_API_KEY = origKey;
    } else {
      delete process.env.ANTHROPIC_API_KEY;
    }
  });

  it('explicit argument overrides MODEL_PROVIDER env var', () => {
    const origProvider = process.env.MODEL_PROVIDER;
    const origKey = process.env.ANTHROPIC_API_KEY;
    process.env.MODEL_PROVIDER = 'anthropic';
    process.env.ANTHROPIC_API_KEY = 'test-key';

    const adapter = getAdapter('mock');
    expect(adapter.provider).toBe('mock');

    if (origProvider) {
      process.env.MODEL_PROVIDER = origProvider;
    } else {
      delete process.env.MODEL_PROVIDER;
    }
    if (origKey) {
      process.env.ANTHROPIC_API_KEY = origKey;
    } else {
      delete process.env.ANTHROPIC_API_KEY;
    }
  });
});

describe('OpenAIAdapter', () => {
  it('throws when no API key provided', () => {
    const origKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    expect(() => new OpenAIAdapter()).toThrow('OPENAI_API_KEY is required');
    if (origKey) process.env.OPENAI_API_KEY = origKey;
  });

  it('calls SDK with correct prompt and parses response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify(mockBidResponse),
          },
        },
      ],
      usage: { prompt_tokens: 2000, completion_tokens: 600, total_tokens: 2600 },
    });

    const adapter = new OpenAIAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { chat: { completions: { create: mockCreate } } };

    const result = await adapter.generateBid(sampleRequest);

    expect(mockCreate).toHaveBeenCalledOnce();
    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.model).toBe('gpt-4o');
    expect(callArgs.messages[0].role).toBe('system');
    expect(callArgs.messages[0].content).toContain('BidForge');
    expect(callArgs.messages[1].role).toBe('user');
    expect(callArgs.messages[1].content).toContain('Kitchen Remodel');

    expect(result.document.bid_number).toBe('BF-2026-0001');
    expect(result.document.contractor.company_name).toBe('Test Contractor LLC');
    expect(result.document.line_items).toHaveLength(1);
    expect(result.document.cost_summary.total).toBe(16280);
    expect(result.usage.input_tokens).toBe(2000);
    expect(result.usage.output_tokens).toBe(600);
  });

  it('handles malformed response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      choices: [{ message: { content: '{"invalid": true}' } }],
    });

    const adapter = new OpenAIAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { chat: { completions: { create: mockCreate } } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(MalformedResponseError);
  });

  it('handles empty response', async () => {
    const mockCreate = vi.fn().mockResolvedValue({
      choices: [{ message: { content: null } }],
    });

    const adapter = new OpenAIAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { chat: { completions: { create: mockCreate } } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(MalformedResponseError);
  });

  it('classifies rate limit errors', async () => {
    const mockCreate = vi.fn().mockRejectedValue({ status: 429, message: 'Rate limited' });

    const adapter = new OpenAIAdapter('test-key');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (adapter as any).client = { chat: { completions: { create: mockCreate } } };

    await expect(adapter.generateBid(sampleRequest)).rejects.toThrow(RateLimitError);
  });
});

describe('classifyError', () => {
  it('returns RateLimitError for status 429', () => {
    const err = classifyError({ status: 429, message: 'Too many requests' }, 'test');
    expect(err).toBeInstanceOf(RateLimitError);
    expect(err.retryable).toBe(true);
  });

  it('returns AuthenticationError for status 401', () => {
    const err = classifyError({ status: 401, message: 'Unauthorized' }, 'test');
    expect(err).toBeInstanceOf(AuthenticationError);
    expect(err.retryable).toBe(false);
  });

  it('returns TimeoutError for timeout codes', () => {
    const err = classifyError({ code: 'ETIMEDOUT', message: 'timed out' }, 'test');
    expect(err).toBeInstanceOf(TimeoutError);
    expect(err.retryable).toBe(true);
  });

  it('returns retryable AdapterError for 5xx errors', () => {
    const err = classifyError({ status: 500, message: 'Internal error' }, 'test');
    expect(err).toBeInstanceOf(AdapterError);
    expect(err.retryable).toBe(true);
  });

  it('returns non-retryable AdapterError for unknown errors', () => {
    const err = classifyError(new Error('Something weird'), 'test');
    expect(err).toBeInstanceOf(AdapterError);
    expect(err.retryable).toBe(false);
  });

  it('passes through existing AdapterErrors', () => {
    const original = new RateLimitError('test');
    const result = classifyError(original, 'test');
    expect(result).toBe(original);
  });
});
