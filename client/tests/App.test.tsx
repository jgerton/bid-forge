import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App', () => {
  it('renders the app header', () => {
    render(<App />);
    expect(screen.getByText('BidForge')).toBeInTheDocument();
  });

  it('renders the tagline', () => {
    render(<App />);
    expect(
      screen.getByText('AI-Powered Bid Generator for Alaska Contractors')
    ).toBeInTheDocument();
  });
});
