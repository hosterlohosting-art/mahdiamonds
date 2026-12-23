"use client";

import { useMemo, useState } from "react";
import { Calculator, Copy, Download, Lock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  BAND_DEPTH_OPTIONS,
  BAND_METALS,
  BAND_PROFILES,
  BAND_WIDTHS_MM,
  TOTAL_PRICING_MATRIX_ROWS,
  UK_FINGER_SIZES,
  calculateConfidentialBandQuote,
  generateAllPricingRowsCsv,
  type BandMetal,
  type BandProfile,
} from "@/lib/wedding-band-pricing";

export function AdminPricingCalculator() {
  const [profile, setProfile] = useState<BandProfile>("Traditional Court");
  const [metal, setMetal] = useState<BandMetal>("Platinum 950");
  const [fingerSize, setFingerSize] = useState<string>("S");
  const [widthMm, setWidthMm] = useState<number>(5);
  const [depthMm, setDepthMm] = useState<number>(1.4);

  const selectedMetalSpec =
    BAND_METALS.find((m) => m.name === metal) || BAND_METALS[3];

  const [customMetalRate, setCustomMetalRate] = useState<string>(
    String(selectedMetalSpec.defaultMetalGbpPerG)
  );
  const [profitMarkupPct, setProfitMarkupPct] = useState<number>(90);
  const [vatPct, setVatPct] = useState<number>(20);

  const handleMetalChange = (nextMetal: BandMetal) => {
    setMetal(nextMetal);
    const spec = BAND_METALS.find((m) => m.name === nextMetal);
    if (spec) setCustomMetalRate(String(spec.defaultMetalGbpPerG));
  };

  const quote = useMemo(() => {
    const parsedRate = parseFloat(customMetalRate);
    return calculateConfidentialBandQuote(
      { profile, metal, fingerSize, widthMm, depthMm },
      {
        metalGbpPerG: Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : undefined,
        profitMarkupPct,
        vatPct,
      }
    );
  }, [profile, metal, fingerSize, widthMm, depthMm, customMetalRate, profitMarkupPct, vatPct]);

  const handleDownloadCsv = () => {
    const csv = generateAllPricingRowsCsv({ profitMarkupPct, vatPct });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MAH_Wedding_Bands_${TOTAL_PRICING_MATRIX_ROWS}_Rows.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported all ${TOTAL_PRICING_MATRIX_ROWS.toLocaleString()} pricing rows (CSV).`);
  };

  const handleCopyCsv = async () => {
    try {
      const csv = generateAllPricingRowsCsv({ profitMarkupPct, vatPct });
      await navigator.clipboard.writeText(csv);
      toast.success(`Copied all ${TOTAL_PRICING_MATRIX_ROWS.toLocaleString()} pricing rows to clipboard.`);
    } catch {
      toast.error("Clipboard copy blocked by browser. Use Download CSV instead.");
    }
  };

  const handleReset = () => {
    setProfile("Traditional Court");
    setMetal("Platinum 950");
    setFingerSize("S");
    setWidthMm(5);
    setDepthMm(1.4);
    setCustomMetalRate("34.74");
    setProfitMarkupPct(90);
    setVatPct(20);
  };

  const gbp = (val: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);

  return (
    <div style={{ display: "grid", gap: 24 }}>
      {/* Confidentiality Notice */}
      <div
        className="admin-callout"
        style={{
          background: "#0C1B54",
          color: "#FFFFFF",
          borderColor: "rgba(197, 168, 128, 0.45)",
        }}
      >
        <Lock size={18} style={{ color: "#F2D675", flexShrink: 0 }} />
        <div>
          <strong style={{ color: "#F2D675" }}>
            CONFIDENTIAL MAH PRICING RECIPE — INTERNAL ADMIN ONLY
          </strong>
          <p style={{ color: "rgba(255,255,255,0.78)", marginTop: 4 }}>
            This engine holds MAH&apos;s proprietary wedding band weights, metal rates, labour rates, and markup logic ({TOTAL_PRICING_MATRIX_ROWS.toLocaleString()} combinations). Public storefront pages only receive the final retail price and estimated weight.
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* LEFT: CONTROLS PANEL */}
        <section className="admin-card" style={{ padding: 24 }}>
          <div className="admin-card-head" style={{ marginBottom: 20 }}>
            <div>
              <p>Ring Dimensions &amp; Spot Inputs</p>
              <h2>Wedding Band Calculator</h2>
            </div>
            <button
              type="button"
              className="admin-secondary"
              onClick={handleReset}
              title="Reset to default reference"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <label className="setting-field">
              Profile
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value as BandProfile)}
              >
                {BAND_PROFILES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="setting-field">
              Metal
              <select
                value={metal}
                onChange={(e) => handleMetalChange(e.target.value as BandMetal)}
              >
                {BAND_METALS.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="setting-field">
              UK Finger Size (D–Z)
              <select
                value={fingerSize}
                onChange={(e) => setFingerSize(e.target.value)}
              >
                {UK_FINGER_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="setting-field">
              Width (mm)
              <select
                value={widthMm}
                onChange={(e) => setWidthMm(Number(e.target.value))}
              >
                {BAND_WIDTHS_MM.map((w) => (
                  <option key={w} value={w}>
                    {w} mm
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Depth / Weight Category Radios */}
          <fieldset
            style={{
              border: "none",
              padding: 0,
              margin: "0 0 20px 0",
            }}
          >
            <legend
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "var(--muted)",
                marginBottom: 10,
              }}
            >
              Depth / Weight Category
            </legend>
            <div style={{ display: "grid", gap: 8 }}>
              {BAND_DEPTH_OPTIONS.map((opt) => (
                <label
                  key={opt.category}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 14px",
                    border:
                      depthMm === opt.depthMm
                        ? "1px solid #0C1B54"
                        : "1px solid var(--silver)",
                    background:
                      depthMm === opt.depthMm ? "rgba(12,27,84,0.04)" : "#fff",
                    cursor: "pointer",
                    fontSize: "0.88rem",
                  }}
                >
                  <input
                    type="radio"
                    name="band-depth"
                    checked={depthMm === opt.depthMm}
                    onChange={() => setDepthMm(opt.depthMm)}
                    style={{ width: "auto", minHeight: "auto" }}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Editable Metal Price Override */}
          <label className="setting-field" style={{ marginBottom: 20 }}>
            Metal price per gram (£) — editable override
            <input
              type="number"
              step="0.01"
              min="0"
              value={customMetalRate}
              onChange={(e) => setCustomMetalRate(e.target.value)}
            />
          </label>

          {/* Profit Markup & VAT Sliders */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <label className="setting-field">
              <span style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Profit markup</span>
                <strong>{profitMarkupPct}%</strong>
              </span>
              <input
                type="range"
                min={20}
                max={200}
                step={5}
                value={profitMarkupPct}
                onChange={(e) => setProfitMarkupPct(Number(e.target.value))}
                style={{ padding: 0, minHeight: 28, border: "none" }}
              />
            </label>

            <label className="setting-field">
              <span style={{ display: "flex", justifyContent: "space-between" }}>
                <span>VAT</span>
                <strong>{vatPct}%</strong>
              </span>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={vatPct}
                onChange={(e) => setVatPct(Number(e.target.value))}
                style={{ padding: 0, minHeight: 28, border: "none" }}
              />
            </label>
          </div>
        </section>

        {/* RIGHT: LIVE BREAKDOWN & CSV EXPORT */}
        <section className="admin-card" style={{ padding: 24 }}>
          <div
            style={{
              background: "#071330",
              color: "#FFFFFF",
              padding: "20px 24px",
              marginBottom: 20,
              border: "1px solid rgba(197, 168, 128, 0.35)",
            }}
          >
            <span
              style={{
                display: "block",
                fontSize: "0.72rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#E0CEB0",
                marginBottom: 6,
              }}
            >
              Estimated final selling price including VAT
            </span>
            <strong
              style={{
                fontFamily: "var(--font-display-stack)",
                fontSize: "2.4rem",
                fontWeight: 500,
                color: "#FFFFFF",
              }}
            >
              {gbp(quote.retailGbp)}
            </strong>
          </div>

          <div style={{ display: "grid", gap: 0 }}>
            {[
              ["Profile", quote.profile],
              ["Metal", quote.metal],
              ["Finger size", quote.fingerSize],
              ["Width / Depth", `${quote.widthMm} / ${quote.depthMm} mm`],
              ["Estimated weight", `${quote.weightG.toFixed(3)} g`],
              ["Metal rate", `${gbp(quote.metalGbpPerG)}/g`],
              ["Labour rate", `${gbp(quote.labourGbpPerG)}/g`],
              ["Metal cost", gbp(quote.metalCostGbp)],
              ["Labour cost", gbp(quote.labourCostGbp)],
              ["Combined cost", gbp(quote.totalCostGbp)],
              [`Profit markup (${quote.profitMarkupPct}%)`, gbp(quote.profitGbp)],
              [`VAT (${quote.vatPct}%)`, gbp(quote.vatGbp)],
              ["Final retail price", gbp(quote.retailGbp)],
            ].map(([label, val], idx, arr) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "9px 0",
                  borderBottom:
                    idx < arr.length - 1 ? "1px solid var(--silver)" : "none",
                  fontSize: "0.86rem",
                  fontWeight: idx === arr.length - 1 ? 700 : 400,
                }}
              >
                <span style={{ color: "var(--muted)" }}>{label}</span>
                <strong>{val}</strong>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              className="admin-primary"
              onClick={handleDownloadCsv}
              style={{ flex: 1 }}
            >
              <Download size={14} /> Download {TOTAL_PRICING_MATRIX_ROWS.toLocaleString()} Rows (CSV)
            </button>
            <button
              type="button"
              className="admin-secondary"
              onClick={handleCopyCsv}
            >
              <Copy size={14} /> Copy CSV
            </button>
          </div>

          <p
            style={{
              marginTop: 16,
              fontSize: "0.75rem",
              color: "var(--muted)",
              lineHeight: 1.5,
            }}
          >
            <Calculator size={13} style={{ display: "inline", marginRight: 6 }} />
            Note: A {quote.profitMarkupPct}% markup produces a{" "}
            <strong>{quote.grossMarginPct}% gross margin</strong> before VAT. Calibrate finished weights against workshop castings when updating supplier spot rates.
          </p>
        </section>
      </div>
    </div>
  );
}
