import { describe, it, expect } from 'vitest';
import { MockAdapter, getAdapter } from '../src/adapters/index.js';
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

describe('MockAdapter', () => {
  it('returns valid BidDocument structure', async () => {
    const adapter = new MockAdapter();
    const bid = await adapter.generateBid(sampleRequest);

    expect(bid.bid_number).toMatch(/^BF-\d{4}-\d{4}$/);
    expect(bid.bid_date).toBeDefined();
    expect(bid.valid_until).toBeDefined();
    expect(bid.contractor.company_name).toBe('Test Contractor LLC');
    expect(bid.client.name).toBe('John Doe');
    expect(bid.project.type).toBe('Kitchen Remodel');
    expect(bid.project.square_footage).toBe(200);
    expect(bid.line_items.length).toBeGreaterThan(0);
    expect(bid.cost_summary.total).toBeGreaterThan(0);
    expect(bid.payment_schedule.length).toBeGreaterThan(0);
    expect(bid.timeline.length).toBeGreaterThan(0);
    expect(bid.exclusions.length).toBeGreaterThan(0);
    expect(bid.alaska_considerations.length).toBeGreaterThan(0);
    expect(bid.terms_and_conditions.length).toBeGreaterThan(0);
    expect(bid.warranty.workmanship_years).toBe(1);
    expect(bid.acceptance.signature_line_client).toBe(true);
  });

  it('has provider set to mock', () => {
    const adapter = new MockAdapter();
    expect(adapter.provider).toBe('mock');
  });
});

describe('getAdapter', () => {
  it('returns MockAdapter when provider=mock', () => {
    const adapter = getAdapter('mock');
    expect(adapter).toBeInstanceOf(MockAdapter);
    expect(adapter.provider).toBe('mock');
  });

  it('throws for unknown provider', () => {
    expect(() => getAdapter('unknown')).toThrow('Unknown model provider: unknown');
  });

  it('throws for anthropic (not yet implemented)', () => {
    expect(() => getAdapter('anthropic')).toThrow('AnthropicAdapter not yet implemented');
  });

  it('throws for openai (not yet implemented)', () => {
    expect(() => getAdapter('openai')).toThrow('OpenAIAdapter not yet implemented');
  });
});
