import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DemoStoreProvider } from "@/components/demo-store-provider";
import { Toaster } from "@/components/ui/sonner";
import { MaisonStructuredData } from "@/components/json-ld";
import { MaisonPreviewGate } from "@/components/maison-preview-gate";
import "./globals.css";
import "./queensmith-mah.css";

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mahdiamonds.co.uk"),
  title: {
    default: "MAH Diamonds | Hatton Garden & Mayfair Fine Jewellers London",
    template: "%s · MAH Diamonds London",
  },
  description:
    "Award-winning London diamond jewellers crafting certified engagement rings, wedding bands, loose natural and lab-grown diamonds, and bespoke fine jewellery.",
  keywords: [
    "diamond engagement rings london",
    "mayfair fine jewellery",
    "hatton garden diamonds",
    "GIA certified diamonds",
    "IGI lab grown diamonds",
    "bespoke engagement ring london",
    "british hallmarking act 1973",
    "haute joaillerie",
  ],
  authors: [{ name: "MAH Diamonds Ltd" }],
  creator: "MAH Diamonds London",
  publisher: "MAH Diamonds Ltd",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "https://mahdiamonds.co.uk",
    siteName: "MAH Diamonds London",
    title: "MAH Diamonds | Hatton Garden & Mayfair Fine Jewellers London",
    description:
      "Handcrafted certified engagement rings, wedding bands, and loose diamonds in Mayfair & Hatton Garden.",
    images: [
      {
        url: "/images/mah-hero-concept.png",
        width: 1200,
        height: 630,
        alt: "MAH Diamonds Solitaire Ring Presentation Box",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAH Diamonds | Hatton Garden & Mayfair Fine Jewellers London",
    description:
      "Handcrafted certified engagement rings, wedding bands, and loose diamonds in Mayfair & Hatton Garden.",
    images: ["/images/mah-hero-concept.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="https://use.typekit.net/eqs8npe.css" />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root {
                --font-display-stack: "Utopia Std", "Newsreader", "Times New Roman", Georgia, serif;
                --font-editorial-stack: "Utopia Std", "Newsreader", Georgia, serif;
                --font-sans-stack: "Sailec", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
                --font-serif: var(--font-display-stack);
                --font-sans: var(--font-sans-stack);
              }
              html, body {
                font-family: var(--font-sans-stack) !important;
                font-size: 15px;
                line-height: 1.55;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
              }
              h1, h2, h3, h4, h5, h6,
              .font-serif,
              .font-display,
              [class*="font-serif"],
              [class*="font-display"],
              .brand-mah,
              .category-title,
              .route-section-number,
              .lux-collection-content strong,
              .lux-story strong,
              .lux-signature-copy h2,
              .qs-pdp-title,
              .qs-pdp-section-title,
              .qs-atelier-content h3,
              .qs-editorial-feature h2,
              .qs-love-header h2 {
                font-family: var(--font-display-stack) !important;
                font-weight: 400;
                letter-spacing: -0.015em;
              }
              button, input, select, textarea,
              .button,
              .text-link,
              .eyebrow,
              .nav-link,
              .appointment-bar,
              .footer-links,
              .font-sans,
              [class*="font-sans"] {
                font-family: var(--font-sans-stack) !important;
              }
              .eyebrow {
                letter-spacing: 2px !important;
                font-size: 0.72rem !important;
                text-transform: uppercase !important;
                font-weight: 500 !important;
              }
              .nav-link,
              .desktop-nav a {
                letter-spacing: 1.5px !important;
                font-size: 0.68rem !important;
                text-transform: uppercase !important;
                font-weight: 500 !important;
              }
              .button,
              .qs-primary-cta {
                letter-spacing: 2px !important;
                font-size: 0.75rem !important;
                text-transform: uppercase !important;
                font-weight: 500 !important;
                border-radius: 3px !important;
              }
              .appointment-bar {
                letter-spacing: 1.5px !important;
                font-size: 0.65rem !important;
                text-transform: uppercase !important;
                font-weight: 500 !important;
              }
              svg:not(.svg-raw),
              .lucide,
              [class*="lucide-"] {
                stroke-width: 1.35px !important;
                vector-effect: non-scaling-stroke;
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var o = new MutationObserver(function(m) {
                  for (var i = 0; i < m.length; i++) {
                    if (m[i].type === 'attributes' && m[i].attributeName && m[i].attributeName.indexOf('bis_') === 0) {
                      m[i].target.removeAttribute(m[i].attributeName);
                    }
                  }
                });
                o.observe(document.documentElement, { attributes: true, subtree: true });
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className={[display.variable, sans.variable].join(" ")} suppressHydrationWarning>
        <MaisonStructuredData />
        <MaisonPreviewGate>
          <DemoStoreProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <Toaster position="top-right" />
          </DemoStoreProvider>
        </MaisonPreviewGate>
      </body>
    </html>
  );
}
