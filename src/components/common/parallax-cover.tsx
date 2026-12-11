"use client";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import type { PhotoRef } from "@/types";
import { PlaceImage } from "./place-image";

/**
 * 3D cover for place pages: the photo, a mountain ridge and the title sit on separate depth layers.
 * Scrolling and moving the mouse shift the layers at different speeds, which gives a diorama-like depth.
 */
export function ParallaxCover({ photo, accent, children }: { photo: PhotoRef; accent?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.2]);
  const ridgeY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const photoX = useTransform(mx, (v) => v * -18);
  const photoY = useTransform(my, (v) => v * -12);
  const ridgeX = useTransform(mx, (v) => v * 10);
  const rotY = useTransform(mx, (v) => v * 2.5);
  const rotX = useTransform(my, (v) => v * -2);

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const still = reduce ?? false;

  return (
    <header ref={ref} onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}
      className="relative isolate flex min-h-[68vh] items-end overflow-hidden bg-navy pt-24 text-white [perspective:1200px]">
      <motion.div className="absolute inset-[-4%] -z-20" style={still ? undefined : { y: bgY, scale: bgScale, x: photoX, translateY: photoY, rotateY: rotY, rotateX: rotX }}>
        <PlaceImage photo={photo} accent={accent} className="h-full w-full" width={1920} priority showCredit />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/40 to-navy/10" />
      <motion.svg aria-hidden viewBox="0 0 1440 220" preserveAspectRatio="none" style={still ? undefined : { y: ridgeY, x: ridgeX }}
        className="absolute inset-x-[-2%] bottom-0 -z-10 h-28 w-[104%] text-navy sm:h-40">
        <path d="M0 220 L0 150 L140 90 L260 140 L420 40 L560 130 L700 70 L860 150 L1010 60 L1160 140 L1300 80 L1440 130 L1440 220Z" fill="currentColor" opacity=".55" />
        <path d="M0 220 L0 180 L180 130 L340 175 L520 110 L700 170 L880 120 L1060 175 L1240 125 L1440 170 L1440 220Z" fill="currentColor" opacity=".9" />
      </motion.svg>
      <motion.div className="w-full" style={still ? undefined : { y: textY, opacity: fade }}>
        {children}
      </motion.div>
    </header>
  );
}
