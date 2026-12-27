import { useEffect, useRef } from "react";
import { MOIRE_THEMES } from "./surfaceThemes";

/**
 * Optical dual-frequency Moiré interference lattice.
 * Two overlapping fine radial/concentric grids shift subtly with cursor
 * position to evoke CodeLens merging Codeforces + GitHub telemetry frequencies.
 */
export default function MoireInterferencePlate({
  theme = "paper-lens",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.56, y: 0.44, tx: 0.56, ty: 0.44 });

  const config = MOIRE_THEMES[theme] || MOIRE_THEMES["paper-lens"];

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

    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const draw = (advance) => {
      if (width <= 0 || height <= 0) return;
      const ptr = pointerRef.current;
      if (advance) {
        time += 0.011;
        ptr.x += (ptr.tx - ptr.x) * 0.06;
        ptr.y += (ptr.ty - ptr.y) * 0.06;
      }

      ctx.clearRect(0, 0, width, height);

      const maxR = Math.hypot(width, height) * 0.72;
      const ringGapA = 16;
      const ringGapB = 18.2;

      // Primary anchored frequency (Codeforces lens)
      const ax = width * 0.46 + (canAnimate ? Math.sin(time * 0.5) * 14 : 0);
      const ay = height * 0.52 + (canAnimate ? Math.cos(time * 0.4) * 10 : 0);

      // Secondary drifting/interactive frequency (GitHub lens)
      const bx =
        width * (0.54 + (ptr.x - 0.5) * 0.28) +
        (canAnimate ? Math.cos(time * 0.45) * 18 : 0);
      const by =
        height * (0.48 + (ptr.y - 0.5) * 0.24) +
        (canAnimate ? Math.sin(time * 0.35) * 12 : 0);

      ctx.lineWidth = 0.8;
      ctx.strokeStyle = config.latticeA;
      ctx.beginPath();
      for (let r = ringGapA; r < maxR; r += ringGapA) {
        ctx.moveTo(ax + r, ay);
        ctx.arc(ax, ay, r, 0, Math.PI * 2);
      }
      ctx.stroke();

      ctx.strokeStyle = config.latticeB;
      ctx.beginPath();
      for (let r = ringGapB; r < maxR; r += ringGapB) {
        ctx.moveTo(bx + r, by);
        ctx.arc(bx, by, r, 0, Math.PI * 2);
      }
      ctx.stroke();

      // Tiny twin focal origin pins
      ctx.fillStyle = config.focal;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(ax - 2, ay - 2, 4, 4);
      ctx.fillRect(bx - 2, by - 2, 4, 4);
      ctx.globalAlpha = 1;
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
  }, [config]);

  const handlePointerMove = (e) => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current.tx = (e.clientX - rect.left) / rect.width;
    pointerRef.current.ty = (e.clientY - rect.top) / rect.height;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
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
