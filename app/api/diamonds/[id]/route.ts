import { NextResponse } from "next/server";
import { fetchNivodaDiamondById } from "@/lib/nivoda-client";
import { getDiamond } from "@/lib/demo-data";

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
  }

  const fallback = getDiamond(id);
  return NextResponse.json({
    source: "maison",
    diamond: fallback,
  });
}
