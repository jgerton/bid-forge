import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { createDb, insertBid, getBidById } from '../src/db.js';
import type { BidRequest, BidDocument } from '../src/types.js';

const TEST_DB_PATH = ':memory:';

const sampleInput: BidRequest = {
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

const sampleOutput: BidDocument = {
  bid_number: 'BF-2026-0001',
  bid_date: '2026-02-14',
  valid_until: '2026-03-16',
  contractor: {
    company_name: 'Test Contractor LLC',
    license_number: 'AK-12345',
    phone: '907-555-1234',
    email: 'test@example.com',
    address: '123 Main St, Wasilla, AK 99654',
  },
  client: {
    name: 'John Doe',
    property_address: '456 Elm St, Wasilla, AK 99654',
  },
  project: {
    title: 'Kitchen Remodel — 456 Elm St, Wasilla',
    type: 'Kitchen Remodel',
    description: 'Full kitchen remodel including new cabinetry, countertops, and flooring.',
    location: 'Wasilla, AK',
    square_footage: 200,
    estimated_start: '2026-05-01',
    estimated_completion: '2026-07-15',
    estimated_duration_weeks: 10,
  },
  scope_of_work: [
    'Remove existing cabinetry and countertops',
    'Install new custom cabinets',
    'Install quartz countertops',
  ],
  line_items: [
    {
      category: 'Demolition',
      description: 'Remove existing kitchen cabinets, countertops, and flooring',
      quantity: 1,
      unit: 'lot',
      unit_cost: 2500,
      total: 2500,
    },
    {
      category: 'Cabinetry',
      description: 'Supply and install semi-custom kitchen cabinets',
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
    { milestone: 'Materials', percent: 30, amount: 4884, due: 'When materials ordered' },
  ],
  timeline: [
    { phase: 'Demolition', duration_weeks: 1, description: 'Remove existing fixtures' },
    { phase: 'Installation', duration_weeks: 6, description: 'Install cabinets and counters' },
  ],
  exclusions: ['Appliance purchase', 'Structural modifications'],
  alaska_considerations: [
    'Material lead times 2-4 weeks from Pacific NW suppliers',
    'Project scheduled for summer building season',
  ],
  terms_and_conditions: [
    'This bid is valid for 30 days from the date of issue.',
    'Changes to scope require written change order.',
  ],
  warranty: {
    workmanship_years: 1,
    materials: 'Per manufacturer warranty',
  },
  acceptance: {
    signature_line_client: true,
    signature_line_contractor: true,
    date_line: true,
  },
};

describe('Database', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createDb(TEST_DB_PATH);
  });

  afterEach(() => {
    db.close();
  });

  it('creates bids table on init', () => {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='bids'")
      .all();
    expect(tables).toHaveLength(1);
  });

  it('inserts a bid and retrieves it by id', () => {
    const result = insertBid(db, sampleInput, sampleOutput, 'mock');
    expect(result.id).toBeDefined();
    expect(result.model_used).toBe('mock');
    expect(result.output.bid_number).toBe('BF-2026-0001');

    const retrieved = getBidById(db, result.id);
    expect(retrieved).not.toBeNull();
    expect(retrieved!.id).toBe(result.id);
    expect(retrieved!.input.project_type).toBe('Kitchen Remodel');
    expect(retrieved!.output.line_items).toHaveLength(2);
  });

  it('returns null for non-existent bid id', () => {
    const result = getBidById(db, 'non-existent-id');
    expect(result).toBeNull();
  });
});
