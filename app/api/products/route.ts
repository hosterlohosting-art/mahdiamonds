import { NextResponse } from "next/server";
import { serverStore, type StoredProduct } from "@/lib/server-store";
import { tursoRepo } from "@/lib/turso-repo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const all = tursoRepo.enabled() ? await tursoRepo.getProducts() : serverStore.getProducts();

  if (id) {
    const product = all.find((p) => p.id === id || p.sku === id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product });
  }

  let products = [...all];
  const category = searchParams.get("category");
  const style = searchParams.get("style");
  const metal = searchParams.get("metal");
  const shape = searchParams.get("shape");
  const quickship = searchParams.get("quickship") === "true";
  const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const search = searchParams.get("search");
  const sort = searchParams.get("sort");

  if (category && category !== "all") products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  if (style && style !== "all") products = products.filter((p) => p.style.toLowerCase().includes(style.toLowerCase()));
  if (metal && metal !== "all") products = products.filter((p) => p.metal.toLowerCase().includes(metal.toLowerCase()) || p.availableMetals?.some((m) => m.toLowerCase().includes(metal.toLowerCase())));
  if (shape && shape !== "all") products = products.filter((p) => !p.compatibleShapes || p.compatibleShapes.some((s) => s.toLowerCase() === shape.toLowerCase()));
  if (quickship) products = products.filter((p) => Boolean(p.quickship));
  if (typeof minPrice === "number") products = products.filter((p) => p.price >= minPrice);
  if (typeof maxPrice === "number") products = products.filter((p) => p.price <= maxPrice);
  if (search) {
    const q = search.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(q) || p.style.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || (p.collection && p.collection.toLowerCase().includes(q)) || (p.sku && p.sku.toLowerCase().includes(q)));
  }
  if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") products.sort((a, b) => b.price - a.price);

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

    const saved = tursoRepo.enabled()
      ? await tursoRepo.upsertProduct(created)
      : serverStore.upsertProduct(created);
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
    const all = tursoRepo.enabled() ? await tursoRepo.getProducts() : serverStore.getProducts();
    const existing = all.find((p) => p.id === body.id || p.sku === body.id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const updated: StoredProduct = {
      ...existing,
      ...body,
      id: existing.id,
      price: typeof body.price === "number" ? body.price : existing.price,
    };
    const saved = tursoRepo.enabled()
      ? await tursoRepo.upsertProduct(updated)
      : serverStore.upsertProduct(updated);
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
  const deleted = tursoRepo.enabled()
    ? await tursoRepo.deleteProduct(id)
    : serverStore.deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, id });
}
