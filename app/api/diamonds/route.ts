import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { fetchNivodaDiamonds } from "@/lib/nivoda-client";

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
  const hasImage = searchParams.get("hasImage") === "true";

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

    return NextResponse.json({
      source: live.source,
      environment: live.environment,
      total: live.diamonds.length,
      totalAvailable: live.totalAvailable,
      fetchedAt: live.fetchedAt,
      diamonds: live.diamonds,
    });
  } catch (err) {
    console.warn("Nivoda live fetch failed, falling back to Maison Reserve:", err);
    const results = serverStore.getDiamonds({
      type: type === "All" ? undefined : type,
      shape: shape === "All" ? undefined : shape,
      minCarat,
      maxCarat,
    });

    return NextResponse.json({
      source: "maison",
      environment: "fallback",
      total: results.length,
      totalAvailable: results.length,
      fetchedAt: new Date().toISOString(),
      diamonds: results,
    });
  }
}
