/**
 * Editorial spot illustrations for CodeLens Atelier.
 * Minimalist geometric ink-line style (1.75px stroke) paired with warm
 * flat editorial fills — inspired by Notion, Figma, and Stripe spots.
 */

export function LensCompanion({ className = "w-16 h-16", dark = false }) {
  const stroke = dark ? "#E2E8F0" : "#111317";
  const bodyFill = dark ? "#1C212B" : "#F7F5F0";
  const eyeFill = dark ? "#F8FAFC" : "#111317";
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle orbit ring */}
      <ellipse
        cx="44"
        cy="47"
        rx="34"
        ry="11"
        stroke={dark ? "rgba(255,255,255,0.14)" : "rgba(17,19,23,0.12)"}
        strokeWidth="1.5"
        strokeDasharray="3 4"
        transform="rotate(-14 44 47)"
      />
      {/* Shadow base */}
      <ellipse
        cx="44"
        cy="76"
        rx="20"
        ry="4"
        fill={dark ? "rgba(0,0,0,0.45)" : "rgba(17,19,23,0.08)"}
      />
      {/* Lens housing */}
      <rect
        x="20"
        y="22"
        width="48"
        height="46"
        rx="16"
        fill={bodyFill}
        stroke={stroke}
        strokeWidth="2"
      />
      {/* Coral top viewfinder dot */}
      <rect x="37" y="15" width="14" height="7" rx="3.5" fill="#F15A29" stroke={stroke} strokeWidth="1.75" />
      {/* Inner glass aperture */}
      <circle
        cx="44"
        cy="45"
        r="15"
        fill={dark ? "#0F1218" : "#FFFFFF"}
        stroke={stroke}
        strokeWidth="1.75"
      />
      {/* Cobalt iris accent */}
      <circle cx="44" cy="45" r="9.5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
      {/* Eyes / aperture glint with subtle blink */}
      <g className="animate-lens-blink">
        <circle cx="41" cy="44" r="2.2" fill={eyeFill} />
        <circle cx="47.5" cy="44" r="2.2" fill={eyeFill} />
        <circle cx="40.3" cy="43.2" r="0.8" fill="#FFFFFF" />
        <circle cx="46.8" cy="43.2" r="0.8" fill="#FFFFFF" />
      </g>
      {/* Tiny emerald corner indicator */}
      <circle cx="59" cy="31" r="2.5" fill="#10B981" />
      {/* Subtle spark on orbit */}
      <circle cx="15" cy="38" r="2.5" fill="#F15A29" />
      <circle cx="74" cy="54" r="2" fill="#2563EB" />
    </svg>
  );
}

export function TelemetryOrbitSpot({ className = "w-48 h-40" }) {
  return (
    <svg viewBox="0 0 220 170" fill="none" className={className} aria-hidden="true">
      {/* Paper base card */}
      <rect x="14" y="18" width="192" height="134" rx="20" fill="#F7F5F0" stroke="#E5E0D5" strokeWidth="1.5" />
      {/* Connection arcs */}
      <path d="M58 64 C90 64, 92 85, 110 85" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M58 110 C90 110, 92 85, 110 85" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M110 85 L164 85" stroke="#F15A29" strokeWidth="2" strokeLinecap="round" />
      {/* Codeforces node */}
      <rect x="30" y="46" width="38" height="36" rx="10" fill="#EFF6FF" stroke="#111317" strokeWidth="1.75" />
      <path d="M39 70 L46 61 L51 66 L59 54" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* GitHub node */}
      <rect x="30" y="92" width="38" height="36" rx="10" fill="#ECFDF5" stroke="#111317" strokeWidth="1.75" />
      <circle cx="42" cy="105" r="3" fill="#10B981" />
      <circle cx="56" cy="105" r="3" fill="#10B981" />
      <circle cx="49" cy="117" r="3" fill="#16382E" />
      <path d="M42 108 V112 Q42 117 46 117 M56 108 V112 Q56 117 52 117" stroke="#16382E" strokeWidth="1.5" />
      {/* Central Lens Hub */}
      <circle cx="110" cy="85" r="21" fill="#111317" />
      <circle cx="110" cy="85" r="11" fill="#FFFFFF" />
      <circle cx="110" cy="85" r="5" fill="#F15A29" />
      {/* APEX Insight card */}
      <rect x="150" y="57" width="46" height="56" rx="12" fill="#FFFFFF" stroke="#111317" strokeWidth="1.75" />
      <rect x="158" y="67" width="18" height="5" rx="2.5" fill="#F15A29" />
      <rect x="158" y="77" width="30" height="4" rx="2" fill="#D4D4D8" />
      <rect x="158" y="85" width="24" height="4" rx="2" fill="#D4D4D8" />
      <rect x="158" y="93" width="28" height="4" rx="2" fill="#E4E4E7" />
      <circle cx="186" cy="103" r="3" fill="#10B981" />
    </svg>
  );
}

export function ContestTrophySpot({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="62" r="46" fill="#FEF7E0" stroke="#FDE68A" strokeWidth="1.5" />
      {/* Trophy handles */}
      <path d="M38 40 H30 C30 56, 38 60, 42 60" stroke="#111317" strokeWidth="2" strokeLinecap="round" />
      <path d="M82 40 H90 C90 56, 82 60, 78 60" stroke="#111317" strokeWidth="2" strokeLinecap="round" />
      {/* Cup */}
      <path d="M38 34 H82 V52 C82 66 72 74 60 74 C48 74 38 66 38 52 V34 Z" fill="#FFFFFF" stroke="#111317" strokeWidth="2" />
      {/* Coral star stripe */}
      <circle cx="60" cy="52" r="7" fill="#F15A29" />
      {/* Stem & base */}
      <rect x="55" y="74" width="10" height="12" fill="#D97706" stroke="#111317" strokeWidth="1.75" />
      <rect x="42" y="86" width="36" height="8" rx="4" fill="#111317" />
      {/* Mini sparks */}
      <circle cx="24" cy="30" r="3" fill="#2563EB" />
      <circle cx="96" cy="28" r="2.5" fill="#10B981" />
    </svg>
  );
}

export function SkillDecayCompassSpot({ className = "w-32 h-32" }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      <circle cx="70" cy="70" r="56" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1.5" />
      <circle cx="70" cy="70" r="40" fill="#FFFFFF" stroke="#111317" strokeWidth="1.75" />
      <circle cx="70" cy="70" r="24" stroke="#CBD5E1" strokeWidth="1.25" strokeDasharray="3 3" />
      {/* Radar polygon */}
      <polygon
        points="70,36 98,60 88,92 52,96 42,60"
        fill="rgba(79,70,229,0.16)"
        stroke="#4F46E5"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Data vertices */}
      <circle cx="70" cy="36" r="3.5" fill="#10B981" stroke="#111317" strokeWidth="1.25" />
      <circle cx="98" cy="60" r="3.5" fill="#2563EB" stroke="#111317" strokeWidth="1.25" />
      <circle cx="88" cy="92" r="3.5" fill="#F15A29" stroke="#111317" strokeWidth="1.25" />
      <circle cx="52" cy="96" r="3.5" fill="#D97706" stroke="#111317" strokeWidth="1.25" />
      <circle cx="42" cy="60" r="3.5" fill="#4F46E5" stroke="#111317" strokeWidth="1.25" />
    </svg>
  );
}

export function EmptyStateSpot({ className = "w-36 h-28" }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" className={className} aria-hidden="true">
      <rect x="26" y="18" width="84" height="84" rx="14" fill="#F7F5F0" stroke="#111317" strokeWidth="1.75" />
      <rect x="42" y="34" width="32" height="6" rx="3" fill="#D4D4D8" />
      <rect x="42" y="48" width="52" height="5" rx="2.5" fill="#E4E4E7" />
      <rect x="42" y="60" width="44" height="5" rx="2.5" fill="#E4E4E7" />
      <rect x="42" y="72" width="28" height="5" rx="2.5" fill="#E4E4E7" />
      {/* Magnifier */}
      <circle cx="108" cy="68" r="22" fill="#FFFFFF" stroke="#111317" strokeWidth="2" />
      <circle cx="108" cy="68" r="14" fill="#FFF3EE" stroke="#F15A29" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M124 84 L138 98" stroke="#111317" strokeWidth="4" strokeLinecap="round" />
      <circle cx="104" cy="64" r="2" fill="#111317" />
      <circle cx="112" cy="64" r="2" fill="#111317" />
    </svg>
  );
}

export function NotFoundMapSpot({ className = "w-48 h-36" }) {
  return (
    <svg viewBox="0 0 220 150" fill="none" className={className} aria-hidden="true">
      <rect x="16" y="16" width="188" height="118" rx="22" fill="#F7F5F0" stroke="#E5E0D5" strokeWidth="1.5" />
      {/* Winding dashed route */}
      <path
        d="M46 106 C72 106, 76 52, 110 52 C140 52, 140 94, 168 88"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      {/* Start pin */}
      <circle cx="46" cy="106" r="7" fill="#10B981" stroke="#111317" strokeWidth="1.75" />
      {/* Broken destination X */}
      <g transform="translate(172 82)">
        <circle cx="0" cy="0" r="14" fill="#FFF3EE" stroke="#F15A29" strokeWidth="1.75" />
        <path d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5" stroke="#F15A29" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* Question badge */}
      <rect x="94" y="34" width="32" height="32" rx="10" fill="#111317" />
      <text
        x="110"
        y="56"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="18"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        ?
      </text>
    </svg>
  );
}
