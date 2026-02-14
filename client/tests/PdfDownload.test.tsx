import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BidPreview from '../src/components/BidPreview';
import type { BidResponse } from '../src/types';

const mockBid: BidResponse = {
  id: 'pdf-test-123',
  model_used: 'mock',
  created_at: '2026-02-14T00:00:00Z',
  input: {
    project_type: 'Kitchen Remodel',
    project_description: 'Kitchen reno',
    project_location: 'Anchorage, AK',
    square_footage: 200,
    room_count: 1,
    start_date: '2026-06-01',
    contractor_name: 'Test Co',
    contractor_license: 'AK-111',
    contractor_phone: '907-555-0000',
    contractor_email: 'test@test.com',
    contractor_address: '1 Main St',
    client_name: 'Jane',
    property_address: '2 Elm St',
  },
  output: {
    bid_number: 'BID-PDF-001',
    bid_date: '2026-02-14',
    valid_until: '2026-03-14',
    contractor: {
      company_name: 'Test Co',
      license_number: 'AK-111',
      phone: '907-555-0000',
      email: 'test@test.com',
      address: '1 Main St',
    },
    client: { name: 'Jane', property_address: '2 Elm St' },
    project: {
      title: 'Kitchen Remodel',
      type: 'Kitchen Remodel',
      description: 'Kitchen reno',
      location: 'Anchorage, AK',
      square_footage: 200,
      estimated_start: '2026-06-01',
      estimated_completion: '2026-08-01',
      estimated_duration_weeks: 8,
    },
    scope_of_work: ['Demo kitchen'],
    line_items: [
      { category: 'Materials', description: 'Cabinets', quantity: 1, unit: 'lot', unit_cost: 5000, total: 5000 },
    ],
    cost_summary: {
      subtotal_materials: 5000,
      subtotal_labor: 3000,
      subtotal_permits: 400,
      contingency_percent: 10,
      contingency_amount: 840,
      total: 9240,
    },
    payment_schedule: [{ milestone: 'Deposit', percent: 50, amount: 4620, due: 'Upon signing' }],
    timeline: [{ phase: 'Build', duration_weeks: 6, description: 'Construction' }],
    exclusions: [],
    alaska_considerations: [],
    terms_and_conditions: ['Net 30'],
    warranty: { workmanship_years: 1, materials: 'Mfr warranty' },
    acceptance: { signature_line_client: true, signature_line_contractor: true, date_line: true },
  },
};

describe('PDF Download', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders download PDF button when handler is provided', () => {
    render(<BidPreview bid={mockBid} onDownloadPdf={() => {}} />);
    expect(screen.getByRole('button', { name: /download pdf/i })).toBeInTheDocument();
  });

  it('does not render download PDF button when handler is not provided', () => {
    render(<BidPreview bid={mockBid} />);
    expect(screen.queryByRole('button', { name: /download pdf/i })).not.toBeInTheDocument();
  });

  it('calls onDownloadPdf when download button is clicked', async () => {
    const user = userEvent.setup();
    const onDownloadPdf = vi.fn();
    render(<BidPreview bid={mockBid} onDownloadPdf={onDownloadPdf} />);

    await user.click(screen.getByRole('button', { name: /download pdf/i }));
    expect(onDownloadPdf).toHaveBeenCalledTimes(1);
  });
});
