import { useEffect, useRef } from "react";
import {
  BAYER_4X4,
  DITHER_PALETTES,
  createSeededRandom,
} from "./platePalettes";

/**
 * Tactile Bayer 4x4 ordered-dithering plate overlaid with deterministic
 * toothbrush pigment-sprinkle ("chamakni") flecks. Renders an immediate CSS
 * gradient fallback at t=0, pauses animation when off-screen, and stays
 * static under prefers-reduced-motion.
 */
export default function DitherMistPlate({
  palette = "terracotta-mist",
  intensity = 0.85,
  animate = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const ditherCanvasRef = useRef(null);
  const sprinkleCanvasRef = useRef(null);

  const config = DITHER_PALETTES[palette] || DITHER_PALETTES["terracotta-mist"];

  useEffect(() => {
    const container = containerRef.current;
    const ditherCanvas = ditherCanvasRef.current;
    const sprinkleCanvas = sprinkleCanvasRef.current;
    if (!container || !ditherCanvas || !sprinkleCanvas) return;

    const ditherCtx = ditherCanvas.getContext("2d");
    const sprinkleCtx = sprinkleCanvas.getContext("2d");
    if (!ditherCtx || !sprinkleCtx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const shouldAnimate = animate && !reducedMotion;

    const safeIntensity = Math.max(0.2, Math.min(1.2, intensity));
    const seed = palette
      .split("")
      .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 17), 1337);

    let width = 0;
    let height = 0;
    let ditherW = 0;
    let ditherH = 0;
    let sprinkles = [];
    let rafId = null;
    let isVisible = true;
    let lastDraw = 0;
    let phase = 0;

    const buildSprinkles = (w, h) => {
      const rand = createSeededRandom(seed);
      const count = Math.min(
        420,
        Math.max(120, Math.round((w * h) / 1450))
      );
      const items = [];
      for (let i = 0; i < count; i += 1) {
        // Cluster flecks softly around two diagonal organic brush arcs
        const arcChoice = rand() < 0.56 ? 0 : 1;
        const t = rand();
        const spread = (rand() + rand() - 1) * 0.42;
        const nx =
          arcChoice === 0
            ? 0.14 + t * 0.78 + spread * 0.55
            : 0.88 - t * 0.76 + spread * 0.5;
        const ny =
          arcChoice === 0
            ? 0.18 + Math.sin(t * Math.PI) * 0.44 + spread * 0.45
            : 0.78 - Math.sin(t * Math.PI * 0.9) * 0.48 + spread * 0.45;
        const radius =
          rand() < 0.72
            ? 0.65 + rand() * 0.75
            : 1.4 + rand() * 1.15;
        items.push({
          x: Math.max(0.01, Math.min(0.99, nx)) * w,
          y: Math.max(0.01, Math.min(0.99, ny)) * h,
          r: radius,
          color: config.sprinkles[i % config.sprinkles.length],
          driftX: (rand() - 0.5) * 6,
          driftY: (rand() - 0.5) * 6,
          speed: 0.4 + rand() * 0.7,
        });
      }
      return items;
    };

    const drawDither = (t) => {
      if (ditherW <= 0 || ditherH <= 0) return;
      const imageData = ditherCtx.createImageData(ditherW, ditherH);
      const data = imageData.data;
      const [br, bg, bb] = config.base;
      const stops = config.stops;
      const stopMax = stops.length - 1;

      // Three gentle contour centers that breathe softly over time
      const c1x = 0.24 + Math.sin(t * 0.42) * 0.08;
      const c1y = 0.30 + Math.cos(t * 0.34) * 0.07;
      const c2x = 0.78 + Math.cos(t * 0.38) * 0.08;
      const c2y = 0.72 + Math.sin(t * 0.31) * 0.08;
      const c3x = 0.54 + Math.sin(t * 0.27 + 1.4) * 0.1;
      const c3y = 0.18 + Math.cos(t * 0.29 + 0.8) * 0.06;

      for (let y = 0; y < ditherH; y += 1) {
        const ny = y / ditherH;
        const bayerRow = (y & 3) * 4;
        for (let x = 0; x < ditherW; x += 1) {
          const nx = x / ditherW;
          const d1 = Math.hypot((nx - c1x) * 1.15, ny - c1y);
          const d2 = Math.hypot((nx - c2x) * 1.1, ny - c2y);
          const d3 = Math.hypot((nx - c3x) * 1.25, ny - c3y);

          // Soft layered tonal field shaped for clean UI framing
          const beam =
            config.dark && palette === "obsidian-ember"
              ? Math.max(
                  0,
                  1 - Math.abs((nx * 0.82 - ny * 0.62 - 0.12) * 2.5)
                ) * 0.55
              : 0;

          const wave =
            (Math.sin(nx * 5.2 + t * 0.5) *
              Math.cos(ny * 4.4 - t * 0.35) +
              1) *
            0.09;

          const rawField =
            Math.max(0, 1 - d1 * 1.45) * 0.58 +
            Math.max(0, 1 - d2 * 1.55) * 0.48 +
            Math.max(0, 1 - d3 * 1.8) * 0.34 +
            beam +
            wave;

          const value = Math.max(
            0,
            Math.min(1, rawField * safeIntensity)
          );
          const threshold = BAYER_4X4[bayerRow + (x & 3)];

          // Ordered dithering decides whether this dot carries pigment
          const idx = (y * ditherW + x) * 4;
          const pigmentStrength = Math.max(0, (value - 0.12) / 0.88);
          if (pigmentStrength > threshold * 0.92 + 0.04) {
            const stopPos = Math.min(
              stopMax,
              Math.max(0, value * stopMax + (threshold - 0.5) * 0.65)
            );
            const stop = stops[Math.round(stopPos)];
            const blend = config.dark ? 0.62 : 0.44;
            data[idx] = Math.round(br + (stop[0] - br) * blend);
            data[idx + 1] = Math.round(bg + (stop[1] - bg) * blend);
            data[idx + 2] = Math.round(bb + (stop[2] - bb) * blend);
            data[idx + 3] = 255;
          } else {
            data[idx] = br;
            data[idx + 1] = bg;
            data[idx + 2] = bb;
            data[idx + 3] = 255;
          }
        }
      }
      ditherCtx.putImageData(imageData, 0, 0);
    };

    const drawSprinkles = (t) => {
      if (width <= 0 || height <= 0) return;
      sprinkleCtx.clearRect(0, 0, width, height);
      for (let i = 0; i < sprinkles.length; i += 1) {
        const s = sprinkles[i];
        const dx = shouldAnimate
          ? Math.sin(t * s.speed + i * 0.7) * s.driftX
          : 0;
        const dy = shouldAnimate
          ? Math.cos(t * s.speed * 0.85 + i * 0.5) * s.driftY
          : 0;
        sprinkleCtx.beginPath();
        sprinkleCtx.arc(s.x + dx, s.y + dy, s.r, 0, Math.PI * 2);
        sprinkleCtx.fillStyle = s.color;
        sprinkleCtx.fill();
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW <= 0 || nextH <= 0) return;

      width = nextW;
      height = nextH;

      // Internal low resolution for crisp physical risograph / Bayer grain
      ditherW = Math.max(72, Math.min(240, Math.round(nextW / 4)));
      ditherH = Math.max(48, Math.min(180, Math.round(nextH / 4)));

      ditherCanvas.width = ditherW;
      ditherCanvas.height = ditherH;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sprinkleCanvas.width = Math.round(nextW * dpr);
      sprinkleCanvas.height = Math.round(nextH * dpr);
      sprinkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sprinkles = buildSprinkles(nextW, nextH);
      drawDither(phase);
      drawSprinkles(phase);
    };

    const tick = (now) => {
      if (!isVisible || !shouldAnimate) {
        rafId = null;
        return;
      }
      // Throttle softly to ~18fps — calm print texture, minimal CPU/GPU cost
      if (now - lastDraw >= 55) {
        phase += 0.032;
        lastDraw = now;
        drawDither(phase);
        drawSprinkles(phase);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (shouldAnimate && isVisible && rafId === null) {
        lastDraw = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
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
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [palette, intensity, animate, config]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ background: config.cssFallback }}
    >
      <canvas
        ref={ditherCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ imageRendering: "pixelated" }}
      />
      <canvas
        ref={sprinkleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
