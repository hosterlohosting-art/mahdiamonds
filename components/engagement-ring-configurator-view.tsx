"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Diamond as DiamondIcon,
  Info,
  Play,
  RotateCcw,
  RotateCw,
  Ruler,
  Sparkles,
  X,
} from "lucide-react";
import { products, diamonds, getProduct, type Diamond } from "@/lib/demo-data";
import { useDemoStore } from "@/components/demo-store-provider";
import type { RoutePage } from "@/lib/site-data";
import { RingSizeGuideModal } from "@/components/ring-size-guide-modal";
import { BandStyleIcon, DiamondShapeLineIcon } from "@/components/queensmith-icons";
import { QueensmithDiamondPicker } from "@/components/queensmith-diamond-picker";
import { toast } from "sonner";

interface EngagementRingConfiguratorViewProps {
  page?: RoutePage;
  query?: Record<string, string | string[] | undefined>;
}

const SHAPE_LIST = [
  "Round",
  "Oval",
  "Pear",
  "Heart",
  "Cushion",
  "Emerald",
  "Princess",
  "Asscher",
  "Radiant",
];

const METALS_LIST = [
  { label: "Platinum", code: "Platinum", surcharge: 0, gradient: "linear-gradient(135deg, #F5F7F9 0%, #D9DDE0 50%, #AEB5BC 100%)" },
  { label: "18k Yellow Gold", code: "18k Yellow Gold", surcharge: 0, gradient: "linear-gradient(135deg, #F2D675 0%, #D4AF37 52%, #A6821A 100%)" },
  { label: "18k Rose Gold", code: "18k Rose Gold", surcharge: 0, gradient: "linear-gradient(135deg, #F3C7AD 0%, #DFAA8D 52%, #B67A5C 100%)" },
  { label: "18k White Gold", code: "18k White Gold", surcharge: 0, gradient: "linear-gradient(135deg, #FFFFFF 0%, #E3E6E8 50%, #BFC5CA 100%)" },
  { label: "18k Rose Gold / Platinum", code: "18k Rose Gold / Platinum", surcharge: 150, gradient: "linear-gradient(135deg, #F3C7AD 0%, #DFAA8D 49%, #D9DDE0 51%, #AEB5BC 100%)" },
  { label: "18k Yellow Gold / Platinum", code: "18k Yellow Gold / Platinum", surcharge: 150, gradient: "linear-gradient(135deg, #F2D675 0%, #D4AF37 49%, #D9DDE0 51%, #AEB5BC 100%)" },
];

const BAND_STYLES: { id: "plain" | "pave" | "scallop"; label: string; sub: string; surcharge: number }[] = [
  { id: "plain", label: "Plain", sub: "Classic polished shank", surcharge: 0 },
  { id: "pave", label: "Pavé", sub: "Micro-pavé diamond shoulders (+£350)", surcharge: 350 },
  { id: "scallop", label: "Scallop", sub: "French scalloped diamond band (+£280)", surcharge: 280 },
];

const HIDDEN_DIAMOND_OPTIONS = [
  { id: "none" as const, label: "None", sub: "Clean minimalist gallery", surcharge: 0 },
  { id: "bezel" as const, label: "Diamond Set Bezel", sub: "Hidden pavé collar (+£500)", surcharge: 500 },
  { id: "bridge" as const, label: "Diamond Set Bridge", sub: "Diamonds beneath centre stone (+£500)", surcharge: 500 },
];

const UK_RING_SIZES = [
  "A", "A½", "B", "B½", "C", "C½", "D", "D½", "E", "E½", "F", "F½", "G", "G½",
  "H", "H½", "I", "I½", "J", "J½", "K", "K½", "L", "L½", "M", "M½", "N", "N½",
  "O", "O½", "P", "P½", "Q", "Q½", "R", "R½", "S", "S½", "T", "T½", "U", "U½",
  "V", "V½", "W", "W½", "X", "X½", "Y", "Y½", "Z",
];

function getMetalFilter(metal: string): string {
  const m = metal.toLowerCase();
  if (m.includes("platinum") && !m.includes("gold")) return "saturate(0.06) brightness(1.06) contrast(1.04)";
  if (m.includes("white gold")) return "saturate(0.03) brightness(1.09) contrast(1.03)";
  if (m.includes("rose gold") && !m.includes("platinum")) return "hue-rotate(-24deg) saturate(1.18) brightness(0.99)";
  if (m.includes("rose gold")) return "hue-rotate(-14deg) saturate(0.75) brightness(1.02)";
  if (m.includes("yellow gold") && m.includes("platinum")) return "saturate(0.55) brightness(1.03)";
  return "saturate(1.06) contrast(1.02)";
}

export function EngagementRingConfiguratorView({ query }: EngagementRingConfiguratorViewProps) {
  const store = useDemoStore();
  const router = useRouter();

  const requestedId =
    typeof query?.id === "string"
      ? query.id
      : typeof query?.setting === "string"
      ? query.setting
      : store.ring.settingId || "ER-000";

  const product = useMemo(
    () => products.find((p) => p.id === requestedId) || getProduct("ER-000"),
    [requestedId]
  );

  // Selected Diamond State (from URL, store, "Choose one for me", or embedded picker)
  const requestedDiamondId =
    typeof query?.diamondId === "string" ? query.diamondId : store.ring.diamondId;
  const [pairedDiamond, setPairedDiamond] = useState<Diamond | null>(() => {
    if (!requestedDiamondId) return null;
    return diamonds.find((d) => d.id === requestedDiamondId) || null;
  });
  const [isRecommending, setIsRecommending] = useState(false);

  // Config State
  const [selectedShape, setSelectedShape] = useState<string>(
    typeof query?.shape === "string" ? query.shape : store.ring.diamondShape || "Round"
  );
  const [selectedMetal, setSelectedMetal] = useState<string>(
    typeof query?.metal === "string" ? query.metal : store.ring.metal || product.metal || "Platinum"
  );
  const [hoveredMetal, setHoveredMetal] = useState<string | null>(null);
  const [selectedBand, setSelectedBand] = useState<"plain" | "pave" | "scallop">("plain");
  const [hiddenDiamondOption, setHiddenDiamondOption] = useState<"none" | "bezel" | "bridge">("none");
  const [selectedSize, setSelectedSize] = useState<string>(
    typeof query?.size === "string" ? query.size : store.ring.size || "M"
  );
  const [diamondType, setDiamondType] = useState<"Natural" | "Lab-grown">(
    typeof query?.type === "string" && query.type.toLowerCase().includes("lab") ? "Lab-grown" : "Lab-grown"
  );

  // Accordions & Modals
  const [openHiddenAcc, setOpenHiddenAcc] = useState(false);
  const [openSizeAcc, setOpenSizeAcc] = useState(false);
  const [openDescAcc, setOpenDescAcc] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [spinDeg, setSpinDeg] = useState(0);

  // Live preview metal (hover overrides selected smoothly!)
  const previewMetal = hoveredMetal || selectedMetal;
  const metalFilter = getMetalFilter(previewMetal);

  // Sync URL diamondId if navigated back
  useEffect(() => {
    if (requestedDiamondId) {
      const local = diamonds.find((d) => d.id === requestedDiamondId);
      if (local) setPairedDiamond(local);
      else if (requestedDiamondId.startsWith("NIV-")) {
        fetch(`/api/diamonds/${encodeURIComponent(requestedDiamondId)}`)
          .then((r) => (r.ok ? (r.json() as Promise<{ diamond?: Diamond }>) : null))
          .then((data) => {
            if (data?.diamond) setPairedDiamond(data.diamond);
          })
          .catch(() => {});
      }
    }
  }, [requestedDiamondId]);

  const bandObj = BAND_STYLES.find((b) => b.id === selectedBand) || BAND_STYLES[0];
  const metalObj = METALS_LIST.find((m) => m.code === selectedMetal) || METALS_LIST[0];
  const hiddenObj = HIDDEN_DIAMOND_OPTIONS.find((h) => h.id === hiddenDiamondOption) || HIDDEN_DIAMOND_OPTIONS[0];

  const settingPrice = product.price + bandObj.surcharge + metalObj.surcharge + hiddenObj.surcharge;
  const totalPrice = pairedDiamond ? settingPrice + pairedDiamond.price : settingPrice;

  const estimatedDelivery = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }, []);

  const scrollToDiamonds = () => {
    const el = document.getElementById("choose-diamond");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleChooseOneForMe = async () => {
    setIsRecommending(true);
    try {
      const res = await fetch(
        `/api/diamonds/recommend?shape=${encodeURIComponent(selectedShape)}&type=${encodeURIComponent(diamondType)}&carat=1.0`
      );
      if (res.ok) {
        const data = (await res.json()) as { diamond?: Diamond; reason?: string };
        if (data.diamond) {
          setPairedDiamond(data.diamond);
          store.updateRing({
            settingId: product.id,
            metal: selectedMetal,
            diamondShape: selectedShape,
            size: selectedSize,
            diamondId: data.diamond.id,
          });
          toast.success(
            `Gemologist selected ${data.diamond.carat.toFixed(2)}ct ${data.diamond.shape} (${data.diamond.colour}, ${data.diamond.clarity}, ${data.diamond.cut})`
          );
        }
      }
    } catch {
      toast.error("Could not fetch a diamond recommendation right now.");
    } finally {
      setIsRecommending(false);
    }
  };

  const handlePickDiamond = (d: Diamond) => {
    setPairedDiamond(d);
    setSelectedShape(d.shape);
    setDiamondType(d.type);
    store.updateRing({
      settingId: product.id,
      metal: selectedMetal,
      diamondShape: d.shape,
      size: selectedSize,
      diamondType: d.type,
      diamondId: d.id,
    });
    toast.success(`Selected ${d.carat.toFixed(2)}ct ${d.shape} — ready to add to bag!`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddToBag = () => {
    if (!pairedDiamond) {
      scrollToDiamonds();
      return;
    }
    store.addCompleteRing(product, pairedDiamond, {
      metal: selectedMetal,
      size: selectedSize,
      bandStyle:
        hiddenDiamondOption !== "none"
          ? `${bandObj.label} · ${hiddenObj.label}`
          : bandObj.label,
      bandSurcharge: bandObj.surcharge + metalObj.surcharge + hiddenObj.surcharge,
      diamondShape: selectedShape,
    });
    toast.success(`${product.name} complete ring added to your bag.`);
    router.push("/bag");
  };

  const lifestyleImg = "/images/mah-hero-concept.png";
  const studioImg = product.image || "/images/styles/solitaire.jpg";
  const galleryImg = "/images/styles/halo.jpg";
  const bandImg = "/images/styles/trilogy.jpg";

  return (
    <main id="main-content" className="qsp-page">
      {/* Breadcrumbs */}
      <div className="shell">
        <nav className="qsp-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>›</span>
          <Link href="/engagement-rings">Engagement Rings</Link>
          <span>›</span>
          <span style={{ color: "var(--midnight)" }}>{product.name}</span>
        </nav>
      </div>

      {/* 2-Column Queensmith PDP: Left Mosaic + Right Sticky Configurator */}
      <section className="shell qsp-main-grid">
        {/* LEFT: 2-Column Editorial Media Mosaic (Screenshot 3 Exact) */}
        <div className="qsp-mosaic">
          <div className="qsp-mosaic-col">
            <div className="qsp-media-tile qsp-media-portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lifestyleImg} alt={`${product.name} presentation`} />
            </div>
            <div className="qsp-media-tile qsp-media-square qsp-media-studio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioImg}
                alt={`${product.name} profile in ${previewMetal}`}
                style={{
                  filter: metalFilter,
                  transition: "filter 240ms ease",
                  transform: "scale(1.08) rotate(-8deg)",
                }}
              />
            </div>
          </div>

          <div className="qsp-mosaic-col">
            <div className="qsp-media-tile qsp-media-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioImg}
                alt={`${product.name} in ${previewMetal} on studio stage`}
                style={{
                  objectFit: "contain",
                  background: "#f8f7f5",
                  padding: "10%",
                  filter: metalFilter,
                  transition: "filter 240ms ease",
                }}
              />
              <button
                type="button"
                className="qsp-play-btn"
                onClick={() => setIsMediaModalOpen(true)}
                aria-label="Open 360 degree interactive ring viewer"
              >
                <span className="qsp-play-circle">
                  <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                </span>
              </button>
            </div>

            <div className="qsp-media-tile qsp-media-square qsp-media-studio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioImg}
                alt={`${product.name} close-up in ${previewMetal}`}
                style={{
                  filter: metalFilter,
                  transition: "filter 240ms ease",
                  transform: "scale(1.18)",
                }}
              />
            </div>
          </div>

          <div className="qsp-mosaic-bottom">
            <div className="qsp-media-tile qsp-media-square qsp-media-studio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryImg}
                alt={`${product.name} crown view in ${previewMetal}`}
                style={{ filter: metalFilter, transition: "filter 240ms ease" }}
              />
            </div>
            <div className="qsp-media-tile qsp-media-square qsp-media-studio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bandImg}
                alt={`${product.name} side view in ${previewMetal}`}
                style={{ filter: metalFilter, transition: "filter 240ms ease" }}
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Clean Minimal Sticky Configurator (Screenshots 3 & 4 Exact) */}
        <aside className="qsp-config">
          <h1 className="qsp-title">
            {product.name} Engagement Ring in {previewMetal} ({selectedShape})
          </h1>

          {/* Pricing & Diamond Pairing Lines */}
          <div className="qsp-price-block">
            <div className="qsp-price-line">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="svg-raw">
                <circle cx="12" cy="14" r="7" />
                <polygon points="10,3 14,3 15.5,6 12,7.5 8.5,6" />
              </svg>
              <span>
                Setting Price: <strong>{store.formatMoney(settingPrice)}</strong>
              </span>
            </div>

            {pairedDiamond ? (
              <div className="qsp-selected-dia-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ color: "var(--midnight)" }}>
                    {pairedDiamond.type}: {store.formatMoney(pairedDiamond.price)}
                  </strong>
                  <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>{pairedDiamond.certificate}</span>
                </div>
                <span style={{ color: "var(--ink-body)" }}>
                  {pairedDiamond.carat.toFixed(2)}ct {pairedDiamond.shape}, {pairedDiamond.colour} Colour,{" "}
                  {pairedDiamond.clarity} Clarity, {pairedDiamond.cut} Cut
                </span>
                <div className="qsp-selected-dia-actions">
                  <Link href={`/diamonds/detail?id=${encodeURIComponent(pairedDiamond.id)}`} className="qsp-price-link">
                    View Details
                  </Link>
                  <button type="button" className="qsp-price-link" onClick={scrollToDiamonds}>
                    Modify
                  </button>
                  <button
                    type="button"
                    className="qsp-price-link"
                    onClick={() => {
                      setPairedDiamond(null);
                      store.updateRing({ diamondId: undefined });
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="qsp-price-line">
                <DiamondIcon size={15} />
                <button type="button" className="qsp-price-link" onClick={scrollToDiamonds}>
                  Select a Diamond
                </button>
                <span style={{ color: "var(--muted)" }}>/</span>
                <button
                  type="button"
                  className="qsp-price-link"
                  onClick={handleChooseOneForMe}
                  disabled={isRecommending}
                >
                  {isRecommending ? "Selecting..." : "Choose one for me"}
                </button>
              </div>
            )}
          </div>

          {/* Diamond Shape — Crisp Vector Line-Art Facet Icons (Screenshot 4 Exact!) */}
          <div>
            <div className="qsp-group-label">
              Diamond Shape: <span>{selectedShape}</span>
              <Info size={13} style={{ color: "var(--muted)" }} />
            </div>
            <div className="qsp-shapes-row" role="group" aria-label="Diamond shape">
              {SHAPE_LIST.map((shape) => {
                const active = selectedShape.toLowerCase() === shape.toLowerCase();
                return (
                  <button
                    key={shape}
                    type="button"
                    title={shape}
                    aria-label={shape}
                    className={`qsp-shape-icon-btn ${active ? "active" : ""}`}
                    onClick={() => {
                      setSelectedShape(shape);
                      store.updateRing({ diamondShape: shape });
                    }}
                  >
                    <DiamondShapeLineIcon shape={shape} size={27} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metal Colour — 6 Swatches with LIVE HOVER Preview */}
          <div>
            <div className="qsp-group-label">
              Metal Colour: <span>{previewMetal}</span>
              <Info size={13} style={{ color: "var(--muted)" }} />
            </div>
            <div
              className="qsp-metals-row"
              role="group"
              aria-label="Metal colour"
              onMouseLeave={() => setHoveredMetal(null)}
            >
              {METALS_LIST.map((metal) => {
                const active = previewMetal === metal.code;
                return (
                  <button
                    key={metal.code}
                    type="button"
                    title={metal.surcharge > 0 ? `${metal.label} (+£${metal.surcharge})` : metal.label}
                    aria-label={metal.label}
                    className={`qsp-metal-dot ${active ? "active" : ""}`}
                    style={{ background: metal.gradient }}
                    onMouseEnter={() => setHoveredMetal(metal.code)}
                    onFocus={() => setHoveredMetal(metal.code)}
                    onClick={() => {
                      setSelectedMetal(metal.code);
                      store.updateRing({ metal: metal.code });
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Band Style — 3 Crisp Vector Line-Art Band Icons */}
          <div>
            <div className="qsp-group-label">
              Band Style: <span>{bandObj.label}{bandObj.surcharge > 0 ? ` (+£${bandObj.surcharge})` : ""}</span>
              <Info size={13} style={{ color: "var(--muted)" }} />
            </div>
            <div className="qsp-bands-row" role="group" aria-label="Band style">
              {BAND_STYLES.map((b) => {
                const active = selectedBand === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    title={b.sub}
                    aria-label={b.label}
                    className={`qsp-band-btn ${active ? "active" : ""}`}
                    onClick={() => setSelectedBand(b.id)}
                  >
                    <BandStyleIcon style={b.id} size={40} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single-Line Accordions: Hidden Diamonds & Ring Size */}
          <div className="qsp-accordions">
            <div className="qsp-acc-item">
              <button
                type="button"
                className="qsp-acc-trigger"
                aria-expanded={openHiddenAcc}
                onClick={() => setOpenHiddenAcc((v) => !v)}
              >
                <div>
                  <strong>Hidden Diamonds:</strong>
                  <Info size={12} style={{ display: "inline", marginLeft: 5, color: "var(--muted)" }} />
                  <span>{hiddenObj.label}</span>
                </div>
                {openHiddenAcc ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openHiddenAcc && (
                <div className="qsp-acc-body" style={{ display: "grid", gap: 8 }}>
                  {HIDDEN_DIAMOND_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHiddenDiamondOption(opt.id)}
                      style={{
                        textAlign: "left",
                        padding: "11px 14px",
                        borderRadius: "2px",
                        border: hiddenDiamondOption === opt.id ? "1px solid var(--midnight)" : "1px solid var(--qs-border)",
                        background: hiddenDiamondOption === opt.id ? "var(--ivory)" : "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      <strong style={{ display: "block", fontSize: "0.82rem", color: "var(--midnight)" }}>
                        {opt.label}
                      </strong>
                      <small style={{ color: "var(--muted)", fontSize: "0.74rem" }}>{opt.sub}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="qsp-acc-item">
              <button
                type="button"
                className="qsp-acc-trigger"
                aria-expanded={openSizeAcc}
                onClick={() => setOpenSizeAcc((v) => !v)}
              >
                <div>
                  <strong>Ring Size:</strong>
                  <Info size={12} style={{ display: "inline", marginLeft: 5, color: "var(--muted)" }} />
                  <span>{selectedSize}</span>
                </div>
                {openSizeAcc ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openSizeAcc && (
                <div className="qsp-acc-body" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <select
                    value={selectedSize}
                    onChange={(e) => {
                      setSelectedSize(e.target.value);
                      store.updateRing({ size: e.target.value });
                    }}
                    className="qsd-select"
                    style={{ flex: 1 }}
                  >
                    {UK_RING_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        UK Size {sz}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="qsp-price-link"
                    style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
                    onClick={() => setIsSizeGuideOpen(true)}
                  >
                    <Ruler size={13} /> Size Guide
                  </button>
                </div>
              )}
            </div>

            <div className="qsp-acc-item">
              <button
                type="button"
                className="qsp-acc-trigger"
                aria-expanded={openDescAcc}
                onClick={() => setOpenDescAcc((v) => !v)}
              >
                <strong>Description &amp; Craftsmanship</strong>
                {openDescAcc ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openDescAcc && (
                <div className="qsp-acc-body" style={{ fontSize: "0.84rem", color: "var(--muted)", lineHeight: 1.65 }}>
                  <p style={{ margin: "0 0 10px" }}>{product.description}</p>
                  <p style={{ margin: 0 }}>
                    Hand-forged to order in our Mayfair &amp; Hatton Garden atelier, individually hallmarked at the London Assay Office, and covered by our Lifetime Craftsmanship Warranty.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="qsp-cta-stack">
            {pairedDiamond ? (
              <button
                type="button"
                className="qs-btn qs-btn-midnight"
                style={{ width: "100%", padding: "16px 24px" }}
                onClick={handleAddToBag}
              >
                ADD TO BAG | {store.formatMoney(totalPrice)}
              </button>
            ) : (
              <button
                type="button"
                className="qs-btn qs-btn-midnight"
                style={{ width: "100%", padding: "16px 24px" }}
                onClick={scrollToDiamonds}
              >
                SELECT DIAMOND
              </button>
            )}

            <Link
              href="/appointments"
              className="qs-btn qs-btn-outline-midnight"
              style={{
                width: "100%",
                padding: "15px 24px",
                borderColor: "var(--champagne)",
                color: "var(--midnight)",
              }}
            >
              BOOK APPOINTMENT
            </Link>
          </div>

          {/* Delivery & Quickship Box */}
          <div className="qsp-delivery-box">
            <div>
              Made to order, estimated for <strong>{estimatedDelivery}</strong>
            </div>
            <div>
              For faster delivery, browse our{" "}
              <Link href="/engagement-rings?quickship=true">Quickship Rings</Link>
            </div>
            <div>
              For more options, browse our{" "}
              <Link href="/engagement-rings">Engagement Rings</Link>
            </div>
          </div>
        </aside>
      </section>

      {/* EMBEDDED "CHOOSE YOUR DIAMOND" SECTION RIGHT ON THE PDP (Queensmith Exact!) */}
      <section id="choose-diamond" style={{ scrollMarginTop: 20 }}>
        <div
          style={{
            borderTop: "1px solid var(--qs-border)",
            padding: "48px 0 24px",
            textAlign: "center",
            background: "var(--ivory)",
          }}
        >
          <div className="shell">
            <p className="qs-eyebrow">Step 2 of 2</p>
            <h2 className="qs-title-md">Choose Your Diamond</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", maxWidth: 560, margin: "8px auto 0" }}>
              Every natural and lab-grown diamond below is individually graded by GIA or IGI and guaranteed compatible with your <strong>{product.name}</strong> setting.
            </p>
          </div>
        </div>

        <QueensmithDiamondPicker
          mode="ring"
          compatibleRingName={product.name}
          initialShape={selectedShape}
          initialType={diamondType}
          selectedDiamondId={pairedDiamond?.id}
          onSelectDiamond={handlePickDiamond}
          onShapeChange={(shape) => {
            if (shape !== "All") setSelectedShape(shape);
          }}
        />
      </section>

      {/* Size Guide Modal */}
      <RingSizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        initialSize={selectedSize}
        onSelectSize={(s) => {
          setSelectedSize(s);
          store.updateRing({ size: s });
        }}
      />

      {/* Interactive 360° Ring Viewer Modal */}
      {isMediaModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: "rgba(7, 19, 48, 0.78)",
            display: "grid",
            placeItems: "center",
            padding: 20,
          }}
          onClick={() => setIsMediaModalOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "4px",
              maxWidth: 540,
              width: "100%",
              padding: 24,
              position: "relative",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsMediaModalOpen(false)}
              aria-label="Close viewer"
              style={{ position: "absolute", top: 14, right: 14, border: 0, background: "transparent", cursor: "pointer" }}
            >
              <X size={20} />
            </button>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 12 }}>
              <Sparkles size={15} style={{ color: "var(--champagne)" }} />
              <strong style={{ fontFamily: "var(--font-display-stack)", fontSize: "1.2rem", fontWeight: 400, color: "var(--midnight)" }}>
                Interactive 360° Preview — {product.name}
              </strong>
            </div>
            <div style={{ background: "#f8f7f5", padding: 24, borderRadius: 2, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioImg}
                alt={product.name}
                style={{
                  width: 300,
                  height: 300,
                  objectFit: "contain",
                  margin: "0 auto",
                  filter: metalFilter,
                  transform: `rotate(${spinDeg}deg)`,
                  transition: "transform 280ms ease, filter 220ms ease",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 16 }}>
              <button type="button" className="qs-btn qs-btn-outline-midnight qs-btn-sm" onClick={() => setSpinDeg((d) => d - 45)}>
                <RotateCcw size={14} /> Rotate Left
              </button>
              <button type="button" className="qs-btn qs-btn-outline-midnight qs-btn-sm" onClick={() => setSpinDeg((d) => d + 45)}>
                <RotateCw size={14} /> Rotate Right
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
