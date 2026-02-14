import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BidPreview from '../src/components/BidPreview';
import type { BidResponse } from '../src/types';

const mockBid: BidResponse = {
  id: 'test-123',
  model_used: 'mock',
  created_at: '2026-02-14T00:00:00Z',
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
    client: {
      name: 'John Doe',
      property_address: '456 Elm St, Wasilla, AK',
    },
    project: {
      title: 'Kitchen Remodel - John Doe Residence',
      type: 'Kitchen Remodel',
      description: 'Full kitchen renovation',
      location: 'Anchorage, AK',
      square_footage: 200,
      estimated_start: '2026-06-01',
      estimated_completion: '2026-08-01',
      estimated_duration_weeks: 8,
    },
    scope_of_work: ['Demo existing kitchen', 'Install new cabinets'],
    line_items: [
      {
        category: 'Materials',
        description: 'Kitchen cabinets',
        quantity: 12,
        unit: 'each',
        unit_cost: 450,
        total: 5400,
      },
      {
        category: 'Labor',
        description: 'Cabinet installation',
        quantity: 40,
        unit: 'hours',
        unit_cost: 85,
        total: 3400,
      },
    ],
    cost_summary: {
      subtotal_materials: 5400,
      subtotal_labor: 3400,
      subtotal_permits: 500,
      contingency_percent: 10,
      contingency_amount: 930,
      total: 10230,
    },
    payment_schedule: [
      { milestone: 'Deposit', percent: 30, amount: 3069, due: 'Upon signing' },
      { milestone: 'Completion', percent: 70, amount: 7161, due: 'Upon completion' },
    ],
    timeline: [
      { phase: 'Demo', duration_weeks: 1, description: 'Remove existing kitchen' },
      { phase: 'Install', duration_weeks: 4, description: 'Install cabinets and fixtures' },
    ],
    exclusions: ['Appliance purchase'],
    alaska_considerations: ['Winter shipping surcharges may apply'],
    terms_and_conditions: ['Payment due within 30 days'],
    warranty: {
      workmanship_years: 2,
      materials: 'Manufacturer warranty applies',
    },
    acceptance: {
      signature_line_client: true,
      signature_line_contractor: true,
      date_line: true,
    },
  },
};

describe('BidPreview', () => {
  it('renders bid document with line items', () => {
    render(<BidPreview bid={mockBid} />);

    // Check project title
    expect(screen.getByText('Kitchen Remodel - John Doe Residence')).toBeInTheDocument();

    // Check line items rendered
    expect(screen.getByText('Kitchen cabinets')).toBeInTheDocument();
    expect(screen.getByText('Cabinet installation')).toBeInTheDocument();

    // Check client info
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('renders company info header with contractor details', () => {
    render(<BidPreview bid={mockBid} />);

    const header = screen.getByTestId('company-header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('Alaska Builders LLC');
    expect(header).toHaveTextContent('AK-12345');
    expect(header).toHaveTextContent('907-555-1234');
    expect(header).toHaveTextContent('builder@example.com');
    expect(header).toHaveTextContent('123 Main St, Anchorage, AK');
  });

  it('displays total amount correctly', () => {
    render(<BidPreview bid={mockBid} />);

    const totalEl = screen.getByTestId('total-amount');
    expect(totalEl).toHaveTextContent('$10,230');
  });

  it('shows Edit Line Items button when onSave is provided', () => {
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    expect(screen.getByRole('button', { name: /edit line items/i })).toBeInTheDocument();
  });

  it('enters edit mode and allows modifying quantity', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /edit line items/i }));

    // Should now have input fields for quantity
    const qtyInputs = screen.getAllByRole('spinbutton');
    expect(qtyInputs.length).toBeGreaterThanOrEqual(2);

    // Modify the first item quantity
    await user.clear(qtyInputs[0]);
    await user.type(qtyInputs[0], '20');

    // Click save
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedOutput = onSave.mock.calls[0][0];
    expect(savedOutput.line_items[0].quantity).toBe(20);
    expect(savedOutput.line_items[0].total).toBe(20 * 450);
  });

  it('cancels edit mode without saving', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /edit line items/i }));
    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(onSave).not.toHaveBeenCalled();
    // Should be back to non-edit mode
    expect(screen.getByRole('button', { name: /edit line items/i })).toBeInTheDocument();
  });

  it('shows Edit Terms button when onSave provided', () => {
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    expect(screen.getByRole('button', { name: /edit terms/i })).toBeInTheDocument();
  });

  it('allows editing terms and conditions', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /edit terms/i }));

    // Should show input fields for existing terms
    const termInputs = screen.getAllByRole('textbox');
    expect(termInputs.length).toBeGreaterThanOrEqual(1);

    // Modify the first term
    await user.clear(termInputs[0]);
    await user.type(termInputs[0], 'Updated term');

    // Save
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedOutput = onSave.mock.calls[0][0];
    expect(savedOutput.terms_and_conditions[0]).toBe('Updated term');
  });

  it('can add and remove terms', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<BidPreview bid={mockBid} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /edit terms/i }));

    // Add a new term
    await user.click(screen.getByRole('button', { name: /add term/i }));

    const termInputs = screen.getAllByRole('textbox');
    expect(termInputs.length).toBe(2); // 1 original + 1 new

    // Remove the first term
    const removeButtons = screen.getAllByRole('button', { name: /remove term/i });
    await user.click(removeButtons[0]);

    // Should now have 1 term
    const remainingInputs = screen.getAllByRole('textbox');
    expect(remainingInputs.length).toBe(1);
  });

  it('shows PDF download button', async () => {
    const user = userEvent.setup();
    const onDownloadPdf = vi.fn();
    render(<BidPreview bid={mockBid} onDownloadPdf={onDownloadPdf} />);

    const pdfButton = screen.getByRole('button', { name: /download pdf/i });
    expect(pdfButton).toBeInTheDocument();

    await user.click(pdfButton);
    expect(onDownloadPdf).toHaveBeenCalledTimes(1);
  });
});
