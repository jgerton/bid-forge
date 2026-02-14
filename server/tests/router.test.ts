import { describe, it, expect } from 'vitest';
import { routeRequest, getModelForTier, getOpenAIModelForTier } from '../src/adapters/router.js';
import type { BidRequest } from '../src/types.js';

const baseBidRequest: BidRequest = {
  project_type: 'Kitchen Remodel',
  project_description: 'Basic kitchen remodel',
  project_location: 'Wasilla, AK',
  square_footage: 150,
  room_count: 1,
  start_date: '2026-05-01',
  contractor_name: 'Test Contractor',
  contractor_license: 'AK-12345',
  contractor_phone: '907-555-1234',
  contractor_email: 'test@example.com',
  contractor_address: '123 Main St',
  client_name: 'John Doe',
  property_address: '456 Elm St',
};

describe('Model Routing', () => {
  describe('routeRequest', () => {
    it('routes simple small bids to Haiku', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        square_footage: 200,
        room_count: 1,
      };
      expect(routeRequest(request)).toBe('haiku');
    });

    it('routes larger bids to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        square_footage: 800,
        room_count: 1,
      };
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes multi-room bids to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        square_footage: 300,
        room_count: 3,
      };
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes bids with special requirements to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        square_footage: 200,
        room_count: 1,
        special_requirements: 'ADA accessible modifications',
      };
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes larger bids with detailed notes to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        square_footage: 350,
        room_count: 1,
        notes: 'This is a very detailed bid with many considerations about the specific layout and materials needed for the project.',
      };
      // Medium size (+1) + Remodel in type (+1) + detailed notes (+1) = 3 complexity
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes larger additions to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        project_type: 'Home Addition',
        square_footage: 500,
        room_count: 1,
      };
      // Large size 500sqft (+2) + Addition (+1) = 3 complexity
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes large projects with special requirements to Sonnet', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        project_type: 'Kitchen Remodel',
        square_footage: 600,
        room_count: 1,
        special_requirements: 'Custom cabinet work',
      };
      // 600sqft (+2) + special_requirements (+2) = 4 complexity
      expect(routeRequest(request)).toBe('sonnet');
    });

    it('routes simple bath remodels to Haiku', () => {
      const request: BidRequest = {
        ...baseBidRequest,
        project_type: 'Bathroom',
        square_footage: 75,
        room_count: 1,
      };
      expect(routeRequest(request)).toBe('haiku');
    });
  });

  describe('getModelForTier', () => {
    it('returns Haiku model for haiku tier', () => {
      expect(getModelForTier('haiku')).toBe('claude-haiku-4-5-20251001');
    });

    it('returns Sonnet model for sonnet tier', () => {
      expect(getModelForTier('sonnet')).toBe('claude-sonnet-4-5-20250929');
    });
  });

  describe('getOpenAIModelForTier', () => {
    it('returns GPT-4o mini for haiku tier', () => {
      expect(getOpenAIModelForTier('haiku')).toBe('gpt-4o-mini');
    });

    it('returns GPT-4o for sonnet tier', () => {
      expect(getOpenAIModelForTier('sonnet')).toBe('gpt-4o');
    });
  });
});
