import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({
    promos: serverStore.getPromoCodes().filter((p) => p.active),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; subtotal?: number };
    if (!body.code) {
      return NextResponse.json({ valid: false, error: "Please enter a promotional code." }, { status: 400 });
    }
    const result = serverStore.validatePromoCode(body.code, Number(body.subtotal || 0));
    if (!result.valid) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, error: "Unable to validate code." }, { status: 500 });
  }
}
