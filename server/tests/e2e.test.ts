import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createTestApp } from '../src/index.js';
import type { BidRequest, BidResponse } from '../src/types.js';

/**
 * End-to-end smoke test — full flow with mock AI adapter.
 * Validates: create bid → list bids → retrieve bid → update bid → download PDF
 */

const bidRequest: BidRequest = {
  project_type: 'Kitchen Remodel',
  project_description: 'Complete kitchen renovation including new cabinets, countertops, flooring, and appliance hookups',
  project_location: 'Wasilla, AK',
  square_footage: 200,
  room_count: 1,
  start_date: '2026-06-15',
  special_requirements: 'ADA accessible countertop height',
  notes: 'Client prefers quartz countertops and LVP flooring',
  contractor_name: 'Northern Lights Construction LLC',
  contractor_license: 'AK-CON-98765',
  contractor_phone: '907-555-0199',
  contractor_email: 'bids@northernlightsak.com',
  contractor_address: '1234 Parks Hwy, Wasilla, AK 99654',
  client_name: 'Sarah Johnson',
  property_address: '5678 Birch Dr, Wasilla, AK 99654',
  model_provider: 'mock',
};

describe('End-to-end smoke test', () => {
  let app: Express;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
  });

  it('completes the full bid lifecycle: create → list → retrieve → update → PDF', async () => {
    // ── Step 1: Create a bid ──
    const createRes = await request(app)
      .post('/api/bids')
      .send(bidRequest)
      .expect(201);

    const bid = createRes.body as BidResponse;
    expect(bid.id).toBeDefined();
    expect(bid.model_used).toBe('mock');
    expect(bid.output.bid_number).toMatch(/^BF-/);
    expect(bid.output.contractor.company_name).toBe('Northern Lights Construction LLC');
    expect(bid.output.client.name).toBe('Sarah Johnson');
    expect(bid.output.project.type).toBe('Kitchen Remodel');
    expect(bid.output.project.square_footage).toBe(200);
    expect(bid.output.line_items.length).toBeGreaterThan(0);
    expect(bid.output.cost_summary.total).toBeGreaterThan(0);
    expect(bid.output.payment_schedule.length).toBeGreaterThan(0);
    expect(bid.output.timeline.length).toBeGreaterThan(0);
    expect(bid.output.alaska_considerations.length).toBeGreaterThan(0);
    expect(bid.output.terms_and_conditions.length).toBeGreaterThan(0);
    expect(bid.output.warranty.workmanship_years).toBeGreaterThanOrEqual(1);

    // ── Step 2: List bids — should include the new bid ──
    const listRes = await request(app)
      .get('/api/bids')
      .expect(200);

    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBe(1);
    expect(listRes.body[0].id).toBe(bid.id);

    // ── Step 3: Retrieve the bid by ID ──
    const getRes = await request(app)
      .get(`/api/bids/${bid.id}`)
      .expect(200);

    const retrieved = getRes.body as BidResponse;
    expect(retrieved.id).toBe(bid.id);
    expect(retrieved.output.project.title).toBe(bid.output.project.title);
    expect(retrieved.output.cost_summary.total).toBe(bid.output.cost_summary.total);

    // ── Step 4: Update the bid (edit a line item) ──
    const updatedOutput = {
      ...bid.output,
      line_items: bid.output.line_items.map((item) =>
        item.category === 'Demolition'
          ? { ...item, unit_cost: 5000, total: 5000 }
          : item
      ),
      cost_summary: {
        ...bid.output.cost_summary,
        total: bid.output.cost_summary.total + 2000,
      },
    };

    const updateRes = await request(app)
      .put(`/api/bids/${bid.id}`)
      .send(updatedOutput)
      .expect(200);

    const updated = updateRes.body as BidResponse;
    expect(updated.output.cost_summary.total).toBe(
      bid.output.cost_summary.total + 2000
    );
    const demoItem = updated.output.line_items.find(
      (i) => i.category === 'Demolition'
    );
    expect(demoItem?.unit_cost).toBe(5000);

    // ── Step 5: Download PDF ──
    const pdfRes = await request(app)
      .get(`/api/bids/${bid.id}/pdf`)
      .expect(200);

    expect(pdfRes.headers['content-type']).toBe('application/pdf');
    expect(pdfRes.headers['content-disposition']).toContain('.pdf');
    expect(pdfRes.body.length).toBeGreaterThan(0);

    // Verify it's a valid PDF (starts with %PDF)
    const pdfHeader = pdfRes.body.toString('ascii', 0, 5);
    expect(pdfHeader).toBe('%PDF-');
  });

  it('validates bid output quality — Alaska pricing ranges', async () => {
    const createRes = await request(app)
      .post('/api/bids')
      .send(bidRequest)
      .expect(201);

    const bid = createRes.body as BidResponse;

    // Kitchen remodel: $150-250/sq ft benchmark, 200 sq ft = $30k-$50k range
    // With mock adapter using $80/sqft materials + $65/sqft labor + permits + contingency
    // Total should be reasonable for a 200sqft kitchen remodel in Alaska
    expect(bid.output.cost_summary.total).toBeGreaterThan(10000);
    expect(bid.output.cost_summary.total).toBeLessThan(100000);

    // Should have contingency line item
    const contingency = bid.output.line_items.find(
      (i) => i.category === 'Contingency'
    );
    expect(contingency).toBeDefined();
    expect(contingency!.total).toBeGreaterThan(0);

    // Should have permits
    const permits = bid.output.line_items.find(
      (i) => i.category === 'Permits'
    );
    expect(permits).toBeDefined();

    // Should have Alaska considerations
    expect(bid.output.alaska_considerations.length).toBeGreaterThanOrEqual(2);
    const hasAlaskaKeyword = bid.output.alaska_considerations.some(
      (c) => c.toLowerCase().includes('alaska') || c.toLowerCase().includes('lead time')
    );
    expect(hasAlaskaKeyword).toBe(true);

    // Payment schedule should sum to approximately 100%
    const totalPercent = bid.output.payment_schedule.reduce(
      (sum, p) => sum + p.percent,
      0
    );
    expect(totalPercent).toBe(100);
  });
});
