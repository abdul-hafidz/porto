"use client";
import { useRef } from "react";
import {
  motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap,
} from "motion/react";

/** Marquee yang mempercepat & berbalik arah mengikuti kecepatan scroll. */
export function ScrollVelocity({ children, baseVelocity = 3, className }: { children: React.ReactNode; baseVelocity?: number; className?: string }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className ?? ""}`}>
      <motion.div className="flex w-max flex-nowrap gap-0 will-change-transform" style={{ x }}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex shrink-0" aria-hidden={i > 0}>{children}</div>
        ))}
      </motion.div>
    </div>
  );
}
