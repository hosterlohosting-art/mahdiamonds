import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { fetchNivodaDiamonds } from "@/lib/nivoda-client";
import type { Diamond } from "@/lib/demo-data";

function applyAdvancedFilters(list: Diamond[], params: URLSearchParams): Diamond[] {
  const polish = params.get("polish");
  const symmetry = params.get("symmetry");
  const fluorescence = params.get("fluorescence");
  const minTable = params.get("minTable") ? parseFloat(params.get("minTable")!) : undefined;
  const maxTable = params.get("maxTable") ? parseFloat(params.get("maxTable")!) : undefined;
  const minDepth = params.get("minDepth") ? parseFloat(params.get("minDepth")!) : undefined;
  const maxDepth = params.get("maxDepth") ? parseFloat(params.get("maxDepth")!) : undefined;
  const minRatio = params.get("minRatio") ? parseFloat(params.get("minRatio")!) : undefined;
  const maxRatio = params.get("maxRatio") ? parseFloat(params.get("maxRatio")!) : undefined;

  return list.filter((d) => {
    if (polish && polish !== "All" && (d.polish || "").toLowerCase() !== polish.toLowerCase()) return false;
    if (symmetry && symmetry !== "All" && (d.symmetry || "").toLowerCase() !== symmetry.toLowerCase()) return false;
    if (fluorescence && fluorescence !== "All" && (d.fluorescence || "").toLowerCase() !== fluorescence.toLowerCase()) return false;
    if (typeof minTable === "number" && typeof d.table === "number" && d.table < minTable) return false;
    if (typeof maxTable === "number" && typeof d.table === "number" && d.table > maxTable) return false;
    if (typeof minDepth === "number" && typeof d.depth === "number" && d.depth < minDepth) return false;
    if (typeof maxDepth === "number" && typeof d.depth === "number" && d.depth > maxDepth) return false;
    if (typeof minRatio === "number" && typeof d.ratio === "number" && d.ratio < minRatio) return false;
    if (typeof maxRatio === "number" && typeof d.ratio === "number" && d.ratio > maxRatio) return false;
    return true;
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "Natural";
  const shape = searchParams.get("shape") || "All";
  const minCarat = searchParams.get("minCarat") ? parseFloat(searchParams.get("minCarat")!) : undefined;
  const maxCarat = searchParams.get("maxCarat") ? parseFloat(searchParams.get("maxCarat")!) : undefined;
  const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
  const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;
  const colour = searchParams.get("colour") || undefined;
  const clarity = searchParams.get("clarity") || undefined;
  const cut = searchParams.get("cut") || undefined;
  const lab = searchParams.get("lab") || undefined;
  const sort = searchParams.get("sort") || "price-asc";
  const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 30;
  const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!, 10) : 0;
  const hasImage = searchParams.get("hasImage") !== "false";

  try {
    const live = await fetchNivodaDiamonds({
      type,
      shape,
      minCarat,
      maxCarat,
      minPrice,
      maxPrice,
      colour,
      clarity,
      cut,
      lab,
      sort,
      limit,
      offset,
      hasImage,
    });

    const filtered = applyAdvancedFilters(live.diamonds, searchParams);

    return NextResponse.json({
      source: live.source,
      environment: live.environment,
      total: filtered.length,
      totalAvailable: live.totalAvailable,
      fetchedAt: live.fetchedAt,
      diamonds: filtered,
    });
  } catch (err) {
    console.warn("Nivoda live fetch failed, falling back to Maison SQLite Reserve:", err);
    const results = serverStore.getDiamonds({
      type: type === "All" ? undefined : type,
      shape: shape === "All" ? undefined : shape,
      minCarat,
      maxCarat,
      minPrice,
      maxPrice,
      colour,
      clarity,
      cut,
      lab,
      polish: searchParams.get("polish") || undefined,
      symmetry: searchParams.get("symmetry") || undefined,
      fluorescence: searchParams.get("fluorescence") || undefined,
      minTable: searchParams.get("minTable") ? parseFloat(searchParams.get("minTable")!) : undefined,
      maxTable: searchParams.get("maxTable") ? parseFloat(searchParams.get("maxTable")!) : undefined,
      minDepth: searchParams.get("minDepth") ? parseFloat(searchParams.get("minDepth")!) : undefined,
      maxDepth: searchParams.get("maxDepth") ? parseFloat(searchParams.get("maxDepth")!) : undefined,
      minRatio: searchParams.get("minRatio") ? parseFloat(searchParams.get("minRatio")!) : undefined,
      maxRatio: searchParams.get("maxRatio") ? parseFloat(searchParams.get("maxRatio")!) : undefined,
    });

    return NextResponse.json({
      source: "maison",
      environment: "sqlite",
      total: results.length,
      totalAvailable: results.length,
      fetchedAt: new Date().toISOString(),
      diamonds: results,
    });
  }
}
