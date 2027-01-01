import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { tursoRepo } from "@/lib/turso-repo";

export async function GET() {
  const promos = tursoRepo.enabled()
    ? await tursoRepo.getPromoCodes()
    : serverStore.getPromoCodes().filter((p) => p.active);
  return NextResponse.json({ promos });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; subtotal?: number };
    if (!body.code) {
      return NextResponse.json({ valid: false, error: "Please enter a promotional code." }, { status: 400 });
    }
    const subtotal = Number(body.subtotal || 0);
    if (tursoRepo.enabled()) {
      const code = body.code.trim().toUpperCase();
      const promo = (await tursoRepo.getPromoCodes()).find((p) => p.code.toUpperCase() === code && p.active);
      if (!promo) return NextResponse.json({ valid: false, error: "Invalid or expired promotional code." }, { status: 400 });
      if (subtotal < promo.minSpend) {
        return NextResponse.json({ valid: false, error: `This privilege code requires a minimum order of £${promo.minSpend.toLocaleString("en-GB")}.` }, { status: 400 });
      }
      const discountAmount = promo.type === "percentage" ? Math.round((subtotal * promo.value) / 100) : promo.type === "fixed" ? Math.min(subtotal, promo.value) : 0;
      return NextResponse.json({ valid: true, promo, discountAmount, complimentaryGift: promo.giftLabel });
    }
    const result = serverStore.validatePromoCode(body.code, subtotal);
    if (!result.valid) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, error: "Unable to validate code." }, { status: 500 });
  }
}
