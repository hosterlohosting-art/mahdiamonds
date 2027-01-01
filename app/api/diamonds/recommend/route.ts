import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { fetchNivodaDiamonds } from "@/lib/nivoda-client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shape = searchParams.get("shape") || "Round";
  const type = searchParams.get("type") || "Lab-grown";
  const targetCarat = searchParams.get("carat") ? parseFloat(searchParams.get("carat")!) : 1.0;

  try {
    const live = await fetchNivodaDiamonds({
      type,
      shape,
      minCarat: Math.max(0.5, targetCarat - 0.15),
      maxCarat: targetCarat + 0.35,
      sort: "price-asc",
      limit: 12,
    });

    if (live.diamonds.length > 0) {
      const best =
        live.diamonds.find((d) => ["Ideal", "Excellent"].includes(d.cut) && ["D", "E", "F"].includes(d.colour)) ||
        live.diamonds[0];

      return NextResponse.json({
        recommended: true,
        source: live.source,
        reason: `Selected by our Hatton Garden gemologists for optimal light performance (${best.carat.toFixed(2)}ct ${best.shape}, ${best.colour} Colour, ${best.clarity} Clarity, ${best.cut} Cut, ${best.certificate} Certified).`,
        diamond: best,
      });
    }
  } catch {
    // Fallback to SQLite reserve below
  }

  const fallback = serverStore.recommendDiamond({ shape, type, targetCarat });
  if (!fallback) {
    return NextResponse.json({ error: "No matching diamonds currently available." }, { status: 404 });
  }

  return NextResponse.json({
    recommended: true,
    source: "maison",
    reason: `Selected by our Hatton Garden gemologists for optimal light performance (${fallback.carat.toFixed(2)}ct ${fallback.shape}, ${fallback.colour} Colour, ${fallback.clarity} Clarity, ${fallback.cut} Cut, ${fallback.certificate} Certified).`,
    diamond: fallback,
  });
}
