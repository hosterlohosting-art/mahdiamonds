import { NextResponse } from "next/server";
import { serverStore, type Order } from "@/lib/server-store";
import { tursoRepo } from "@/lib/turso-repo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || searchParams.get("orderNumber");
  const orders = tursoRepo.enabled() ? await tursoRepo.getOrders() : serverStore.getOrders();
  if (id) {
    const order = orders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json(order);
  }
  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const clientName = String(body.clientName || body.customerName || "Private Client");
    const clientEmail = String(body.clientEmail || body.email || "client@mahdiamonds.co.uk");
    const clientPhone = String(body.clientPhone || body.phone || "");
    const deliveryType = (body.deliveryType || body.deliveryMethod || "insured-courier") as Order["deliveryType"];
    const salonLocation = body.salonLocation as Order["salonLocation"];
    const shippingAddress = body.shippingAddress as Order["shippingAddress"];
    const packaging = body.packaging as Partial<Order["packaging"]> | undefined;
    const paymentMethod = (body.paymentMethod || "card") as Order["paymentMethod"];
    const items = (body.items || []) as Order["items"];
    const promoCode = typeof body.promoCode === "string" ? body.promoCode : undefined;

    if (!clientName || !clientEmail || !Array.isArray(items) || !items.length) {
      return NextResponse.json(
        { error: "Client details and order items are required." },
        { status: 400 }
      );
    }

    // Revalidate pricing authoritatively on the server
    const reval = serverStore.revalidateSelection(items, promoCode);
    const subtotal = reval.authoritativeSubtotal || Number(body.subtotal || body.total || 0);
    const total = reval.authoritativeTotal || Number(body.total || subtotal);

    const order = serverStore.addOrder({
      clientName,
      clientEmail,
      clientPhone,
      deliveryType,
      salonLocation,
      shippingAddress,
      packaging: {
        signatureBox: packaging?.signatureBox ?? true,
        waxSealedDossier: packaging?.waxSealedDossier ?? true,
        calligraphyGiftCard: packaging?.calligraphyGiftCard || "",
      },
      paymentMethod,
      promoCode,
      discountAmount: reval.discountAmount || 0,
      complimentaryGift: reval.complimentaryGift,
      subtotal,
      vat: 0,
      total,
      items,
    });
    if (tursoRepo.enabled()) {
      await tursoRepo.saveOrder(order);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully. Thank you for choosing MAH Diamonds.",
        order,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to process order. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; status?: Order["status"] };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Order ID and new status are required." }, { status: 400 });
    }
    const updated = tursoRepo.enabled()
      ? await tursoRepo.updateOrderStatus(body.id, body.status)
      : serverStore.updateOrderStatus(body.id, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}
