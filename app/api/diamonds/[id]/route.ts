import { NextResponse } from "next/server";
import { fetchNivodaDiamondById } from "@/lib/nivoda-client";
import { getDiamond, type Diamond } from "@/lib/demo-data";
import { tursoQuery, isTursoEnabled } from "@/lib/turso-client";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (id.startsWith("NIV-")) {
    const liveDiamond = await fetchNivodaDiamondById(id);
    if (liveDiamond) {
      return NextResponse.json({
        source: "nivoda",
        diamond: liveDiamond,
      });
    }

    // Check Turso synced reserve if live lookup times out
    if (isTursoEnabled()) {
      try {
        const rows = await tursoQuery("SELECT data_json FROM diamonds WHERE id = ?", [id]);
        if (rows[0]?.data_json) {
          return NextResponse.json({
            source: "turso-nivoda",
            diamond: JSON.parse(String(rows[0].data_json)) as Diamond,
          });
        }
      } catch {}
    }

    return NextResponse.json(
      { error: "Nivoda diamond could not be found or is no longer available." },
      { status: 404 }
    );
  }

  const fallback = getDiamond(id);
  return NextResponse.json({
    source: "maison",
    diamond: fallback,
  });
}
