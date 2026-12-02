// Token motion (StyleGuide §5)
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;

export const DUR = { instant: 0.12, fast: 0.22, base: 0.45, slow: 0.8, cinematic: 1.2 } as const;

export const springs = {
  magnet: { type: "spring", stiffness: 150, damping: 15, mass: 0.1 },
  tilt: { type: "spring", stiffness: 200, damping: 20 },
  layout: { type: "spring", stiffness: 380, damping: 32 },
  dock: { type: "spring", stiffness: 300, damping: 24, mass: 0.4 },
} as const;

export const reveal = {
  initial: { opacity: 0, y: 32, filter: "blur(8px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: DUR.slow, ease: EASE_OUT_EXPO },
} as const;
