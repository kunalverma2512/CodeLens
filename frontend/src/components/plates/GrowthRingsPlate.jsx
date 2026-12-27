import { useEffect, useRef } from "react";
import { RINGS_THEMES, hash2D } from "./surfaceThemes";

/**
 * Nature-inspired dendrochronology tree growth rings surface.
 * Evokes compounded seasonal consistency, streaks, and patient growth.
 * Cursor proximity produces a subtle harmonic ripple across concentric rings.
 */
export default function GrowthRingsPlate({
  theme = "paper-timber",
  origin = [0.76, 0.5],
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: origin[0], y: origin[1], active: false });

  const originX = origin[0];
  const originY = origin[1];
  const config = RINGS_THEMES[theme] || RINGS_THEMES["paper-timber"];

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const canAnimate = !reducedMotion;

    const ringCount = 24;
    const ringMeta = Array.from({ length: ringCount }, (_, i) => ({
      gapFactor: 0.72 + hash2D(i, 5, 73) * 0.62,
      isAccent: i === 6 || i === 13 || i === 19,
      seed: hash2D(i, 9, 29) * Math.PI * 2,
    }));

    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const draw = (advance) => {
      if (width <= 0 || height <= 0) return;
      if (advance) time += 0.014;

      ctx.clearRect(0, 0, width, height);

      const ox = width * originX;
      const oy = height * originY;
      const maxR = Math.hypot(width, height) * 0.72;
      const ptr = pointerRef.current;
      const px = ptr.x * width;
      const py = ptr.y * height;

      // Subtle radial medullary rays (authentic wood cross-section lines)
      const rayTotal = 18;
      ctx.beginPath();
      for (let i = 0; i < rayTotal; i += 1) {
        const theta = (i / rayTotal) * Math.PI * 2 + 0.14;
        ctx.moveTo(ox + Math.cos(theta) * 14, oy + Math.sin(theta) * 14);
        ctx.lineTo(ox + Math.cos(theta) * maxR * 0.9, oy + Math.sin(theta) * maxR * 0.9);
      }
      ctx.strokeStyle = config.medullary;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      let accR = 14;
      const avgGap = maxR / ringCount;
      const steps = 88;

      for (let rIdx = 0; rIdx < ringCount; rIdx += 1) {
        const meta = ringMeta[rIdx];
        accR += avgGap * meta.gapFactor * 0.92;

        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const theta = (s / steps) * Math.PI * 2;
          const organic =
            Math.sin(theta * 3 + meta.seed * 0.4) * 0.045 +
            Math.cos(theta * 7 + rIdx * 0.5) * 0.018 +
            (canAnimate ? Math.sin(theta * 2 - time * 0.45 + rIdx * 0.25) * 0.01 : 0);

          let radius = accR * (1 + organic);
          let x = ox + Math.cos(theta) * radius;
          let y = oy + Math.sin(theta) * radius;

          if (interactive && ptr.active && canAnimate) {
            const dist = Math.hypot(x - px, y - py);
            const influence = 140;
            if (dist < influence) {
              const ripple = Math.pow(1 - dist / influence, 2) * 9;
              x += Math.cos(theta) * ripple;
              y += Math.sin(theta) * ripple;
            }
          }

          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();

        const rgb = meta.isAccent ? config.ringAccent : config.ring;
        const alpha = meta.isAccent
          ? 0.26
          : Math.max(0.06, 0.21 - (rIdx / ringCount) * 0.12);
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = meta.isAccent ? 1.25 : 0.9;
        ctx.stroke();
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW <= 0 || nextH <= 0) return;

      width = nextW;
      height = nextH;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(false);
    };

    const tick = () => {
      if (!isVisible || !canAnimate) {
        rafId = null;
        return;
      }
      draw(true);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (canAnimate && isVisible && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    startLoop();

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [config, interactive, originX, originY]);

  const handlePointerMove = (e) => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: config.bg }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
