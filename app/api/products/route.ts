import { NextResponse } from "next/server";
import { serverStore, type StoredProduct } from "@/lib/server-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    const product = serverStore.getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product });
  }

  const products = serverStore.getProducts({
    category: searchParams.get("category") || undefined,
    style: searchParams.get("style") || undefined,
    metal: searchParams.get("metal") || undefined,
    shape: searchParams.get("shape") || undefined,
    quickship: searchParams.get("quickship") === "true",
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    search: searchParams.get("search") || undefined,
    sort: searchParams.get("sort") || undefined,
  });

  return NextResponse.json({
    total: products.length,
    products,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<StoredProduct>;
    if (!body.name || !body.category || typeof body.price !== "number") {
      return NextResponse.json(
        { error: "Product name, category, and numeric price are required." },
        { status: 400 }
      );
    }

    const id = body.id || `${body.category.slice(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: StoredProduct = {
      id,
      sku: body.sku || id,
      name: body.name.trim(),
      category: body.category,
      style: body.style || "Solitaire",
      collection: body.collection || "Maison Sovereign",
      metal: body.metal || "Platinum",
      availableMetals: body.availableMetals || ["Platinum", "18k Yellow Gold", "18k White Gold", "18k Rose Gold"],
      price: Number(body.price),
      description: body.description || "Handcrafted to order in our London atelier.",
      image: body.image || "/images/styles/solitaire.jpg",
      images: body.images || [body.image || "/images/styles/solitaire.jpg"],
      badge: body.badge,
      stockQty: body.stockQty ?? 5,
      status: body.status || "Active",
      quickship: Boolean(body.quickship),
      compatibleShapes: body.compatibleShapes || ["Round", "Oval", "Cushion", "Emerald", "Pear"],
    };

    const saved = serverStore.upsertProduct(created);
    return NextResponse.json({ success: true, product: saved }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: "Failed to create product.", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as Partial<StoredProduct> & { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }
    const existing = serverStore.getProductById(body.id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const updated: StoredProduct = {
      ...existing,
      ...body,
      id: existing.id,
      price: typeof body.price === "number" ? body.price : existing.price,
    };
    const saved = serverStore.upsertProduct(updated);
    return NextResponse.json({ success: true, product: saved });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: "Failed to update product.", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
  }
  const deleted = serverStore.deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, id });
}
