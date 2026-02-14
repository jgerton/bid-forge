import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createBid, getBid } from '../src/api';
import type { BidRequest, BidResponse } from '../src/types';

const mockBidRequest: BidRequest = {
  project_type: 'Kitchen Remodel',
  project_description: 'Full kitchen renovation',
  project_location: 'Anchorage, AK',
  square_footage: 200,
  room_count: 1,
  start_date: '2026-06-01',
  contractor_name: 'Alaska Builders LLC',
  contractor_license: 'AK-12345',
  contractor_phone: '907-555-1234',
  contractor_email: 'builder@example.com',
  contractor_address: '123 Main St, Anchorage, AK',
  client_name: 'John Doe',
  property_address: '456 Elm St, Wasilla, AK',
};

const mockBidResponse: BidResponse = {
  id: 'test-123',
  model_used: 'mock',
  created_at: '2026-02-14T00:00:00Z',
  input: mockBidRequest,
  output: {
    bid_number: 'BID-2026-001',
    bid_date: '2026-02-14',
    valid_until: '2026-03-14',
    contractor: {
      company_name: 'Alaska Builders LLC',
      license_number: 'AK-12345',
      phone: '907-555-1234',
      email: 'builder@example.com',
      address: '123 Main St, Anchorage, AK',
    },
    client: { name: 'John Doe', property_address: '456 Elm St, Wasilla, AK' },
    project: {
      title: 'Kitchen Remodel',
      type: 'Kitchen Remodel',
      description: 'Full kitchen renovation',
      location: 'Anchorage, AK',
      square_footage: 200,
      estimated_start: '2026-06-01',
      estimated_completion: '2026-08-01',
      estimated_duration_weeks: 8,
    },
    scope_of_work: ['Demo existing kitchen'],
    line_items: [
      { category: 'Materials', description: 'Cabinets', quantity: 12, unit: 'each', unit_cost: 450, total: 5400 },
    ],
    cost_summary: {
      subtotal_materials: 5400,
      subtotal_labor: 3400,
      subtotal_permits: 500,
      contingency_percent: 10,
      contingency_amount: 930,
      total: 10230,
    },
    payment_schedule: [{ milestone: 'Deposit', percent: 30, amount: 3069, due: 'Upon signing' }],
    timeline: [{ phase: 'Demo', duration_weeks: 1, description: 'Remove existing kitchen' }],
    exclusions: [],
    alaska_considerations: [],
    terms_and_conditions: ['Payment due within 30 days'],
    warranty: { workmanship_years: 2, materials: 'Manufacturer warranty' },
    acceptance: { signature_line_client: true, signature_line_contractor: true, date_line: true },
  },
};

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('API client', () => {
  it('createBid sends POST to /api/bids', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockBidResponse), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await createBid(mockBidRequest);

    expect(fetchSpy).toHaveBeenCalledWith('/api/bids', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockBidRequest),
    });
    expect(result.id).toBe('test-123');
    expect(result.output.bid_number).toBe('BID-2026-001');
  });

  it('getBid sends GET to /api/bids/:id', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockBidResponse), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await getBid('test-123');

    expect(fetchSpy).toHaveBeenCalledWith('/api/bids/test-123');
    expect(result.id).toBe('test-123');
  });

  it('handles network errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Internal Server Error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await expect(createBid(mockBidRequest)).rejects.toThrow('Internal Server Error');
  });
});
