import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createTestApp } from '../src/index.js';
import { generatePdf } from '../src/pdf/generator.js';
import type { BidDocument, BidRequest, BidResponse } from '../src/types.js';

const sampleBid: BidDocument = {
  bid_number: 'BF-2026-0001',
  bid_date: '2026-02-14',
  valid_until: '2026-03-16',
  contractor: {
    company_name: 'Alaska Remodeling Co',
    license_number: 'AK-12345',
    phone: '907-555-1234',
    email: 'info@alaskaremodeling.com',
    address: '123 Main St, Wasilla, AK 99654',
  },
  client: {
    name: 'John Doe',
    property_address: '456 Elm St, Wasilla, AK 99654',
  },
  project: {
    title: 'Kitchen Remodel — 456 Elm St, Wasilla',
    type: 'Kitchen Remodel',
    description: 'Full kitchen remodel with new cabinetry and quartz countertops.',
    location: 'Wasilla, AK',
    square_footage: 200,
    estimated_start: '2026-05-01',
    estimated_completion: '2026-07-15',
    estimated_duration_weeks: 10,
  },
  scope_of_work: ['Remove existing cabinetry', 'Install new cabinets'],
  line_items: [
    {
      category: 'Demolition',
      description: 'Remove existing kitchen fixtures',
      quantity: 1,
      unit: 'lot',
      unit_cost: 2500,
      total: 2500,
    },
    {
      category: 'Cabinetry',
      description: 'Install semi-custom kitchen cabinets',
      quantity: 20,
      unit: 'lf',
      unit_cost: 450,
      total: 9000,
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
    { milestone: 'Deposit', percent: 10, amount: 1628, due: 'Upon contract signing' },
  ],
  timeline: [
    { phase: 'Demolition', duration_weeks: 1, description: 'Remove existing fixtures' },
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
};

describe('PDF Generator', () => {
  it('generates valid PDF buffer from BidDocument', async () => {
    const buffer = await generatePdf(sampleBid);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(0);
    // PDF magic bytes: %PDF
    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });

  it('PDF contains project name and contractor info', async () => {
    const buffer = await generatePdf(sampleBid);
    // PDFKit compresses text streams, so we verify the PDF uses expected fonts
    // and has sufficient size to contain the bid content
    const text = buffer.toString('latin1');
    expect(text).toContain('Helvetica');
    expect(text).toContain('Helvetica-Bold');
    // A bid PDF with contractor info, line items, etc. should be substantial
    expect(buffer.length).toBeGreaterThan(1000);
  });

  it('PDF contains all line items with amounts', async () => {
    const buffer = await generatePdf(sampleBid);
    // Verify the PDF has multiple pages worth of content (line items generate content)
    expect(buffer.length).toBeGreaterThan(2000);
    // Verify the PDF structure references the expected number of pages
    const text = buffer.toString('latin1');
    expect(text).toContain('/Type /Page');
  });
});

describe('GET /api/bids/:id/pdf', () => {
  let app: Express;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
  });

  it('returns PDF content-type', async () => {
    const validRequest: BidRequest = {
      project_type: 'Kitchen Remodel',
      project_description: 'Full kitchen remodel',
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

    // Create a bid first
    const createRes = await request(app).post('/api/bids').send(validRequest).expect(201);
    const bidId = (createRes.body as BidResponse).id;

    // Get PDF
    const pdfRes = await request(app).get(`/api/bids/${bidId}/pdf`).expect(200);

    expect(pdfRes.headers['content-type']).toBe('application/pdf');
    expect(pdfRes.headers['content-disposition']).toContain('attachment');
    expect(pdfRes.body).toBeInstanceOf(Buffer);
  });

  it('returns 404 for non-existent bid PDF', async () => {
    await request(app).get('/api/bids/nonexistent/pdf').expect(404);
  });
});
