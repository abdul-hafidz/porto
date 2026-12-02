"use client";
import { motion } from "motion/react";

const RUNES_OUTER = "ᚺᚨᚠᛁᛞᛉ ✦ ᚠᚱᛟᚾᛏᛖᚾᛞ ✦ ᛁᛏ ᛋᚢᛈᛈᛟᚱᛏ ✦ ᚾᛖᛏᚹᛟᚱᚲ ✦ ";
const RUNES_INNER = "ANTI · MAGIC · GRIMOIRE · ACCEPTED · ";

/** Lingkaran sihir orisinal: dua cincin teks rune berputar berlawanan + geometri heksagon. */
export function MagicCircle({ phase }: { phase: "idle" | "charged" | "burst" }) {
  const scale = phase === "idle" ? 1 : phase === "charged" ? 1.12 : 2.6;
  const speed = phase === "idle" ? 40 : phase === "charged" ? 14 : 4;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 size-[min(86vw,66vh)] -translate-x-1/2 -translate-y-1/2"
      animate={{ scale, opacity: phase === "burst" ? 0 : 1 }}
      transition={{ duration: phase === "burst" ? 1.1 : 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
        <defs>
          <path id="mc-outer" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0" />
          <path id="mc-inner" d="M200,200 m-128,0 a128,128 0 1,1 256,0 a128,128 0 1,1 -256,0" />
          <radialGradient id="mc-glow">
            <stop offset="0" stopColor="#ff8a3d" stopOpacity=".18" />
            <stop offset=".7" stopColor="#ff4d5e" stopOpacity=".05" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="195" fill="url(#mc-glow)" />
        <g style={{ transformOrigin: "200px 200px", animation: `spin ${speed}s linear infinite` }}>
          <circle cx="200" cy="200" r="190" fill="none" stroke="#ff8a3d" strokeOpacity=".5" strokeWidth=".8" />
          <circle cx="200" cy="200" r="162" fill="none" stroke="#ff8a3d" strokeOpacity=".35" strokeWidth=".6" />
          <text fill="#ffc46b" fillOpacity=".75" fontSize="13" letterSpacing="3" fontFamily="var(--font-jetbrains), monospace">
            <textPath href="#mc-outer">{RUNES_OUTER.repeat(2)}</textPath>
          </text>
        </g>
        <g style={{ transformOrigin: "200px 200px", animation: `spin ${speed * 0.7}s linear infinite reverse` }}>
          <circle cx="200" cy="200" r="140" fill="none" stroke="#ff4d5e" strokeOpacity=".45" strokeWidth=".7" strokeDasharray="3 6" />
          <text fill="#ff4d5e" fillOpacity=".7" fontSize="9" letterSpacing="4" fontFamily="var(--font-jetbrains), monospace">
            <textPath href="#mc-inner">{RUNES_INNER.repeat(4)}</textPath>
          </text>
          {/* Heksagram tumpang dua segitiga */}
          {[0, 60].map((r) => (
            <polygon key={r} points="200,85 299.6,257.5 100.4,257.5" fill="none" stroke="#ff8a3d" strokeOpacity=".3" strokeWidth=".8"
              transform={`rotate(${r} 200 200)`} />
          ))}
        </g>
      </svg>
    </motion.div>
  );
}
