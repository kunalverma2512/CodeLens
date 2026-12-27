import { useEffect, useRef } from "react";
import { OPTICAL_RAY_THEMES, createSeededRandom } from "./platePalettes";

/**
 * Interactive focal optical-ray field: razor-thin straight rays radiate from
 * a single lens origin with crisp luminous dots at their extreme tips.
 * Moving the cursor smoothly deflects nearby rays like wind or refraction
 * with damped spring physics; leaving relaxes them back into equilibrium.
 */
export default function OpticalRayPlate({
  theme = "paper",
  origin = [0.72, 0.5],
  rayCount = 68,
  interactive = true,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, active: false });

  const originX = origin[0];
  const originY = origin[1];
  const palette = OPTICAL_RAY_THEMES[theme] || OPTICAL_RAY_THEMES.paper;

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

    const safeCount = Math.max(24, Math.min(120, rayCount));
    const rand = createSeededRandom(safeCount * 97 + theme.length * 31);

    const rayColors = palette.rays || ["#F15A29", "#2563EB", "#10B981", "#7C3AED"];
    const rays = Array.from({ length: safeCount }, (_, idx) => {
      const baseAngle = (idx / safeCount) * Math.PI * 2 + (rand() - 0.5) * 0.03;
      const isAccent = idx % 3 === 0;
      const color = rayColors[idx % rayColors.length];
      return {
        baseAngle,
        lengthRatio: 0.28 + rand() * 0.25,
        dotRadius: isAccent ? 2.6 + rand() * 0.45 : 2.15 + rand() * 0.35,
        color,
        isAccent,
        phase: rand() * Math.PI * 2,
        angleOffset: 0,
        angularVelocity: 0,
        lengthOffset: 0,
        lengthVelocity: 0,
      };
    });

    let width = 0;
    let height = 0;
    let diag = 0;
    let rafId = null;
    let isVisible = true;
    let time = 0;

    const renderFrame = (advancePhysics) => {
      if (width <= 0 || height <= 0) return;

      const ox = originX * width;
      const oy = originY * height;
      const pointer = pointerRef.current;

      ctx.clearRect(0, 0, width, height);

      if (advancePhysics) {
        time += 0.016;
        // Decay pointer velocity smoothly so wind settles even when held still
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
      }

      const influenceRadius = Math.max(150, diag * 0.24);

      for (let i = 0; i < rays.length; i += 1) {
        const ray = rays[i];
        const ambientSway = canAnimate
          ? Math.sin(time * 0.72 + ray.phase) * 0.012
          : 0;

        let targetAngleOffset = ambientSway;
        let targetLengthOffset = 0;

        if (interactive && canAnimate && pointer.active) {
          const baseLen = ray.lengthRatio * diag;
          const tipX = ox + Math.cos(ray.baseAngle) * baseLen;
          const tipY = oy + Math.sin(ray.baseAngle) * baseLen;
          const midX = ox + Math.cos(ray.baseAngle) * baseLen * 0.55;
          const midY = oy + Math.sin(ray.baseAngle) * baseLen * 0.55;

          const distTip = Math.hypot(pointer.x - tipX, pointer.y - tipY);
          const distMid = Math.hypot(pointer.x - midX, pointer.y - midY);
          const nearest = Math.min(distTip, distMid);

          if (nearest < influenceRadius) {
            const falloff = 1 - nearest / influenceRadius;
            const smooth = falloff * falloff;

            // Cross product determines which side of the ray the cursor pushes
            const rx = Math.cos(ray.baseAngle);
            const ry = Math.sin(ray.baseAngle);
            const toPtrX = pointer.x - ox;
            const toPtrY = pointer.y - oy;
            const cross = rx * toPtrY - ry * toPtrX;
            const pushSign = cross >= 0 ? -1 : 1;

            // Combine wind-like directional bend with cursor velocity
            const velCross = rx * pointer.vy - ry * pointer.vx;
            targetAngleOffset +=
              pushSign * smooth * 0.14 + velCross * smooth * 0.0028;
            targetLengthOffset += smooth * 0.075;
          }
        }

        if (advancePhysics) {
          const stiffness = 0.075;
          const damping = 0.84;
          ray.angularVelocity =
            (ray.angularVelocity +
              (targetAngleOffset - ray.angleOffset) * stiffness) *
            damping;
          ray.angleOffset += ray.angularVelocity;

          ray.lengthVelocity =
            (ray.lengthVelocity +
              (targetLengthOffset - ray.lengthOffset) * 0.09) *
            0.82;
          ray.lengthOffset += ray.lengthVelocity;
        }

        const angle = ray.baseAngle + (advancePhysics ? ray.angleOffset : 0);
        const len =
          (ray.lengthRatio + (advancePhysics ? ray.lengthOffset : 0)) * diag;

        // Start slightly outside the tiny focal ring
        const startOffset = 10;
        const x1 = ox + Math.cos(angle) * startOffset;
        const y1 = oy + Math.sin(angle) * startOffset;
        const x2 = ox + Math.cos(angle) * len;
        const y2 = oy + Math.sin(angle) * len;

        // Subtle quadratic curve only when bent so wind feels optically organic
        const bend = Math.min(1, Math.abs(ray.angleOffset) * 9);
        const ctrlAngle = ray.baseAngle + ray.angleOffset * 0.42;
        const cx = ox + Math.cos(ctrlAngle) * len * 0.56;
        const cy = oy + Math.sin(ctrlAngle) * len * 0.56;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.globalAlpha = 1;
        ctx.lineWidth = ray.isAccent ? 1.45 : 1.15;
        ctx.strokeStyle = ray.color;
        ctx.stroke();

        // Crisp full-intensity solid dot pinned at extreme tip
        ctx.beginPath();
        ctx.arc(x2, y2, ray.dotRadius + bend * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = ray.color;
        ctx.globalAlpha = 1;
        ctx.fill();
      }

      // Solid optical focal lens origin ring
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(ox, oy, 9, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = palette.originRing;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ox, oy, 3, 0, Math.PI * 2);
      ctx.fillStyle = palette.originCore;
      ctx.fill();
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW <= 0 || nextH <= 0) return;

      width = nextW;
      height = nextH;
      diag = Math.hypot(nextW, nextH);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderFrame(false);
    };

    const loop = () => {
      if (!isVisible || !canAnimate) {
        rafId = null;
        return;
      }
      renderFrame(true);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (canAnimate && isVisible && rafId === null) {
        rafId = window.requestAnimationFrame(loop);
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
  }, [theme, originX, originY, rayCount, interactive, palette]);

  const handlePointerMove = (event) => {
    if (!interactive) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const prev = pointerRef.current;
    pointerRef.current = {
      x,
      y,
      vx: prev.active ? x - prev.x : 0,
      vy: prev.active ? y - prev.y : 0,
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
      style={{ backgroundColor: palette.bg }}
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
