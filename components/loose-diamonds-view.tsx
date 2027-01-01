"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoStore } from "@/components/demo-store-provider";
import type { RoutePage } from "@/lib/site-data";
import type { Diamond } from "@/lib/demo-data";
import { QueensmithDiamondPicker } from "@/components/queensmith-diamond-picker";
import { toast } from "sonner";

interface LooseDiamondsViewProps {
  page?: RoutePage;
  query?: Record<string, string | string[] | undefined>;
  mode?: "loose" | "ring";
}

export function LooseDiamondsView({ query, mode = "loose" }: LooseDiamondsViewProps) {
  const store = useDemoStore();
  const router = useRouter();

  const initialShape = typeof query?.shape === "string" ? query.shape : "All";
  const initialType: "Natural" | "Lab-grown" =
    typeof query?.type === "string" && query.type.toLowerCase().includes("lab")
      ? "Lab-grown"
      : "Natural";

  const handleSelectDiamond = (d: Diamond) => {
    if (mode === "ring") {
      store.updateRing({ diamondId: d.id, diamondShape: d.shape, diamondType: d.type });
      router.push(`/engagement-rings/configure?id=${encodeURIComponent(store.ring.settingId || "ER-000")}&diamondId=${encodeURIComponent(d.id)}`);
      return;
    }
    store.addDiamond(d);
    toast.success(`${d.carat.toFixed(2)}ct ${d.shape} diamond added to your bag.`);
    router.push("/bag");
  };

  return (
    <main id="main-content" style={{ background: "#ffffff" }}>
      <div
        style={{
          background: "var(--midnight-rich)",
          color: "#ffffff",
          padding: "42px 0",
          textAlign: "center",
        }}
      >
        <div className="shell">
          <div
            className="qsp-breadcrumbs"
            style={{ justifyContent: "center", color: "rgba(255,255,255,0.65)", paddingTop: 0 }}
          >
            <Link href="/" style={{ color: "rgba(255,255,255,0.75)" }}>
              Home
            </Link>
            <span>›</span>
            <Link href="/diamonds" style={{ color: "rgba(255,255,255,0.75)" }}>
              Diamonds
            </Link>
            <span>›</span>
            <span style={{ color: "#ffffff" }}>Loose Diamonds</span>
          </div>
          <h1
            className="qs-title-lg"
            style={{ color: "#ffffff", marginTop: 6, marginBottom: 10 }}
          >
            Loose Certified Diamonds
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.78)",
              fontSize: "0.92rem",
              maxWidth: 620,
              margin: "0 auto",
            }}
          >
            Filter GIA &amp; IGI graded natural and lab-grown diamonds by shape, carat, colour, clarity, cut, growth method, polish, symmetry, fluorescence, table %, depth %, and ratio.
          </p>
        </div>
      </div>

      <QueensmithDiamondPicker
        mode={mode}
        initialShape={initialShape}
        initialType={initialType}
        onSelectDiamond={handleSelectDiamond}
      />
    </main>
  );
}
