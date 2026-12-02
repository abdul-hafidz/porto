"use client";
import { motion } from "motion/react";

/**
 * Grimoire orisinal: sampul kulit gelap, bingkai logam ember, sigil "bara bermata" di tengah.
 * `progress` (0–1) mengisi lingkar sigil; `open` membuka sampul dengan rotasi 3D.
 */
export function Grimoire({ progress, open }: { progress: number; open: boolean }) {
  const C = 2 * Math.PI * 46;
  return (
    <motion.div
      className="relative h-[clamp(220px,34vh,330px)] w-[clamp(160px,25vh,240px)] [perspective:1400px]"
      animate={open ? { y: 0, scale: 1.08 } : { y: [0, -10, 0] }}
      transition={open ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Halaman dalam (terlihat saat terbuka) */}
      <div className="absolute inset-0 overflow-hidden rounded-r-md rounded-l-sm bg-[linear-gradient(90deg,#2a1a12,#e9d6b8_12%,#f4e6cc_50%,#e2cba8)] shadow-[inset_0_0_30px_rgb(120_60_20/0.5)]">
        <motion.div
          className="absolute inset-0 grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(255_196_107/0.95),rgb(255_138_61/0.6)_30%,transparent_70%)] mix-blend-screen" />
          <p className="relative px-4 text-center font-mono text-[10px] leading-relaxed tracking-[0.3em] text-[#5a2a10]/80">
            ᚺᚨᚠᛁᛞᛉ<br />ᛟ ᚱᚢᚾᛖ ᛟ<br />ᚠᚱᛟᚾᛏ · ᛁᛏ · ᚾᛖᛏ
          </p>
        </motion.div>
      </div>

      {/* Sampul */}
      <motion.div
        className="absolute inset-0 origin-left [transform-style:preserve-3d]"
        animate={{ rotateY: open ? -158 : 0 }}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      >
        {/* Muka sampul */}
        <div className="absolute inset-0 rounded-r-md rounded-l-sm border border-[#3a2418] bg-[radial-gradient(circle_at_40%_30%,#2b1c1a,#120c0d_70%)] shadow-[0_30px_80px_rgb(0_0_0/0.8),inset_0_0_40px_rgb(0_0_0/0.9)] [backface-visibility:hidden]">
          {/* Punggung buku */}
          <div className="absolute inset-y-0 left-0 w-3 rounded-l-sm bg-gradient-to-r from-black/70 to-transparent" />
          {/* Bingkai logam */}
          <svg viewBox="0 0 200 280" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="gm-metal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffc46b" /><stop offset=".5" stopColor="#b85a22" /><stop offset="1" stopColor="#ff8a3d" />
              </linearGradient>
            </defs>
            <rect x="14" y="14" width="172" height="252" rx="4" fill="none" stroke="url(#gm-metal)" strokeWidth="1.4" opacity=".75" />
            <rect x="20" y="20" width="160" height="240" rx="2" fill="none" stroke="#ff8a3d" strokeWidth=".5" opacity=".35" strokeDasharray="2 4" />
            {/* Sudut */}
            {[[14, 14, 0], [186, 14, 90], [186, 266, 180], [14, 266, 270]].map(([x, y, r]) => (
              <path key={`${x}-${y}`} d="M0 0 h18 l-4 4 h-10 v10 l-4 4z" fill="url(#gm-metal)" transform={`translate(${x} ${y}) rotate(${r})`} />
            ))}
            {/* Sigil: lingkar progres + bara bermata */}
            <g transform="translate(100 140)">
              <circle r="46" fill="none" stroke="#3a2418" strokeWidth="3" />
              <circle r="46" fill="none" stroke="url(#gm-metal)" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - progress)} transform="rotate(-90)"
                style={{ transition: "stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)", filter: "drop-shadow(0 0 4px #ff8a3d)" }} />
              <circle r="36" fill="none" stroke="#ff8a3d" strokeWidth=".6" opacity=".5" strokeDasharray="1 3" />
              {Array.from({ length: 6 }, (_, i) => (
                <line key={i} x1="0" y1="-40" x2="0" y2="-33" stroke="#ffc46b" strokeWidth="1.2" transform={`rotate(${i * 60})`} opacity=".8" />
              ))}
              <path d="M0 -26 C9 -14 15 -6 15 6 C15 18 8 26 0 26 C-8 26 -15 18 -15 6 C-15 -6 -9 -14 0 -26Z"
                fill="#ff8a3d" opacity={0.25 + progress * 0.75} style={{ filter: `drop-shadow(0 0 ${4 + progress * 10}px #ff8a3d)` }} />
              <ellipse cx="-5" cy="6" rx="2.2" ry="3.4" fill="#170c05" />
              <ellipse cx="5" cy="6" rx="2.2" ry="3.4" fill="#170c05" />
            </g>
            <text x="100" y="236" textAnchor="middle" fontFamily="var(--font-jetbrains), monospace" fontSize="9" letterSpacing="4" fill="#ffc46b" opacity=".7">
              ᚺᚨᚠᛁᛞᛉ
            </text>
          </svg>
        </div>
        {/* Sisi dalam sampul */}
        <div className="absolute inset-0 rounded-l-md rounded-r-sm bg-[linear-gradient(90deg,#1a1110,#2a1a14)] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
      </motion.div>
    </motion.div>
  );
}
