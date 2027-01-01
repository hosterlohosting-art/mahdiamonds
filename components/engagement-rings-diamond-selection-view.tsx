"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { products, getProduct, type Diamond } from "@/lib/demo-data";
import { useDemoStore } from "@/components/demo-store-provider";
import type { RoutePage } from "@/lib/site-data";
import { QueensmithDiamondPicker } from "@/components/queensmith-diamond-picker";
import { toast } from "sonner";

interface EngagementRingsDiamondSelectionViewProps {
  page?: RoutePage;
  query?: Record<string, string | string[] | undefined>;
}

export function EngagementRingsDiamondSelectionView({
  query,
}: EngagementRingsDiamondSelectionViewProps) {
  const store = useDemoStore();
  const router = useRouter();

  const settingId =
    typeof query?.setting === "string"
      ? query.setting
      : typeof query?.id === "string"
      ? query.id
      : store.ring.settingId || "ER-000";

  const product = useMemo(
    () => products.find((p) => p.id === settingId) || getProduct("ER-000"),
    [settingId]
  );

  const selectedMetal =
    typeof query?.metal === "string" ? query.metal : store.ring.metal || product.metal;
  const selectedShape =
    typeof query?.shape === "string" ? query.shape : store.ring.diamondShape || "Round";
  const selectedBand =
    typeof query?.band === "string" ? query.band : store.ring.bandStyle || "Plain";
  const selectedSize =
    typeof query?.size === "string" ? query.size : store.ring.size || "M";
  const initialType: "Natural" | "Lab-grown" =
    typeof query?.type === "string" && query.type.toLowerCase().includes("lab")
      ? "Lab-grown"
      : store.ring.diamondType === "Lab-grown"
      ? "Lab-grown"
      : "Natural";

  const handleSelectDiamond = (diamond: Diamond) => {
    store.updateRing({
      settingId: product.id,
      metal: selectedMetal,
      diamondShape: diamond.shape,
      bandStyle: selectedBand,
      size: selectedSize,
      diamondType: diamond.type,
      diamondId: diamond.id,
    });
    toast.success(
      `Paired ${diamond.carat.toFixed(2)}ct ${diamond.shape} (${diamond.colour}/${diamond.clarity}) with ${product.name}`
    );
    const params = new URLSearchParams({
      id: product.id,
      metal: selectedMetal,
      shape: diamond.shape,
      band: selectedBand,
      size: selectedSize,
      type: diamond.type,
      diamondId: diamond.id,
    });
    router.push(`/engagement-rings/configure?${params.toString()}`);
  };

  return (
    <main id="main-content" style={{ background: "#ffffff" }}>
      <div
        className="shell"
        style={{
          padding: "16px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div className="qsp-breadcrumbs" style={{ padding: 0 }}>
          <Link href="/">Home</Link>
          <span>›</span>
          <Link href="/engagement-rings">Engagement Rings</Link>
          <span>›</span>
          <Link href={`/engagement-rings/configure?id=${encodeURIComponent(product.id)}`}>
            {product.name}
          </Link>
          <span>›</span>
          <span style={{ color: "var(--midnight)" }}>Choose Your Diamond</span>
        </div>

        <Link
          href={`/engagement-rings/configure?id=${encodeURIComponent(product.id)}&metal=${encodeURIComponent(selectedMetal)}&shape=${encodeURIComponent(selectedShape)}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.72rem",
            letterSpacing: "1px",
            textTransform: "uppercase",
            color: "var(--midnight)",
          }}
        >
          <ArrowLeft size={13} /> Back to {product.name} Setting
        </Link>
      </div>

      <QueensmithDiamondPicker
        mode="ring"
        compatibleRingName={product.name}
        initialShape={selectedShape}
        initialType={initialType}
        selectedDiamondId={store.ring.diamondId}
        onSelectDiamond={handleSelectDiamond}
      />
    </main>
  );
}
