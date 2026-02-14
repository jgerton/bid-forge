import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { BidRequest, BidDocument, BidRow, BidResponse } from './types.js';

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
}

export function insertBid(
  instance: Database.Database,
  input: BidRequest,
  output: BidDocument,
  modelUsed: string
): BidResponse {
  const id = uuidv4();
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
