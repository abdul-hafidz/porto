"use client";
import { useRef, useState } from "react";
import { GraduationCap, Briefcase } from "lucide-react";
import { motion, useInView } from "motion/react";
import { SectionHeading, DraftBadge, EmptyState } from "./SectionHeading";
import { formatPeriod, cn } from "@/lib/utils";
import { springs } from "@/lib/motion";
import type { Education, Experience } from "@/lib/data/schemas";

const ROLE_FILTERS = [
  { id: "all", label: "All" },
  { id: "frontend", label: "Frontend" },
  { id: "it-support", label: "IT Support" },
  { id: "network", label: "Network" },
] as const;

const ROLE_COLOR: Record<Experience["role"], string> = {
  frontend: "text-ember border-ember/40",
  "it-support": "text-solar border-solar/40",
  network: "text-cyan border-cyan/40",
};

/** Item timeline: menyala saat berada di tengah viewport, redup selainnya. */
function TimelineItem({ n, children }: { n: number; children: React.ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const active = useInView(ref, { margin: "-38% 0px -38% 0px" });
  return (
    <li ref={ref} className="relative pl-14">
      <motion.span
        animate={{ scale: active ? 1 : 0.8, backgroundColor: active ? "#ff8a3d" : "#1c181f" }}
        className={cn("absolute left-0 top-0.5 grid size-9 place-items-center rounded-full border font-mono text-xs font-medium",
          active ? "border-ember text-[#170c05] shadow-[var(--glow-ember)]" : "border-line-strong text-fg-3")}
      >
        {n}
      </motion.span>
      <motion.div animate={{ opacity: active ? 1 : 0.38 }} transition={{ duration: 0.45 }}>
        {children}
      </motion.div>
    </li>
  );
}

export function Journey({ education, experiences }: { education: Education[]; experiences: Experience[] }) {
  const [filter, setFilter] = useState<(typeof ROLE_FILTERS)[number]["id"]>("all");
  const exps = filter === "all" ? experiences : experiences.filter((e) => e.role === filter);

  return (
    <section id="journey" className="relative py-[clamp(5rem,10vw,8rem)]">
      <div className="container-x">
        <SectionHeading index="02" eyebrow="journey" title="Education & Experience" />
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <h3 className="mb-8 flex items-center gap-3 font-display text-2xl font-bold">
              <GraduationCap className="size-6 text-ember" aria-hidden /> Education
            </h3>
            {education.length ? (
              <ol className="relative space-y-10 before:absolute before:bottom-2 before:left-[17px] before:top-2 before:w-px before:bg-line-strong">
                {education.map((e, i) => (
                  <TimelineItem key={e.id} n={i + 1}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="font-semibold">{e.institution}</p>
                      <span className="mono-label text-fg-3">{formatPeriod(e.startYear, e.endYear)}</span>
                      <DraftBadge show={e.status === "draft"} />
                    </div>
                    <p className="mt-1 font-display text-lg font-bold">{e.program}</p>
                    <p className="mt-1 text-sm text-fg-3">{[e.level, e.note].filter(Boolean).join(" · ")}</p>
                  </TimelineItem>
                ))}
              </ol>
            ) : <EmptyState text="Riwayat pendidikan akan segera ditambahkan." />}
          </div>

          <div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h3 className="flex items-center gap-3 font-display text-2xl font-bold">
                <Briefcase className="size-6 text-ember" aria-hidden /> Experience
              </h3>
              <div role="tablist" aria-label="Filter peran" className="glass flex rounded-full p-1">
                {ROLE_FILTERS.map((f) => (
                  <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
                    className={cn("relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                      filter === f.id ? "text-[#170c05]" : "text-fg-2 hover:text-fg")}>
                    {filter === f.id && <motion.span layoutId="exp-filter" transition={springs.layout} className="absolute inset-0 rounded-full bg-ember" />}
                    <span className="relative">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
            {exps.length ? (
              <ol className="relative space-y-10 before:absolute before:bottom-2 before:left-[17px] before:top-2 before:w-px before:bg-line-strong">
                {exps.map((e, i) => (
                  <TimelineItem key={e.id} n={i + 1}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="font-semibold">{e.organization}</p>
                      <span className="mono-label text-fg-3">{formatPeriod(e.startDate, e.endDate)}</span>
                      <DraftBadge show={e.status === "draft"} />
                    </div>
                    <p className="mt-1 font-display text-lg font-bold">{e.title}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className={cn("mono-label rounded-full border px-2.5 py-0.5 text-[10px]", ROLE_COLOR[e.role])}>
                        {ROLE_FILTERS.find((r) => r.id === e.role)?.label}
                      </span>
                      {[e.type, e.location].filter(Boolean).map((t) => (
                        <span key={t} className="mono-label rounded-full border border-line px-2.5 py-0.5 text-[10px] text-fg-3">{t}</span>
                      ))}
                    </div>
                    {e.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-sm text-fg-2">
                        {e.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-ember">▹</span>{h}</li>)}
                      </ul>
                    )}
                    {e.tools.length > 0 && <p className="mt-3 font-mono text-xs text-fg-3">{e.tools.join(" · ")}</p>}
                  </TimelineItem>
                ))}
              </ol>
            ) : <EmptyState text="Belum ada pengalaman untuk filter ini." />}
          </div>
        </div>
      </div>
    </section>
  );
}
