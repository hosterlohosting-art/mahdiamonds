/**
 * MAH Diamonds London — Approved Metal Finishes & Master Catalog SKU Taxonomy
 *
 * Approved Metallic Palette:
 *   - Polished Gold Highlight: #F2D675
 *   - Classic 18K Yellow Gold: #D4AF37
 *   - Rose Gold Highlight:     #F3C7AD
 *   - Platinum 950 Base:       #D9DDE0 (metallic, high reflectivity, roughness 0.08–0.15)
 */

export type CatalogCategoryCode =
  | "ER"
  | "ETR"
  | "WB"
  | "NK"
  | "ERG"
  | "PD"
  | "BR"
  | "GJ";

export type MetalCode = "YG" | "WG" | "RG" | "PT" | "SS" | "TT";

export type StoneShapeCode =
  | "RD"
  | "PR"
  | "EM"
  | "OV"
  | "CU"
  | "PE"
  | "MR"
  | "RA"
  | "AS"
  | "HT";

export interface CatalogCategoryDef {
  code: CatalogCategoryCode;
  name: string;
  plural: string;
  href: string;
  routeCategory: "engagement" | "wedding" | "jewellery";
}

export const CATALOG_CATEGORIES: CatalogCategoryDef[] = [
  { code: "ER", name: "Engagement Ring", plural: "Engagement Rings", href: "/engagement-rings", routeCategory: "engagement" },
  { code: "ETR", name: "Eternity Ring", plural: "Eternity Rings", href: "/wedding-rings?category=eternity", routeCategory: "wedding" },
  { code: "WB", name: "Wedding Band", plural: "Wedding Bands", href: "/wedding-rings", routeCategory: "wedding" },
  { code: "NK", name: "Necklace", plural: "Necklaces", href: "/jewellery?style=necklace", routeCategory: "jewellery" },
  { code: "ERG", name: "Earrings", plural: "Earrings", href: "/jewellery?style=earrings", routeCategory: "jewellery" },
  { code: "PD", name: "Pendant", plural: "Pendants", href: "/jewellery?style=pendant", routeCategory: "jewellery" },
  { code: "BR", name: "Bracelet", plural: "Bracelets", href: "/jewellery?style=bracelet", routeCategory: "jewellery" },
  { code: "GJ", name: "Gemstone Jewellery", plural: "Gemstone Jewellery", href: "/jewellery?style=gemstone", routeCategory: "jewellery" },
];

export interface MetalSwatchDef {
  code: MetalCode;
  name: string;
  shortName: string;
  baseHex: string;
  highlightHex: string;
  gradient: string;
  roughness: string;
}

export const METAL_SWATCHES: MetalSwatchDef[] = [
  {
    code: "PT",
    name: "Platinum 950",
    shortName: "Platinum",
    baseHex: "#D9DDE0",
    highlightHex: "#F5F7F9",
    gradient: "linear-gradient(135deg, #F5F7F9 0%, #D9DDE0 48%, #B4BAC0 100%)",
    roughness: "0.08–0.15",
  },
  {
    code: "YG",
    name: "18k Yellow Gold",
    shortName: "Yellow Gold",
    baseHex: "#D4AF37",
    highlightHex: "#F2D675",
    gradient: "linear-gradient(135deg, #F2D675 0%, #D4AF37 52%, #A9861E 100%)",
    roughness: "0.10–0.16",
  },
  {
    code: "WG",
    name: "18k White Gold",
    shortName: "White Gold",
    baseHex: "#E3E6E8",
    highlightHex: "#FFFFFF",
    gradient: "linear-gradient(135deg, #FFFFFF 0%, #E3E6E8 50%, #C2C7CC 100%)",
    roughness: "0.09–0.14",
  },
  {
    code: "RG",
    name: "18k Rose Gold",
    shortName: "Rose Gold",
    baseHex: "#E0A88A",
    highlightHex: "#F3C7AD",
    gradient: "linear-gradient(135deg, #F3C7AD 0%, #DFAA8D 52%, #B87D60 100%)",
    roughness: "0.10–0.16",
  },
  {
    code: "SS",
    name: "Sterling Silver 925",
    shortName: "Silver",
    baseHex: "#D4D7DA",
    highlightHex: "#EEF0F2",
    gradient: "linear-gradient(135deg, #EEF0F2 0%, #D4D7DA 55%, #A7ADB3 100%)",
    roughness: "0.12–0.18",
  },
  {
    code: "TT",
    name: "Two-Tone Gold & Platinum",
    shortName: "Two-Tone",
    baseHex: "#D4AF37",
    highlightHex: "#D9DDE0",
    gradient: "linear-gradient(135deg, #F2D675 0%, #D4AF37 48%, #D9DDE0 52%, #B4BAC0 100%)",
    roughness: "0.09–0.15",
  },
];

export const STONE_SHAPES: { code: StoneShapeCode; name: string }[] = [
  { code: "RD", name: "Round" },
  { code: "PR", name: "Princess" },
  { code: "EM", name: "Emerald" },
  { code: "OV", name: "Oval" },
  { code: "CU", name: "Cushion" },
  { code: "PE", name: "Pear" },
  { code: "MR", name: "Marquise" },
  { code: "RA", name: "Radiant" },
  { code: "AS", name: "Asscher" },
  { code: "HT", name: "Heart" },
];

export function getMetalSwatch(metalName: string): MetalSwatchDef {
  const lower = metalName.toLowerCase();
  if (lower.includes("platinum")) return METAL_SWATCHES[0];
  if (lower.includes("yellow")) return METAL_SWATCHES[1];
  if (lower.includes("white")) return METAL_SWATCHES[2];
  if (lower.includes("rose")) return METAL_SWATCHES[3];
  if (lower.includes("silver")) return METAL_SWATCHES[4];
  if (lower.includes("two-tone") || lower.includes("two tone")) return METAL_SWATCHES[5];
  if (lower.includes("gold")) return METAL_SWATCHES[1];
  return METAL_SWATCHES[0];
}

/**
 * Smart SKU Generator following MAH Master Plan Phase 1.1:
 * Format: [Category]-[SubCategory]-[Metal]-[StoneShape]-[CaratRange]-[Sequence]
 * Example: ER-SOL-RG-RD-100-001
 */
export function buildSmartSku(params: {
  categoryCode: CatalogCategoryCode;
  subCategory: string;
  metalCode: MetalCode;
  stoneShapeCode?: StoneShapeCode | "NA";
  caratWeight?: number;
  sequence: number;
}): string {
  const sub = params.subCategory
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const shape = params.stoneShapeCode || "RD";
  const carat =
    params.caratWeight !== undefined && params.caratWeight > 0
      ? String(Math.round(params.caratWeight * 100)).padStart(3, "0")
      : "000";
  const seq = String(params.sequence).padStart(3, "0");
  return `${params.categoryCode}-${sub}-${params.metalCode}-${shape}-${carat}-${seq}`;
}
