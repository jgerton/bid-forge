import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModelSelector from '../src/components/ModelSelector';

describe('ModelSelector', () => {
  it('renders all provider options', () => {
    render(<ModelSelector value="mock" onChange={() => {}} />);

    expect(screen.getByLabelText(/ai model/i)).toBeInTheDocument();
    expect(screen.getByText('Mock (Testing)')).toBeInTheDocument();
    expect(screen.getByText('Claude (Anthropic)')).toBeInTheDocument();
    expect(screen.getByText('GPT (OpenAI)')).toBeInTheDocument();
  });

  it('shows selected value', () => {
    render(<ModelSelector value="anthropic" onChange={() => {}} />);

    const select = screen.getByLabelText(/ai model/i) as HTMLSelectElement;
    expect(select.value).toBe('anthropic');
  });

  it('calls onChange when selection changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ModelSelector value="mock" onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText(/ai model/i), 'openai');
    expect(onChange).toHaveBeenCalledWith('openai');
  });

  it('can be disabled', () => {
    render(<ModelSelector value="mock" onChange={() => {}} disabled />);

    const select = screen.getByLabelText(/ai model/i);
    expect(select).toBeDisabled();
  });
});
