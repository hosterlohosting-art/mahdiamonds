import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let durationMinutes = 30;
  try {
    const body = (await request.json()) as { durationMinutes?: number };
    if (body?.durationMinutes) durationMinutes = Math.min(60, Math.max(5, body.durationMinutes));
  } catch {
    // default 30 min
  }

  const result = serverStore.reserveDiamond(id, durationMinutes);
  if (!result.success) {
    return NextResponse.json(result, { status: 409 });
  }
  return NextResponse.json({
    success: true,
    reservedMinutes: durationMinutes,
    diamond: result.diamond,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const released = serverStore.releaseDiamond(id);
  return NextResponse.json({ success: released, id });
}
