import { createElement, useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const SPOTLIGHT_ACCENTS = {
  coral: { bar: "#F15A29", lightGlow: "rgba(241, 90, 41, 0.08)", darkGlow: "rgba(241, 90, 41, 0.16)" },
  cobalt: { bar: "#2563EB", lightGlow: "rgba(37, 99, 235, 0.08)", darkGlow: "rgba(96, 165, 250, 0.16)" },
  emerald: { bar: "#10B981", lightGlow: "rgba(16, 185, 129, 0.08)", darkGlow: "rgba(52, 211, 153, 0.16)" },
  amber: { bar: "#D97706", lightGlow: "rgba(217, 119, 6, 0.08)", darkGlow: "rgba(251, 191, 36, 0.15)" },
  neutral: { bar: "#111317", lightGlow: "rgba(17, 19, 23, 0.045)", darkGlow: "rgba(255, 255, 255, 0.10)" },
};

const SPOTLIGHT_VARIANTS = {
  white: "bg-white text-[#111317] border border-stone-200/90 plate-shadow hover:border-stone-300/90",
  paper: "bg-[#F7F5F0] text-[#111317] border border-[#E5E0D5] hover:border-[#D5CEC0]",
  ink: "bg-[#111317] text-slate-50 border border-white/10 plate-shadow-lg hover:border-white/20",
};

/**
 * Tactile sharp-edge (0px) architectural card surface with zero-rerender
 * CSS-variable cursor spotlight illumination. No colored top-bar stripes.
 */
export function SpotlightCard({
  as = "div",
  variant = "white",
  accent = "neutral",
  className = "",
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}) {
  const accentCfg = SPOTLIGHT_ACCENTS[accent] || SPOTLIGHT_ACCENTS.neutral;
  const glowColor = variant === "ink" ? accentCfg.darkGlow : accentCfg.lightGlow;

  const handleMove = (e) => {
    const el = e.currentTarget;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      el.style.setProperty("--spot-opacity", "1");
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e) => {
    const el = e.currentTarget;
    if (el) {
      el.style.setProperty("--spot-opacity", "0");
    }
    onPointerLeave?.(e);
  };

  return createElement(
    as,
    {
      onPointerMove: handleMove,
      onPointerLeave: handleLeave,
      className: `group relative overflow-hidden rounded-none transition-colors duration-200 ${SPOTLIGHT_VARIANTS[variant] || SPOTLIGHT_VARIANTS.white} ${className}`,
      ...props,
    },
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      style={{
        opacity: "var(--spot-opacity, 0)",
        background: `radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glowColor}, transparent 70%)`,
      }}
    />,
    <div className="relative z-10 h-full w-full">{children}</div>
  );
}

/**
 * Smooth eased tabular-nums odometer counter for real telemetry metrics.
 * Renders final value instantly under prefers-reduced-motion or for non-numeric values.
 */
export function OdometerValue({
  value,
  duration = 750,
  prefix = "",
  suffix = "",
  formatter,
  className = "",
}) {
  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const [display, setDisplay] = useState(isNumeric ? value : null);
  const prevRef = useRef(0);

  useEffect(() => {
    if (!isNumeric) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startVal = prevRef.current;
    prevRef.current = value;

    if (reduced || duration <= 0 || startVal === value) {
      const id = window.requestAnimationFrame(() => setDisplay(value));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = null;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out for calm physical settle
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [value, duration, isNumeric]);

  if (!isNumeric) {
    return <span className={`tabular-nums ${className}`}>{value ?? "—"}</span>;
  }

  const current = display ?? value;
  const formatted = formatter ? formatter(current) : current.toLocaleString();
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Subtle magnetic cursor-pull wrapper (max ~5px offset) with spring return.
 * Disabled automatically under prefers-reduced-motion.
 */
export function MagneticButton({
  strength = 0.22,
  maxOffset = 5,
  className = "",
  children,
}) {
  const wrapperRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.25 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.25 });

  const handleMove = (e) => {
    if (prefersReducedMotion) return;
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    y.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (prefersReducedMotion) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={wrapperRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
