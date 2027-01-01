"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Sparkles, CalendarDays } from "lucide-react";
import type { Product } from "@/lib/demo-data";
import { useDemoStore } from "@/components/demo-store-provider";

const METAL_SWATCHES = [
  { label: "Platinum", gradient: "linear-gradient(135deg, #F5F7F9 0%, #D9DDE0 50%, #AEB5BC 100%)" },
  { label: "18k Yellow Gold", gradient: "linear-gradient(135deg, #F2D675 0%, #D4AF37 52%, #A6821A 100%)" },
  { label: "18k Rose Gold", gradient: "linear-gradient(135deg, #F3C7AD 0%, #DFAA8D 52%, #B67A5C 100%)" },
  { label: "18k White Gold", gradient: "linear-gradient(135deg, #FFFFFF 0%, #E3E6E8 50%, #BFC5CA 100%)" },
];

function getMetalFilter(metal: string): string {
  const m = metal.toLowerCase();
  if (m.includes("platinum")) return "saturate(0.06) brightness(1.06) contrast(1.04)";
  if (m.includes("white gold")) return "saturate(0.03) brightness(1.09) contrast(1.03)";
  if (m.includes("rose gold")) return "hue-rotate(-24deg) saturate(1.18) brightness(0.99)";
  return "saturate(1.06) contrast(1.02)";
}

export function PopularRingsGrid({ rings }: { rings: Product[] }) {
  const store = useDemoStore();
  const [selectedMetals, setSelectedMetals] = useState<Record<string, string>>({});
  const [hoveredMetals, setHoveredMetals] = useState<Record<string, string | null>>({});

  return (
    <div className="qs-ring-grid">
      {rings.map((ring) => {
        const selectedMetal = selectedMetals[ring.id] || ring.metal || "Platinum";
        const activeMetal = hoveredMetals[ring.id] || selectedMetal;
        const activeImage = ring.image;
        const metalFilter = getMetalFilter(activeMetal);
        const href = `/engagement-rings/configure?id=${encodeURIComponent(ring.id)}&metal=${encodeURIComponent(selectedMetal)}`;

        return (
          <div key={ring.id} className="qs-ring-card">
            <Link href={href} className="qs-ring-media">
              {ring.badge && <span className="qs-ring-badge">{ring.badge}</span>}
              <Image
                src={activeImage}
                alt={`${ring.name} in ${activeMetal}`}
                fill
                sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 25vw"
                style={{
                  filter: metalFilter,
                  transition: "filter 240ms cubic-bezier(0.4, 0, 0.2, 1), transform 350ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              />
            </Link>
            <div className="qs-ring-body">
              <div
                className="qs-swatches"
                role="group"
                aria-label={`Metal options for ${ring.name}`}
                onMouseLeave={() =>
                  setHoveredMetals((prev) => ({
                    ...prev,
                    [ring.id]: null,
                  }))
                }
              >
                {METAL_SWATCHES.map((swatch) => {
                  const isActive = activeMetal.toLowerCase() === swatch.label.toLowerCase();
                  return (
                    <button
                      key={swatch.label}
                      type="button"
                      title={swatch.label}
                      aria-label={`Select ${swatch.label}`}
                      className={`qs-swatch-dot ${isActive ? "active" : ""}`}
                      style={{ background: swatch.gradient }}
                      onMouseEnter={() =>
                        setHoveredMetals((prev) => ({
                          ...prev,
                          [ring.id]: swatch.label,
                        }))
                      }
                      onFocus={() =>
                        setHoveredMetals((prev) => ({
                          ...prev,
                          [ring.id]: swatch.label,
                        }))
                      }
                      onClick={() =>
                        setSelectedMetals((prev) => ({
                          ...prev,
                          [ring.id]: swatch.label,
                        }))
                      }
                    />
                  );
                })}
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", marginLeft: "4px" }}>
                  {activeMetal}
                </span>
              </div>

              <Link href={href}>
                <h3 className="qs-ring-title">{ring.name}</h3>
              </Link>
              <p className="qs-ring-desc">{ring.description}</p>
              <div className="qs-ring-price">
                <span>From </span>
                {store.formatMoney(ring.price)} <span>setting</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: "How do I design my own engagement ring with MAH?",
    a: "You can start by choosing an engagement ring setting and then selecting a compatible GIA or IGI certified diamond—or start with your ideal loose diamond and pair it with a handcrafted London setting. You can also click 'Choose one for me' on any ring page for an instant gemologist recommendation.",
  },
  {
    q: "What is the difference between natural and lab-grown diamonds?",
    a: "Both natural and lab-grown diamonds are chemically, physically, and optically identical pure carbon crystals. Natural diamonds formed deep within the Earth over billions of years, while lab-grown diamonds are cultivated in controlled chambers and typically offer larger carat sizes for the same budget.",
  },
  {
    q: "How long does it take to craft my ring?",
    a: "Every made-to-order MAH ring is handcrafted in our London atelier in 3 to 4 weeks, including independent British hallmarking at the London Assay Office. Selected Quickship designs are available for faster dispatch.",
  },
  {
    q: "Do you offer complimentary resizing and lifetime care?",
    a: "Yes. Every MAH ring includes complimentary resizing within 60 days, a 40-day returns policy on standard designs, and our Lifetime Craftsmanship Warranty covering annual inspections, ultrasonic cleaning, and claw checks.",
  },
  {
    q: "Can I book an in-person or virtual diamond consultation?",
    a: "Yes—our complimentary 60-minute consultations are available in person at our Mayfair Flagship and Hatton Garden Atelier, or online via high-definition video with a dedicated GIA-trained specialist.",
  },
  {
    q: "Are all MAH diamonds independently certified?",
    a: "Every centre diamond is individually graded by the Gemological Institute of America (GIA) or the International Gemological Institute (IGI), laser-inscribed on the girdle, and accompanied by its official dossier.",
  },
  {
    q: "Can I commission a completely bespoke ring or remodelling?",
    a: "Absolutely. Through MAH Bespoke, our master goldsmiths and CAD designers translate your vision—or heirloom stones—from gouache sketches to 3D wax models and a hallmarked one-of-a-kind creation.",
  },
];

export function HomeFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="qs-faq-layout">
      <div>
        <p className="qs-eyebrow">Frequently Asked Questions</p>
        <h2 className="qs-title-md" style={{ marginBottom: 14 }}>
          Everything you need to know before getting started.
        </h2>
        <p style={{ color: "var(--muted)", fontSize: "0.92rem", marginBottom: 28 }}>
          Speak directly with our Hatton Garden & Mayfair diamond specialists—zero pressure, pure gemological guidance.
        </p>
        <div
          style={{
            background: "var(--ivory)",
            border: "1px solid var(--qs-border)",
            borderRadius: "var(--qs-radius)",
            padding: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, color: "var(--midnight)" }}>
            <Sparkles size={18} style={{ color: "var(--champagne)" }} />
            <strong style={{ fontFamily: "var(--font-display-stack)", fontSize: "1.15rem", fontWeight: 400 }}>
              Private Client Concierge
            </strong>
          </div>
          <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: "0 0 18px" }}>
            Book a complimentary 60-minute consultation in Mayfair, Hatton Garden, or online.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="/appointments" className="qs-btn qs-btn-midnight qs-btn-sm">
              <CalendarDays size={14} /> Book Appointment
            </Link>
            <Link href="/expert" className="qs-btn qs-btn-outline-midnight qs-btn-sm">
              Speak to an Expert <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      <div>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="qs-faq-item">
              <button
                type="button"
                className="qs-faq-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
              >
                <h3>{item.q}</h3>
                <ChevronDown
                  size={18}
                  style={{
                    color: "var(--champagne)",
                    flexShrink: 0,
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 220ms ease",
                  }}
                />
              </button>
              {isOpen && <div className="qs-faq-answer">{item.a}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
