"use client";
import { useEffect, useState } from "react";
import { Home, User, FolderKanban, Mail } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { scrollToId } from "@/components/providers/LenisProvider";
import { springs } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "portfolio", label: "Portfolio", icon: FolderKanban },
  { id: "contact", label: "Contact", icon: Mail },
] as const;

/** Maskot orisinal: roh bara kecil dengan dua mata menyala yang berkedip. */
function Mascot() {
  return (
    <svg viewBox="0 0 40 40" className="size-8 drop-shadow-[0_0_10px_rgb(255_138_61/0.65)]" aria-hidden>
      <defs>
        <radialGradient id="ember-body" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#ffd59a" />
          <stop offset="0.55" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#c2321f" />
        </radialGradient>
      </defs>
      {/* nyala api di atas kepala */}
      <path d="M20 2c2.5 3.5 1 5.5 3.5 7.5C22 9 21 8 20 6.5 19 8 18 9 16.5 9.5 19 7.5 17.5 5.5 20 2z" fill="#ffc46b" />
      <circle cx="20" cy="22" r="14" fill="url(#ember-body)" />
      <g className="mascot-eye" style={{ transformBox: "fill-box" }}>
        <ellipse cx="15" cy="22" rx="2.6" ry="3.6" fill="#170c05" />
        <ellipse cx="25" cy="22" rx="2.6" ry="3.6" fill="#170c05" />
      </g>
      <circle cx="16" cy="20.6" r="0.9" fill="#fff" />
      <circle cx="26" cy="20.6" r="0.9" fill="#fff" />
    </svg>
  );
}

export function PillNav() {
  const [active, setActive] = useState<string>("home");
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  // Sembunyi saat scroll turun cepat, muncul saat naik.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev + 4 && y > 400 ? true : y < prev - 4 ? false : hidden);
  });

  // Scroll-spy
  useEffect(() => {
    const els = ITEMS.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <motion.nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 top-11 z-[100] flex justify-center px-3"
      animate={{ y: hidden ? -140 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <ul className="glass relative flex items-center gap-1 rounded-full p-1.5 shadow-[0_10px_40px_rgb(0_0_0/0.45)]">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <li key={id} className="relative">
              {isActive && (
                <>
                  <motion.span layoutId="nav-pill" transition={springs.layout}
                    className="absolute inset-0 rounded-full bg-[image:var(--grad-ember)] shadow-[var(--glow-ember)]" />
                  <motion.span layoutId="nav-mascot" transition={springs.dock}
                    className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2">
                    <Mascot />
                  </motion.span>
                </>
              )}
              <a
                href={`#${id}`}
                onClick={(e) => { e.preventDefault(); scrollToId(id); }}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative z-10 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 sm:px-5",
                  isActive ? "text-[#170c05]" : "text-fg-2 hover:text-fg",
                )}
              >
                <Icon className="size-4 sm:hidden" aria-hidden />
                <span className="max-sm:sr-only">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
