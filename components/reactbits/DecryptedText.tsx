"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const GLYPHS = "01ABCDEF<>/\\|#$%&*+=-_:;.";

type Props = {
  /** Satu teks, atau beberapa teks yang dirotasi bergiliran. */
  texts: string[];
  className?: string;
  interval?: number;
  speed?: number;
};

/** Teks "terdekripsi" huruf demi huruf, nuansa terminal/jaringan. */
export function DecryptedText({ texts, className, interval = 2800, speed = 28 }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const [idx, setIdx] = useState(0);
  const [out, setOut] = useState(texts[0] ?? "");

  useEffect(() => {
    if (reduce || !inView) return;
    const target = texts[idx] ?? "";
    let frame = 0;
    const total = target.length + 8;
    const t = setInterval(() => {
      frame++;
      const revealed = Math.max(0, frame - 8);
      setOut(
        [...target].map((ch, i) => (ch === " " || i < revealed ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""),
      );
      if (frame >= total) clearInterval(t);
    }, speed);
    const next = texts.length > 1 ? setTimeout(() => setIdx((i) => (i + 1) % texts.length), interval) : undefined;
    return () => { clearInterval(t); clearTimeout(next); };
  }, [idx, inView, reduce, texts, interval, speed]);

  const current = reduce ? texts[0] : out;
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{texts.join(", ")}</span>
      <span aria-hidden>{current}</span>
    </span>
  );
}
