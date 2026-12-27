import { useEffect, useRef } from "react";
import { GLYPH_THEMES, hash2D } from "./surfaceThemes";

/**
 * Procedural monospace ASCII/algorithm glyph field (inspired by Cohere's
 * coding surface). Cursor proximity carves a luminous wave that shifts
 * glyph opacity, accent hue, and character selection.
 */
export default function GlyphFieldPlate({
  theme = "botanical",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  const config = GLYPH_THEMES[theme] || GLYPH_THEMES.botanical;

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

    const cellW = 28;
    const cellH = 22;
    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    let time = 0;
    let lastDraw = 0;

    const draw = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.ceil(width / cellW) + 1;
      const rows = Math.ceil(height / cellH) + 1;
      const glyphs = config.glyphs;
      const ptr = pointerRef.current;
      const waveRadius = Math.max(120, Math.min(210, width * 0.24));

      for (let r = 0; r < rows; r += 1) {
        const y = r * cellH + cellH * 0.5;
        for (let c = 0; c < cols; c += 1) {
          const x = c * cellW + cellW * 0.5;
          const seed = hash2D(c, r, 41);

          // Gentle diagonal algorithmic pulse sweeping across field
          const shimmer = canAnimate
            ? Math.sin(c * 0.34 - r * 0.24 - time * 1.4 + seed * 4) * 0.5 + 0.5
            : seed;

          let prox = 0;
          if (interactive && ptr.active && canAnimate) {
            const dist = Math.hypot(x - ptr.x, y - ptr.y);
            if (dist < waveRadius) {
              prox = Math.pow(1 - dist / waveRadius, 1.6);
            }
          }

          // Sparse organic culling so field breathes like print matrix
          if (seed < 0.28 && prox < 0.15) continue;

          const idxShift = canAnimate && (prox > 0.35 || shimmer > 0.88)
            ? Math.floor(time * 2.5 + seed * 7)
            : 0;
          const glyph = glyphs[Math.abs(Math.floor(seed * glyphs.length) + idxShift) % glyphs.length];

          if (prox > 0.55) {
            ctx.fillStyle = config.peakColor;
          } else if (prox > 0.18 || shimmer > 0.84) {
            ctx.fillStyle = config.activeColor;
          } else {
            ctx.fillStyle = config.idleColor;
          }

          ctx.fillText(glyph, x, y);
        }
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
      draw();
    };

    const tick = (now) => {
      if (!isVisible || !canAnimate) {
        rafId = null;
        return;
      }
      if (now - lastDraw >= 60) {
        time += 0.04;
        lastDraw = now;
        draw();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (canAnimate && isVisible && rafId === null) {
        lastDraw = performance.now();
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
  }, [config, interactive]);

  const handlePointerMove = (e) => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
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
