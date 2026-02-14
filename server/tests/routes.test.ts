import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createTestApp } from '../src/index.js';
import type { BidRequest, BidResponse } from '../src/types.js';

const validRequest: BidRequest = {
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

describe('Bid Routes', () => {
  let app: Express;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
  });

  describe('POST /api/bids', () => {
    it('returns 201 with valid bid', async () => {
      const res = await request(app)
        .post('/api/bids')
        .send(validRequest)
        .expect(201);

      const body = res.body as BidResponse;
      expect(body.id).toBeDefined();
      expect(body.model_used).toBe('mock');
      expect(body.output.bid_number).toMatch(/^BF-/);
      expect(body.output.contractor.company_name).toBe('Test Contractor LLC');
      expect(body.output.line_items.length).toBeGreaterThan(0);
      expect(body.output.cost_summary.total).toBeGreaterThan(0);
    });

    it('returns 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/bids')
        .send({ project_type: 'Kitchen Remodel' })
        .expect(400);

      expect(res.body.error).toBe('Missing required fields');
      expect(res.body.missing).toContain('project_description');
      expect(res.body.missing).toContain('client_name');
    });

    it('returns 400 for empty required fields', async () => {
      const res = await request(app)
        .post('/api/bids')
        .send({ ...validRequest, project_type: '' })
        .expect(400);

      expect(res.body.missing).toContain('project_type');
    });
  });

  describe('GET /api/bids/:id', () => {
    it('returns stored bid', async () => {
      // First create a bid
      const createRes = await request(app)
        .post('/api/bids')
        .send(validRequest)
        .expect(201);

      const bidId = (createRes.body as BidResponse).id;

      // Then retrieve it
      const getRes = await request(app)
        .get(`/api/bids/${bidId}`)
        .expect(200);

      const body = getRes.body as BidResponse;
      expect(body.id).toBe(bidId);
      expect(body.input.project_type).toBe('Kitchen Remodel');
      expect(body.output.contractor.company_name).toBe('Test Contractor LLC');
    });

    it('returns 404 for missing bid', async () => {
      const res = await request(app)
        .get('/api/bids/nonexistent-id')
        .expect(404);

      expect(res.body.error).toBe('Bid not found');
    });
  });

  describe('GET /api/bids', () => {
    it('returns empty array when no bids exist', async () => {
      const res = await request(app)
        .get('/api/bids')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });

    it('returns list of bids after creating some', async () => {
      // Create two bids
      await request(app).post('/api/bids').send(validRequest).expect(201);
      await request(app).post('/api/bids').send({
        ...validRequest,
        project_type: 'Bathroom Remodel',
      }).expect(201);

      const res = await request(app)
        .get('/api/bids')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
      expect(res.body[0].output.bid_number).toBeDefined();
      expect(res.body[1].output.bid_number).toBeDefined();
    });
  });

  describe('PUT /api/bids/:id', () => {
    it('updates bid output and returns updated bid', async () => {
      // Create a bid
      const createRes = await request(app)
        .post('/api/bids')
        .send(validRequest)
        .expect(201);

      const bid = createRes.body as BidResponse;
      const updatedOutput = {
        ...bid.output,
        line_items: bid.output.line_items.map((item) => ({
          ...item,
          quantity: item.quantity * 2,
          total: item.total * 2,
        })),
        cost_summary: {
          ...bid.output.cost_summary,
          total: bid.output.cost_summary.total * 2,
        },
      };

      const res = await request(app)
        .put(`/api/bids/${bid.id}`)
        .send(updatedOutput)
        .expect(200);

      expect(res.body.output.line_items[0].quantity).toBe(
        bid.output.line_items[0].quantity * 2
      );
      expect(res.body.output.cost_summary.total).toBe(
        bid.output.cost_summary.total * 2
      );
    });

    it('returns 404 for non-existent bid', async () => {
      const res = await request(app)
        .put('/api/bids/nonexistent-id')
        .send({ line_items: [], cost_summary: { total: 0 } })
        .expect(404);

      expect(res.body.error).toBe('Bid not found');
    });

    it('returns 400 for invalid bid output', async () => {
      const createRes = await request(app)
        .post('/api/bids')
        .send(validRequest)
        .expect(201);

      const bid = createRes.body as BidResponse;

      const res = await request(app)
        .put(`/api/bids/${bid.id}`)
        .send({ bad: 'data' })
        .expect(400);

      expect(res.body.error).toContain('Invalid bid output');
    });
  });

  describe('GET /api/models', () => {
    it('returns list of available providers', async () => {
      const res = await request(app)
        .get('/api/models')
        .expect(200);

      expect(res.body.providers).toBeDefined();
      expect(Array.isArray(res.body.providers)).toBe(true);
      expect(res.body.providers.length).toBe(3);

      const mock = res.body.providers.find(
        (p: { id: string }) => p.id === 'mock'
      );
      expect(mock).toBeDefined();
      expect(mock.name).toBe('Mock (Development)');
      expect(mock.available).toBe(true);

      const anthropic = res.body.providers.find(
        (p: { id: string }) => p.id === 'anthropic'
      );
      expect(anthropic).toBeDefined();

      const openai = res.body.providers.find(
        (p: { id: string }) => p.id === 'openai'
      );
      expect(openai).toBeDefined();

      expect(res.body.current).toBeDefined();
    });
  });
});
