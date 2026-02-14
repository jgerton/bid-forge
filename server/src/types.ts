// === Request Types ===

export interface BidRequest {
  bid_id?: string; // Generated upfront, used to track in logs
  project_type: string;
  project_description: string;
  project_location: string;
  square_footage: number;
  room_count: number;
  start_date: string;
  special_requirements?: string;
  notes?: string;
  contractor_name: string;
  contractor_license: string;
  contractor_phone: string;
  contractor_email: string;
  contractor_address: string;
  client_name: string;
  property_address: string;
  model_provider?: string;
}

// === Bid Document Types (AI Output) ===

export interface LineItem {
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total: number;
  notes?: string;
}

export interface CostSummary {
  subtotal_materials: number;
  subtotal_labor: number;
  subtotal_permits: number;
  contingency_percent: number;
  contingency_amount: number;
  total: number;
}

export interface PaymentMilestone {
  milestone: string;
  percent: number;
  amount: number;
  due: string;
}

export interface TimelinePhase {
  phase: string;
  duration_weeks: number;
  description: string;
  dependencies?: string;
}

export interface Warranty {
  workmanship_years: number;
  materials: string;
}

export interface BidDocument {
  bid_number: string;
  bid_date: string;
  valid_until: string;
  contractor: {
    company_name: string;
    license_number: string;
    phone: string;
    email: string;
    address: string;
  };
  client: {
    name: string;
    property_address: string;
  };
  project: {
    title: string;
    type: string;
    description: string;
    location: string;
    square_footage: number;
    estimated_start: string;
    estimated_completion: string;
    estimated_duration_weeks: number;
  };
  scope_of_work: string[];
  line_items: LineItem[];
  cost_summary: CostSummary;
  payment_schedule: PaymentMilestone[];
  timeline: TimelinePhase[];
  exclusions: string[];
  alaska_considerations: string[];
  terms_and_conditions: string[];
  warranty: Warranty;
  acceptance: {
    signature_line_client: boolean;
    signature_line_contractor: boolean;
    date_line: boolean;
  };
}

// === Response Types ===

export interface BidResponse {
  id: string;
  input: BidRequest;
  output: BidDocument;
  model_used: string;
  created_at: string;
}

// === Database Row ===

export interface BidRow {
  id: string;
  input_json: string;
  output_json: string;
  model_used: string;
  created_at: string;
}

// === API Usage & Logging ===

export interface UsageMetadata {
  input_tokens: number;
  output_tokens: number;
  total_tokens?: number;
}

export interface ApiCallLogRow {
  id: string;
  bid_id: string | null;
  model_provider: string;
  model_name: string;
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  cost_usd: number;
  latency_ms: number;
  success: number; // SQLite stores boolean as integer
  error_message: string | null;
  created_at: string;
}

export interface CostAnalyticsRow {
  period: string; // 'all_time', 'year_2026', 'month_2026_02'
  total_calls: number;
  total_tokens: number;
  total_cost_usd: number;
  success_count: number;
  error_count: number;
  avg_latency_ms: number;
  updated_at: string;
}
