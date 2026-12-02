"use client";
import { MoreHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { scrollToId } from "@/components/providers/LenisProvider";
import { Picture } from "@/components/ui/Picture";
import { reveal } from "@/lib/motion";

export type PortfolioTab = "projects" | "certificates" | "awards";

type Folder = { tab: PortfolioTab; label: string; count: number; previews: string[] };

/** Kertas pratinjau: gambar jika ada, selain itu kartu bergaris "dokumen". */
function Paper({ src, i, label }: { src?: string; i: number; label: string }) {
  const rot = [-8, 2, 9][i] ?? 0;
  return (
    <div
      className="absolute left-1/2 top-3 h-[78%] w-[72%] overflow-hidden rounded-lg border border-line-strong bg-surface-2 shadow-lg transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] group-hover:-translate-y-[38%]"
      style={{ transform: `translateX(-50%) rotate(${rot}deg)`, transitionDelay: `${i * 50}ms`, zIndex: i }}
    >
      {src ? (
        <Picture src={src} alt="" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col gap-2 p-3">
          <span className="mono-label text-[9px] text-ember">{label}</span>
          {[90, 70, 80, 55].map((w, k) => <span key={k} className="h-1.5 rounded bg-line-strong" style={{ width: `${w}%` }} />)}
        </div>
      )}
    </div>
  );
}

export function Archive({ folders, onOpen }: { folders: Folder[]; onOpen: (tab: PortfolioTab) => void }) {
  return (
    <section aria-label="Arsip" className="relative py-16">
      <div className="container-x grid gap-6 sm:grid-cols-3">
        {folders.map((f, idx) => (
          <motion.button
            key={f.tab}
            {...reveal}
            transition={{ ...reveal.transition, delay: idx * 0.08 }}
            onClick={() => { onOpen(f.tab); scrollToId("portfolio"); }}
            className="group relative h-56 text-left [perspective:900px]"
            aria-label={`Buka ${f.label} (${f.count})`}
          >
            {/* Punggung folder */}
            <div className="absolute inset-x-0 bottom-0 top-6 rounded-2xl border border-line bg-surface-1" />
            <div className="absolute left-0 top-0 h-10 w-2/5 rounded-t-2xl border border-b-0 border-line bg-surface-1" />
            {/* Kertas */}
            <div className="absolute inset-x-4 bottom-10 top-8">
              {[0, 1, 2].map((i) => <Paper key={i} i={i} src={f.previews[i]} label={f.label} />)}
            </div>
            {/* Muka folder */}
            <div className="absolute inset-x-0 bottom-0 z-10 h-[62%] origin-bottom rounded-2xl border border-line-strong bg-[linear-gradient(160deg,rgb(40_34_44/0.92),rgb(20_17_22/0.97))] backdrop-blur-md transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] group-hover:[transform:rotateX(-14deg)]">
              <div className="flex h-full items-end justify-between p-5">
                <div>
                  <p className="font-display text-3xl font-extrabold">{f.count}</p>
                  <p className="mono-label text-fg-2">{f.label}</p>
                </div>
                <span className="grid size-9 place-items-center rounded-full border border-line-strong text-fg-3 transition-colors group-hover:border-ember group-hover:text-ember">
                  <MoreHorizontal className="size-4" />
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
