import { useEffect, useRef } from "react";

const FALLBACK_STAGE_BG = [
  "radial-gradient(ellipse 52% 48% at 92% 8%, rgba(37, 99, 235, 0.16), rgba(124, 58, 237, 0.08) 38%, rgba(241, 90, 41, 0.06) 60%, transparent 78%)",
  "radial-gradient(ellipse 54% 50% at 6% 94%, rgba(16, 185, 129, 0.14), rgba(245, 158, 11, 0.07) 44%, transparent 78%)",
  "#F6F6F7",
].join(", ");

const FALLBACK_READING_BG = [
  "radial-gradient(ellipse 40% 38% at 96% 4%, rgba(37, 99, 235, 0.07), transparent 70%)",
  "radial-gradient(ellipse 42% 40% at 4% 96%, rgba(16, 185, 129, 0.06), transparent 72%)",
  "#F6F6F7",
].join(", ");

function createGrainPattern(ctx) {
  if (typeof document === "undefined") return null;
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 96;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  const img = tctx.createImageData(96, 96);
  const data = img.data;
  // Deterministic Mulberry32 PRNG for physical archival micro-grain
  let seed = 0x51f15e;
  const rand = () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    const shade = rand() > 0.5 ? 255 : 24;
    const alpha = Math.floor(rand() * 24);
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = alpha;
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

function drawPeripheralCaustic(ctx, x, y, radius, innerRgba, midRgba) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, "rgba(246, 246, 247, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawCornerPrismRibbon(ctx, x, y, length, thickness, angle, stops) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(-length * 0.5, 0, length * 0.5, 0);
  for (let i = 0; i < stops.length; i += 1) {
    grad.addColorStop(stops[i].offset, stops[i].color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(-length * 0.5, -thickness * 0.5, length, thickness);
  ctx.restore();
}

function drawRegistrationMarks(ctx, width, height, alpha) {
  const inset = 18;
  const arm = 10;
  ctx.save();
  ctx.strokeStyle = `rgba(17, 19, 23, ${alpha.toFixed(3)})`;
  ctx.lineWidth = 1;
  ctx.lineCap = "square";

  const corners = [
    [inset, inset, 1, 1],
    [width - inset, inset, -1, 1],
    [inset, height - inset, 1, -1],
    [width - inset, height - inset, -1, -1],
  ];

  ctx.beginPath();
  for (let i = 0; i < corners.length; i += 1) {
    const [cx, cy, dx, dy] = corners[i];
    ctx.moveTo(cx, cy + dy * arm);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * arm, cy);
  }
  ctx.stroke();
  ctx.restore();
}

const FRESNEL_RINGS = [
  {
    radiusRatio: 0.22,
    speed: 0.11,
    phase: 0.2,
    parallaxDepth: 1.15,
    lineWidth: 1.5,
    node: { color: "241, 90, 41", radius: 3.4, angleOffset: 2.55, trail: 0.42 },
    segments: [
      { start: 0.1, span: 1.2, color: "17, 19, 23", alpha: 0.21 },
      { start: 2.05, span: 0.85, color: "241, 90, 41", alpha: 0.55 },
      { start: 3.7, span: 1.15, color: "17, 19, 23", alpha: 0.18 },
      { start: 5.35, span: 0.6, color: "37, 99, 235", alpha: 0.52 },
    ],
  },
  {
    radiusRatio: 0.31,
    speed: -0.075,
    phase: 1.35,
    parallaxDepth: 0.85,
    lineWidth: 1.35,
    node: { color: "37, 99, 235", radius: 3.1, angleOffset: 5.2, trail: -0.38 },
    segments: [
      { start: 0.35, span: 1.35, color: "17, 19, 23", alpha: 0.19 },
      { start: 2.45, span: 0.78, color: "16, 185, 129", alpha: 0.48 },
      { start: 3.85, span: 1.0, color: "17, 19, 23", alpha: 0.16 },
      { start: 5.2, span: 0.72, color: "245, 158, 11", alpha: 0.52 },
    ],
  },
  {
    radiusRatio: 0.41,
    speed: 0.052,
    phase: 2.6,
    parallaxDepth: 0.58,
    lineWidth: 1.25,
    node: { color: "16, 185, 129", radius: 2.8, angleOffset: 1.15, trail: 0.34 },
    segments: [
      { start: 0.0, span: 0.95, color: "124, 58, 237", alpha: 0.45 },
      { start: 1.75, span: 1.35, color: "17, 19, 23", alpha: 0.17 },
      { start: 3.8, span: 0.9, color: "241, 90, 41", alpha: 0.48 },
      { start: 5.15, span: 0.75, color: "17, 19, 23", alpha: 0.16 },
    ],
  },
  {
    radiusRatio: 0.52,
    speed: -0.036,
    phase: 0.85,
    parallaxDepth: 0.35,
    lineWidth: 1.2,
    node: { color: "124, 58, 237", radius: 2.6, angleOffset: 3.7, trail: -0.32 },
    segments: [
      { start: 0.55, span: 1.5, color: "17, 19, 23", alpha: 0.16 },
      { start: 2.85, span: 1.05, color: "37, 99, 235", alpha: 0.42 },
      { start: 4.55, span: 1.25, color: "17, 19, 23", alpha: 0.15 },
    ],
  },
];

const PRISM_TICK_COLORS = [
  "241, 90, 41",
  "37, 99, 235",
  "16, 185, 129",
  "124, 58, 237",
];

/**
 * Optical prism & Fresnel aperture plate built exclusively for the APEX Workspace.
 *
 * - "stage" mode: unmistakably visible Fresnel aperture rings, orbiting spectral
 *   focal nodes, 48 vernier ticks, directional cursor specular highlight, and
 *   peripheral corner prism ribbons behind the greeting stage.
 * - "reading" mode: smoothly expands and fades central geometry to 0 alpha while
 *   keeping a serene high-contrast paper column for long reading sessions.
 */
export default function PrismaticLensPlate({
  mode = "stage",
  activePulse = false,
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);
  const pulseRef = useRef(activePulse);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, angle: -0.6, active: false });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    pulseRef.current = activePulse;
  }, [activePulse]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const grainPattern = createGrainPattern(ctx);

    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    let isTabVisible =
      typeof document === "undefined" || document.visibilityState !== "hidden";
    let lastDraw = 0;
    let time = 0;
    let stageWeight = modeRef.current === "stage" ? 1 : 0;
    let pulseWeight = pulseRef.current ? 1 : 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(0, Math.round(rect.width));
      const nextH = Math.max(0, Math.round(rect.height));
      if (nextW === 0 || nextH === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (advance) => {
      if (width <= 0 || height <= 0) return;

      const ptr = pointerRef.current;
      const targetStage = modeRef.current === "stage" ? 1 : 0;
      const targetPulse = pulseRef.current ? 1 : 0;

      if (advance) {
        time += 0.026;
        stageWeight += (targetStage - stageWeight) * 0.05;
        pulseWeight += (targetPulse - pulseWeight) * 0.06;
        ptr.x += (ptr.tx - ptr.x) * 0.06;
        ptr.y += (ptr.ty - ptr.y) * 0.06;
      } else {
        stageWeight = targetStage;
        pulseWeight = targetPulse;
      }

      // Base architectural surface
      ctx.fillStyle = "#F6F6F7";
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const maxDim = Math.max(width, height);
      const parallaxX = (ptr.x - 0.5) * 26;
      const parallaxY = (ptr.y - 0.5) * 20;

      // 1. Peripheral Chromatic Prism Caustics (vivid in stage, gentle in reading)
      const pulseBoost = pulseWeight * 0.04;
      const trPeak = 0.085 + stageWeight * 0.135 + pulseBoost; // 0.085 reading -> 0.22 stage
      const blPeak = 0.072 + stageWeight * 0.118 + pulseBoost * 0.9; // 0.072 reading -> 0.19 stage

      const trX = width * (0.91 + Math.sin(time * 0.26) * 0.025) + parallaxX * 0.4;
      const trY = height * (0.09 + Math.cos(time * 0.21) * 0.025) + parallaxY * 0.4;

      drawPeripheralCaustic(
        ctx,
        trX,
        trY,
        maxDim * 0.48,
        `rgba(37, 99, 235, ${trPeak.toFixed(4)})`,
        `rgba(37, 99, 235, ${(trPeak * 0.36).toFixed(4)})`
      );
      drawPeripheralCaustic(
        ctx,
        trX - minDim * 0.14 + Math.cos(time * 0.23) * 14,
        trY + minDim * 0.09 + Math.sin(time * 0.25) * 12,
        maxDim * 0.36,
        `rgba(241, 90, 41, ${(trPeak * 0.82).toFixed(4)})`,
        `rgba(241, 90, 41, ${(trPeak * 0.24).toFixed(4)})`
      );
      drawPeripheralCaustic(
        ctx,
        trX - minDim * 0.04,
        trY + minDim * 0.16,
        maxDim * 0.32,
        `rgba(124, 58, 237, ${(trPeak * 0.62).toFixed(4)})`,
        `rgba(124, 58, 237, ${(trPeak * 0.18).toFixed(4)})`
      );

      const blX = width * (0.09 + Math.cos(time * 0.24) * 0.025) - parallaxX * 0.35;
      const blY = height * (0.91 + Math.sin(time * 0.2) * 0.025) - parallaxY * 0.35;

      drawPeripheralCaustic(
        ctx,
        blX,
        blY,
        maxDim * 0.48,
        `rgba(16, 185, 129, ${blPeak.toFixed(4)})`,
        `rgba(16, 185, 129, ${(blPeak * 0.34).toFixed(4)})`
      );
      drawPeripheralCaustic(
        ctx,
        blX + minDim * 0.14 + Math.sin(time * 0.27) * 12,
        blY - minDim * 0.08 + Math.cos(time * 0.22) * 12,
        maxDim * 0.36,
        `rgba(245, 158, 11, ${(blPeak * 0.78).toFixed(4)})`,
        `rgba(245, 158, 11, ${(blPeak * 0.22).toFixed(4)})`
      );
      drawPeripheralCaustic(
        ctx,
        blX + minDim * 0.04,
        blY - minDim * 0.17,
        maxDim * 0.28,
        `rgba(37, 99, 235, ${(blPeak * 0.56).toFixed(4)})`,
        `rgba(37, 99, 235, ${(blPeak * 0.15).toFixed(4)})`
      );

      // 2. Diagonal Refracted Prism Light Ribbons tucked into outer corners only
      const ribbonScale = 0.28 + stageWeight * 0.72 + pulseWeight * 0.12;
      drawCornerPrismRibbon(
        ctx,
        width * 0.87 + Math.sin(time * 0.2) * 8,
        height * 0.14,
        maxDim * 0.46,
        minDim * 0.11,
        -0.58,
        [
          { offset: 0, color: "rgba(37, 99, 235, 0)" },
          { offset: 0.32, color: `rgba(37, 99, 235, ${(0.065 * ribbonScale).toFixed(4)})` },
          { offset: 0.55, color: `rgba(124, 58, 237, ${(0.055 * ribbonScale).toFixed(4)})` },
          { offset: 0.76, color: `rgba(241, 90, 41, ${(0.05 * ribbonScale).toFixed(4)})` },
          { offset: 1, color: "rgba(241, 90, 41, 0)" },
        ]
      );
      drawCornerPrismRibbon(
        ctx,
        width * 0.13 + Math.cos(time * 0.18) * 8,
        height * 0.86,
        maxDim * 0.44,
        minDim * 0.105,
        -0.58,
        [
          { offset: 0, color: "rgba(16, 185, 129, 0)" },
          { offset: 0.34, color: `rgba(16, 185, 129, ${(0.06 * ribbonScale).toFixed(4)})` },
          { offset: 0.62, color: `rgba(245, 158, 11, ${(0.05 * ribbonScale).toFixed(4)})` },
          { offset: 1, color: "rgba(245, 158, 11, 0)" },
        ]
      );

      // Soft warm paper veil in reading mode to preserve high-contrast center column
      if (stageWeight < 0.99) {
        const calmRadius = Math.max(width * 0.46, minDim * 0.44);
        const veil = ctx.createRadialGradient(
          width * 0.5,
          height * 0.48,
          minDim * 0.08,
          width * 0.5,
          height * 0.48,
          calmRadius
        );
        const veilAlpha = (1 - stageWeight) * 0.76;
        veil.addColorStop(0, `rgba(246, 246, 247, ${veilAlpha.toFixed(3)})`);
        veil.addColorStop(0.65, `rgba(246, 246, 247, ${(veilAlpha * 0.48).toFixed(3)})`);
        veil.addColorStop(1, "rgba(246, 246, 247, 0)");
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Fresnel Optical Aperture, Orbiting Spectral Nodes & Vernier Ticks (stage mode)
      if (stageWeight > 0.015) {
        const baseCx = width * 0.5;
        const baseCy = height * 0.44;
        const expand = 1 + (1 - stageWeight) * 0.24;

        ctx.save();
        ctx.lineCap = "round";

        for (let i = 0; i < FRESNEL_RINGS.length; i += 1) {
          const ring = FRESNEL_RINGS[i];
          const cx = baseCx + parallaxX * ring.parallaxDepth;
          const cy = baseCy + parallaxY * ring.parallaxDepth;
          const r = minDim * ring.radiusRatio * expand;
          const rot = time * ring.speed + ring.phase;

          ctx.lineWidth = ring.lineWidth;
          for (let j = 0; j < ring.segments.length; j += 1) {
            const seg = ring.segments[j];
            const alpha = Math.min(0.85, (seg.alpha + pulseWeight * 0.08) * stageWeight);
            if (alpha <= 0.004) continue;
            ctx.strokeStyle = `rgba(${seg.color}, ${alpha.toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, r, rot + seg.start, rot + seg.start + seg.span);
            ctx.stroke();
          }

          // Orbiting spectral focal node + crisp trailing arc + lens halo
          if (ring.node) {
            const nodeAngle = rot + ring.node.angleOffset;
            const nx = cx + Math.cos(nodeAngle) * r;
            const ny = cy + Math.sin(nodeAngle) * r;
            const trailStart = ring.node.trail > 0 ? nodeAngle - ring.node.trail : nodeAngle;
            const trailEnd = ring.node.trail > 0 ? nodeAngle : nodeAngle - ring.node.trail;

            ctx.lineWidth = ring.lineWidth + 0.6;
            ctx.strokeStyle = `rgba(${ring.node.color}, ${(0.28 * stageWeight).toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, r, trailStart, trailEnd);
            ctx.stroke();

            // Outer ring halo
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(${ring.node.color}, ${(0.32 * stageWeight).toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(nx, ny, ring.node.radius + 3.5, 0, Math.PI * 2);
            ctx.stroke();

            // Crisp solid focal core dot
            ctx.fillStyle = `rgba(${ring.node.color}, ${(0.88 * stageWeight).toFixed(4)})`;
            ctx.beginPath();
            ctx.arc(nx, ny, ring.node.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Directional optical specular arc tracking cursor angle along ring 2
        const specCx = baseCx + parallaxX * 0.85;
        const specCy = baseCy + parallaxY * 0.85;
        const specR = minDim * 0.31 * expand;
        const targetAngle = ptr.active
          ? Math.atan2(ptr.y * height - specCy, ptr.x * width - specCx)
          : -0.65 + Math.sin(time * 0.32) * 0.35;
        const delta = Math.atan2(
          Math.sin(targetAngle - ptr.angle),
          Math.cos(targetAngle - ptr.angle)
        );
        ptr.angle += advance ? delta * 0.08 : delta;

        ctx.lineWidth = 2.1;
        ctx.strokeStyle = `rgba(37, 99, 235, ${((ptr.active ? 0.42 : 0.24) * stageWeight).toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(specCx, specCy, specR, ptr.angle - 0.32, ptr.angle + 0.32);
        ctx.stroke();

        // 48 Precision Vernier Calibration Ticks around primary aperture ring
        const tickCount = 48;
        const tickInner = minDim * 0.316 * expand;
        const tickOuterCardinal = tickInner + 11;
        const tickOuterMedium = tickInner + 6.5;
        const tickOuterMinor = tickInner + 3.5;
        const tickRot = time * 0.028;

        ctx.lineCap = "butt";
        for (let k = 0; k < tickCount; k += 1) {
          const angle = tickRot + (k / tickCount) * Math.PI * 2;
          const isCardinal = k % 12 === 0;
          const isMedium = !isCardinal && k % 4 === 0;
          const outerR = isCardinal
            ? tickOuterCardinal
            : isMedium
              ? tickOuterMedium
              : tickOuterMinor;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);

          const rgb = isCardinal
            ? PRISM_TICK_COLORS[(k / 12) % PRISM_TICK_COLORS.length]
            : "17, 19, 23";
          const alpha = (isCardinal ? 0.62 : isMedium ? 0.22 : 0.14) * stageWeight;

          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(4)})`;
          ctx.lineWidth = isCardinal ? 1.5 : 0.9;
          ctx.beginPath();
          ctx.moveTo(specCx + cos * tickInner, specCy + sin * tickInner);
          ctx.lineTo(specCx + cos * outerR, specCy + sin * outerR);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 4. Crisp architectural corner registration micro-crosshairs (both modes)
      drawRegistrationMarks(ctx, width, height, 0.16);

      // 5. Micro Archival Grain Pattern (tactile matte paper finish)
      if (grainPattern) {
        ctx.save();
        ctx.globalAlpha = 0.03 + stageWeight * 0.01;
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    };

    const tick = (now) => {
      rafId = null;
      if (!isVisible || !isTabVisible) return;
      if (now - lastDraw >= 24) {
        lastDraw = now;
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || rafId !== null || !isVisible || !isTabVisible) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    drawFrame(false);
    startLoop();

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        resize();
        drawFrame(false);
      });
      ro.observe(container);
    }

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(container);
    }

    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const handlePointerMove = (e) => {
      if (!interactive || reducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.active = true;
      pointerRef.current.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointerRef.current.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.tx = 0.5;
      pointerRef.current.ty = 0.5;
    };

    if (interactive && !reducedMotion) {
      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }

    return () => {
      stopLoop();
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        backgroundImage: mode === "stage" ? FALLBACK_STAGE_BG : FALLBACK_READING_BG,
        backgroundColor: "#F6F6F7",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 flex h-full min-h-0 w-full flex-col">
        {children}
      </div>
    </div>
  );
}
