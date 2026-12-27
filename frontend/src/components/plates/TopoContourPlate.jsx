import { useEffect, useRef } from "react";
import { TOPO_THEMES } from "./surfaceThemes";

/**
 * Interactive topographic elevation contour isolines rendered on HTML5 Canvas.
 * Smooth layered contour rings ripple organically around the cursor, pause when
 * off-screen via IntersectionObserver, and stay static under reduced motion.
 */
export default function TopoContourPlate({
  theme = "paper-amber",
  interactive = true,
  contourCount = 12,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false });

  const config = TOPO_THEMES[theme] || TOPO_THEMES["paper-amber"];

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

    const safeLevels = Math.max(6, Math.min(20, contourCount));
    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const drawContours = (advance) => {
      if (width <= 0 || height <= 0) return;

      const ptr = pointerRef.current;
      if (advance) {
        time += 0.012;
        ptr.x += (ptr.tx - ptr.x) * 0.07;
        ptr.y += (ptr.ty - ptr.y) * 0.07;
      }

      ctx.clearRect(0, 0, width, height);

      // Two serene elevation ridge centers drifting gently
      const cx1 = width * (0.74 + Math.sin(time * 0.36) * 0.05);
      const cy1 = height * (0.34 + Math.cos(time * 0.28) * 0.05);
      const cx2 = width * (0.22 + Math.cos(time * 0.31) * 0.04);
      const cy2 = height * (0.78 + Math.sin(time * 0.25) * 0.04);

      const px = ptr.x * width;
      const py = ptr.y * height;
      const maxR = Math.hypot(width, height) * 0.68;

      const drawRidge = (ox, oy, baseSeed, maxRadius, levels) => {
        const steps = 96;
        for (let l = 1; l <= levels; l += 1) {
          const frac = l / levels;
          const rBase = frac * maxRadius;
          const isMajor = l % 3 === 0;

          ctx.beginPath();
          for (let s = 0; s <= steps; s += 1) {
            const theta = (s / steps) * Math.PI * 2;
            const harmonic =
              Math.sin(theta * 3 + baseSeed + time * 0.55) * 0.11 +
              Math.cos(theta * 5 - baseSeed * 1.4 - time * 0.38) * 0.055 +
              Math.sin(theta * 2 + frac * 3.1) * 0.09;

            let r = rBase * (1 + harmonic);
            let x = ox + Math.cos(theta) * r;
            let y = oy + Math.sin(theta) * r * 0.82;

            if (interactive && ptr.active) {
              const dist = Math.hypot(x - px, y - py);
              const radius = Math.max(120, width * 0.24);
              if (dist < radius && dist > 0.001) {
                const push = Math.pow(1 - dist / radius, 2) * 26;
                x += ((x - px) / dist) * push;
                y += ((y - py) / dist) * push;
              }
            }

            if (s === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();

          const rgb = isMajor ? config.lineMajor : config.lineBase;
          const alpha = isMajor ? config.alphaMajor : config.alphaBase * (1 - frac * 0.38);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isMajor ? 1.15 : 0.8;
          ctx.stroke();
        }
      };

      drawRidge(cx1, cy1, 0.7, maxR * 0.88, safeLevels);
      drawRidge(cx2, cy2, 2.9, maxR * 0.52, Math.max(5, Math.round(safeLevels * 0.6)));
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
      drawContours(false);
    };

    const tick = () => {
      if (!isVisible || !canAnimate) {
        rafId = null;
        return;
      }
      drawContours(true);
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
  }, [config, interactive, contourCount]);

  const handlePointerMove = (e) => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current.tx = (e.clientX - rect.left) / rect.width;
    pointerRef.current.ty = (e.clientY - rect.top) / rect.height;
    pointerRef.current.active = true;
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
      style={{ background: config.cssFallback }}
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
