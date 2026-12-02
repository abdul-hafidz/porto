"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "@/lib/motion";

export function BlurText({ text, className, delay = 0, immediate }: { text: string; className?: string; delay?: number; immediate?: boolean }) {
  const reduce = useReducedMotion();
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.1 } };
  return (
    <motion.span className={className} aria-label={text} initial={reduce ? false : "hidden"} {...trigger}
      transition={{ staggerChildren: 0.025, delayChildren: delay }}>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} aria-hidden className="inline-block"
          variants={{
            hidden: { opacity: 0, filter: "blur(10px)", y: 8 },
            show: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
          }}>
          {w}&nbsp;
        </motion.span>
      ))}
    </motion.span>
  );
}
