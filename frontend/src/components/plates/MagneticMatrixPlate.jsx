import { useEffect, useRef } from "react";
import { MATRIX_THEMES } from "./surfaceThemes";

/**
 * Interactive perforated magnetic dot/cross matrix (inspired by Resend & Vercel).
 * Dots rest cleanly on a geometric grid; approaching cursor softly pulls,
 * scales, and illuminates nearby dots with damped motion.
 */
export default function MagneticMatrixPlate({
  theme = "cobalt-light",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  const config = MATRIX_THEMES[theme] || MATRIX_THEMES["cobalt-light"];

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
    let dots = [];
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const buildDots = (w, h) => {
      const gap = config.spacing;
      const cols = Math.max(4, Math.floor((w - gap) / gap) + 1);
      const rows = Math.max(3, Math.floor((h - gap) / gap) + 1);
      const offsetX = (w - (cols - 1) * gap) / 2;
      const offsetY = (h - (rows - 1) * gap) / 2;
      const items = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          items.push({
            bx: offsetX + c * gap,
            by: offsetY + r * gap,
            ox: 0,
            oy: 0,
            energy: 0,
            isCross: (r + c) % 9 === 0,
            phase: (c * 0.35 + r * 0.45),
          });
        }
      }
      return items;
    };

    const draw = (advance) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const radius = Math.max(130, Math.min(220, width * 0.22));
      if (advance) time += 0.018;

      if (interactive && ptr.active && canAnimate) {
        const grad = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, radius * 1.15);
        grad.addColorStop(0, config.glow);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const [ir, ig, ib] = config.dotIdle;
      const [ar, ag, ab] = config.dotActive;
      const [sr, sg, sb] = config.dotSecondary;

      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        let targetOx = 0;
        let targetOy = 0;
        let targetEnergy = canAnimate
          ? Math.max(0, Math.sin(time + d.phase) * 0.08)
          : 0;

        if (interactive && ptr.active && canAnimate) {
          const dx = ptr.x - d.bx;
          const dy = ptr.y - d.by;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.001) {
            const pull = Math.pow(1 - dist / radius, 1.85);
            targetOx = (dx / dist) * pull * 5.2;
            targetOy = (dy / dist) * pull * 5.2;
            targetEnergy = Math.max(targetEnergy, pull);
          }
        }

        if (advance) {
          d.ox += (targetOx - d.ox) * 0.16;
          d.oy += (targetOy - d.oy) * 0.16;
          d.energy += (targetEnergy - d.energy) * 0.14;
        }

        const x = d.bx + d.ox;
        const y = d.by + d.oy;
        const e = Math.max(0, Math.min(1, d.energy));

        // Edge vignette so dots breathe softly near plate boundaries
        const edgeX = Math.min(x / 36, (width - x) / 36, 1);
        const edgeY = Math.min(y / 32, (height - y) / 32, 1);
        const edgeFade = Math.max(0.18, Math.min(edgeX, edgeY));

        const useSecondary = d.isCross && e > 0.45;
        const tr = useSecondary ? sr : ar;
        const tg = useSecondary ? sg : ag;
        const tb = useSecondary ? sb : ab;

        const rCol = Math.round(ir + (tr - ir) * e);
        const gCol = Math.round(ig + (tg - ig) * e);
        const bCol = Math.round(ib + (tb - ib) * e);
        const alpha = (config.idleAlpha + (config.activeAlpha - config.idleAlpha) * e) * edgeFade;

        if (d.isCross) {
          const arm = 2.6 + e * 1.8;
          ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
        } else {
          const dotR = 1.15 + e * 1.9;
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fill();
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

      dots = buildDots(nextW, nextH);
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
