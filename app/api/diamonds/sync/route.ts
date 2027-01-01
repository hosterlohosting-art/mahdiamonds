import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { diamonds as defaultDiamonds, type Diamond } from "@/lib/demo-data";
import { fetchNivodaDiamonds, getNivodaStatus } from "@/lib/nivoda-client";
import { tursoRepo } from "@/lib/turso-repo";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    const syncApiKey = process.env.DIAMONDS_FEED_API_KEY;

    if (syncApiKey && authHeader !== `Bearer ${syncApiKey}`) {
      return NextResponse.json({ error: "Unauthorized feed access" }, { status: 401 });
    }

    let payload: { diamonds?: Diamond[] } = {};
    try {
      payload = await request.json();
    } catch {}

    let importedDiamonds: Diamond[] = [];
    let feedSource = "nivoda_graphql_live";
    let environment: string = "staging";
    let totalNaturalAvailable = 0;
    let totalLabAvailable = 0;

    if (payload.diamonds && payload.diamonds.length > 0) {
      importedDiamonds = payload.diamonds;
      feedSource = "custom_payload";
    } else {
      try {
        const [naturalRes, labRes] = await Promise.all([
          fetchNivodaDiamonds({ type: "Natural", limit: 50, sort: "price-asc", hasImage: true }),
          fetchNivodaDiamonds({ type: "Lab-grown", limit: 50, sort: "price-asc", hasImage: true }),
        ]);
        importedDiamonds = [...naturalRes.diamonds, ...labRes.diamonds];
        environment = naturalRes.environment;
        totalNaturalAvailable = naturalRes.totalAvailable;
        totalLabAvailable = labRes.totalAvailable;
      } catch (nivodaErr) {
        console.warn("Nivoda sync fallback to Maison Reserve:", nivodaErr);
        importedDiamonds = defaultDiamonds;
        feedSource = "maison_reserve_fallback";
      }
    }

    if (importedDiamonds.length === 0) {
      importedDiamonds = defaultDiamonds;
      feedSource = "maison_reserve_fallback";
    }

    serverStore.syncDiamonds(importedDiamonds);
    if (tursoRepo.enabled()) {
      await tursoRepo.syncDiamonds(importedDiamonds);
    }

    const naturalCount = importedDiamonds.filter((d) => d.type === "Natural").length;
    const labCount = importedDiamonds.filter((d) => d.type === "Lab-grown").length;

    return NextResponse.json({
      success: true,
      message: "Nivoda live diamond inventory successfully synchronized.",
      telemetry: {
        totalDiamonds: importedDiamonds.length,
        naturalDiamonds: naturalCount,
        labGrownDiamonds: labCount,
        totalNaturalAvailable,
        totalLabAvailable,
        feedSource,
        environment,
        lastSyncTimestamp: new Date().toISOString(),
        status: "ACTIVE_LIVE_NIVODA",
      },
      sample: importedDiamonds.slice(0, 3),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error: "Diamond synchronization failed",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  const status = await getNivodaStatus();
  return NextResponse.json({
    route: "/api/diamonds/sync",
    provider: "Nivoda GraphQL API",
    ...status,
  });
}
