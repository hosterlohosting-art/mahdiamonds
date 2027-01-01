import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Diamond,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { serverStore } from "@/lib/server-store";
import { HomeFaqAccordion, PopularRingsGrid } from "@/components/home-interactive-sections";

const valuePillars = [
  "Crafted in London",
  "Ethical Sourcing",
  "GIA & IGI Certified",
  "Lifetime Warranty",
  "Free Resizing",
  "40-Day Returns",
];

const mahCategories = [
  {
    title: "Engagement Rings",
    subtitle: "Solitaires, Halos & Trilogies",
    href: "/engagement-rings",
    image: "/images/styles/solitaire.jpg",
  },
  {
    title: "Wedding Rings",
    subtitle: "Women's, Men's & Eternity Bands",
    href: "/wedding-rings",
    image: "/images/styles/diamond-band.jpg",
  },
  {
    title: "Certified Diamonds",
    subtitle: "Natural & Lab-Grown Reserves",
    href: "/diamonds",
    image: "/images/journal-diamonds.jpg",
  },
  {
    title: "Jewellery",
    subtitle: "Necklaces, Earrings & Bracelets",
    href: "/jewellery",
    image: "/images/styles/halo.jpg",
  },
  {
    title: "MAH Bespoke",
    subtitle: "One-of-a-Kind Commissions",
    href: "/bespoke",
    image: "/images/mah-atelier-concept.png",
  },
  {
    title: "The Atelier",
    subtitle: "London Bench Craftsmanship",
    href: "/atelier",
    image: "/images/mah-atelier-sketch.jpg",
  },
  {
    title: "MAH Signatures",
    subtitle: "Octagonal Royal Silhouettes",
    href: "/jewellery/signatures",
    image: "/images/mah-hero-concept.png",
  },
];

const diamondShapes = [
  { name: "Round", icon: "/images/shapes/round.png" },
  { name: "Oval", icon: "/images/shapes/oval.png" },
  { name: "Cushion", icon: "/images/shapes/cushion.png" },
  { name: "Pear", icon: "/images/shapes/pear.png" },
  { name: "Emerald", icon: "/images/shapes/emerald.png" },
  { name: "Princess", icon: "/images/shapes/princess.png" },
  { name: "Heart", icon: "/images/shapes/heart.png" },
  { name: "Marquise", icon: "/images/shapes/marquise.png" },
  { name: "Asscher", icon: "/images/shapes/asscher.png" },
  { name: "Radiant", icon: "/images/shapes/radiant.png" },
];

const clientReviews = [
  {
    quote:
      "The Mayfair consultation felt effortless. Seeing three GIA oval diamonds side-by-side under natural light made the decision crystal clear.",
    author: "Charlotte & James W.",
    detail: "The Aurora Solitaire · 1.52ct Oval",
  },
  {
    quote:
      "From CAD preview to London Assay Office hallmarking, MAH kept us updated at every milestone. The hidden diamond bezel is breathtaking.",
    author: "Priya & Aarav S.",
    detail: "Bespoke Platinum Trilogy · 2.04ct",
  },
  {
    quote:
      "Unmatched craftsmanship and transparent pricing. We compared lab-grown and natural stones transparently without a hint of sales pressure.",
    author: "Oliver H.",
    detail: "Pavé Solitaire · 18k Yellow Gold",
  },
];

export default function Home() {
  const popularEngagementRings = serverStore
    .getProducts({ category: "engagement" })
    .slice(0, 8);

  return (
    <main id="main-content">
      {/* 1. 50/50 Split Hero (Queensmith layout in MAH Midnight Blue & Champagne) */}
      <section className="qs-hero" aria-labelledby="mah-hero-heading">
        <div className="qs-hero-copy">
          <h1>Hatton Garden &amp; Mayfair Jewellers</h1>
          <h2 id="mah-hero-heading">
            Handcrafted diamond rings, made to order in London.
          </h2>
          <p>
            Pair a British-hallmarked setting with an individually certified GIA or IGI diamond—crafted in our Mayfair &amp; Hatton Garden atelier for a lifetime of brilliance.
          </p>
          <div className="qs-hero-actions">
            <Link href="/engagement-rings" className="qs-btn qs-btn-white">
              Shop Engagement Rings <ArrowRight size={14} />
            </Link>
            <Link href="/appointments" className="qs-btn qs-btn-outline-white">
              Book Appointment
            </Link>
          </div>
        </div>
        <div className="qs-hero-media">
          <Image
            src="/images/mah-hero-concept.png"
            alt="MAH Solitaire diamond engagement ring beside midnight-blue presentation box"
            fill
            priority
            sizes="(max-width: 820px) 100vw, 50vw"
          />
        </div>
      </section>

      {/* 2. 6-Pillar Value-Proposition Tick Bar */}
      <section className="qs-tick-bar" aria-label="MAH Guarantees">
        <div className="shell qs-tick-grid">
          {valuePillars.map((pillar) => (
            <div key={pillar} className="qs-tick-item">
              <Check size={14} />
              <span>{pillar}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Dual Action Cards + Promotional Offer Banner */}
      <section className="qs-band-ivory">
        <div className="shell">
          <div className="qs-dual-grid">
            <div className="qs-action-card">
              <div>
                <p className="qs-eyebrow">3-Step Ring Builder</p>
                <h2 className="qs-title-sm">Start creating your engagement ring</h2>
                <p>
                  Choose your architectural setting, select a certified natural or lab-grown diamond, and refine metal, band style, and hidden diamond details.
                </p>
              </div>
              <div>
                <Link href="/engagement-rings" className="qs-btn qs-btn-midnight qs-btn-sm">
                  Start Creating <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="qs-action-card">
              <div>
                <p className="qs-eyebrow">Meet Online or In-Store</p>
                <h2 className="qs-title-sm">Book your complimentary appointment</h2>
                <p>
                  Visit our Mayfair Flagship or Hatton Garden Atelier—or connect via HD video—for a relaxed 60-minute consultation with a GIA diamond specialist.
                </p>
              </div>
              <div>
                <Link href="/appointments" className="qs-btn qs-btn-outline-midnight qs-btn-sm">
                  <CalendarDays size={13} /> Book Free Appointment
                </Link>
              </div>
            </div>
          </div>

          {/* Engagement Ring Offer Banner (wired to live MAHGIFT backend promo code) */}
          <div className="qs-promo-banner">
            <div>
              <span className="qs-promo-code">
                <Sparkles size={12} /> Code: MAHGIFT
              </span>
              <h3 className="qs-title-sm" style={{ marginTop: 14 }}>
                Complimentary 0.50ct Diamond Stud Earrings with Engagement Ring Orders
              </h3>
              <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: "8px 0 0" }}>
                Apply code <strong>MAHGIFT</strong> in your bag on qualifying engagement ring orders over £1,500.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link href="/engagement-rings" className="qs-btn qs-btn-midnight qs-btn-sm">
                Shop Engagement Rings
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Shop by Category Horizontal Slider (MAH Categories) */}
      <section className="qs-band-white" aria-labelledby="categories-heading">
        <div className="shell">
          <div className="qs-section-head">
            <div>
              <p className="qs-eyebrow">Maison Collections</p>
              <h2 id="categories-heading" className="qs-title-md">
                Shop by Category
              </h2>
            </div>
            <Link href="/jewellery" className="qs-btn-underline">
              Explore All Creations <ArrowRight size={13} />
            </Link>
          </div>
          <div className="qs-scroll-rail">
            {mahCategories.map((cat) => (
              <Link key={cat.title} href={cat.href} className="qs-cat-card">
                <div className="qs-cat-media">
                  <Image src={cat.image} alt={cat.title} fill sizes="260px" />
                </div>
                <div className="qs-cat-body">
                  <strong>{cat.title}</strong>
                  <small>{cat.subtitle}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Verified Reviews Strip */}
      <section className="qs-band-ivory" aria-label="Client reviews">
        <div className="shell">
          <div className="qs-section-head" style={{ marginBottom: 28 }}>
            <div>
              <p className="qs-eyebrow">Rated Excellent 4.9 / 5</p>
              <h2 className="qs-title-md">Trusted by couples across London &amp; worldwide</h2>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--champagne)" }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={16} fill="currentColor" />
              ))}
              <span style={{ color: "var(--midnight)", fontSize: "0.82rem", fontWeight: 600, marginLeft: 6 }}>
                1,700+ Verified Reviews
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {clientReviews.map((review) => (
              <div
                key={review.author}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--qs-border)",
                  borderRadius: "var(--qs-radius)",
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: 3, color: "var(--champagne)", marginBottom: 12 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-body)", lineHeight: 1.6 }}>
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div style={{ borderTop: "1px solid var(--qs-border)", paddingTop: 12 }}>
                  <strong style={{ display: "block", fontSize: "0.82rem", color: "var(--midnight)" }}>
                    {review.author}
                  </strong>
                  <small style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{review.detail}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Dual Entry-Point Builder Banner */}
      <section className="qs-band-white" aria-label="Start your ring journey">
        <div className="shell qs-builder-grid">
          <Link href="/engagement-rings" className="qs-builder-tile">
            <Image src="/images/styles/solitaire.jpg" alt="Start with a ring setting" fill sizes="(max-width: 820px) 100vw, 50vw" />
            <span className="qs-builder-shade" />
            <div className="qs-builder-content">
              <p className="qs-eyebrow" style={{ color: "var(--champagne-light)" }}>
                Create Your Engagement Ring
              </p>
              <h3>Start with a Setting</h3>
              <p>
                Explore solitaire, halo, pavé, and trilogy designs handcrafted in Platinum and 18k Gold, then pair your ideal stone.
              </p>
              <span className="qs-btn qs-btn-white qs-btn-sm">
                Choose a Setting <ArrowRight size={13} />
              </span>
            </div>
          </Link>

          <Link href="/diamonds/search" className="qs-builder-tile">
            <Image src="/images/journal-diamonds.jpg" alt="Start with a certified diamond" fill sizes="(max-width: 820px) 100vw, 50vw" />
            <span className="qs-builder-shade" />
            <div className="qs-builder-content">
              <p className="qs-eyebrow" style={{ color: "var(--champagne-light)" }}>
                Search Live Certified Inventory
              </p>
              <h3>Start with a Diamond</h3>
              <p>
                Filter GIA &amp; IGI natural and lab-grown diamonds by carat, colour, clarity, cut, table %, depth %, and ratio.
              </p>
              <span className="qs-btn qs-btn-white qs-btn-sm">
                Search Diamonds <ArrowRight size={13} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 7. Popular Engagement Rings with Interactive Metal Swatches */}
      <section className="qs-band-ivory" aria-labelledby="popular-rings-heading">
        <div className="shell">
          <div className="qs-section-head">
            <div>
              <p className="qs-eyebrow">Most Loved Designs</p>
              <h2 id="popular-rings-heading" className="qs-title-md">
                Popular Engagement Rings
              </h2>
            </div>
            <Link href="/engagement-rings" className="qs-btn-underline">
              View All Engagement Rings <ArrowRight size={13} />
            </Link>
          </div>

          <PopularRingsGrid rings={popularEngagementRings} />
        </div>
      </section>

      {/* 8. Shop Diamonds by Shape Strip (10 Shapes) */}
      <section className="qs-band-white" aria-labelledby="shapes-strip-heading">
        <div className="shell">
          <div className="qs-section-head">
            <div>
              <p className="qs-eyebrow">Natural &amp; Lab-Grown</p>
              <h2 id="shapes-strip-heading" className="qs-title-md">
                Shop Diamonds by Shape
              </h2>
            </div>
            <Link href="/diamonds/search" className="qs-btn-underline">
              Search All Loose Diamonds <ArrowRight size={13} />
            </Link>
          </div>

          <div className="qs-shapes-strip">
            {diamondShapes.map((shape) => (
              <Link
                key={shape.name}
                href={`/diamonds/search?shape=${encodeURIComponent(shape.name)}`}
                className="qs-shape-tile"
              >
                <Image src={shape.icon} alt={`${shape.name} diamond`} width={40} height={40} />
                <span>{shape.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. MAH Bespoke & Atelier Craftsmanship Feature (Midnight Blue Band) */}
      <section className="qs-band-midnight">
        <div className="shell" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48, alignItems: "center" }}>
          <div style={{ position: "relative", minHeight: 380, borderRadius: "var(--qs-radius)", overflow: "hidden" }}>
            <Image
              src="/images/mah-atelier-concept.png"
              alt="MAH London Atelier master goldsmith"
              fill
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div>
            <p className="qs-eyebrow" style={{ color: "var(--champagne-light)" }}>
              MAH Bespoke &amp; The Atelier
            </p>
            <h2 className="qs-title-md" style={{ color: "#ffffff", marginBottom: 16 }}>
              Say &ldquo;Yes&rdquo; with British-hallmarked craftsmanship.
            </h2>
            <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: 24 }}>
              Every ring is cast, hand-set under microscope, and independently verified by the London Assay Office. Looking for something truly one-of-a-kind? Work directly with our Hatton Garden master jewellers.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.82rem", color: "rgba(255,255,255,0.9)" }}>
                <Award size={16} style={{ color: "var(--champagne)" }} />
                <span>London Assay Hallmarked</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.82rem", color: "rgba(255,255,255,0.9)" }}>
                <ShieldCheck size={16} style={{ color: "var(--champagne)" }} />
                <span>Lifetime Care &amp; Warranty</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.82rem", color: "rgba(255,255,255,0.9)" }}>
                <Diamond size={16} style={{ color: "var(--champagne)" }} />
                <span>Direct Diamond Sourcing</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.82rem", color: "rgba(255,255,255,0.9)" }}>
                <Sparkles size={16} style={{ color: "var(--champagne)" }} />
                <span>Bespoke CAD &amp; Gouache</span>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
              <Link href="/bespoke" className="qs-btn qs-btn-champagne qs-btn-sm">
                Explore MAH Bespoke <ArrowRight size={13} />
              </Link>
              <Link href="/atelier" className="qs-btn qs-btn-outline-white qs-btn-sm">
                Inside The Atelier
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Expandable FAQ Accordion */}
      <section className="qs-band-white" aria-label="Frequently asked questions">
        <div className="shell">
          <HomeFaqAccordion />
        </div>
      </section>
    </main>
  );
}
