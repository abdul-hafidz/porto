"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EmberField } from "./EmberField";
import { Grimoire } from "./Grimoire";
import { MagicCircle } from "./MagicCircle";
import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { getLenis } from "@/components/providers/LenisProvider";
import { INTRO_KEY, introStore } from "@/lib/intro";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Welcome screen "Membuka Grimoire" (desain orisinal):
 *   loading → ready (klik/Enter) → opening (sampul terbuka, ledakan cahaya)
 *   → reveal (retakan anti-magic + nama) → exit (layar terbelah di sepanjang retakan) → selesai.
 * Progres loading = gambar hero yang benar-benar termuat + font.
 */
type Phase = "loading" | "ready" | "opening" | "reveal" | "exit" | "done";

// Garis retakan (persen layar). Dipakai bersama oleh SVG retakan & clip-path dua belahan.
const CRACK: [number, number][] = [
  [0, 57], [7, 53], [13, 56], [21, 49], [27, 52], [34, 45], [41, 50], [48, 43],
  [55, 47], [61, 41], [68, 46], [75, 39], [82, 44], [89, 38], [95, 41], [100, 37],
];
const crackPts = CRACK.map(([x, y]) => `${x}% ${y}%`).join(", ");
const TOP_CLIP = `polygon(0% 0%, 100% 0%, ${[...CRACK].reverse().map(([x, y]) => `${x}% ${y}%`).join(", ")})`;
const BOTTOM_CLIP = `polygon(${crackPts}, 100% 100%, 0% 100%)`;
const crackPath = "M" + CRACK.map(([x, y]) => `${x * 10},${y * 10}`).join(" L");
// Cabang retakan kecil
const BRANCHES = ["M340,450 L300,380 L310,330", "M480,430 L520,360", "M610,410 L590,330 L640,280", "M750,390 L800,450 L790,520", "M210,490 L170,560 L190,620", "M550,470 L560,560"];

const noopSubscribe = () => () => {};
const readSeen = () => {
  try { return sessionStorage.getItem(INTRO_KEY) === "1"; } catch { return false; }
};

export function WelcomeScreen() {
  const reduce = usePrefersReducedMotion();
  const [rawPhase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [minDone, setMinDone] = useState(false);
  const started = useRef(false);
  // Sudah dilihat di sesi ini? (server: false → tidak ada mismatch hydration)
  const seen = useSyncExternalStore(noopSubscribe, readSeen, () => false);
  // "ready" diturunkan dari progres, bukan state terpisah.
  const phase: Phase = seen && rawPhase === "loading" ? "done"
    : rawPhase === "loading" && progress >= 1 && minDone ? "ready" : rawPhase;

  const finish = useCallback(() => {
    introStore.set(true);
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch {}
    document.documentElement.style.overflow = "";
    getLenis()?.start();
    setPhase("done");
  }, []);

  // Lewati jika sudah dilihat di sesi ini (skrip inline di layout juga menyembunyikannya sebelum paint).
  useEffect(() => {
    if (seen) { introStore.set(true); return; }
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => getLenis()?.stop(), 0);
    return () => clearTimeout(t);
  }, [seen]);

  // Progres loading nyata: gambar di hero + font.
  useEffect(() => {
    if (phase !== "loading") return;
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("#home img"));
    const total = imgs.length + 1;
    let loaded = 0;
    const bump = () => setProgress(Math.min(1, ++loaded / total));
    imgs.forEach((img) => (img.complete && img.naturalWidth ? bump() : (img.addEventListener("load", bump, { once: true }), img.addEventListener("error", bump, { once: true }))));
    document.fonts.ready.then(bump);
    const safety = setTimeout(() => setProgress(1), 9000); // jangan pernah macet
    return () => clearTimeout(safety);
  }, [phase]);

  // Durasi loading minimal agar sigil sempat "terisi".
  useEffect(() => { const t = setTimeout(() => setMinDone(true), reduce ? 200 : 1600); return () => clearTimeout(t); }, [reduce]);

  const open = useCallback(() => {
    if (started.current) return;
    started.current = true;
    if (reduce) { finish(); return; }
    setPhase("opening");
    setTimeout(() => setPhase("reveal"), 1150);
    setTimeout(() => { setPhase("exit"); introStore.set(true); }, 2750);
    setTimeout(finish, 3900);
  }, [finish, reduce]);

  // Auto-buka jika pengunjung diam 3.2 detik setelah siap; Enter/Space/klik juga membuka.
  useEffect(() => {
    if (phase !== "ready") return;
    const t = setTimeout(open, 3200);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
  }, [phase, open]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && phase !== "done" && finish();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [phase, finish]);

  if (phase === "done") return null;

  const circle = phase === "loading" || phase === "ready" ? (phase === "ready" ? "charged" : "idle") : "burst";
  const pct = String(Math.round(progress * 100)).padStart(3, "0");
  const splitting = phase === "exit";

  // Isi panggung digambar dua kali (belahan atas & bawah) agar bisa terbelah di sepanjang retakan.
  // Sengaja fungsi biasa, bukan komponen: komponen yang didefinisikan di dalam render akan di-remount tiap render.
  const stage = (interactive: boolean) => (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#1a0d0c_0%,#080506_55%,#030203_100%)]">
      {interactive && <EmberField burst={phase === "opening"} />}
      <MagicCircle phase={circle} />

      {/* Grimoire */}
      <AnimatePresence>
        {(phase === "loading" || phase === "ready" || phase === "opening") && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            exit={{ opacity: 0, scale: 1.4, filter: "blur(12px)" }}
            transition={{ duration: 0.5 }}
          >
            <Grimoire progress={progress} open={phase === "opening"} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ledakan cahaya saat buku terbuka */}
      <AnimatePresence>
        {phase === "opening" && (
          <motion.div
            key="flash"
            className="pointer-events-none absolute left-1/2 top-1/2 size-[140vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_214_160/0.95)_0%,rgb(255_138_61/0.55)_18%,transparent_45%)] mix-blend-screen"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 0.4, 1.1], opacity: [0, 1, 0.9] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>

      {/* Retakan anti-magic + nama */}
      {(phase === "reveal" || phase === "exit") && (
        <>
          <motion.div className="absolute inset-0 bg-[#030203]" initial={{ opacity: 1 }} animate={{ opacity: 0.92 }} />
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <motion.path d={crackPath} fill="none" stroke="#ff4d5e" strokeWidth="3" vectorEffect="non-scaling-stroke"
              style={{ filter: "drop-shadow(0 0 6px #ff4d5e) drop-shadow(0 0 18px #ff2a3a)" }}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }} />
            <motion.path d={crackPath} fill="none" stroke="#fff1e6" strokeWidth="1" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }} />
            {BRANCHES.map((d, i) => (
              <motion.path key={i} d={d} fill="none" stroke="#ff4d5e" strokeWidth="1.6" vectorEffect="non-scaling-stroke"
                style={{ filter: "drop-shadow(0 0 5px #ff4d5e)" }}
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }} />
            ))}
          </svg>
          <div className="absolute inset-0 grid place-items-center px-4">
            <div className="text-center">
              <motion.p className="mono-label mb-4 text-crimson" initial={{ opacity: 0, letterSpacing: "0.6em" }}
                animate={{ opacity: 1, letterSpacing: "0.32em" }} transition={{ delay: 0.35, duration: 0.6 }}>
                grimoire accepted
              </motion.p>
              <motion.h2
                className="font-display text-[clamp(3.4rem,15vw,13rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.04em] text-fg [text-shadow:0_0_30px_rgb(255_77_94/0.55),0_0_80px_rgb(255_138_61/0.35)]"
                initial={{ scale: 1.6, opacity: 0, filter: "blur(18px)" }}
                animate={{ scale: [1.6, 0.96, 1], opacity: 1, filter: "blur(0px)", x: [0, -6, 5, -3, 0] }}
                transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                Hafidz
              </motion.h2>
              <motion.p className="mt-5 font-mono text-xs text-fg-2 sm:text-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
                <span className="text-ember">&gt;_ </span>
                <DecryptedText texts={["Frontend Developer · IT Support · Network Administrator"]} speed={18} />
              </motion.p>
            </div>
          </div>
        </>
      )}

      {/* Status & prompt */}
      {(phase === "loading" || phase === "ready") && (
        <div className="absolute inset-x-0 bottom-[4.5vh] flex flex-col items-center gap-3 px-4 text-center">
          <AnimatePresence mode="wait">
            {phase === "loading" ? (
              <motion.p key="l" className="mono-label text-fg-3" exit={{ opacity: 0 }}>
                membangkitkan grimoire · <span className="text-ember">{pct}%</span>
              </motion.p>
            ) : (
              <motion.button key="r" onClick={open} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="group flex flex-col items-center gap-2">
                <span className="mono-label text-solar [animation:pulse_1.6s_ease-in-out_infinite]">▸ klik untuk membuka grimoire</span>
                <span className="mono-label text-[10px] text-fg-3">atau tekan enter</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );

  return (
    <div role="dialog" aria-modal aria-label="Pembuka situs" className="fixed inset-0 z-[500] select-none"
      onClick={phase === "ready" ? open : undefined}>
      {/* Saat exit, panggung dipecah menjadi dua belahan yang terlempar keluar. */}
      <motion.div className="absolute inset-0" style={{ clipPath: splitting ? TOP_CLIP : undefined }}
        animate={splitting ? { x: "-6vw", y: "-62vh", rotate: -4 } : { x: 0, y: 0, rotate: 0 }}
        transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}>
        {stage(true)}
      </motion.div>
      {splitting && (
        <motion.div className="absolute inset-0" style={{ clipPath: BOTTOM_CLIP }}
          initial={{ x: 0, y: 0, rotate: 0 }} animate={{ x: "6vw", y: "62vh", rotate: 4 }}
          transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}>
          {stage(false)}
        </motion.div>
      )}

      {phase !== "exit" && (
        <button onClick={(e) => { e.stopPropagation(); finish(); }}
          className="mono-label absolute right-5 top-5 z-10 rounded-full border border-line-strong px-4 py-2 text-fg-3 transition-colors hover:border-ember hover:text-fg">
          lewati ›
        </button>
      )}
      <p className="sr-only" aria-live="polite">{phase === "loading" ? `Memuat ${pct} persen` : phase === "ready" ? "Siap. Tekan Enter untuk masuk." : ""}</p>
    </div>
  );
}
