import type { Diamond } from "./demo-data";

export interface NivodaQueryParams {
  type?: "Natural" | "Lab-grown" | string;
  shape?: string;
  minCarat?: number;
  maxCarat?: number;
  minPrice?: number;
  maxPrice?: number;
  colour?: string;
  clarity?: string;
  cut?: string;
  lab?: string;
  sort?: string;
  limit?: number;
  offset?: number;
  hasImage?: boolean;
}

export interface NivodaSearchResult {
  source: "nivoda";
  environment: "staging" | "production";
  totalAvailable: number;
  diamonds: Diamond[];
  fetchedAt: string;
}

export interface NivodaStatusResult {
  connected: boolean;
  environment: "staging" | "production";
  endpoint: string;
  gemstonesEndpoint: string;
  gemstonesConnected: boolean;
  naturalCount: number;
  labGrownCount: number;
  markupPercent: number;
  usdToGbp: number;
  lastChecked: string;
  error?: string;
}

const DEFAULT_DIAMONDS_URL = "https://intg-customer-staging.nivodaapi.net/api/diamonds";
const DEFAULT_GEMSTONES_URL = "https://intg-customer-staging.nivodaapi.net/api/gemstones";
const DEFAULT_USERNAME = "testaccount@sample.com";
const DEFAULT_PASSWORD = "staging-nivoda-22";

function getConfig() {
  const apiUrl = (process.env.NIVODA_API_URL || DEFAULT_DIAMONDS_URL).trim();
  const gemstonesUrl = (process.env.NIVODA_GEMSTONES_URL || DEFAULT_GEMSTONES_URL).trim();
  const username = (process.env.NIVODA_USERNAME || DEFAULT_USERNAME).trim();
  const password = (process.env.NIVODA_PASSWORD || DEFAULT_PASSWORD).trim();
  const markupPercent = Number(process.env.NIVODA_MARKUP_PERCENT ?? 35);
  const usdToGbp = Number(process.env.NIVODA_USD_TO_GBP ?? 0.79);
  const environment: "staging" | "production" = apiUrl.includes("staging") ? "staging" : "production";

  return {
    apiUrl,
    gemstonesUrl,
    username,
    password,
    markupPercent: Number.isFinite(markupPercent) ? markupPercent : 35,
    usdToGbp: Number.isFinite(usdToGbp) ? usdToGbp : 0.79,
    environment,
  };
}

// In-memory JWT token cache (tokens last 24h; refresh after 20h)
const tokenCache: Record<string, { token: string; expiresAt: number }> = {};

// Short-lived in-memory query cache (60s) to keep storefront instant and respect rate limits
const queryCache = new Map<string, { data: NivodaSearchResult; expiresAt: number }>();

async function authenticate(endpoint: string, username: string, password: string): Promise<string> {
  const cacheKey = `${endpoint}::${username}`;
  const cached = tokenCache[cacheKey];
  if (cached && cached.expiresAt > Date.now()) {
    return cached.token;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query Auth($username: String!, $password: String!) {
        authenticate {
          username_and_password(username: $username, password: $password) {
            token
          }
        }
      }`,
      variables: { username, password },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Nivoda authentication failed with HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: { authenticate?: { username_and_password?: { token?: string } } };
    errors?: Array<{ message?: string }>;
  };
  const token: string | undefined = json?.data?.authenticate?.username_and_password?.token;
  if (!token) {
    const msg = json?.errors?.[0]?.message || "No JWT returned from Nivoda";
    throw new Error(`Nivoda auth error: ${msg}`);
  }

  tokenCache[cacheKey] = {
    token,
    expiresAt: Date.now() + 20 * 60 * 60 * 1000,
  };

  return token;
}

async function runNivodaQuery<T>(
  endpoint: string,
  buildQuery: (token: string) => { query: string; variables?: Record<string, unknown> }
): Promise<T> {
  const cfg = getConfig();
  const token = await authenticate(endpoint, cfg.username, cfg.password);
  const { query, variables } = buildQuery(token);

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Nivoda GraphQL HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: T;
    errors?: Array<{ message?: string }>;
  };
  if (json?.errors?.length && !json?.data) {
    // If token was rejected, clear cache once
    delete tokenCache[`${endpoint}::${cfg.username}`];
    throw new Error(json.errors[0].message || "Nivoda GraphQL error");
  }

  return json.data as T;
}

const SHAPE_TO_NIVODA: Record<string, string> = {
  round: "ROUND",
  oval: "OVAL",
  emerald: "EMERALD",
  pear: "PEAR",
  cushion: "CUSHION",
  princess: "PRINCESS",
  radiant: "RADIANT",
  asscher: "ASSCHER",
  marquise: "MARQUISE",
  heart: "HEART",
};

function normalizeShape(raw?: string | null): string {
  if (!raw) return "Round";
  const upper = raw.toUpperCase();
  if (upper.includes("ROUND")) return "Round";
  if (upper.includes("OVAL")) return "Oval";
  if (upper.includes("EMERALD")) return "Emerald";
  if (upper.includes("PEAR")) return "Pear";
  if (upper.includes("CUSHION")) return "Cushion";
  if (upper.includes("PRINCESS")) return "Princess";
  if (upper.includes("RADIANT")) return "Radiant";
  if (upper.includes("ASSCHER")) return "Asscher";
  if (upper.includes("MARQUISE")) return "Marquise";
  if (upper.includes("HEART")) return "Heart";
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function normalizeGrade(raw?: string | null): "Ideal" | "Excellent" | "Very Good" | "Good" {
  const v = (raw || "").toUpperCase();
  if (v === "ID" || v === "IDEAL") return "Ideal";
  if (v === "EX" || v === "EXCELLENT") return "Excellent";
  if (v === "VG" || v === "VERY GOOD") return "Very Good";
  return "Good";
}

function normalizeFluorescence(raw?: string | null): "None" | "Faint" | "Medium" | "Strong" {
  const v = (raw || "").toUpperCase();
  if (v === "NON" || v === "NONE" || v === "") return "None";
  if (v === "FNT" || v === "FAINT" || v === "SLT") return "Faint";
  if (v === "MED" || v === "MEDIUM") return "Medium";
  return "Strong";
}

function normalizeLab(raw?: string | null): "GIA" | "IGI" {
  const v = (raw || "").toUpperCase();
  return v === "IGI" ? "IGI" : "GIA";
}

function computeRetailGbp(nivodaPriceCents: number, usdToGbp: number, markupPercent: number): number {
  const wholesaleUsd = nivodaPriceCents / 100;
  const gbp = wholesaleUsd * usdToGbp * (1 + markupPercent / 100);
  // Round to nearest £10 for clean luxury pricing
  return Math.max(150, Math.round(gbp / 10) * 10);
}

interface RawNivodaItem {
  id: string;
  price: number;
  diamond: {
    id: string;
    availability?: string | null;
    image?: string | null;
    video?: string | null;
    v360?: { url?: string | null } | null;
    certificate?: {
      lab?: string | null;
      certNumber?: string | null;
      shape?: string | null;
      carats?: number | null;
      color?: string | null;
      clarity?: string | null;
      cut?: string | null;
      polish?: string | null;
      symmetry?: string | null;
      floInt?: string | null;
      depthPercentage?: string | number | null;
      table?: string | number | null;
      length?: string | number | null;
      width?: string | number | null;
      depth?: string | number | null;
      girdle?: string | null;
      culetSize?: string | null;
      pdfUrl?: string | null;
    } | null;
  };
}

function mapNivodaItemToDiamond(
  item: RawNivodaItem,
  isLabGrown: boolean,
  usdToGbp: number,
  markupPercent: number
): Diamond {
  const d = item.diamond;
  const cert = d.certificate || {};
  const length = cert.length ? Number(cert.length) : undefined;
  const width = cert.width ? Number(cert.width) : undefined;
  const depthMm = cert.depth ? Number(cert.depth) : undefined;
  const measurements =
    length && width && depthMm
      ? `${length.toFixed(2)} × ${width.toFixed(2)} × ${depthMm.toFixed(2)} mm`
      : undefined;
  const ratio = length && width && width > 0 ? Number((length / width).toFixed(2)) : undefined;

  const videoUrl = d.v360?.url || d.video || null;
  const proxiedImage = d.image
    ? `/api/diamonds/image?url=${encodeURIComponent(d.image)}`
    : null;

  return {
    id: `NIV-${d.id}`,
    nivodaOfferId: item.id,
    type: isLabGrown ? "Lab-grown" : "Natural",
    shape: normalizeShape(cert.shape),
    carat: Number(cert.carats || 1.0),
    colour: (cert.color || "G").toUpperCase().slice(0, 2),
    clarity: (cert.clarity || "VS1").toUpperCase(),
    cut: normalizeGrade(cert.cut),
    certificate: normalizeLab(cert.lab),
    reportNumber: cert.certNumber || undefined,
    price: computeRetailGbp(item.price || 150000, usdToGbp, markupPercent),
    polish: normalizeGrade(cert.polish) === "Ideal" ? "Excellent" : (normalizeGrade(cert.polish) as "Excellent" | "Very Good" | "Good"),
    symmetry: normalizeGrade(cert.symmetry) === "Ideal" ? "Excellent" : (normalizeGrade(cert.symmetry) as "Excellent" | "Very Good" | "Good"),
    fluorescence: normalizeFluorescence(cert.floInt),
    depth: cert.depthPercentage ? Number(cert.depthPercentage) : undefined,
    table: cert.table ? Number(cert.table) : undefined,
    measurements,
    ratio,
    culet: cert.culetSize || "None",
    girdle: cert.girdle || "Medium",
    status: d.availability === "AVAILABLE" ? "available" : "reserved",
    availability: d.availability || "AVAILABLE",
    image: proxiedImage,
    video: videoUrl,
    certificateUrl: cert.pdfUrl || null,
    source: "nivoda",
  };
}

function buildFilterBlock(params: NivodaQueryParams, usdToGbp: number, markupPercent: number): string {
  const isLab = typeof params.type === "string" && params.type.toLowerCase().includes("lab");
  const parts: string[] = [`labgrown: ${isLab ? "true" : "false"}`];

  if (params.shape && params.shape.toLowerCase() !== "all") {
    const mapped = SHAPE_TO_NIVODA[params.shape.toLowerCase()];
    if (mapped) {
      parts.push(`shapes: ["${mapped}"]`);
    }
  }

  const minC = params.minCarat ?? 0.3;
  const maxC = params.maxCarat ?? 5.0;
  parts.push(`sizes: { from: ${minC}, to: ${maxC} }`);

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    // Convert GBP retail bounds back to Nivoda wholesale cents
    const factor = usdToGbp * (1 + markupPercent / 100);
    const fromCents = Math.max(100, Math.floor(((params.minPrice ?? 250) / factor) * 100));
    const toCents = Math.ceil(((params.maxPrice ?? 50000) / factor) * 100);
    parts.push(`dollar_value: { from: ${fromCents}, to: ${toCents} }`);
  }

  // Default to gem-grade colours (D-J) and eye-clean clarities (FL-SI2) so junk industrial stones never appear
  const validColours = ["D", "E", "F", "G", "H", "I", "J"];
  if (params.colour && params.colour.toLowerCase() !== "all") {
    const requested = params.colour
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter((c) => validColours.includes(c));
    if (requested.length > 0) parts.push(`color: [${requested.join(", ")}]`);
    else parts.push(`color: [${validColours.join(", ")}]`);
  } else {
    parts.push(`color: [${validColours.join(", ")}]`);
  }

  const validClarities = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
  if (params.clarity && params.clarity.toLowerCase() !== "all") {
    const requested = params.clarity
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter((c) => validClarities.includes(c));
    if (requested.length > 0) parts.push(`clarity: [${requested.join(", ")}]`);
    else parts.push(`clarity: [${validClarities.join(", ")}]`);
  } else {
    parts.push(`clarity: [${validClarities.join(", ")}]`);
  }

  if (params.cut && params.cut.toLowerCase() !== "all") {
    const cutMap: Record<string, string> = {
      ideal: "ID",
      excellent: "EX",
      "very good": "VG",
      good: "GD",
    };
    const requested = params.cut
      .split(",")
      .map((c) => cutMap[c.trim().toLowerCase()])
      .filter(Boolean);
    if (requested.length > 0) parts.push(`cut: [${requested.join(", ")}]`);
  }

  if (params.lab && params.lab.toLowerCase() !== "all") {
    const labUpper = params.lab.toUpperCase();
    if (labUpper === "GIA" || labUpper === "IGI") {
      parts.push(`certificate_lab: [${labUpper}]`);
    }
  } else {
    parts.push(`certificate_lab: [GIA, IGI]`);
  }

  // Always request photographed diamonds by default so cards show real Nivoda imagery
  if (params.hasImage !== false) {
    parts.push(`has_image: true`);
  }

  return `{ ${parts.join(", ")} }`;
}

function buildOrderBlock(sort?: string): string {
  switch (sort) {
    case "price-desc":
      return `{ type: price, direction: DESC }`;
    case "carat-asc":
      return `{ type: size, direction: ASC }`;
    case "carat-desc":
      return `{ type: size, direction: DESC }`;
    case "price-asc":
    default:
      return `{ type: price, direction: ASC }`;
  }
}

export async function fetchNivodaDiamonds(params: NivodaQueryParams = {}): Promise<NivodaSearchResult> {
  const cfg = getConfig();
  const limit = Math.min(Math.max(params.limit ?? 30, 1), 50);
  const offset = Math.max(params.offset ?? 0, 0);
  const isLab = typeof params.type === "string" && params.type.toLowerCase().includes("lab");

  const cacheKey = JSON.stringify({ ...params, limit, offset, env: cfg.environment });
  const hit = queryCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data;
  }

  const filterBlock = buildFilterBlock(params, cfg.usdToGbp, cfg.markupPercent);
  const orderBlock = buildOrderBlock(params.sort);

  const data = await runNivodaQuery<{
    as: {
      diamonds_by_query_count: number;
      diamonds_by_query: {
        total_count: number;
        items: RawNivodaItem[];
      };
    };
  }>(cfg.apiUrl, (token) => ({
    query: `{
      as(token: "${token}") {
        diamonds_by_query_count(query: ${filterBlock})
        diamonds_by_query(
          query: ${filterBlock},
          limit: ${limit},
          offset: ${offset},
          order: ${orderBlock}
        ) {
          total_count
          items {
            id
            price
            diamond {
              id
              availability
              image
              video
              v360 { url }
              certificate {
                lab
                certNumber
                shape
                carats
                color
                clarity
                cut
                polish
                symmetry
                floInt
                depthPercentage
                table
                length
                width
                depth
                girdle
                culetSize
                pdfUrl
              }
            }
          }
        }
      }
    }`,
  }));

  const rawItems = data?.as?.diamonds_by_query?.items || [];
  let mapped = rawItems.map((item) =>
    mapNivodaItemToDiamond(item, isLab, cfg.usdToGbp, cfg.markupPercent)
  );

  // Apply fine-grained client-compatible filters if specified
  if (params.colour && params.colour !== "All") {
    mapped = mapped.filter((d) => d.colour.toUpperCase() === params.colour!.toUpperCase());
  }
  if (params.clarity && params.clarity !== "All") {
    mapped = mapped.filter((d) => d.clarity.toUpperCase() === params.clarity!.toUpperCase());
  }
  if (params.cut && params.cut !== "All") {
    mapped = mapped.filter((d) => d.cut.toLowerCase() === params.cut!.toLowerCase());
  }

  const result: NivodaSearchResult = {
    source: "nivoda",
    environment: cfg.environment,
    totalAvailable: data?.as?.diamonds_by_query_count ?? mapped.length,
    diamonds: mapped,
    fetchedAt: new Date().toISOString(),
  };

  queryCache.set(cacheKey, { data: result, expiresAt: Date.now() + 60 * 1000 });
  return result;
}

export async function fetchNivodaDiamondById(id: string): Promise<Diamond | null> {
  const cfg = getConfig();
  const cleanId = id.replace(/^NIV-/, "").replace(/^DIAMOND\//, "");

  try {
    const data = await runNivodaQuery<{
      as: {
        get_diamond_by_id?: {
          id: string;
          price: number;
          diamond: RawNivodaItem["diamond"] & {
            certificate?: RawNivodaItem["diamond"]["certificate"] & { labgrown?: boolean };
          };
        } | null;
      };
    }>(cfg.apiUrl, (token) => ({
      query: `{
        as(token: "${token}") {
          get_diamond_by_id(diamond_id: "${cleanId}") {
            id
            price
            diamond {
              id
              availability
              image
              video
              v360 { url }
              certificate {
                lab
                certNumber
                shape
                carats
                color
                clarity
                cut
                polish
                symmetry
                floInt
                depthPercentage
                table
                length
                width
                depth
                girdle
                culetSize
                pdfUrl
                labgrown
              }
            }
          }
        }
      }`,
    }));

    const item = data?.as?.get_diamond_by_id;
    if (!item?.diamond) return null;

    return mapNivodaItemToDiamond(
      item,
      Boolean(item.diamond.certificate?.labgrown),
      cfg.usdToGbp,
      cfg.markupPercent
    );
  } catch (err) {
    console.warn("Nivoda get_diamond_by_id error:", err);
    return null;
  }
}

export async function getNivodaStatus(): Promise<NivodaStatusResult> {
  const cfg = getConfig();
  try {
    const [counts, gemOk] = await Promise.all([
      runNivodaQuery<{
        as: {
          naturalCount: number;
          labCount: number;
        };
      }>(cfg.apiUrl, (token) => ({
        query: `{
          as(token: "${token}") {
            naturalCount: diamonds_by_query_count(query: { labgrown: false, certificate_lab: [GIA, IGI] })
            labCount: diamonds_by_query_count(query: { labgrown: true, certificate_lab: [GIA, IGI] })
          }
        }`,
      })),
      authenticate(cfg.gemstonesUrl, cfg.username, cfg.password)
        .then(() => true)
        .catch(() => false),
    ]);

    return {
      connected: true,
      environment: cfg.environment,
      endpoint: cfg.apiUrl,
      gemstonesEndpoint: cfg.gemstonesUrl,
      gemstonesConnected: gemOk,
      naturalCount: counts?.as?.naturalCount ?? 0,
      labGrownCount: counts?.as?.labCount ?? 0,
      markupPercent: cfg.markupPercent,
      usdToGbp: cfg.usdToGbp,
      lastChecked: new Date().toISOString(),
    };
  } catch (err: unknown) {
    return {
      connected: false,
      environment: cfg.environment,
      endpoint: cfg.apiUrl,
      gemstonesEndpoint: cfg.gemstonesUrl,
      gemstonesConnected: false,
      naturalCount: 0,
      labGrownCount: 0,
      markupPercent: cfg.markupPercent,
      usdToGbp: cfg.usdToGbp,
      lastChecked: new Date().toISOString(),
      error: err instanceof Error ? err.message : "Failed to reach Nivoda API",
    };
  }
}
