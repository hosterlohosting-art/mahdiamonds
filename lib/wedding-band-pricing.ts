/**
 * MAH Diamonds London — Wedding Band Pricing & Weight Calculation Engine
 *
 * Implements the 26,325-row pricing matrix:
 *   3 Profiles × 5 Metals × 45 UK Finger Sizes (D–Z) × 13 Widths (2–8 mm) × 3 Depths (1.4 / 1.8 / 2.2 mm)
 *
 * CONFIDENTIALITY RULE:
 *   - Storefront components MUST only display `getPublicWeddingBandQuote(...)` (weight, dimensions, retailGbp).
 *   - Internal cost, metal/labour rates, and markup breakdown (`calculateConfidentialBandQuote`)
 *     are strictly restricted to the passcode-protected Admin Portal.
 */

export type BandProfile = "Traditional Court" | "D-Shape" | "Flat Court";

export type BandMetal =
  | "9ct Gold"
  | "14ct Gold"
  | "18ct Gold"
  | "Platinum 950"
  | "Palladium 950";

export type BandDepthCategory = "Light" | "Medium" | "Heavy";

export interface BandDepthOption {
  category: BandDepthCategory;
  depthMm: number;
  label: string;
}

export const BAND_PROFILES: {
  name: BandProfile;
  crossSectionFactor: number;
  description: string;
}[] = [
  {
    name: "Traditional Court",
    crossSectionFactor: 1.0,
    description: "Softly curved inside and out for timeless ergonomic comfort.",
  },
  {
    name: "D-Shape",
    crossSectionFactor: 0.92,
    description: "Classic domed exterior with a flat interior silhouette.",
  },
  {
    name: "Flat Court",
    crossSectionFactor: 1.06,
    description: "Architectural flat exterior paired with a rounded comfort-fit interior.",
  },
];

export interface BandMetalSpec {
  name: BandMetal;
  code: string;
  densityRatioTo9ct: number;
  defaultMetalGbpPerG: number;
  labourGbpPerG: number;
  displayLabel: string;
  hexBase: string;
  hexHighlight: string;
}

export const BAND_METALS: BandMetalSpec[] = [
  {
    name: "9ct Gold",
    code: "9G",
    densityRatioTo9ct: 1.0,
    defaultMetalGbpPerG: 36.7,
    labourGbpPerG: 30.0,
    displayLabel: "9ct Gold (Yellow / White / Rose)",
    hexBase: "#D4AF37",
    hexHighlight: "#F2D675",
  },
  {
    name: "14ct Gold",
    code: "14G",
    densityRatioTo9ct: 1.1677,
    defaultMetalGbpPerG: 57.26,
    labourGbpPerG: 38.0,
    displayLabel: "14ct Gold (Yellow / White / Rose)",
    hexBase: "#D4AF37",
    hexHighlight: "#F2D675",
  },
  {
    name: "18ct Gold",
    code: "18G",
    densityRatioTo9ct: 1.3716,
    defaultMetalGbpPerG: 73.41,
    labourGbpPerG: 50.0,
    displayLabel: "18ct Gold (Yellow / White / Rose)",
    hexBase: "#D4AF37",
    hexHighlight: "#F2D675",
  },
  {
    name: "Platinum 950",
    code: "PT",
    densityRatioTo9ct: 1.8318,
    defaultMetalGbpPerG: 34.74,
    labourGbpPerG: 40.0,
    displayLabel: "Platinum 950",
    hexBase: "#D9DDE0",
    hexHighlight: "#F4F6F8",
  },
  {
    name: "Palladium 950",
    code: "PD",
    densityRatioTo9ct: 1.073,
    defaultMetalGbpPerG: 29.5,
    labourGbpPerG: 36.0,
    displayLabel: "Palladium 950",
    hexBase: "#CFD4D8",
    hexHighlight: "#ECEFF2",
  },
];

export const BAND_DEPTH_OPTIONS: BandDepthOption[] = [
  { category: "Light", depthMm: 1.4, label: "Light — 1.4 mm" },
  { category: "Medium", depthMm: 1.8, label: "Medium — 1.8 mm" },
  { category: "Heavy", depthMm: 2.2, label: "Heavy — 2.2 mm" },
];

export const BAND_WIDTHS_MM: number[] = [
  2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8,
];

const UK_LETTERS = [
  "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
];

/** All 45 UK finger sizes from D through Z (including half sizes) */
export const UK_FINGER_SIZES: string[] = (() => {
  const sizes: string[] = [];
  for (let i = 0; i < UK_LETTERS.length; i++) {
    sizes.push(UK_LETTERS[i]);
    if (i < UK_LETTERS.length - 1) {
      sizes.push(`${UK_LETTERS[i]}½`);
    }
  }
  return sizes;
})();

export const TOTAL_PRICING_MATRIX_ROWS =
  BAND_PROFILES.length *
  BAND_METALS.length *
  UK_FINGER_SIZES.length *
  BAND_WIDTHS_MM.length *
  BAND_DEPTH_OPTIONS.length; // 3 * 5 * 45 * 13 * 3 = 26,325

// Calibrated constants matching WEDDING BANDS.xlsx (Traditional Court 9ct Gold base)
const BASE_WEIGHT_CONSTANT = 0.027435;
const BASE_INNER_DIAMETER_D_MM = 13.349;
const HALF_SIZE_DIAMETER_STEP_MM = 0.4015;

export interface WeddingBandInput {
  profile: BandProfile;
  metal: BandMetal;
  fingerSize: string;
  widthMm: number;
  depthMm: number;
}

export interface ConfidentialBandOverrides {
  metalGbpPerG?: number;
  labourGbpPerG?: number;
  profitMarkupPct?: number; // Default 90%
  vatPct?: number; // Default 20%
}

export interface ConfidentialBandQuote {
  profile: BandProfile;
  metal: BandMetal;
  fingerSize: string;
  widthMm: number;
  depthMm: number;
  weightG: number;
  metalGbpPerG: number;
  labourGbpPerG: number;
  metalCostGbp: number;
  labourCostGbp: number;
  totalCostGbp: number;
  profitMarkupPct: number;
  profitGbp: number;
  grossMarginPct: number;
  vatPct: number;
  vatGbp: number;
  retailGbp: number;
}

export interface PublicWeddingBandQuote {
  profile: BandProfile;
  metal: BandMetal;
  fingerSize: string;
  widthMm: number;
  depthMm: number;
  weightG: number;
  retailGbp: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function normalizeFingerSize(raw: string): string {
  const cleaned = raw.replace(/\s*\(.*?\)\s*/g, "").trim().replace(".5", "½");
  if (UK_FINGER_SIZES.includes(cleaned)) return cleaned;
  return "M";
}

export function mapStorefrontMetalToBandMetal(storefrontMetal: string): BandMetal {
  const lower = storefrontMetal.toLowerCase();
  if (lower.includes("platinum")) return "Platinum 950";
  if (lower.includes("palladium")) return "Palladium 950";
  if (lower.includes("9ct") || lower.includes("9k")) return "9ct Gold";
  if (lower.includes("14ct") || lower.includes("14k")) return "14ct Gold";
  return "18ct Gold";
}

export function mapStorefrontProfileToBandProfile(raw: string): BandProfile {
  const lower = raw.toLowerCase();
  if (lower.includes("d-shape") || lower.includes("d shape")) return "D-Shape";
  if (lower.includes("flat")) return "Flat Court";
  return "Traditional Court";
}

export function calculateConfidentialBandQuote(
  input: WeddingBandInput,
  overrides: ConfidentialBandOverrides = {}
): ConfidentialBandQuote {
  const profileSpec =
    BAND_PROFILES.find((p) => p.name === input.profile) || BAND_PROFILES[0];
  const metalSpec =
    BAND_METALS.find((m) => m.name === input.metal) || BAND_METALS[2];

  const normalizedSize = normalizeFingerSize(input.fingerSize);
  const sizeIndex = Math.max(0, UK_FINGER_SIZES.indexOf(normalizedSize));

  const rawWeight =
    input.widthMm *
    input.depthMm *
    BASE_WEIGHT_CONSTANT *
    (BASE_INNER_DIAMETER_D_MM + HALF_SIZE_DIAMETER_STEP_MM * sizeIndex + input.depthMm) *
    metalSpec.densityRatioTo9ct *
    profileSpec.crossSectionFactor;

  const weightG = round3(rawWeight);
  const metalGbpPerG = overrides.metalGbpPerG ?? metalSpec.defaultMetalGbpPerG;
  const labourGbpPerG = overrides.labourGbpPerG ?? metalSpec.labourGbpPerG;
  const profitMarkupPct = overrides.profitMarkupPct ?? 90;
  const vatPct = overrides.vatPct ?? 20;

  const metalCostRaw = rawWeight * metalGbpPerG;
  const labourCostRaw = rawWeight * labourGbpPerG;
  const totalCostRaw = metalCostRaw + labourCostRaw;
  const profitRaw = totalCostRaw * (profitMarkupPct / 100);
  const subtotalBeforeVat = totalCostRaw + profitRaw;
  const vatRaw = subtotalBeforeVat * (vatPct / 100);
  const retailRaw = subtotalBeforeVat + vatRaw;

  const grossMarginPct =
    subtotalBeforeVat > 0 ? round2((profitRaw / subtotalBeforeVat) * 100) : 0;

  return {
    profile: profileSpec.name,
    metal: metalSpec.name,
    fingerSize: normalizedSize,
    widthMm: input.widthMm,
    depthMm: input.depthMm,
    weightG,
    metalGbpPerG,
    labourGbpPerG,
    metalCostGbp: round2(metalCostRaw),
    labourCostGbp: round2(labourCostRaw),
    totalCostGbp: round2(totalCostRaw),
    profitMarkupPct,
    profitGbp: round2(profitRaw),
    grossMarginPct,
    vatPct,
    vatGbp: round2(vatRaw),
    retailGbp: round2(retailRaw),
  };
}

/**
 * Public-safe quote for customer-facing Wedding Ring pages.
 * Strips all confidential supplier rates, labour costs, and profit markups.
 */
export function getPublicWeddingBandQuote(
  input: WeddingBandInput
): PublicWeddingBandQuote {
  const full = calculateConfidentialBandQuote(input);
  return {
    profile: full.profile,
    metal: full.metal,
    fingerSize: full.fingerSize,
    widthMm: full.widthMm,
    depthMm: full.depthMm,
    weightG: full.weightG,
    retailGbp: full.retailGbp,
  };
}

/**
 * Generates the complete 26,325-row CSV matching WEDDING BANDS.xlsx columns (Admin Portal only).
 */
export function generateAllPricingRowsCsv(
  overrides: Pick<ConfidentialBandOverrides, "profitMarkupPct" | "vatPct"> = {}
): string {
  const header = [
    "Profile",
    "Metal",
    "Finger Size",
    "Width mm",
    "Depth mm",
    "Weight g",
    "Metal GBP per g",
    "Labour GBP per g",
    "Metal Cost GBP",
    "Labour Cost GBP",
    "Total Cost GBP",
    "Profit GBP",
    "VAT GBP",
    "Retail GBP",
  ].join(",");

  const rows: string[] = [header];

  for (const profile of BAND_PROFILES) {
    for (const metal of BAND_METALS) {
      for (const fingerSize of UK_FINGER_SIZES) {
        for (const widthMm of BAND_WIDTHS_MM) {
          for (const depthOpt of BAND_DEPTH_OPTIONS) {
            const q = calculateConfidentialBandQuote(
              {
                profile: profile.name,
                metal: metal.name,
                fingerSize,
                widthMm,
                depthMm: depthOpt.depthMm,
              },
              overrides
            );
            rows.push(
              [
                q.profile,
                q.metal,
                q.fingerSize,
                q.widthMm,
                q.depthMm,
                q.weightG,
                q.metalGbpPerG,
                q.labourGbpPerG,
                q.metalCostGbp,
                q.labourCostGbp,
                q.totalCostGbp,
                q.profitGbp,
                q.vatGbp,
                q.retailGbp,
              ].join(",")
            );
          }
        }
      }
    }
  }

  return rows.join("\n");
}
