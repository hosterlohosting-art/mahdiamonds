import { NextResponse } from "next/server";
import { serverStore } from "@/lib/server-store";
import { tursoRepo } from "@/lib/turso-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    const record = tursoRepo.enabled()
      ? await tursoRepo.subscribeNewsletter(email)
      : serverStore.subscribeNewsletter(email);
    return NextResponse.json({ success: true, subscriber: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not subscribe at this time." }, { status: 500 });
  }
}
