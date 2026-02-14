import { describe, it, expect } from 'vitest';
import { SYSTEM_PROMPT, buildUserPrompt } from '../src/prompts/bid-generator.js';
import type { BidRequest } from '../src/types.js';

const sampleRequest: BidRequest = {
  project_type: 'Kitchen Remodel',
  project_description: 'Full kitchen remodel with new cabinets and countertops',
  project_location: 'Wasilla, AK',
  square_footage: 200,
  room_count: 1,
  start_date: '2026-05-01',
  special_requirements: 'ADA accessible',
  notes: 'Prefer quartz countertops',
  contractor_name: 'Test Contractor LLC',
  contractor_license: 'AK-12345',
  contractor_phone: '907-555-1234',
  contractor_email: 'test@example.com',
  contractor_address: '123 Main St, Wasilla, AK 99654',
  client_name: 'John Doe',
  property_address: '456 Elm St, Wasilla, AK 99654',
};

describe('Prompt Template', () => {
  describe('SYSTEM_PROMPT', () => {
    it('contains BidForge identity', () => {
      expect(SYSTEM_PROMPT).toContain('BidForge');
    });

    it('contains Alaska-specific context', () => {
      expect(SYSTEM_PROMPT).toContain('Southcentral Alaska');
      expect(SYSTEM_PROMPT).toContain('Anchorage');
      expect(SYSTEM_PROMPT).toContain('Mat-Su');
    });

    it('contains JSON output instructions', () => {
      expect(SYSTEM_PROMPT).toContain('valid JSON');
      expect(SYSTEM_PROMPT).toContain('OUTPUT SCHEMA');
    });

    it('contains key schema fields', () => {
      expect(SYSTEM_PROMPT).toContain('bid_number');
      expect(SYSTEM_PROMPT).toContain('line_items');
      expect(SYSTEM_PROMPT).toContain('cost_summary');
      expect(SYSTEM_PROMPT).toContain('payment_schedule');
      expect(SYSTEM_PROMPT).toContain('alaska_considerations');
    });

    it('contains rules about contingency and fabrication', () => {
      expect(SYSTEM_PROMPT).toContain('contingency');
      expect(SYSTEM_PROMPT).toContain('Never fabricate');
    });

    it('contains Alaska labor rates reference data', () => {
      expect(SYSTEM_PROMPT).toContain('LABOR RATES');
      expect(SYSTEM_PROMPT).toContain('General Laborer: $35-55/hr');
      expect(SYSTEM_PROMPT).toContain('Electrician: $75-110/hr');
      expect(SYSTEM_PROMPT).toContain('Plumber: $80-120/hr');
      expect(SYSTEM_PROMPT).toContain('Carpenter / Framer: $55-85/hr');
    });

    it('contains material cost multipliers', () => {
      expect(SYSTEM_PROMPT).toContain('MATERIAL COST MULTIPLIERS');
      expect(SYSTEM_PROMPT).toContain('Lumber/Framing: 1.15x - 1.35x');
      expect(SYSTEM_PROMPT).toContain('Countertops (granite/quartz): 1.20x - 1.35x');
    });

    it('contains cost per square foot benchmarks', () => {
      expect(SYSTEM_PROMPT).toContain('COST PER SQUARE FOOT BENCHMARKS');
      expect(SYSTEM_PROMPT).toContain('Kitchen remodel (mid-range): $150-250/sq ft');
      expect(SYSTEM_PROMPT).toContain('Bathroom remodel (mid-range): $200-350/sq ft');
      expect(SYSTEM_PROMPT).toContain('Basement finish: $80-150/sq ft');
    });

    it('contains permit cost data', () => {
      expect(SYSTEM_PROMPT).toContain('PERMIT COSTS');
      expect(SYSTEM_PROMPT).toContain('Building Permit: $500-6,000');
      expect(SYSTEM_PROMPT).toContain('Electrical Permit: $75-300');
    });

    it('contains payment schedule reference', () => {
      expect(SYSTEM_PROMPT).toContain('STANDARD PAYMENT SCHEDULE');
      expect(SYSTEM_PROMPT).toContain('Deposit: 10-15%');
      expect(SYSTEM_PROMPT).toContain('Final payment: 5-10%');
    });
  });

  describe('buildUserPrompt', () => {
    it('includes all project details', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('Kitchen Remodel');
      expect(prompt).toContain('Full kitchen remodel');
      expect(prompt).toContain('Wasilla, AK');
      expect(prompt).toContain('200');
      expect(prompt).toContain('2026-05-01');
    });

    it('includes contractor information', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('Test Contractor LLC');
      expect(prompt).toContain('AK-12345');
      expect(prompt).toContain('907-555-1234');
      expect(prompt).toContain('test@example.com');
    });

    it('includes client information', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('John Doe');
      expect(prompt).toContain('456 Elm St, Wasilla, AK 99654');
    });

    it('includes special requirements when provided', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('ADA accessible');
    });

    it('includes notes when provided', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('quartz countertops');
    });

    it('handles missing optional fields gracefully', () => {
      const requestWithoutOptionals: BidRequest = {
        ...sampleRequest,
        special_requirements: undefined,
        notes: undefined,
      };
      const prompt = buildUserPrompt(requestWithoutOptionals);
      expect(prompt).toContain('Special Requirements: None');
      expect(prompt).toContain('Additional Notes: None');
    });

    it('includes Alaska pricing context', () => {
      const prompt = buildUserPrompt(sampleRequest);
      expect(prompt).toContain('ALASKA CONSTRUCTION COST REFERENCE');
      expect(prompt).toContain('15-30%');
    });
  });
});
