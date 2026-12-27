import { createElement } from "react";
import {
  PLATE_VARIANTS,
  PLATE_PADDING,
  BUTTON_VARIANTS,
  BUTTON_SIZES,
  BADGE_TONES,
} from "./plateStyles";

export function Plate({
  as = "div",
  variant = "white",
  padding = "md",
  interactive = false,
  className = "",
  children,
  ...props
}) {
  const interactiveCls = interactive
    ? "transition-colors duration-200 hover:border-stone-400/90 hover:bg-[#FAF9F6]"
    : "";
  return createElement(
    as,
    {
      className: `rounded-none ${PLATE_VARIANTS[variant] || PLATE_VARIANTS.white} ${PLATE_PADDING[padding] ?? PLATE_PADDING.md} ${interactiveCls} ${className}`,
      ...props,
    },
    children
  );
}

export function Button({
  as = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const typeAttr = as === "button" && !props.type ? { type: "button" } : {};
  return createElement(
    as,
    {
      ...typeAttr,
      className: `inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2 ${BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary} ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`,
      ...props,
    },
    children
  );
}

export function Badge({
  tone = "neutral",
  className = "",
  children,
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-none border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide leading-tight whitespace-nowrap ${BADGE_TONES[tone] || BADGE_TONES.neutral} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

export function SectionEyebrow({
  dotColor = "#F15A29",
  dark = false,
  className = "",
  children,
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-slate-300" : "text-[#525866]"} ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      {children}
    </span>
  );
}
