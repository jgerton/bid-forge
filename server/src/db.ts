import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type {
  BidRequest,
  BidDocument,
  BidRow,
  BidResponse,
  UsageMetadata,
  ApiCallLogRow,
  CostAnalyticsRow,
} from './types.js';

const DB_PATH = process.env.DB_PATH || './data/bidforge.db';

let db: Database.Database | null = null;

export function getDb(dbPath?: string): Database.Database {
  if (db) return db;
  const resolvedPath = dbPath || DB_PATH;
  db = new Database(resolvedPath);
  db.pragma('journal_mode = WAL');
  initDb(db);
  return db;
}

export function createDb(dbPath: string): Database.Database {
  const instance = new Database(dbPath);
  instance.pragma('journal_mode = WAL');
  initDb(instance);
  return instance;
}

function initDb(instance: Database.Database): void {
  instance.exec(`
    CREATE TABLE IF NOT EXISTS bids (
      id TEXT PRIMARY KEY,
      input_json TEXT NOT NULL,
      output_json TEXT NOT NULL,
      model_used TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  instance.exec(`
    CREATE TABLE IF NOT EXISTS api_call_logs (
      id TEXT PRIMARY KEY,
      bid_id TEXT,
      model_provider TEXT NOT NULL,
      model_name TEXT NOT NULL,
      input_tokens INTEGER,
      output_tokens INTEGER,
      total_tokens INTEGER,
      cost_usd REAL NOT NULL,
      latency_ms INTEGER NOT NULL,
      success BOOLEAN NOT NULL DEFAULT 1,
      error_message TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY(bid_id) REFERENCES bids(id) ON DELETE CASCADE
    )
  `);

  instance.exec(`
    CREATE TABLE IF NOT EXISTS cost_analytics (
      period TEXT PRIMARY KEY,
      total_calls INTEGER NOT NULL,
      total_tokens INTEGER NOT NULL,
      total_cost_usd REAL NOT NULL,
      success_count INTEGER NOT NULL,
      error_count INTEGER NOT NULL,
      avg_latency_ms REAL NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

export function insertBid(
  instance: Database.Database,
  input: BidRequest,
  output: BidDocument,
  modelUsed: string
): BidResponse {
  const id = input.bid_id || uuidv4();
  const createdAt = new Date().toISOString();
  const stmt = instance.prepare(
    'INSERT INTO bids (id, input_json, output_json, model_used, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  stmt.run(id, JSON.stringify(input), JSON.stringify(output), modelUsed, createdAt);
  return {
    id,
    input,
    output,
    model_used: modelUsed,
    created_at: createdAt,
  };
}

export function getBidById(instance: Database.Database, id: string): BidResponse | null {
  const stmt = instance.prepare('SELECT * FROM bids WHERE id = ?');
  const row = stmt.get(id) as BidRow | undefined;
  if (!row) return null;
  return {
    id: row.id,
    input: JSON.parse(row.input_json) as BidRequest,
    output: JSON.parse(row.output_json) as BidDocument,
    model_used: row.model_used,
    created_at: row.created_at,
  };
}

export function listBids(instance: Database.Database): BidResponse[] {
  const stmt = instance.prepare('SELECT * FROM bids ORDER BY created_at DESC');
  const rows = stmt.all() as BidRow[];
  return rows.map((row) => ({
    id: row.id,
    input: JSON.parse(row.input_json) as BidRequest,
    output: JSON.parse(row.output_json) as BidDocument,
    model_used: row.model_used,
    created_at: row.created_at,
  }));
}

export function updateBidOutput(
  instance: Database.Database,
  id: string,
  output: BidDocument
): BidResponse | null {
  const existing = getBidById(instance, id);
  if (!existing) return null;

  const stmt = instance.prepare('UPDATE bids SET output_json = ? WHERE id = ?');
  stmt.run(JSON.stringify(output), id);

  return { ...existing, output };
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// === API Call Logging ===

export interface LogApiCallParams {
  bid_id?: string;
  model_provider: string;
  model_name: string;
  usage: UsageMetadata | null;
  latency_ms: number;
  success: boolean;
  error_message?: string;
}

export function logApiCall(instance: Database.Database, params: LogApiCallParams): void {
  const cost = calculateCost(params.model_provider, params.model_name, params.usage);

  const stmt = instance.prepare(`
    INSERT INTO api_call_logs (
      id, bid_id, model_provider, model_name,
      input_tokens, output_tokens, total_tokens,
      cost_usd, latency_ms, success, error_message, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    uuidv4(),
    params.bid_id || null,
    params.model_provider,
    params.model_name,
    params.usage?.input_tokens || null,
    params.usage?.output_tokens || null,
    params.usage?.total_tokens || null,
    cost,
    params.latency_ms,
    params.success ? 1 : 0,
    params.error_message || null,
    new Date().toISOString()
  );

  // Update analytics
  updateCostAnalytics(instance, cost, params.latency_ms, params.success);
}

// === Cost Calculation ===

const TOKEN_COSTS = {
  anthropic: {
    'claude-sonnet-4-5-20250929': { input: 0.003, output: 0.015 },
    'claude-haiku-4-5-20251001': { input: 0.00008, output: 0.0004 },
  },
  openai: {
    'gpt-4o': { input: 0.003, output: 0.012 },
    'gpt-4o-mini': { input: 0.00015, output: 0.0006 },
  },
  mock: {
    'mock': { input: 0, output: 0 },
  },
};

function calculateCost(
  provider: string,
  model: string,
  usage: UsageMetadata | null
): number {
  if (!usage || !usage.input_tokens || !usage.output_tokens) return 0;

  const rates = (TOKEN_COSTS as any)[provider]?.[model];
  if (!rates) return 0;

  return (
    (usage.input_tokens * rates.input + usage.output_tokens * rates.output) /
    1_000_000
  );
}

// === Cost Analytics ===

function updateCostAnalytics(
  instance: Database.Database,
  cost: number,
  latency_ms: number,
  success: boolean
): void {
  const now = new Date();
  const yearMonth = now.toISOString().slice(0, 7); // 2026-02
  const period = now.getFullYear().toString(); // 2026

  const periods = ['all_time', `year_${period}`, `month_${yearMonth}`];

  for (const p of periods) {
    const existing = instance
      .prepare('SELECT * FROM cost_analytics WHERE period = ?')
      .get(p) as CostAnalyticsRow | undefined;

    if (!existing) {
      // First entry for this period
      const stmt = instance.prepare(`
        INSERT INTO cost_analytics (
          period, total_calls, total_tokens, total_cost_usd,
          success_count, error_count, avg_latency_ms, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        p,
        1,
        0, // tokens unknown for first call
        cost,
        success ? 1 : 0,
        success ? 0 : 1,
        latency_ms,
        now.toISOString()
      );
    } else {
      // Update existing
      const newTotalCalls = existing.total_calls + 1;
      const newSuccessCount = existing.success_count + (success ? 1 : 0);
      const newErrorCount = existing.error_count + (success ? 0 : 1);
      const newTotalCost = existing.total_cost_usd + cost;
      const newAvgLatency =
        (existing.avg_latency_ms * existing.total_calls + latency_ms) /
        newTotalCalls;

      const stmt = instance.prepare(`
        UPDATE cost_analytics SET
          total_calls = ?,
          total_cost_usd = ?,
          success_count = ?,
          error_count = ?,
          avg_latency_ms = ?,
          updated_at = ?
        WHERE period = ?
      `);

      stmt.run(
        newTotalCalls,
        newTotalCost,
        newSuccessCount,
        newErrorCount,
        newAvgLatency,
        now.toISOString(),
        p
      );
    }
  }
}
