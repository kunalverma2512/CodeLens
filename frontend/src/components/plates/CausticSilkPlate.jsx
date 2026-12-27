import { useEffect, useRef } from "react";
import { CAUSTIC_THEMES } from "./surfaceThemes";

/**
 * Flowing multi-fold liquid-silk / caustic light refraction plate (inspired by
 * Stripe silk ribbons & optical glass refraction). Includes an instant CSS
 * gradient fallback at t=0, pauses off-screen, and stays static under reduced motion.
 */
export default function CausticSilkPlate({
  theme = "editorial-signal",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  const config = CAUSTIC_THEMES[theme] || CAUSTIC_THEMES["editorial-signal"];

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
        ptr.x += (ptr.tx - ptr.x) * 0.05;
        ptr.y += (ptr.ty - ptr.y) * 0.05;
      }

      ctx.fillStyle = config.bg;
      ctx.fillRect(0, 0, width, height);

      const shiftX = (ptr.x - 0.5) * 0.9;
      const shiftY = (ptr.y - 0.5) * height * 0.14;
      const steps = 42;

      for (let i = 0; i < config.ribbons.length; i += 1) {
        const rb = config.ribbons[i];
        const halfThick = height * rb.width * 0.5;
        const baseY = height * rb.y + shiftY * (i % 2 === 0 ? 1 : -0.6);

        ctx.beginPath();
        // Upper silk ridge
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const x = u * width;
          const crest =
            Math.sin(u * Math.PI * rb.freq + time + rb.phase + shiftX) *
              height *
              rb.amp +
            Math.cos(u * Math.PI * (rb.freq * 0.65) - time * 0.7 + rb.phase) *
              height *
              (rb.amp * 0.45);
          const pinch = 0.72 + Math.sin(u * Math.PI * 1.6 + time * 0.8 + i) * 0.28;
          const y = baseY + crest - halfThick * pinch;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        // Lower silk ridge (reverse sweep)
        for (let s = steps; s >= 0; s -= 1) {
          const u = s / steps;
          const x = u * width;
          const crest =
            Math.sin(u * Math.PI * rb.freq + time + rb.phase + shiftX) *
              height *
              rb.amp +
            Math.cos(u * Math.PI * (rb.freq * 0.65) - time * 0.7 + rb.phase) *
              height *
              (rb.amp * 0.45);
          const pinch = 0.72 + Math.cos(u * Math.PI * 1.4 - time * 0.6 + i) * 0.28;
          ctx.lineTo(x, baseY + crest + halfThick * pinch);
        }
        ctx.closePath();

        // Soft vertical falloff inside each silk fold for crisp caustic light edge
        const grad = ctx.createLinearGradient(0, baseY - halfThick, 0, baseY + halfThick);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.32, rb.color);
        grad.addColorStop(0.7, rb.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate specular caustic highlight along the leading crest
        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const x = u * width;
          const crest =
            Math.sin(u * Math.PI * rb.freq + time + rb.phase + shiftX) *
              height *
              rb.amp +
            Math.cos(u * Math.PI * (rb.freq * 0.65) - time * 0.7 + rb.phase) *
              height *
              (rb.amp * 0.45);
          const y = baseY + crest;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = config.dark
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 1;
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
