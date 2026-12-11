"use client";
import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, useMotionTemplate } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * 3D card: tilts towards the pointer with a light glare, and children marked with the `depth-*` classes
 * float above the card surface (CSS preserve-3d). Turned off for touch screens and "reduce motion".
 */
export function Tilt3D({ children, className, max = 9, glare = true }: { children: ReactNode; className?: string; max?: number; glare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18, mass: 0.4 };
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,.35), rgba(255,255,255,0) 55%)`;

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { px.set(0.5); py.set(0.5); };

  return (
    <div className={cn("tilt-scene h-full", className)}>
      <motion.div ref={ref} onPointerMove={move} onPointerLeave={leave}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        className="tilt-card group/tilt relative h-full rounded-[inherit]">
        {children}
        {glare && !reduce && (
          <motion.span aria-hidden style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" />
        )}
      </motion.div>
    </div>
  );
}
