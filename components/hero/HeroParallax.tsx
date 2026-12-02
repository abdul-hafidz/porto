"use client";
import { useRef } from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { motion, useInView, useMotionTemplate, useScroll, useTransform, type MotionValue } from "motion/react";
import { Picture } from "@/components/ui/Picture";
import { SplitText } from "@/components/reactbits/SplitText";
import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { Magnet } from "@/components/reactbits/Magnet";
import { useDeviceTier, usePrefersReducedMotion } from "@/lib/hooks";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { scrollToId } from "@/components/providers/LenisProvider";
import { useIntroDone } from "@/lib/intro";

/**
 * Hero Multi-Layer Sinking Parallax — StyleGuide §6.
 * Semua layer berbagi kanvas 2752×1536 yang sama (dari pipeline aset), jadi cukup satu
 * "scene box" berukuran cover lalu setiap layer ditransformasi sendiri-sendiri.
 * Urutan z: L1 langit → L2 tengkorak → judul → L3 pohon/tanah → L4 karakter → fade → UI.
 */
const ASPECT = 2752 / 1536;

export function HeroParallax({ fullName, roles }: { fullName: string; roles: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "0px 0px 0px 0px" });
  const reduce = usePrefersReducedMotion();
  const tier = useDeviceTier();
  const introDone = useIntroDone();
  // Intensitas gerak & skala per perangkat (StyleGuide §6.4).
  const k = reduce ? 0 : tier === "mobile" ? 0.55 : tier === "tablet" ? 0.8 : 1;
  const s = reduce || tier === "mobile" ? 0 : tier === "tablet" ? 0.6 : 1;

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // L1 langit — paling jauh, turun pelan.
  const skyY = useTransform(p, [0, 1], ["0vh", `${12 * k}vh`]);
  const skyScale = useTransform(p, [0, 0.5], [1.04, 1.04 + 0.05 * s]);
  // L2 tengkorak — dolly-in lalu tenggelam.
  const skullScale = useTransform(p, [0, 0.45], [1, 1 + 0.1 * s]);
  const skullY = useTransform(p, [0.5, 0.95], ["0vh", `${22 * k}vh`]);
  // Judul — muncul dari balik horizon, lalu tenggelam ke balik tanah & karakter.
  const titleOpacity = useTransform(p, reduce ? [0, 1] : [0.06, 0.28, 0.62, 0.86], reduce ? [1, 1] : [0, 1, 1, 0]);
  const titleY = useTransform(p, [0.06, 0.32, 0.55, 0.92], ["14vh", "0vh", "0vh", `${42 * k}vh`]);
  const titleScale = useTransform(p, [0.06, 0.35], [reduce ? 1 : 0.88, 1]);
  const titleBlurPx = useTransform(p, [0.06, 0.3], [reduce ? 0 : 14, 0]);
  const titleFilter = useMotionTemplate`blur(${titleBlurPx}px)`;
  // L3 pohon & tanah depan — membesar ×2 (pohon "melewati kamera" & membuka ruang judul,
  // seperti referensi), lalu naik menutup.
  const fgScale = useTransform(p, [0, 0.4], [1, 1 + 1.0 * s]);
  const fgY = useTransform(p, [0.5, 0.95], ["0vh", `${-10 * k}vh`]);
  // L4 karakter — paling depan, ikut dolly sedikit lalu menjauh ke kegelapan.
  const charScale = useTransform(p, [0, 0.45], [1, 1 + 0.12 * s]);
  const charY = useTransform(p, [0.5, 0.95], ["0vh", `${8 * k}vh`]);
  // Fade ke --bg-void (menyatu dengan About).
  const voidOpacity = useTransform(p, [0.6, 0.97], [0, 1]);
  // UI hero keluar paling awal.
  const metaOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const metaY = useTransform(p, [0, 0.12], ["0vh", `${-6 * k}vh`]);
  const progressPct = useTransform(p, (v) => `${Math.round(v * 100)}%`.padStart(4, "0"));

  const wc = inView && !reduce ? "transform" : "auto";
  const layer = (src: string, alt: string, style: Record<string, MotionValue<number> | MotionValue<string> | string>, z: number, priority = false, origin = "50% 100%") => (
    <motion.div className="absolute inset-0" style={{ ...style, zIndex: z, transformOrigin: origin, willChange: wc }}>
      <Picture src={src} alt={alt} priority={priority} sizes="(max-width: 767px) 180vh, 100vw"
        className="block h-full w-full" imgClassName="h-full w-full object-cover select-none" draggable={false} />
    </motion.div>
  );

  return (
    <section ref={ref} id="home" aria-label="Pembuka"
      className={reduce ? "relative h-svh" : "relative h-[300svh] max-md:h-[240svh]"}>
      <div className="sticky top-0 h-svh w-full overflow-hidden bg-void">
        {/* Scene box: ukuran "cover" dengan rasio kanvas aset, dijangkar bawah-tengah. */}
        <motion.div
          className="absolute bottom-0 left-1/2"
          style={{ width: `max(100vw, ${ASPECT * 100}svh)`, height: `max(100svh, ${100 / ASPECT}vw)`, x: "-50%" }}
          initial={reduce ? false : { scale: 1.12, opacity: 0 }}
          animate={introDone || reduce ? { scale: 1, opacity: 1 } : { scale: 1.12, opacity: 0 }}
          transition={{ duration: 1.8, ease: EASE_OUT_EXPO }}
        >
          {layer("/images/hero/hero-l1-sky", "", { y: skyY, scale: skyScale }, 0, true, "50% 100%")}
          {layer("/images/hero/hero-l2-skull", "", { y: skullY, scale: skullScale }, 10, true, "50% 60%")}

          {/* Judul di antara L2 dan L3 → tenggelam di balik tanah & karakter */}
          {/* Lebar dibatasi 100vw & dipusatkan: scene box bisa lebih lebar dari viewport. */}
          <div className="pointer-events-none absolute left-1/2 top-[max(22%,calc(100%-82svh))] z-20 w-screen -translate-x-1/2 px-4">
            <motion.p aria-hidden
              style={{ opacity: titleOpacity, y: titleY, scale: titleScale, filter: titleFilter, willChange: wc }}
              className="text-center font-display text-[clamp(2rem,6.1vw,7.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-fg [text-shadow:0_0_40px_rgb(255_138_61/0.35),0_2px_0_rgb(0_0_0/0.25)] max-md:text-[9.6vw]">
              Welcome to my
              <br />
              <span className="text-gradient-ember">Portfolio</span>
            </motion.p>
          </div>

          {layer("/images/hero/hero-l3-foreground", "", { y: fgY, scale: fgScale }, 30, true, "50% 78%")}
          {/* Perpanjangan gelap di bawah L3 agar tidak ada celah saat layer naik */}
          <motion.div className="absolute inset-x-0 top-full z-30 h-[60%] bg-[#070707]" style={{ y: fgY, willChange: wc }} />
          {layer("/images/hero/hero-l4-character", "Hafidz berdiri membelakangi kamera menatap tengkorak raksasa saat senja", { y: charY, scale: charScale }, 40, true, "50% 94%")}
        </motion.div>

        {/* Gradasi bawah permanen + fade penuh ke void */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 h-[38%] bg-gradient-to-b from-transparent via-[rgb(7_6_8/0.55)] to-void" />
        <motion.div className="pointer-events-none absolute inset-0 z-50 bg-void" style={{ opacity: voidOpacity }} />

        {/* UI hero */}
        <motion.div className="absolute inset-x-0 bottom-0 z-[60] pb-[max(2rem,5svh)]" style={{ opacity: metaOpacity, y: metaY }}>
          <div className="container-x flex items-end justify-between gap-8 max-md:flex-col max-md:items-center max-md:text-center">
            <div className="max-w-2xl">
              <motion.p className="mono-label mb-3 text-solar" initial={{ opacity: 0 }} animate={{ opacity: introDone ? 1 : 0 }} transition={{ delay: 0.9 }}>
                {"// portfolio · 2026"}
              </motion.p>
              <SplitText as="h1" text={fullName} immediate play={introDone || reduce} delay={0.5} stagger={0.018}
                className="font-display text-[clamp(1.9rem,4.2vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.02em]" />
              <p className="mt-3 font-mono text-sm text-fg-2 md:text-base">
                <span className="text-ember">&gt;_ </span>
                <DecryptedText texts={roles} />
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Magnet>
                <a href="#portfolio" onClick={(e) => { e.preventDefault(); scrollToId("portfolio"); }}
                  className="inline-flex items-center gap-2 rounded-full bg-[image:var(--grad-ember)] px-6 py-3 text-sm font-semibold text-[#170c05] shadow-[var(--glow-ember)] transition-transform hover:scale-[1.03]">
                  Lihat Portfolio <ArrowRight className="size-4" />
                </a>
              </Magnet>
              <Magnet>
                <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}
                  className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-fg transition-colors hover:border-[rgb(255_138_61/0.5)]">
                  Hubungi Saya
                </a>
              </Magnet>
            </div>
          </div>
        </motion.div>

        {/* Indikator scroll */}
        <div className="pointer-events-none absolute right-[clamp(1.25rem,4vw,2.5rem)] top-1/2 z-[60] hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
          <span className="mono-label text-fg-3 [writing-mode:vertical-rl]">scroll</span>
          <span className="h-16 w-px bg-gradient-to-b from-ember to-transparent" />
          <motion.span className="mono-label text-ember">{progressPct}</motion.span>
          <ArrowDownRight className="size-4 text-fg-3" />
        </div>
      </div>
    </section>
  );
}
