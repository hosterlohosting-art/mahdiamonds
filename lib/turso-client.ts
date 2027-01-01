// Zero-dependency Turso (libSQL) HTTP Pipeline client.
// Safe for Node 22/25, Docker Alpine, Coolify, and serverless runtimes without native binaries.

type TursoArg =
  | { type: "text"; value: string }
  | { type: "integer"; value: string }
  | { type: "float"; value: number }
  | { type: "null" };

export type SqlParam = string | number | boolean | null | undefined;

export type TursoRow = Record<string, string | number | null>;

function getTursoConfig(): { endpoint: string; token: string } | null {
  const rawUrl = (process.env.TURSO_DATABASE_URL || "").trim();
  const token = (process.env.TURSO_AUTH_TOKEN || "").trim();
  if (!rawUrl || !token) return null;

  const httpUrl = rawUrl
    .replace(/^libsql:\/\//i, "https://")
    .replace(/\/+$/, "");

  return {
    endpoint: `${httpUrl}/v2/pipeline`,
    token,
  };
}

export function isTursoEnabled(): boolean {
  return getTursoConfig() !== null;
}

function encodeArg(val: SqlParam): TursoArg {
  if (val === null || val === undefined) return { type: "null" };
  if (typeof val === "boolean") return { type: "integer", value: val ? "1" : "0" };
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return { type: "null" };
    if (Number.isInteger(val)) return { type: "integer", value: String(val) };
    return { type: "float", value: val };
  }
  return { type: "text", value: String(val) };
}

function decodeCell(cell: { type?: string; value?: unknown } | null | undefined): string | number | null {
  if (!cell || cell.type === "null") return null;
  if (cell.type === "integer") return Number(cell.value);
  if (cell.type === "float") return Number(cell.value);
  return cell.value !== undefined && cell.value !== null ? String(cell.value) : null;
}

interface PipelineResponse {
  results?: Array<{
    type: "ok" | "error";
    error?: { message?: string; code?: string };
    response?: {
      type?: string;
      result?: {
        cols?: Array<{ name: string }>;
        rows?: Array<Array<{ type?: string; value?: unknown }>>;
        affected_row_count?: number;
      };
    };
  }>;
}

export async function tursoBatch(
  statements: Array<{ sql: string; args?: SqlParam[] }>
): Promise<Array<{ rows: TursoRow[]; affectedRowCount: number }>> {
  const cfg = getTursoConfig();
  if (!cfg) {
    throw new Error("Turso is not configured (missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN).");
  }

  const requests: unknown[] = statements.map((s) => ({
    type: "execute",
    stmt: {
      sql: s.sql,
      args: (s.args || []).map(encodeArg),
    },
  }));
  requests.push({ type: "close" });

  const res = await fetch(cfg.endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ requests }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Turso HTTP ${res.status}: ${body.slice(0, 200)}`);
  }

  const json = (await res.json()) as PipelineResponse;
  const results = json.results || [];
  const out: Array<{ rows: TursoRow[]; affectedRowCount: number }> = [];

  for (let i = 0; i < statements.length; i++) {
    const entry = results[i];
    if (!entry || entry.type === "error") {
      throw new Error(`Turso SQL error: ${entry?.error?.message || "Unknown error"}`);
    }
    const result = entry.response?.result;
    const cols = result?.cols || [];
    const rawRows = result?.rows || [];
    const rows: TursoRow[] = rawRows.map((raw) => {
      const obj: TursoRow = {};
      cols.forEach((col, cIdx) => {
        obj[col.name] = decodeCell(raw[cIdx]);
      });
      return obj;
    });
    out.push({
      rows,
      affectedRowCount: result?.affected_row_count ?? 0,
    });
  }

  return out;
}

export async function tursoQuery<T extends TursoRow = TursoRow>(
  sql: string,
  args?: SqlParam[]
): Promise<T[]> {
  const [res] = await tursoBatch([{ sql, args }]);
  return (res?.rows || []) as T[];
}

export async function tursoExec(sql: string, args?: SqlParam[]): Promise<number> {
  const [res] = await tursoBatch([{ sql, args }]);
  return res?.affectedRowCount ?? 0;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, sku TEXT, name TEXT NOT NULL, category TEXT NOT NULL, style TEXT NOT NULL, collection TEXT, metal TEXT NOT NULL, price REAL NOT NULL, stock_qty INTEGER NOT NULL DEFAULT 5, status TEXT NOT NULL DEFAULT 'Active', quickship INTEGER NOT NULL DEFAULT 0, badge TEXT, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS diamonds (id TEXT PRIMARY KEY, type TEXT NOT NULL, shape TEXT NOT NULL, carat REAL NOT NULL, colour TEXT NOT NULL, clarity TEXT NOT NULL, cut TEXT NOT NULL, price REAL NOT NULL, status TEXT NOT NULL DEFAULT 'available', reserved_until TEXT, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, order_number TEXT NOT NULL UNIQUE, client_email TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed', total REAL NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS appointments (id TEXT PRIMARY KEY, date TEXT NOT NULL, time_slot TEXT NOT NULL, salon TEXT, service_category TEXT, service_name TEXT, duration_minutes INTEGER DEFAULT 60, status TEXT NOT NULL DEFAULT 'confirmed', data_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, enquiry_ref TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'received', data_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vault_items (id TEXT PRIMARY KEY, share_id TEXT NOT NULL UNIQUE, client_email TEXT NOT NULL, data_json TEXT NOT NULL, saved_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS bespoke_commissions (id TEXT PRIMARY KEY, commission_ref TEXT NOT NULL UNIQUE, client_email TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS promo_codes (code TEXT PRIMARY KEY, type TEXT NOT NULL, value REAL NOT NULL DEFAULT 0, min_spend REAL NOT NULL DEFAULT 0, description TEXT NOT NULL, gift_label TEXT, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS newsletter_subscribers (email TEXT PRIMARY KEY, subscribed_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS webhook_events (event_id TEXT PRIMARY KEY, processed_at TEXT NOT NULL)`,
];

let schemaEnsured = false;

export async function ensureTursoSchema(): Promise<void> {
  if (schemaEnsured || !isTursoEnabled()) return;
  await tursoBatch(SCHEMA_STATEMENTS.map((sql) => ({ sql })));
  schemaEnsured = true;
}
