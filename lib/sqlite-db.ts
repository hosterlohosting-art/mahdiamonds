import fs from "node:fs";
import path from "node:path";

// Lightweight wrapper around Node's built-in node:sqlite (Node 22.5+ / 25+)
// Automatically creates data/mah-maison.db and initializes all tables on first use.

type SqliteStatement = {
  run: (...params: unknown[]) => { changes: number; lastInsertRowid: number | bigint };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
};

type SqliteDatabase = {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
};

const globalForDb = globalThis as unknown as {
  __mahSqliteDb?: SqliteDatabase | null;
  __mahSqliteInitialized?: boolean;
};

export function getSqliteDb(): SqliteDatabase | null {
  if (globalForDb.__mahSqliteInitialized) {
    return globalForDb.__mahSqliteDb ?? null;
  }
  globalForDb.__mahSqliteInitialized = true;

  try {
    // Use Node's native getBuiltinModule (Node 22.3+/25+) so Next.js Turbopack never rewrites node:sqlite
    const proc = process as unknown as {
      getBuiltinModule?: (id: string) => { DatabaseSync: new (filename: string) => SqliteDatabase } | undefined;
    };
    const sqlite = proc.getBuiltinModule?.("node:sqlite");
    if (!sqlite?.DatabaseSync) {
      throw new Error("node:sqlite builtin module is unavailable in this runtime.");
    }

    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const dbPath = path.join(dataDir, "mah-maison.db");
    const db = new sqlite.DatabaseSync(dbPath);

    db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        sku TEXT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        style TEXT NOT NULL,
        collection TEXT,
        metal TEXT NOT NULL,
        price REAL NOT NULL,
        stock_qty INTEGER NOT NULL DEFAULT 5,
        status TEXT NOT NULL DEFAULT 'Active',
        quickship INTEGER NOT NULL DEFAULT 0,
        badge TEXT,
        data_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS diamonds (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        shape TEXT NOT NULL,
        carat REAL NOT NULL,
        colour TEXT NOT NULL,
        clarity TEXT NOT NULL,
        cut TEXT NOT NULL,
        price REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'available',
        reserved_until TEXT,
        data_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        order_number TEXT NOT NULL UNIQUE,
        client_email TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'confirmed',
        total REAL NOT NULL,
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS appointments (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        salon TEXT,
        service_category TEXT,
        service_name TEXT,
        duration_minutes INTEGER DEFAULT 60,
        status TEXT NOT NULL DEFAULT 'confirmed',
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY,
        enquiry_ref TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'received',
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vault_items (
        id TEXT PRIMARY KEY,
        share_id TEXT NOT NULL UNIQUE,
        client_email TEXT NOT NULL,
        data_json TEXT NOT NULL,
        saved_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bespoke_commissions (
        id TEXT PRIMARY KEY,
        commission_ref TEXT NOT NULL UNIQUE,
        client_email TEXT NOT NULL,
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS promo_codes (
        code TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        value REAL NOT NULL DEFAULT 0,
        min_spend REAL NOT NULL DEFAULT 0,
        description TEXT NOT NULL,
        gift_label TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        email TEXT PRIMARY KEY,
        subscribed_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS webhook_events (
        event_id TEXT PRIMARY KEY,
        processed_at TEXT NOT NULL
      );
    `);

    globalForDb.__mahSqliteDb = db;
    return db;
  } catch (err) {
    console.warn("[MAH DB] Falling back to in-memory runtime store:", err);
    globalForDb.__mahSqliteDb = null;
    return null;
  }
}
