"use client";

import React from "react";

export type DiamondShapeName =
  | "Round"
  | "Oval"
  | "Pear"
  | "Heart"
  | "Cushion"
  | "Emerald"
  | "Princess"
  | "Asscher"
  | "Radiant"
  | "Marquise";

/**
 * Crisp inline vector line-art facet icons matching Queensmith's PDP selector.
 */
export function DiamondShapeLineIcon({
  shape,
  size = 28,
  className = "",
}: {
  shape: string;
  size?: number;
  className?: string;
}) {
  const s = shape.toLowerCase();

  const commonProps = {
    width: size,
    height: size,
    viewBox: "0 0 40 40",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.05,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
    className: `svg-raw ${className}`,
    "aria-hidden": true,
  };

  if (s === "round") {
    return (
      <svg {...commonProps}>
        <circle cx="20" cy="20" r="15" />
        <polygon points="20,11 26.4,13.6 29,20 26.4,26.4 20,29 13.6,26.4 11,20 13.6,13.6" />
        <line x1="20" y1="5" x2="20" y2="11" />
        <line x1="20" y1="29" x2="20" y2="35" />
        <line x1="5" y1="20" x2="11" y2="20" />
        <line x1="29" y1="20" x2="35" y2="20" />
        <line x1="9.4" y1="9.4" x2="13.6" y2="13.6" />
        <line x1="26.4" y1="26.4" x2="30.6" y2="30.6" />
        <line x1="30.6" y1="9.4" x2="26.4" y2="13.6" />
        <line x1="13.6" y1="26.4" x2="9.4" y2="30.6" />
        <line x1="13.6" y1="13.6" x2="20" y2="5" opacity="0.55" />
        <line x1="26.4" y1="13.6" x2="20" y2="5" opacity="0.55" />
        <line x1="13.6" y1="26.4" x2="20" y2="35" opacity="0.55" />
        <line x1="26.4" y1="26.4" x2="20" y2="35" opacity="0.55" />
        <line x1="11" y1="20" x2="9.4" y2="9.4" opacity="0.55" />
        <line x1="29" y1="20" x2="30.6" y2="9.4" opacity="0.55" />
        <line x1="11" y1="20" x2="9.4" y2="30.6" opacity="0.55" />
        <line x1="29" y1="20" x2="30.6" y2="30.6" opacity="0.55" />
      </svg>
    );
  }

  if (s === "oval") {
    return (
      <svg {...commonProps}>
        <ellipse cx="20" cy="20" rx="11" ry="15" />
        <ellipse cx="20" cy="20" rx="6" ry="9" />
        <line x1="20" y1="5" x2="20" y2="11" />
        <line x1="20" y1="29" x2="20" y2="35" />
        <line x1="9" y1="20" x2="14" y2="20" />
        <line x1="26" y1="20" x2="31" y2="20" />
        <line x1="12.2" y1="9.4" x2="15.8" y2="13.6" />
        <line x1="27.8" y1="9.4" x2="24.2" y2="13.6" />
        <line x1="12.2" y1="30.6" x2="15.8" y2="26.4" />
        <line x1="27.8" y1="30.6" x2="24.2" y2="26.4" />
        <line x1="15.8" y1="13.6" x2="20" y2="5" opacity="0.5" />
        <line x1="24.2" y1="13.6" x2="20" y2="5" opacity="0.5" />
        <line x1="15.8" y1="26.4" x2="20" y2="35" opacity="0.5" />
        <line x1="24.2" y1="26.4" x2="20" y2="35" opacity="0.5" />
      </svg>
    );
  }

  if (s === "pear") {
    return (
      <svg {...commonProps}>
        <path d="M20 4.5 C25 12 31 19 31 25 C31 31.2 26 35.5 20 35.5 C14 35.5 9 31.2 9 25 C9 19 15 12 20 4.5 Z" />
        <path d="M20 11 C23 16 26.2 20 26.2 24.5 C26.2 28.2 23.5 30.8 20 30.8 C16.5 30.8 13.8 28.2 13.8 24.5 C13.8 20 17 16 20 11 Z" />
        <line x1="20" y1="4.5" x2="20" y2="11" />
        <line x1="20" y1="30.8" x2="20" y2="35.5" />
        <line x1="9" y1="25" x2="13.8" y2="24.5" />
        <line x1="31" y1="25" x2="26.2" y2="24.5" />
        <line x1="13.8" y1="15.5" x2="16.4" y2="18.2" />
        <line x1="26.2" y1="15.5" x2="23.6" y2="18.2" />
        <line x1="12.5" y1="32" x2="15.5" y2="28.6" />
        <line x1="27.5" y1="32" x2="24.5" y2="28.6" />
      </svg>
    );
  }

  if (s === "heart") {
    return (
      <svg {...commonProps}>
        <path d="M20 34 C19 33 6 24.5 6 15.2 C6 10.5 9.8 7 14.3 7 C17.1 7 19.2 8.6 20 10.6 C20.8 8.6 22.9 7 25.7 7 C30.2 7 34 10.5 34 15.2 C34 24.5 21 33 20 34 Z" />
        <path d="M20 29 C19 28.2 11 22.5 11 16 C11 13.2 13 11.4 15.3 11.4 C17.2 11.4 19 12.8 20 14.8 C21 12.8 22.8 11.4 24.7 11.4 C27 11.4 29 13.2 29 16 C29 22.5 21 28.2 20 29 Z" />
        <line x1="20" y1="10.6" x2="20" y2="14.8" />
        <line x1="20" y1="29" x2="20" y2="34" />
        <line x1="6" y1="15.2" x2="11" y2="16" />
        <line x1="34" y1="15.2" x2="29" y2="16" />
        <line x1="12" y1="25" x2="15" y2="23" />
        <line x1="28" y1="25" x2="25" y2="23" />
        <line x1="10" y1="8.5" x2="13" y2="12" />
        <line x1="30" y1="8.5" x2="27" y2="12" />
      </svg>
    );
  }

  if (s === "cushion") {
    return (
      <svg {...commonProps}>
        <rect x="6" y="7" width="28" height="26" rx="8" />
        <rect x="11.5" y="12" width="17" height="16" rx="4.5" />
        <line x1="20" y1="7" x2="20" y2="12" />
        <line x1="20" y1="28" x2="20" y2="33" />
        <line x1="6" y1="20" x2="11.5" y2="20" />
        <line x1="28.5" y1="20" x2="34" y2="20" />
        <line x1="8.5" y1="9.5" x2="13.2" y2="13.8" />
        <line x1="31.5" y1="9.5" x2="26.8" y2="13.8" />
        <line x1="8.5" y1="30.5" x2="13.2" y2="26.2" />
        <line x1="31.5" y1="30.5" x2="26.8" y2="26.2" />
        <line x1="13.2" y1="13.8" x2="20" y2="7" opacity="0.45" />
        <line x1="26.8" y1="13.8" x2="20" y2="7" opacity="0.45" />
        <line x1="13.2" y1="26.2" x2="20" y2="33" opacity="0.45" />
        <line x1="26.8" y1="26.2" x2="20" y2="33" opacity="0.45" />
      </svg>
    );
  }

  if (s === "emerald") {
    return (
      <svg {...commonProps}>
        <polygon points="13.5,5 26.5,5 30.5,9 30.5,31 26.5,35 13.5,35 9.5,31 9.5,9" />
        <polygon points="15.2,8.5 24.8,8.5 27.5,11.2 27.5,28.8 24.8,31.5 15.2,31.5 12.5,28.8 12.5,11.2" />
        <polygon points="16.8,12 23.2,12 24.8,13.6 24.8,26.4 23.2,28 16.8,28 15.2,26.4 15.2,13.6" />
        <line x1="13.5" y1="5" x2="16.8" y2="12" />
        <line x1="26.5" y1="5" x2="23.2" y2="12" />
        <line x1="30.5" y1="9" x2="24.8" y2="13.6" />
        <line x1="30.5" y1="31" x2="24.8" y2="26.4" />
        <line x1="26.5" y1="35" x2="23.2" y2="28" />
        <line x1="13.5" y1="35" x2="16.8" y2="28" />
        <line x1="9.5" y1="31" x2="15.2" y2="26.4" />
        <line x1="9.5" y1="9" x2="15.2" y2="13.6" />
      </svg>
    );
  }

  if (s === "princess") {
    return (
      <svg {...commonProps}>
        <rect x="6" y="6" width="28" height="28" />
        <rect x="11.5" y="11.5" width="17" height="17" />
        <line x1="6" y1="6" x2="34" y2="34" opacity="0.65" />
        <line x1="34" y1="6" x2="6" y2="34" opacity="0.65" />
        <line x1="20" y1="6" x2="11.5" y2="11.5" opacity="0.5" />
        <line x1="20" y1="6" x2="28.5" y2="11.5" opacity="0.5" />
        <line x1="20" y1="34" x2="11.5" y2="28.5" opacity="0.5" />
        <line x1="20" y1="34" x2="28.5" y2="28.5" opacity="0.5" />
      </svg>
    );
  }

  if (s === "asscher") {
    return (
      <svg {...commonProps}>
        <polygon points="11.5,5.5 28.5,5.5 34.5,11.5 34.5,28.5 28.5,34.5 11.5,34.5 5.5,28.5 5.5,11.5" />
        <polygon points="13.8,9.5 26.2,9.5 30.5,13.8 30.5,26.2 26.2,30.5 13.8,30.5 9.5,26.2 9.5,13.8" />
        <polygon points="16,13.5 24,13.5 26.5,16 26.5,24 24,26.5 16,26.5 13.5,24 13.5,16" />
        <line x1="11.5" y1="5.5" x2="16" y2="13.5" />
        <line x1="28.5" y1="5.5" x2="24" y2="13.5" />
        <line x1="34.5" y1="11.5" x2="26.5" y2="16" />
        <line x1="34.5" y1="28.5" x2="26.5" y2="24" />
        <line x1="28.5" y1="34.5" x2="24" y2="26.5" />
        <line x1="11.5" y1="34.5" x2="16" y2="26.5" />
        <line x1="5.5" y1="28.5" x2="13.5" y2="24" />
        <line x1="5.5" y1="11.5" x2="13.5" y2="16" />
      </svg>
    );
  }

  if (s === "radiant") {
    return (
      <svg {...commonProps}>
        <polygon points="13,5 27,5 30.5,8.5 30.5,31.5 27,35 13,35 9.5,31.5 9.5,8.5" />
        <polygon points="15.5,10 24.5,10 26.5,12 26.5,28 24.5,30 15.5,30 13.5,28 13.5,12" />
        <line x1="13" y1="5" x2="15.5" y2="10" />
        <line x1="27" y1="5" x2="24.5" y2="10" />
        <line x1="30.5" y1="8.5" x2="26.5" y2="12" />
        <line x1="30.5" y1="31.5" x2="26.5" y2="28" />
        <line x1="27" y1="35" x2="24.5" y2="30" />
        <line x1="13" y1="35" x2="15.5" y2="30" />
        <line x1="9.5" y1="31.5" x2="13.5" y2="28" />
        <line x1="9.5" y1="8.5" x2="13.5" y2="12" />
        <line x1="13.5" y1="12" x2="26.5" y2="28" opacity="0.5" />
        <line x1="26.5" y1="12" x2="13.5" y2="28" opacity="0.5" />
      </svg>
    );
  }

  // Marquise
  return (
    <svg {...commonProps}>
      <path d="M20 4 C26.5 11.5 29.5 16.5 29.5 20 C29.5 23.5 26.5 28.5 20 36 C13.5 28.5 10.5 23.5 10.5 20 C10.5 16.5 13.5 11.5 20 4 Z" />
      <path d="M20 10.5 C23.8 14.8 25.4 17.8 25.4 20 C25.4 22.2 23.8 25.2 20 29.5 C16.2 25.2 14.6 22.2 14.6 20 C14.6 17.8 16.2 14.8 20 10.5 Z" />
      <line x1="20" y1="4" x2="20" y2="10.5" />
      <line x1="20" y1="29.5" x2="20" y2="36" />
      <line x1="10.5" y1="20" x2="14.6" y2="20" />
      <line x1="25.4" y1="20" x2="29.5" y2="20" />
      <line x1="13.5" y1="13.5" x2="16.5" y2="15.5" />
      <line x1="26.5" y1="13.5" x2="23.5" y2="15.5" />
      <line x1="13.5" y1="26.5" x2="16.5" y2="24.5" />
      <line x1="26.5" y1="26.5" x2="23.5" y2="24.5" />
    </svg>
  );
}

/**
 * Crisp inline vector band style icons matching Queensmith's Plain / Pavé / Scallop selector.
 */
export function BandStyleIcon({
  style,
  size = 38,
}: {
  style: "plain" | "pave" | "scallop";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.05}
      className="svg-raw"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18" strokeOpacity="0.35" />
      {/* Curved band diagonal */}
      <path d="M12 35 C18 28 23 19 25 5" />
      <path d="M18 37 C24 30 29 20 31 6" />
      {style === "pave" && (
        <>
          <circle cx="20.5" cy="25" r="2.2" />
          <circle cx="23.4" cy="19.5" r="2.2" />
          <circle cx="25.7" cy="13.8" r="2.2" />
          <circle cx="17.2" cy="30.2" r="2.1" />
        </>
      )}
      {style === "scallop" && (
        <>
          <path d="M14 29 C16 26.5 21 26.5 22.5 29 C24 25.5 24.5 22.5 26 20 C27.5 16.5 28 13.5 29 10" />
          <circle cx="18.2" cy="28.2" r="2" />
          <circle cx="21.4" cy="22.8" r="2" />
          <circle cx="24" cy="17.2" r="2" />
          <circle cx="26.2" cy="11.5" r="2" />
        </>
      )}
    </svg>
  );
}

/**
 * High-contrast studio diamond visual matching Queensmith's soft studio gray card tiles.
 * Renders the live Nivoda diamond photograph when available, or a photorealistic faceted SVG
 * diamond scaled delicately by carat weight.
 */
export function DiamondStudioVisual({
  shape,
  carat = 1.0,
  image,
  colour = "D",
  badge,
  size = "card",
}: {
  shape: string;
  carat?: number;
  image?: string | null;
  colour?: string;
  badge?: string;
  size?: "card" | "detail";
}) {
  const [imgFailed, setImgFailed] = React.useState(false);

  // Reset error state if image URL changes
  React.useEffect(() => {
    setImgFailed(false);
  }, [image]);

  // Subtle visual sizing reflecting carat weight just like Queensmith's studio cards
  const scale =
    size === "detail"
      ? 1
      : Math.max(0.68, Math.min(0.95, 0.64 + Math.min(carat, 2.5) * 0.12));

  const warmTint = ["H", "I", "J", "K"].includes((colour || "").toUpperCase())
    ? "sepia(0.14) saturate(1.1)"
    : "none";

  const showExternalImage = Boolean(image) && !imgFailed;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "1 / 1",
        background: "linear-gradient(180deg, #cfd2d6 0%, #c1c5ca 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {badge && (
        <span
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 2,
            background: "rgba(255,255,255,0.92)",
            color: "#1e2533",
            fontSize: "0.625rem",
            fontWeight: 500,
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            padding: "4px 8px",
            borderRadius: "2px",
            lineHeight: 1,
          }}
        >
          {badge}
        </span>
      )}

      {/* Subtle studio shadow shelf line */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: size === "detail" ? "10%" : "13%",
          width: `${Math.round(scale * 56)}%`,
          height: "6px",
          borderRadius: "50%",
          background: "rgba(20, 28, 42, 0.24)",
          filter: "blur(4px)",
        }}
      />

      {showExternalImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image!}
          alt={`${carat.toFixed(2)}ct ${shape} Diamond`}
          onError={() => setImgFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            position: "relative",
            zIndex: 1,
            filter: warmTint,
          }}
        />
      ) : (
        <div
          style={{
            width: `${Math.round(scale * 84)}%`,
            height: `${Math.round(scale * 84)}%`,
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            filter: `${warmTint} drop-shadow(0 6px 14px rgba(15, 25, 42, 0.2))`,
          }}
        >
          <PhotorealisticDiamondSvg shape={shape} />
        </div>
      )}
    </div>
  );
}

function PhotorealisticDiamondSvg({ shape }: { shape: string }) {
  const s = shape.toLowerCase();
  const uid = `dia-${s.replace(/[^a-z]/g, "")}`;

  // Faceted gradient studio diamond mimicking Queensmith's crisp grey/white/charcoal hearts-and-arrows render
  const isOval = s === "oval";
  const isPear = s === "pear";
  const isEmerald = s === "emerald" || s === "asscher";
  const isPrincess = s === "princess" || s === "radiant";
  const isCushion = s === "cushion";
  const isHeart = s === "heart";
  const isMarquise = s === "marquise";

  const clipId = `${uid}-clip`;

  const renderShapeClip = () => {
    if (isOval) return <ellipse cx="100" cy="100" rx="68" ry="86" />;
    if (isMarquise) return <path d="M100 10 C138 48 156 76 156 100 C156 124 138 152 100 190 C62 152 44 124 44 100 C44 76 62 48 100 10 Z" />;
    if (isPear) return <path d="M100 12 C132 54 166 94 166 130 C166 168 137 190 100 190 C63 190 34 168 34 130 C34 94 68 54 100 12 Z" />;
    if (isHeart) return <path d="M100 182 C92 175 18 122 18 68 C18 36 42 16 70 16 C86 16 96 26 100 38 C104 26 114 16 130 16 C158 16 182 36 182 68 C182 122 108 175 100 182 Z" />;
    if (isEmerald) return <polygon points="54,18 146,18 166,38 166,162 146,182 54,182 34,162 34,38" />;
    if (isPrincess) return <rect x="26" y="26" width="148" height="148" rx="4" />;
    if (isCushion) return <rect x="22" y="22" width="156" height="156" rx="42" />;
    return <circle cx="100" cy="100" r="82" />;
  };

  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%" className="svg-raw" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>{renderShapeClip()}</clipPath>
        <radialGradient id={`${uid}-base`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e5e8ed" />
          <stop offset="80%" stopColor="#aeb4bd" />
          <stop offset="100%" stopColor="#6c737d" />
        </radialGradient>
        <linearGradient id={`${uid}-facet-a`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#c9ced6" />
          <stop offset="100%" stopColor="#464d57" />
        </linearGradient>
        <linearGradient id={`${uid}-facet-b`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#eef0f3" />
          <stop offset="45%" stopColor="#858c96" />
          <stop offset="100%" stopColor="#f8f9fb" />
        </linearGradient>
        <linearGradient id={`${uid}-spark`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#dde1e7" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect width="200" height="200" fill={`url(#${uid}-base)`} />

        {/* Radiant star & pavilion facets for high-realism brilliant contrast */}
        {isEmerald ? (
          <>
            <polygon points="54,18 146,18 134,34 66,34" fill="#e9ecf0" />
            <polygon points="66,34 134,34 126,50 74,50" fill="#7c838d" />
            <polygon points="74,50 126,50 120,66 80,66" fill="#f7f8fa" />
            <polygon points="80,66 120,66 120,134 80,134" fill="#eef1f4" />
            <polygon points="54,182 146,182 134,166 66,166" fill="#59606a" />
            <polygon points="66,166 134,166 126,150 74,150" fill="#dde1e6" />
            <polygon points="74,150 126,150 120,134 80,134" fill="#9da3ac" />
            <polygon points="34,38 54,18 66,34 52,50" fill="#ffffff" />
            <polygon points="166,38 146,18 134,34 148,50" fill="#8b929c" />
            <polygon points="34,38 52,50 52,150 34,162" fill="#868d97" />
            <polygon points="52,50 68,62 68,138 52,150" fill="#f2f4f6" />
            <polygon points="166,38 148,50 148,150 166,162" fill="#4f5660" />
            <polygon points="148,50 132,62 132,138 148,150" fill="#d0d4da" />
            <polygon points="80,66 120,66 120,134 80,134" fill="none" stroke="#b9bec6" strokeWidth="1" />
            <line x1="80" y1="98" x2="120" y2="98" stroke="#c3c8cf" strokeWidth="1.5" />
            <rect x="82" y="72" width="36" height="56" fill="#ffffff" opacity="0.45" />
          </>
        ) : (
          <>
            {/* 16 Alternating light & dark pavilion wedges */}
            {Array.from({ length: 16 }).map((_, i) => {
              const a1 = (i * 22.5 * Math.PI) / 180;
              const a2 = ((i + 1) * 22.5 * Math.PI) / 180;
              const x1 = 100 + Math.cos(a1) * 115;
              const y1 = 100 + Math.sin(a1) * 115;
              const x2 = 100 + Math.cos(a2) * 115;
              const y2 = 100 + Math.sin(a2) * 115;
              const fills = [
                "#ffffff",
                "#6d747f",
                "#dce0e6",
                "#3e454f",
                "#f4f6f8",
                "#959ca6",
                "#cfd4db",
                "#515863",
              ];
              return (
                <polygon
                  key={i}
                  points={`100,100 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                  fill={fills[i % fills.length]}
                  opacity={i % 2 === 0 ? 0.92 : 0.78}
                />
              );
            })}

            {/* Mid-ring kite facets */}
            {Array.from({ length: 8 }).map((_, i) => {
              const aMid = (i * 45 * Math.PI) / 180;
              const aL = ((i * 45 - 20) * Math.PI) / 180;
              const aR = ((i * 45 + 20) * Math.PI) / 180;
              const ox = 100 + Math.cos(aMid) * 86;
              const oy = 100 + Math.sin(aMid) * 86;
              const lx = 100 + Math.cos(aL) * 48;
              const ly = 100 + Math.sin(aL) * 48;
              const rx = 100 + Math.cos(aR) * 48;
              const ry = 100 + Math.sin(aR) * 48;
              const ix = 100 + Math.cos(aMid) * 24;
              const iy = 100 + Math.sin(aMid) * 24;
              return (
                <polygon
                  key={`k-${i}`}
                  points={`${ix.toFixed(1)},${iy.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)} ${ox.toFixed(1)},${oy.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`}
                  fill={i % 2 === 0 ? `url(#${uid}-facet-a)` : `url(#${uid}-facet-b)`}
                  stroke="#eef0f3"
                  strokeWidth="0.6"
                  opacity="0.88"
                />
              );
            })}

            {/* Crisp octagonal table */}
            <polygon
              points="100,56 131,69 144,100 131,131 100,144 69,131 56,100 69,69"
              fill={`url(#${uid}-spark)`}
              stroke="#ffffff"
              strokeWidth="1.2"
              opacity="0.62"
            />

            {/* Arrows contrast inside table */}
            {Array.from({ length: 8 }).map((_, i) => {
              const a = ((i * 45 + 22.5) * Math.PI) / 180;
              const x1 = 100 + Math.cos(a) * 14;
              const y1 = 100 + Math.sin(a) * 14;
              const x2 = 100 + Math.cos(a) * 44;
              const y2 = 100 + Math.sin(a) * 44;
              const l = ((i * 45 + 14) * Math.PI) / 180;
              const r = ((i * 45 + 31) * Math.PI) / 180;
              return (
                <polygon
                  key={`arr-${i}`}
                  points={`${x1.toFixed(1)},${y1.toFixed(1)} ${(100 + Math.cos(l) * 32).toFixed(1)},${(100 + Math.sin(l) * 32).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${(100 + Math.cos(r) * 32).toFixed(1)},${(100 + Math.sin(r) * 32).toFixed(1)}`}
                  fill={i % 2 === 0 ? "#48505b" : "#5e6672"}
                  opacity="0.58"
                />
              );
            })}

            {/* Bright crown specular highlights */}
            <circle cx="84" cy="78" r="14" fill="#ffffff" opacity="0.55" />
            <circle cx="118" cy="112" r="9" fill="#ffffff" opacity="0.45" />
            <circle cx="100" cy="100" r="6" fill="#eef1f5" opacity="0.85" />
          </>
        )}
      </g>

      {/* Crisp dark rim outline */}
      <g fill="none" stroke="rgba(45, 55, 72, 0.35)" strokeWidth="1.2">
        {renderShapeClip()}
      </g>
    </svg>
  );
}
