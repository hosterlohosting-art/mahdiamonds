"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  LayoutGrid,
  List,
  Sparkles,
  ExternalLink,
  X,
} from "lucide-react";
import { diamonds as fallbackDiamonds, type Diamond } from "@/lib/demo-data";
import { useDemoStore } from "@/components/demo-store-provider";
import { DiamondShapeLineIcon, DiamondStudioVisual } from "@/components/queensmith-icons";

const ALL_SHAPES = [
  "Round",
  "Oval",
  "Pear",
  "Heart",
  "Cushion",
  "Emerald",
  "Princess",
  "Asscher",
  "Radiant",
  "Marquise",
];

const COLOUR_OPTIONS = ["D", "E", "F", "G", "H", "I", "J"];
const CLARITY_OPTIONS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CUT_OPTIONS = ["Ideal", "Excellent", "Very Good", "Good"];
const LAB_OPTIONS = ["GIA", "IGI"];
const POLISH_OPTIONS = ["Excellent", "Very Good", "Good"];
const SYMMETRY_OPTIONS = ["Excellent", "Very Good", "Good"];
const FLUOR_OPTIONS = ["None", "Faint", "Medium", "Strong"];

function isRecommendedDiamond(d: Diamond): boolean {
  const idealCut = ["Ideal", "Excellent"].includes(d.cut);
  const topColour = ["D", "E", "F"].includes(d.colour);
  const eyeClean = ["FL", "IF", "VVS1", "VVS2", "VS1"].includes(d.clarity);
  return idealCut && topColour && eyeClean;
}

function getGrowthMethod(d: Diamond, idx: number): "CVD" | "HPHT" {
  if (d.reportNumber?.endsWith("1") || d.reportNumber?.endsWith("3") || idx % 3 === 0) return "CVD";
  return "HPHT";
}

function formatDiamondTitle(d: Diamond): string {
  const shapeLabel =
    d.shape.toLowerCase() === "round" ? "Round Brilliant" : `${d.shape} Cut`;
  return `${d.carat.toFixed(2)}ct ${shapeLabel}`;
}

export interface QueensmithDiamondPickerProps {
  mode: "ring" | "loose";
  compatibleRingName?: string;
  initialShape?: string;
  initialType?: "Natural" | "Lab-grown";
  lockShape?: boolean;
  onSelectDiamond?: (diamond: Diamond) => void;
  selectedDiamondId?: string | null;
  onShapeChange?: (shape: string) => void;
}

export function QueensmithDiamondPicker({
  mode,
  compatibleRingName,
  initialShape = "Round",
  initialType = "Lab-grown",
  lockShape = false,
  onSelectDiamond,
  selectedDiamondId,
  onShapeChange,
}: QueensmithDiamondPickerProps) {
  const store = useDemoStore();

  const [originType, setOriginType] = useState<"Natural" | "Lab-grown">(initialType);
  const [selectedShape, setSelectedShape] = useState<string>(initialShape || "All");
  const [minCarat, setMinCarat] = useState<number>(0.3);
  const [maxCarat, setMaxCarat] = useState<number>(7.0);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [selectedClarities, setSelectedClarities] = useState<string[]>([]);
  const [selectedCuts, setSelectedCuts] = useState<string[]>([]);
  const [growthMethods, setGrowthMethods] = useState<("HPHT" | "CVD")[]>([]);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [onlyInStore, setOnlyInStore] = useState(false);
  const [onlyMahGrown, setOnlyMahGrown] = useState(false);

  // More Filters
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [selectedLabs, setSelectedLabs] = useState<string[]>([]);
  const [selectedPolish, setSelectedPolish] = useState<string>("All");
  const [selectedSymmetry, setSelectedSymmetry] = useState<string>("All");
  const [selectedFluorescence, setSelectedFluorescence] = useState<string>("All");
  const [minTable, setMinTable] = useState<number>(45);
  const [maxTable, setMaxTable] = useState<number>(90);
  const [minDepth, setMinDepth] = useState<number>(45);
  const [maxDepth, setMaxDepth] = useState<number>(90);
  const [minRatio, setMinRatio] = useState<number>(0.5);
  const [maxRatio, setMaxRatio] = useState<number>(3.0);

  // View & Pagination
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("carat-asc");
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Live API Data
  const [liveDiamonds, setLiveDiamonds] = useState<Diamond[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    setSelectedShape(initialShape || "All");
  }, [initialShape]);

  useEffect(() => {
    setOriginType(initialType);
  }, [initialType]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          type: originType,
          shape: selectedShape === "All" ? "All" : selectedShape,
          minCarat: String(minCarat),
          maxCarat: String(maxCarat),
          minPrice: String(minPrice),
          maxPrice: String(maxPrice),
          minTable: String(minTable),
          maxTable: String(maxTable),
          minDepth: String(minDepth),
          maxDepth: String(maxDepth),
          minRatio: String(minRatio),
          maxRatio: String(maxRatio),
          limit: "48",
          hasImage: "true",
        });
        if (selectedColours.length > 0) params.set("colour", selectedColours.join(","));
        if (selectedClarities.length > 0) params.set("clarity", selectedClarities.join(","));
        if (selectedCuts.length > 0) params.set("cut", selectedCuts.join(","));
        if (selectedPolish !== "All") params.set("polish", selectedPolish);
        if (selectedSymmetry !== "All") params.set("symmetry", selectedSymmetry);
        if (selectedFluorescence !== "All") params.set("fluorescence", selectedFluorescence);

        const res = await fetch(`/api/diamonds?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { diamonds?: Diamond[] };
          if (Array.isArray(data.diamonds) && data.diamonds.length > 0) {
            setLiveDiamonds(data.diamonds);
          } else {
            setLiveDiamonds([]);
          }
        }
      } catch {
        // Fallback smoothly to local reserve
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    originType,
    selectedShape,
    minCarat,
    maxCarat,
    minPrice,
    maxPrice,
    selectedPolish,
    selectedSymmetry,
    selectedFluorescence,
    minTable,
    maxTable,
    minDepth,
    maxDepth,
    minRatio,
    maxRatio,
    selectedColours,
    selectedClarities,
    selectedCuts,
  ]);

  // Combine live Nivoda pool with fallback reserve so results are always rich and authentic
  const sourcePool = useMemo(() => {
    if (liveDiamonds.length >= 4) return liveDiamonds;
    const localMatching = fallbackDiamonds.filter((d) => d.type === originType);
    const merged = [...liveDiamonds];
    for (const d of localMatching) {
      if (!merged.some((x) => x.id === d.id)) merged.push(d);
    }
    return merged;
  }, [liveDiamonds, originType]);

  const toggleArr = <T,>(arr: T[], val: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const filtered = useMemo(() => {
    return sourcePool
      .map((d, idx) => ({
        diamond: d,
        growthMethod: d.type === "Lab-grown" ? getGrowthMethod(d, idx) : undefined,
        recommended: isRecommendedDiamond(d),
      }))
      .filter(({ diamond: d, growthMethod, recommended }) => {
        if (d.type !== originType) return false;
        if (selectedShape !== "All" && d.shape.toLowerCase() !== selectedShape.toLowerCase()) return false;
        if (d.carat < minCarat || d.carat > maxCarat) return false;
        if (d.price < minPrice || d.price > maxPrice) return false;
        if (selectedColours.length > 0 && !selectedColours.includes(d.colour)) return false;
        if (selectedClarities.length > 0 && !selectedClarities.includes(d.clarity)) return false;
        if (selectedCuts.length > 0 && !selectedCuts.includes(d.cut)) return false;
        if (selectedLabs.length > 0 && !selectedLabs.includes(d.certificate)) return false;
        if (selectedPolish !== "All" && d.polish && d.polish !== selectedPolish) return false;
        if (selectedSymmetry !== "All" && d.symmetry && d.symmetry !== selectedSymmetry) return false;
        if (selectedFluorescence !== "All" && d.fluorescence && d.fluorescence !== selectedFluorescence) return false;
        if (typeof d.table === "number" && (d.table < minTable || d.table > maxTable)) return false;
        if (typeof d.depth === "number" && (d.depth < minDepth || d.depth > maxDepth)) return false;
        if (typeof d.ratio === "number" && (d.ratio < minRatio || d.ratio > maxRatio)) return false;
        if (originType === "Lab-grown" && growthMethods.length > 0 && growthMethod && !growthMethods.includes(growthMethod)) {
          return false;
        }
        if (onlyRecommended && !recommended) return false;
        if (onlyInStore && d.source === "nivoda") return false;
        if (onlyMahGrown && originType !== "Lab-grown") return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "carat-asc") return a.diamond.carat - b.diamond.carat;
        if (sortBy === "carat-desc") return b.diamond.carat - a.diamond.carat;
        if (sortBy === "price-asc") return a.diamond.price - b.diamond.price;
        if (sortBy === "price-desc") return b.diamond.price - a.diamond.price;
        return 0;
      });
  }, [
    sourcePool,
    originType,
    selectedShape,
    minCarat,
    maxCarat,
    minPrice,
    maxPrice,
    selectedColours,
    selectedClarities,
    selectedCuts,
    selectedLabs,
    selectedPolish,
    selectedSymmetry,
    selectedFluorescence,
    minTable,
    maxTable,
    minDepth,
    maxDepth,
    minRatio,
    maxRatio,
    growthMethods,
    onlyRecommended,
    onlyInStore,
    onlyMahGrown,
    sortBy,
  ]);

  const visibleRows = filtered.slice(0, visibleCount);

  // Chunk into rows of 4 for full-width inline drawer expansion right underneath the clicked card's row
  const gridChunks = useMemo(() => {
    const rows: (typeof visibleRows)[] = [];
    for (let i = 0; i < visibleRows.length; i += 4) {
      rows.push(visibleRows.slice(i, i + 4));
    }
    return rows;
  }, [visibleRows]);

  const resetAllFilters = () => {
    setMinCarat(0.3);
    setMaxCarat(7.0);
    setMinPrice(0);
    setMaxPrice(150000);
    setSelectedColours([]);
    setSelectedClarities([]);
    setSelectedCuts([]);
    setGrowthMethods([]);
    setSelectedLabs([]);
    setSelectedPolish("All");
    setSelectedSymmetry("All");
    setSelectedFluorescence("All");
    setMinTable(45);
    setMaxTable(90);
    setMinDepth(45);
    setMaxDepth(90);
    setMinRatio(0.5);
    setMaxRatio(3.0);
    setOnlyRecommended(false);
    setOnlyInStore(false);
    setOnlyMahGrown(false);
    if (!lockShape) setSelectedShape("All");
  };

  const handleChooseDiamond = (d: Diamond) => {
    if (onSelectDiamond) {
      onSelectDiamond(d);
    } else {
      store.addDiamond(d);
    }
  };

  return (
    <div className="qsd-shell">
      {/* Dark Midnight Compatibility Header Banner (matches Queensmith dark strip) */}
      {compatibleRingName && (
        <div className="qsd-compat-bar">
          <div className="shell">
            Showing diamonds compatible with the{" "}
            <strong>{compatibleRingName.replace(/^the\s+/i, "")}</strong> engagement ring
            {selectedShape !== "All" ? ` (${selectedShape})` : ""}
          </div>
        </div>
      )}

      {/* Optional Shape Selector Bar (on loose diamond search or when unlocked) */}
      {!lockShape && (
        <div className="qsd-shapes-bar">
          <div className="shell qsd-shapes-inner">
            <button
              type="button"
              className={`qsd-shape-btn ${selectedShape === "All" ? "active" : ""}`}
              onClick={() => {
                setSelectedShape("All");
                onShapeChange?.("All");
              }}
            >
              <span style={{ fontSize: "0.7rem", fontWeight: 500, letterSpacing: "1px", textTransform: "uppercase" }}>
                All Shapes
              </span>
            </button>
            {ALL_SHAPES.map((shape) => {
              const active = selectedShape.toLowerCase() === shape.toLowerCase();
              return (
                <button
                  key={shape}
                  type="button"
                  className={`qsd-shape-btn ${active ? "active" : ""}`}
                  onClick={() => {
                    setSelectedShape(shape);
                    onShapeChange?.(shape);
                  }}
                >
                  <DiamondShapeLineIcon shape={shape} size={26} />
                  <span>{shape}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 2-Column Queensmith Layout: Filter Sidebar + 4-Col Diamond Grid / List */}
      <div className="shell qsd-layout">
        {/* LEFT FILTER SIDEBAR */}
        <aside className="qsd-sidebar" aria-label="Diamond filters">
          {/* Natural / Lab Grown Origin Toggle */}
          <div className="qsd-origin-row">
            <button
              type="button"
              className={`qsd-origin-btn ${originType === "Natural" ? "active" : ""}`}
              onClick={() => setOriginType("Natural")}
            >
              Natural
            </button>
            <button
              type="button"
              className={`qsd-origin-btn ${originType === "Lab-grown" ? "active" : ""}`}
              onClick={() => setOriginType("Lab-grown")}
            >
              Lab Grown
            </button>
          </div>

          {/* Carat Weight */}
          <div className="qsd-filter-group">
            <div className="qsd-filter-label">
              Carat Weight <Info size={13} className="qsd-info-icon" />
            </div>
            <div className="qsd-range-inputs">
              <div className="qsd-range-box">
                <span>min</span>
                <input
                  type="number"
                  step={0.05}
                  min={0.2}
                  max={10}
                  value={minCarat}
                  onChange={(e) => setMinCarat(Math.max(0.2, Number(e.target.value) || 0.3))}
                />
              </div>
              <span className="qsd-range-to">to</span>
              <div className="qsd-range-box">
                <span>max</span>
                <input
                  type="number"
                  step={0.1}
                  min={0.3}
                  max={15}
                  value={maxCarat}
                  onChange={(e) => setMaxCarat(Math.min(15, Number(e.target.value) || 7))}
                />
              </div>
            </div>
          </div>

          {/* Colour */}
          <div className="qsd-filter-group">
            <div className="qsd-filter-label">
              Colour <Info size={13} className="qsd-info-icon" />
            </div>
            <div className="qsd-pill-row">
              {COLOUR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`qsd-pill-btn ${selectedColours.includes(c) ? "active" : ""}`}
                  onClick={() => toggleArr(selectedColours, c, setSelectedColours)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Clarity */}
          <div className="qsd-filter-group">
            <div className="qsd-filter-label">
              Clarity <Info size={13} className="qsd-info-icon" />
            </div>
            <div className="qsd-pill-row">
              {CLARITY_OPTIONS.map((cl) => (
                <button
                  key={cl}
                  type="button"
                  className={`qsd-pill-btn ${selectedClarities.includes(cl) ? "active" : ""}`}
                  onClick={() => toggleArr(selectedClarities, cl, setSelectedClarities)}
                >
                  {cl}
                </button>
              ))}
            </div>
          </div>

          {/* Cut */}
          <div className="qsd-filter-group">
            <div className="qsd-filter-label">
              Cut <Info size={13} className="qsd-info-icon" />
            </div>
            <div className="qsd-pill-row">
              {CUT_OPTIONS.map((ct) => (
                <button
                  key={ct}
                  type="button"
                  className={`qsd-pill-btn qsd-pill-wide ${selectedCuts.includes(ct) ? "active" : ""}`}
                  onClick={() => toggleArr(selectedCuts, ct, setSelectedCuts)}
                >
                  {ct}
                </button>
              ))}
            </div>
          </div>

          {/* Growth Method (Lab Grown) */}
          {originType === "Lab-grown" && (
            <div className="qsd-filter-group">
              <div className="qsd-filter-label">
                Growth Method <Info size={13} className="qsd-info-icon" />
              </div>
              <div className="qsd-two-col-pills">
                {(["HPHT", "CVD"] as const).map((gm) => (
                  <button
                    key={gm}
                    type="button"
                    className={`qsd-pill-btn ${growthMethods.includes(gm) ? "active" : ""}`}
                    onClick={() => toggleArr(growthMethods, gm, setGrowthMethods)}
                  >
                    {gm}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Checkboxes (matching Queensmith sidebar) */}
          <div className="qsd-checkbox-group">
            {originType === "Lab-grown" && (
              <label className="qsd-checkbox-row">
                <input
                  type="checkbox"
                  checked={onlyMahGrown}
                  onChange={(e) => setOnlyMahGrown(e.target.checked)}
                />
                <Sparkles size={13} style={{ color: "var(--champagne)" }} />
                <span>Curated by MAH</span>
                <Info size={12} className="qsd-info-icon" />
              </label>
            )}
            <label className="qsd-checkbox-row">
              <input
                type="checkbox"
                checked={onlyInStore}
                onChange={(e) => setOnlyInStore(e.target.checked)}
              />
              <span>View In Store</span>
              <Info size={12} className="qsd-info-icon" />
            </label>
            <label className="qsd-checkbox-row">
              <input
                type="checkbox"
                checked={onlyRecommended}
                onChange={(e) => setOnlyRecommended(e.target.checked)}
              />
              <span>Recommended</span>
              <Info size={12} className="qsd-info-icon" />
            </label>
          </div>

          {/* Collapsible More Filters Accordion */}
          <div className="qsd-more-filters">
            <button
              type="button"
              className="qsd-more-trigger"
              onClick={() => setMoreFiltersOpen((o) => !o)}
              aria-expanded={moreFiltersOpen}
            >
              <span>More Filters</span>
              {moreFiltersOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {moreFiltersOpen && (
              <div className="qsd-more-body">
                {/* Certification */}
                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Certification</div>
                  <div className="qsd-two-col-pills">
                    {LAB_OPTIONS.map((lab) => (
                      <button
                        key={lab}
                        type="button"
                        className={`qsd-pill-btn ${selectedLabs.includes(lab) ? "active" : ""}`}
                        onClick={() => toggleArr(selectedLabs, lab, setSelectedLabs)}
                      >
                        {lab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Price (£)</div>
                  <div className="qsd-range-inputs">
                    <div className="qsd-range-box">
                      <span>min</span>
                      <input
                        type="number"
                        step={250}
                        min={0}
                        value={minPrice}
                        onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value) || 0))}
                      />
                    </div>
                    <span className="qsd-range-to">to</span>
                    <div className="qsd-range-box">
                      <span>max</span>
                      <input
                        type="number"
                        step={500}
                        min={500}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Math.max(500, Number(e.target.value) || 150000))}
                      />
                    </div>
                  </div>
                </div>

                {/* Polish / Symmetry / Fluorescence */}
                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Polish</div>
                  <select className="qsd-select" value={selectedPolish} onChange={(e) => setSelectedPolish(e.target.value)}>
                    <option value="All">All</option>
                    {POLISH_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>

                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Symmetry</div>
                  <select className="qsd-select" value={selectedSymmetry} onChange={(e) => setSelectedSymmetry(e.target.value)}>
                    <option value="All">All</option>
                    {SYMMETRY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>

                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Fluorescence</div>
                  <select className="qsd-select" value={selectedFluorescence} onChange={(e) => setSelectedFluorescence(e.target.value)}>
                    <option value="All">All</option>
                    {FLUOR_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>

                {/* Table % / Depth % / Ratio */}
                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Table % (45 – 90)</div>
                  <div className="qsd-range-inputs">
                    <div className="qsd-range-box">
                      <span>min</span>
                      <input type="number" min={45} max={90} value={minTable} onChange={(e) => setMinTable(Number(e.target.value) || 45)} />
                    </div>
                    <span className="qsd-range-to">to</span>
                    <div className="qsd-range-box">
                      <span>max</span>
                      <input type="number" min={45} max={90} value={maxTable} onChange={(e) => setMaxTable(Number(e.target.value) || 90)} />
                    </div>
                  </div>
                </div>

                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Depth % (45 – 90)</div>
                  <div className="qsd-range-inputs">
                    <div className="qsd-range-box">
                      <span>min</span>
                      <input type="number" min={45} max={90} value={minDepth} onChange={(e) => setMinDepth(Number(e.target.value) || 45)} />
                    </div>
                    <span className="qsd-range-to">to</span>
                    <div className="qsd-range-box">
                      <span>max</span>
                      <input type="number" min={45} max={90} value={maxDepth} onChange={(e) => setMaxDepth(Number(e.target.value) || 90)} />
                    </div>
                  </div>
                </div>

                <div className="qsd-filter-group">
                  <div className="qsd-filter-label">Ratio (0.5 – 3.0)</div>
                  <div className="qsd-range-inputs">
                    <div className="qsd-range-box">
                      <span>min</span>
                      <input type="number" step={0.05} min={0.5} max={3} value={minRatio} onChange={(e) => setMinRatio(Number(e.target.value) || 0.5)} />
                    </div>
                    <span className="qsd-range-to">to</span>
                    <div className="qsd-range-box">
                      <span>max</span>
                      <input type="number" step={0.05} min={0.5} max={3} value={maxRatio} onChange={(e) => setMaxRatio(Number(e.target.value) || 3)} />
                    </div>
                  </div>
                </div>

                <button type="button" className="qsd-reset-btn" onClick={resetAllFilters}>
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT MAIN AREA: TOP BAR + 4-COLUMN GRID / LIST */}
        <div className="qsd-main">
          <div className="qsd-toolbar">
            <div className="qsd-view-toggle">
              <button
                type="button"
                className={viewMode === "grid" ? "active" : ""}
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid size={14} /> Grid view
              </button>
              <button
                type="button"
                className={viewMode === "list" ? "active" : ""}
                onClick={() => setViewMode("list")}
              >
                <List size={15} /> List view
              </button>
              <span className="qsd-count">
                {isLoading ? "Updating..." : `${filtered.length} diamonds`}
              </span>
            </div>

            <div className="qsd-sort-wrap">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort diamonds"
              >
                <option value="carat-asc">Carat Weight (Low)</option>
                <option value="carat-desc">Carat Weight (High)</option>
                <option value="price-asc">Price (Low)</option>
                <option value="price-desc">Price (High)</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="qsd-empty">
              <p>No diamonds match your current filters.</p>
              <button type="button" className="qs-btn qs-btn-outline-midnight qs-btn-sm" onClick={resetAllFilters}>
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="qsd-grid-rows">
              {gridChunks.map((row, rowIdx) => {
                const expandedInRow = row.find((entry) => entry.diamond.id === expandedId);
                return (
                  <React.Fragment key={`row-${rowIdx}`}>
                    <div className="qsd-grid-4">
                      {row.map(({ diamond: d, growthMethod, recommended }) => {
                        const isExpanded = expandedId === d.id;
                        const isSelected = selectedDiamondId === d.id;
                        const badge = d.type === "Lab-grown" ? growthMethod : d.certificate;

                        return (
                          <article
                            key={d.id}
                            className={`qsd-card ${isExpanded ? "is-expanded" : ""} ${isSelected ? "is-selected" : ""}`}
                          >
                            <button
                              type="button"
                              className="qsd-card-visual-btn"
                              onClick={() => setExpandedId(isExpanded ? null : d.id)}
                              aria-label={`Inspect ${formatDiamondTitle(d)}`}
                            >
                              <DiamondStudioVisual
                                shape={d.shape}
                                carat={d.carat}
                                image={d.image}
                                colour={d.colour}
                                badge={badge}
                              />
                            </button>

                            <div className="qsd-card-body">
                              <div className="qsd-card-price">{store.formatMoney(d.price)}</div>
                              <div className="qsd-card-title">{formatDiamondTitle(d)}</div>
                              <div className="qsd-card-specs">
                                {d.colour}, {d.clarity}, {d.cut}
                              </div>

                              {recommended && (
                                <span className="qsd-rec-pill">Recommended</span>
                              )}

                              <div className="qsd-card-footer">
                                <button
                                  type="button"
                                  className="qsd-more-info-btn"
                                  onClick={() => setExpandedId(isExpanded ? null : d.id)}
                                >
                                  More Info{" "}
                                  {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </button>
                                <span className="qsd-lab-mark">{d.certificate}</span>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* FULL-WIDTH INLINE EXPANDING DRAWER (Queensmith Exact Pattern) */}
                    {expandedInRow && (
                      <DiamondInlineDrawer
                        diamond={expandedInRow.diamond}
                        growthMethod={expandedInRow.growthMethod}
                        mode={mode}
                        priceFormatted={store.formatMoney(expandedInRow.diamond.price)}
                        onClose={() => setExpandedId(null)}
                        onSelect={() => handleChooseDiamond(expandedInRow.diamond)}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            /* CLEAN LIST VIEW */
            <div className="qsd-list">
              <div className="qsd-list-head">
                <span>Diamond</span>
                <span>Carat</span>
                <span>Colour</span>
                <span>Clarity</span>
                <span>Cut</span>
                <span>Cert</span>
                <span>Price</span>
                <span style={{ textAlign: "right" }}>Action</span>
              </div>
              {visibleRows.map(({ diamond: d, growthMethod, recommended }) => {
                const isExpanded = expandedId === d.id;
                return (
                  <React.Fragment key={d.id}>
                    <div className={`qsd-list-row ${isExpanded ? "is-expanded" : ""}`}>
                      <div className="qsd-list-dia-cell">
                        <div className="qsd-list-thumb">
                          <DiamondShapeLineIcon shape={d.shape} size={26} />
                        </div>
                        <div>
                          <strong>{formatDiamondTitle(d)}</strong>
                          <small>
                            {d.type}
                            {growthMethod ? ` · ${growthMethod}` : ""}
                            {recommended ? " · Recommended" : ""}
                          </small>
                        </div>
                      </div>
                      <span>{d.carat.toFixed(2)}ct</span>
                      <span>{d.colour}</span>
                      <span>{d.clarity}</span>
                      <span>{d.cut}</span>
                      <span>{d.certificate}</span>
                      <strong>{store.formatMoney(d.price)}</strong>
                      <div className="qsd-list-actions">
                        <button
                          type="button"
                          className="qsd-more-info-btn"
                          onClick={() => setExpandedId(isExpanded ? null : d.id)}
                        >
                          {isExpanded ? "Hide" : "Info"}
                        </button>
                        <button
                          type="button"
                          className="qs-btn qs-btn-midnight qs-btn-sm"
                          style={{ padding: "8px 14px", fontSize: "0.65rem" }}
                          onClick={() => handleChooseDiamond(d)}
                        >
                          {mode === "ring" ? "Select" : "Add"}
                        </button>
                      </div>
                    </div>
                    {isExpanded && (
                      <DiamondInlineDrawer
                        diamond={d}
                        growthMethod={growthMethod}
                        mode={mode}
                        priceFormatted={store.formatMoney(d.price)}
                        onClose={() => setExpandedId(null)}
                        onSelect={() => handleChooseDiamond(d)}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* Load More Results Button */}
          {visibleCount < filtered.length && (
            <div className="qsd-load-more">
              <button
                type="button"
                className="qs-btn qs-btn-outline-midnight qs-btn-sm"
                onClick={() => setVisibleCount((c) => c + 12)}
              >
                Load more results ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DiamondInlineDrawer({
  diamond: d,
  growthMethod,
  mode,
  priceFormatted,
  onClose,
  onSelect,
}: {
  diamond: Diamond;
  growthMethod?: "CVD" | "HPHT";
  mode: "ring" | "loose";
  priceFormatted: string;
  onClose: () => void;
  onSelect: () => void;
}) {
  const attrs: [string, string][] = [
    ["Type", d.type],
    ["Shape", d.shape],
    ["Carat Weight", `${d.carat.toFixed(2)}ct`],
    ["Cut", d.cut],
    ["Colour", d.colour],
    ["Clarity", d.clarity],
    ["Fluorescence", d.fluorescence || "None"],
    ["Availability", d.availability || "Available"],
    ["Growth Method", d.type === "Lab-grown" ? growthMethod || "CVD" : "Natural Earth"],
    ["Polish", d.polish || "Excellent"],
    ["Symmetry", d.symmetry || "Excellent"],
    ["Table", d.table ? `${d.table}%` : "57.0%"],
    ["Depth", d.depth ? `${d.depth}%` : "61.8%"],
    ["Ratio", d.ratio ? d.ratio.toFixed(2) : "1.00"],
  ];

  return (
    <div className="qsd-drawer" role="region" aria-label={`${formatDiamondTitle(d)} full specification`}>
      <button type="button" className="qsd-drawer-close" onClick={onClose} aria-label="Close diamond details">
        <X size={18} />
      </button>

      <div className="qsd-drawer-media">
        <DiamondStudioVisual
          shape={d.shape}
          carat={d.carat}
          image={d.image}
          colour={d.colour}
          badge={d.certificate}
          size="detail"
        />
        {d.reportNumber && (
          <div className="qsd-drawer-report">
            {d.certificate} Report #{d.reportNumber}
            <div style={{ display: "flex", gap: 10 }}>
              {d.video && (
                <a href={d.video} target="_blank" rel="noreferrer">
                  <ExternalLink size={12} /> 360° Video
                </a>
              )}
              {d.certificateUrl && (
                <a href={d.certificateUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={12} /> Report
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="qsd-drawer-info">
        <div className="qsd-drawer-head">
          <div>
            <h3>{formatDiamondTitle(d)}</h3>
            <p>
              {d.type} · {d.colour} Colour · {d.clarity} Clarity · {d.cut} Cut · {d.certificate} Certified
            </p>
          </div>
          <div className="qsd-drawer-price">{priceFormatted}</div>
        </div>

        <div className="qsd-attr-grid">
          {attrs.map(([label, val]) => (
            <div key={label} className="qsd-attr-cell">
              <span>{label}</span>
              <strong>{val}</strong>
            </div>
          ))}
        </div>

        <div className="qsd-drawer-actions">
          <button type="button" className="qs-btn qs-btn-midnight" onClick={onSelect}>
            <Check size={15} />
            {mode === "ring" ? "SELECT DIAMOND" : "ADD TO BAG"} | {priceFormatted}
          </button>
          <Link
            href={`/diamonds/detail?id=${encodeURIComponent(d.id)}`}
            className="qs-btn qs-btn-outline-midnight"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
