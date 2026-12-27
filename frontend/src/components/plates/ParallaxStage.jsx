import { createContext, createElement, useContext, useRef } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

const ParallaxContext = createContext(null);

/**
 * Scroll-linked coordinate frame that drives differential foreground vs.
 * background travel speeds for nested ParallaxLayer components.
 */
export function ParallaxStage({
  as = "div",
  className = "",
  children,
  ...props
}) {
  const stageRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.28,
  });

  return (
    <ParallaxContext.Provider value={smoothProgress}>
      {createElement(
        as,
        {
          ref: stageRef,
          className: `relative ${className}`,
          ...props,
        },
        children
      )}
    </ParallaxContext.Provider>
  );
}

/**
 * Moves content vertically relative to its enclosing ParallaxStage.
 * Negative speed (e.g. -0.16) drifts slower/behind as a background plate;
 * positive speed (e.g. 0.16) glides faster as a foreground focal layer.
 */
export function ParallaxLayer({
  speed = 0.15,
  className = "",
  children,
}) {
  const contextProgress = useContext(ParallaxContext);
  const prefersReducedMotion = useReducedMotion();
  const fallbackRef = useRef(null);
  const { scrollYProgress: fallbackProgress } = useScroll({
    target: fallbackRef,
    offset: ["start end", "end start"],
  });

  const progress = contextProgress || fallbackProgress;
  const travel = Math.round(speed * 220);
  const y = useTransform(progress, [0, 1], [-travel, travel]);

  if (prefersReducedMotion) {
    return (
      <div ref={fallbackRef} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={fallbackRef}
      style={{ y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
