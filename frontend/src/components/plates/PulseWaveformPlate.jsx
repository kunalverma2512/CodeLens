import { useEffect, useRef } from "react";
import { PULSE_THEMES } from "./surfaceThemes";

/**
 * Cardiology ECG / Multi-lead oscilloscope vital waveform surface.
 * Translates engineering vitality and consistency into calm scientific telemetry.
 * Cursor proximity gently modulates local amplitude and frequency.
 */
export default function PulseWaveformPlate({
  theme = "obsidian-vital",
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  const config = PULSE_THEMES[theme] || PULSE_THEMES["obsidian-vital"];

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
    let phase = 0;

    // Realistic calm QRS-complex shape normalized over periodic phase u in [0, 1)
    const ecgSample = (u) => {
      const p = ((u % 1) + 1) % 1;
      if (p > 0.12 && p < 0.22) {
        return Math.sin(((p - 0.12) / 0.1) * Math.PI) * 0.16; // P wave
      }
      if (p >= 0.27 && p < 0.3) {
        return -((p - 0.27) / 0.03) * 0.22; // Q dip
      }
      if (p >= 0.3 && p < 0.335) {
        return -0.22 + ((p - 0.3) / 0.035) * 1.16; // R spike up
      }
      if (p >= 0.335 && p < 0.37) {
        return 0.94 - ((p - 0.335) / 0.035) * 1.28; // S drop
      }
      if (p >= 0.37 && p < 0.4) {
        return -0.34 + ((p - 0.37) / 0.03) * 0.34; // recovery
      }
      if (p > 0.52 && p < 0.68) {
        return Math.sin(((p - 0.52) / 0.16) * Math.PI) * 0.28; // T wave
      }
      return 0;
    };

    const draw = (advance) => {
      if (width <= 0 || height <= 0) return;
      if (advance) phase += 0.0042;

      ctx.clearRect(0, 0, width, height);

      const midY = height * 0.56;
      const amp = Math.min(46, Math.max(22, height * 0.24));
      const ptr = pointerRef.current;
      const cycles = Math.max(2.4, Math.min(5.2, width / 260));

      // Subtle timebase horizontal rule & graduation ticks
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.strokeStyle = config.baseline;
      ctx.lineWidth = 1;
      ctx.stroke();

      const tickGap = 32;
      ctx.beginPath();
      for (let x = 0; x <= width; x += tickGap) {
        const major = x % (tickGap * 4) === 0;
        ctx.moveTo(x, midY - (major ? 6 : 3));
        ctx.lineTo(x, midY + (major ? 6 : 3));
      }
      ctx.strokeStyle = config.tick;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Secondary harmonic lead (quieter respiratory / shipping rhythm wave)
      ctx.beginPath();
      for (let x = 0; x <= width; x += 3) {
        const nx = x / width;
        const boost =
          interactive && ptr.active
            ? 1 + Math.max(0, 1 - Math.abs(nx - ptr.x) * 4) * 0.55
            : 1;
        const y =
          midY +
          Math.sin(nx * Math.PI * 2 * (cycles * 0.85) - phase * 4.2) *
            (amp * 0.26 * boost) +
          Math.cos(nx * Math.PI * 5 + phase * 2.4) * (amp * 0.09);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = config.leadSecondary;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Primary ECG vital telemetry trace
      const scanX = canAnimate ? ((phase * 1.45) % 1) * width : width * 0.72;

      if (canAnimate) {
        const trailW = Math.min(180, width * 0.24);
        const grad = ctx.createLinearGradient(scanX - trailW, 0, scanX, 0);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, config.scanTrail);
        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(0, scanX - trailW), 0, Math.min(trailW, scanX), height);
      }

      ctx.beginPath();
      let scanY = midY;
      for (let x = 0; x <= width; x += 2) {
        const nx = x / width;
        const cursorDist = interactive && ptr.active ? Math.abs(nx - ptr.x) : 1;
        const localAmp = cursorDist < 0.22 ? 1 + (1 - cursorDist / 0.22) * 0.35 : 1;
        const sample = ecgSample(nx * cycles - phase * 0.85);
        const y = midY - sample * amp * localAmp;
        if (Math.abs(x - scanX) <= 2) scanY = y;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = config.leadPrimary;
      ctx.lineWidth = 1.35;
      ctx.stroke();

      // Crisp phosphor scan-head reticle
      ctx.beginPath();
      ctx.arc(scanX, scanY, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = config.scanHead;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(scanX, scanY, 7, 0, Math.PI * 2);
      ctx.strokeStyle = config.scanHead;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1;
      ctx.stroke();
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
  }, [config, interactive]);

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
