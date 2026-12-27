import { useEffect, useRef } from "react";
import { STREAM_THEMES, hash2D } from "./surfaceThemes";

/**
 * Nature-inspired curl-noise wind & river streamline surface.
 * ~100 ultra-thin gossamer flow ribbons glide continuously across the plane
 * and part smoothly around the user's cursor.
 */
export default function FlowFieldStreamPlate({
  theme = "paper-wind",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  const config = STREAM_THEMES[theme] || STREAM_THEMES["paper-wind"];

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
    let seeds = [];
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const buildSeeds = (w, h) => {
      const count = Math.min(115, Math.max(58, Math.round((w * h) / 7200)));
      const list = [];
      for (let i = 0; i < count; i += 1) {
        const rx = hash2D(i, 3, 91);
        const ry = hash2D(i, 11, 47);
        list.push({
          x: rx * w,
          y: ry * h,
          len: 18 + Math.floor(hash2D(i, 7, 19) * 18),
          color: config.lines[i % config.lines.length],
          weight: i % 5 === 0 ? 1.1 : 0.78,
        });
      }
      return list;
    };

    const flowAngle = (x, y, t) => {
      const nx = x * 0.0032;
      const ny = y * 0.0038;
      // Divergence-free-inspired layered trigonometric curl field
      return (
        Math.sin(nx * 1.9 + ny * 0.9 + t * 0.35) * 0.95 +
        Math.cos(ny * 2.2 - nx * 0.6 - t * 0.25) * 0.68
      );
    };

    const draw = (advance) => {
      if (width <= 0 || height <= 0) return;
      if (advance) time += 0.014;

      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;
      const repulseR = Math.max(110, Math.min(180, width * 0.16));

      for (let i = 0; i < seeds.length; i += 1) {
        const s = seeds[i];
        let x = s.x;
        let y = s.y;
        const stepSize = 8;

        ctx.beginPath();
        ctx.moveTo(x, y);

        for (let k = 0; k < s.len; k += 1) {
          let angle = flowAngle(x, y, time);
          if (interactive && ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const d = Math.hypot(dx, dy);
            if (d < repulseR && d > 0.001) {
              const push = (1 - d / repulseR) * 0.85;
              const away = Math.atan2(dy, dx);
              angle = angle * (1 - push) + away * push;
            }
          }
          x += Math.cos(angle) * stepSize;
          y += Math.sin(angle) * stepSize;
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.weight;
        ctx.stroke();

        // Drift seed calmly along current when animating
        if (advance) {
          s.x = (s.x + 0.36) % (width + 120);
          if (s.x > width + 60) s.x = -60;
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

      seeds = buildSeeds(nextW, nextH);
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
