"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";

/**
 * Viewport-wide subtle Cobalt cursor follower ring & ambient radial glow.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export function GlobalCursorAura() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isPointerInteractive, setIsPointerInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const ringX = useSpring(mouseX, { stiffness: 420, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 420, damping: 28, mass: 0.45 });

  const glowX = useSpring(mouseX, { stiffness: 120, damping: 26, mass: 0.9 });
  const glowY = useSpring(mouseY, { stiffness: 120, damping: 26, mass: 0.9 });

  const haloBackground = useMotionTemplate`radial-gradient(280px circle at ${glowX}px ${glowY}px, rgba(0, 71, 255, 0.085), rgba(255, 180, 0, 0.035) 45%, transparent 72%)`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target;
      if (target && typeof target.closest === "function") {
        const clickable = Boolean(
          target.closest("button, a, [role='button'], input, select, textarea, summary")
        );
        setIsPointerInteractive(clickable);
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[60] overflow-hidden"
    >
      {/* Soft Cobalt + Amber ambient spotlight trailing cursor */}
      <motion.div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: haloBackground,
          opacity: visible ? 1 : 0,
        }}
      />

      {/* Outer crisp follower ring */}
      <motion.div
        className="fixed top-0 left-0 rounded-full border transition-colors duration-150"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible ? 1 : 0,
          width: isPointerInteractive ? 38 : 26,
          height: isPointerInteractive ? 38 : 26,
          borderColor: isPointerInteractive
            ? "rgba(0, 71, 255, 0.55)"
            : "rgba(0, 71, 255, 0.3)",
          backgroundColor: isPointerInteractive
            ? "rgba(0, 71, 255, 0.06)"
            : "transparent",
          scale: isPressed ? 0.82 : 1,
        }}
      />

      {/* Precision center spark dot */}
      <motion.div
        className="fixed top-0 left-0 rounded-full"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible ? 1 : 0,
          width: isPointerInteractive ? 6 : 4,
          height: isPointerInteractive ? 6 : 4,
          backgroundColor: isPointerInteractive ? "#FFB400" : "#0047FF",
          boxShadow: isPointerInteractive
            ? "0 0 10px rgba(255, 180, 0, 0.85)"
            : "0 0 6px rgba(0, 71, 255, 0.5)",
          scale: isPressed ? 1.4 : 1,
        }}
      />
    </div>
  );
}

/**
 * Interactive 3D perspective tilt card with cursor-following radial sheen.
 */
export function CursorTiltCard({
  children,
  className = "",
  spotlightTone = "cobalt", // "cobalt" | "amber"
  as = "div",
  onClick,
  type = "button",
  initial,
  animate,
  whileInView,
  viewport,
  transition,
  maxTilt = 5,
  ...props
}) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 260, damping: 24 });
  const smoothSheenX = useSpring(sheenX, { stiffness: 260, damping: 26 });
  const smoothSheenY = useSpring(sheenY, { stiffness: 260, damping: 26 });

  const sheenBg = useMotionTemplate`radial-gradient(320px circle at ${smoothSheenX}% ${smoothSheenY}%, ${
    spotlightTone === "amber"
      ? "rgba(255, 180, 0, 0.22)"
      : "rgba(0, 71, 255, 0.11)"
  }, transparent 70%)`;

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateY.set((px - 0.5) * maxTilt * 2);
    rotateX.set((0.5 - py) * maxTilt * 2);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  const Component = as === "button" ? motion.button : motion.div;

  return (
    <Component
      ref={ref}
      type={as === "button" ? type : undefined}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={initial}
      animate={animate}
      whileInView={whileInView}
      viewport={viewport}
      transition={transition}
      whileHover={{ y: -4 }}
      style={{
        transformPerspective: 950,
        rotateX: smoothRotateX,
        rotateY: smoothRotateY,
      }}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      {/* Dynamic cursor sheen layer */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-0"
        style={{
          background: sheenBg,
          opacity: hovered ? 1 : 0,
        }}
      />
      <div className="relative z-10 h-full w-full flex flex-col justify-between">
        {children}
      </div>
    </Component>
  );
}

/**
 * Magnetic attraction wrapper for CTA buttons that pulls gently toward cursor.
 */
export function MagneticWrap({ children, className = "", strength = 6 }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 20 });
  const springY = useSpring(y, { stiffness: 320, damping: 20 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set((offsetX / (rect.width / 2)) * strength);
    y.set((offsetY / (rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
