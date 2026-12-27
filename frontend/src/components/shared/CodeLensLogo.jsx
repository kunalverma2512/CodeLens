/**
 * Unified CodeLens brand identity — Swiss Optical Aperture & Code Bracket Mark.
 * Single source of truth used identically across Navbar, Footer, and Auth pages.
 */
const SIZES = {
  sm: { box: "h-7 w-7", icon: 16, text: "text-[15px]", gap: "gap-2" },
  md: { box: "h-8 w-8", icon: 18, text: "text-[17px]", gap: "gap-2.5" },
  lg: { box: "h-9 w-9", icon: 20, text: "text-xl", gap: "gap-3" },
};

export default function CodeLensLogo({
  dark = false,
  showWordmark = true,
  size = "md",
  className = "",
}) {
  const s = SIZES[size] || SIZES.md;
  const surfaceClass = dark
    ? "bg-white text-[#111317]"
    : "bg-[#111317] text-white";
  const wordmarkClass = dark ? "text-white" : "text-[#111317]";

  return (
    <span className={`inline-flex items-center select-none ${s.gap} ${className}`}>
      <span
        className={`flex shrink-0 items-center justify-center rounded-none transition-colors ${s.box} ${surfaceClass}`}
        aria-hidden="true"
      >
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Precision corner viewfinder / code brackets */}
          <path
            d="M4 11V4H11M21 4H28V11M28 21V28H21M11 28H4V21"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          {/* Orthogonal cardinal calibration ticks */}
          <path
            d="M16 4.5V8.5M16 23.5V27.5M4.5 16H8.5M23.5 16H27.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
          />
          {/* Geometric optical aperture ring */}
          <circle
            cx="16"
            cy="16"
            r="6.2"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          {/* Solid signal-coral optical focal core */}
          <circle cx="16" cy="16" r="2.7" fill="#F15A29" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.035em] leading-none ${s.text} ${wordmarkClass}`}
        >
          CodeLens
        </span>
      )}
    </span>
  );
}
