import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BidHistory from '../src/components/BidHistory';
import type { BidResponse } from '../src/types';

const mockBids: BidResponse[] = [
  {
    id: 'bid-1',
    model_used: 'mock',
    created_at: '2026-02-14T10:00:00Z',
    input: {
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
    },
    output: {
      bid_number: 'BF-2026-0001',
      bid_date: '2026-02-14',
      valid_until: '2026-03-14',
      contractor: {
        company_name: 'Alaska Builders LLC',
        license_number: 'AK-12345',
        phone: '907-555-1234',
        email: 'builder@example.com',
        address: '123 Main St, Anchorage, AK',
      },
      client: { name: 'John Doe', property_address: '456 Elm St' },
      project: {
        title: 'Kitchen Remodel — 456 Elm St',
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
        { category: 'Materials', description: 'Cabinets', quantity: 10, unit: 'each', unit_cost: 500, total: 5000 },
      ],
      cost_summary: {
        subtotal_materials: 5000,
        subtotal_labor: 3000,
        subtotal_permits: 500,
        contingency_percent: 10,
        contingency_amount: 850,
        total: 9350,
      },
      payment_schedule: [{ milestone: 'Deposit', percent: 30, amount: 2805, due: 'Upon signing' }],
      timeline: [{ phase: 'Demo', duration_weeks: 1, description: 'Remove existing' }],
      exclusions: ['Appliances'],
      alaska_considerations: ['Winter shipping'],
      terms_and_conditions: ['Valid 30 days'],
      warranty: { workmanship_years: 1, materials: 'Manufacturer warranty' },
      acceptance: { signature_line_client: true, signature_line_contractor: true, date_line: true },
    },
  },
  {
    id: 'bid-2',
    model_used: 'mock',
    created_at: '2026-02-13T09:00:00Z',
    input: {
      project_type: 'Bathroom Remodel',
      project_description: 'Master bath remodel',
      project_location: 'Wasilla, AK',
      square_footage: 100,
      room_count: 1,
      start_date: '2026-07-01',
      contractor_name: 'Alaska Builders LLC',
      contractor_license: 'AK-12345',
      contractor_phone: '907-555-1234',
      contractor_email: 'builder@example.com',
      contractor_address: '123 Main St, Anchorage, AK',
      client_name: 'Jane Smith',
      property_address: '789 Oak Ave, Wasilla, AK',
    },
    output: {
      bid_number: 'BF-2026-0002',
      bid_date: '2026-02-13',
      valid_until: '2026-03-13',
      contractor: {
        company_name: 'Alaska Builders LLC',
        license_number: 'AK-12345',
        phone: '907-555-1234',
        email: 'builder@example.com',
        address: '123 Main St, Anchorage, AK',
      },
      client: { name: 'Jane Smith', property_address: '789 Oak Ave' },
      project: {
        title: 'Bathroom Remodel — 789 Oak Ave',
        type: 'Bathroom Remodel',
        description: 'Master bath remodel',
        location: 'Wasilla, AK',
        square_footage: 100,
        estimated_start: '2026-07-01',
        estimated_completion: '2026-09-01',
        estimated_duration_weeks: 6,
      },
      scope_of_work: ['Demo existing bath'],
      line_items: [
        { category: 'Materials', description: 'Tile', quantity: 100, unit: 'sq ft', unit_cost: 15, total: 1500 },
      ],
      cost_summary: {
        subtotal_materials: 1500,
        subtotal_labor: 2000,
        subtotal_permits: 300,
        contingency_percent: 10,
        contingency_amount: 380,
        total: 4180,
      },
      payment_schedule: [{ milestone: 'Deposit', percent: 30, amount: 1254, due: 'Upon signing' }],
      timeline: [{ phase: 'Demo', duration_weeks: 1, description: 'Remove existing' }],
      exclusions: ['Fixtures'],
      alaska_considerations: ['Winter shipping'],
      terms_and_conditions: ['Valid 30 days'],
      warranty: { workmanship_years: 1, materials: 'Manufacturer warranty' },
      acceptance: { signature_line_client: true, signature_line_contractor: true, date_line: true },
    },
  },
];

describe('BidHistory', () => {
  it('renders list of past bids', () => {
    const onSelect = vi.fn();
    render(<BidHistory bids={mockBids} onSelect={onSelect} />);

    expect(screen.getByText('Bid History')).toBeInTheDocument();
    expect(screen.getByText('Kitchen Remodel — 456 Elm St')).toBeInTheDocument();
    expect(screen.getByText('Bathroom Remodel — 789 Oak Ave')).toBeInTheDocument();
    expect(screen.getByText('$9,350')).toBeInTheDocument();
    expect(screen.getByText('$4,180')).toBeInTheDocument();
  });

  it('shows empty state when no bids', () => {
    const onSelect = vi.fn();
    render(<BidHistory bids={[]} onSelect={onSelect} />);

    expect(screen.getByText(/no bids yet/i)).toBeInTheDocument();
  });

  it('calls onSelect when a bid is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<BidHistory bids={mockBids} onSelect={onSelect} />);

    await user.click(screen.getByText('Kitchen Remodel — 456 Elm St'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(mockBids[0]);
  });
});
