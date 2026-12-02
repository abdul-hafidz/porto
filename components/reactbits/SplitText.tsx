"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "@/lib/motion";

type Props = {
  text: string;
  className?: string;
  /** "chars" per huruf, "words" per kata */
  by?: "chars" | "words";
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Animasi saat mount (true) atau saat masuk viewport (false). */
  immediate?: boolean;
  /** Untuk mode immediate: tahan animasi sampai true (mis. menunggu welcome screen). */
  play?: boolean;
};

export function SplitText({ text, className, by = "chars", delay = 0, stagger = 0.035, as = "span", immediate, play = true }: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(" ");
  const trigger = immediate ? { animate: play ? "show" : "hidden" } : { whileInView: "show", viewport: { once: true, amount: 0.4 } };
  let i = 0;

  return (
    <Tag className={className} aria-label={text} initial={reduce ? false : "hidden"} {...trigger}
      transition={{ staggerChildren: stagger, delayChildren: delay }}>
      {words.map((word, w) => (
        <span key={w} aria-hidden className="inline-block whitespace-nowrap">
          {(by === "chars" ? [...word] : [word]).map((part) => (
            <motion.span
              key={i++}
              className="inline-block will-change-transform"
              variants={{
                hidden: { opacity: 0, y: "0.6em", rotateX: -70, filter: "blur(6px)" },
                show: { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE_OUT_EXPO } },
              }}
            >
              {part}
            </motion.span>
          ))}
          {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}
