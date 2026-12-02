"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Kata PORTFOLIO raksasa yang membesar & melintas saat scroll (jembatan ke section Portfolio). */
export function PortfolioWord() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(p, [0.1, 0.55], reduce ? [1, 1] : [0.55, 1.15]);
  const x = useTransform(p, [0.1, 0.9], reduce ? ["0%", "0%"] : ["8%", "-8%"]);
  const opacity = useTransform(p, [0.05, 0.3, 0.7, 0.95], [0, 1, 1, 0]);
  const strokeOpacity = useTransform(p, [0.3, 0.55], [1, 0]);

  return (
    <div ref={ref} aria-hidden className="relative flex h-[90svh] items-center justify-center overflow-hidden">
      <motion.p style={{ scale, x, opacity }}
        className="relative select-none font-display text-[clamp(4rem,17vw,16rem)] font-extrabold uppercase leading-none tracking-[-0.04em]">
        <span className="text-gradient-ember">Portfolio</span>
        <motion.span style={{ opacity: strokeOpacity }}
          className="absolute inset-0 text-transparent [-webkit-text-stroke:1.5px_var(--text-primary)]">
          Portfolio
        </motion.span>
      </motion.p>
    </div>
  );
}
