import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BidForm from '../src/components/BidForm';

describe('BidForm', () => {
  it('renders all required form fields', () => {
    render(<BidForm onSubmit={() => {}} />);

    expect(screen.getByLabelText(/project type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/project description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/square footage/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/number of rooms/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/desired start date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/license number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/client name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/property address/i)).toBeInTheDocument();
  });

  it('validates required fields before submission', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<BidForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /generate bid/i }));

    // onSubmit should NOT have been called
    expect(onSubmit).not.toHaveBeenCalled();

    // Should show validation errors
    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThan(0);
  });

  it('calls onSubmit with correct data shape', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<BidForm onSubmit={onSubmit} />);

    // Fill required fields
    await user.selectOptions(screen.getByLabelText(/project type/i), 'Kitchen Remodel');
    await user.type(screen.getByLabelText(/project description/i), 'Full kitchen renovation');
    // Location is pre-filled with 'Anchorage, AK'
    await user.clear(screen.getByLabelText(/square footage/i));
    await user.type(screen.getByLabelText(/square footage/i), '200');
    await user.clear(screen.getByLabelText(/number of rooms/i));
    await user.type(screen.getByLabelText(/number of rooms/i), '1');
    await user.type(screen.getByLabelText(/desired start date/i), '2026-06-01');
    await user.type(screen.getByLabelText(/company name/i), 'Alaska Builders LLC');
    await user.type(screen.getByLabelText(/license number/i), 'AK-12345');
    await user.type(screen.getByLabelText(/phone/i), '907-555-1234');
    await user.type(screen.getByLabelText(/email/i), 'builder@example.com');
    // We need to find the contractor address field specifically
    const addressFields = screen.getAllByRole('textbox');
    const contractorAddress = screen.getByLabelText(/^address$/i);
    await user.type(contractorAddress, '123 Main St, Anchorage, AK');
    await user.type(screen.getByLabelText(/client name/i), 'John Doe');
    await user.type(screen.getByLabelText(/property address/i), '456 Elm St, Wasilla, AK');

    await user.click(screen.getByRole('button', { name: /generate bid/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    const data = onSubmit.mock.calls[0][0];

    expect(data.project_type).toBe('Kitchen Remodel');
    expect(data.project_description).toBe('Full kitchen renovation');
    expect(data.project_location).toBe('Anchorage, AK');
    expect(data.square_footage).toBe(200);
    expect(data.room_count).toBe(1);
    expect(data.start_date).toBe('2026-06-01');
    expect(data.contractor_name).toBe('Alaska Builders LLC');
    expect(data.client_name).toBe('John Doe');
  });
});
