"use client";
/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, GitFork, Star } from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { Magnet } from "@/components/reactbits/Magnet";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { reveal } from "@/lib/motion";
import type { GitHubData } from "@/lib/github";

const LANG_COLOR: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", HTML: "#e34c26", CSS: "#663399", PHP: "#4f5d95",
  Python: "#3572a5", Java: "#b07219", Vue: "#41b883", Shell: "#89e051", Dart: "#00b4ab",
};

function ago(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 86_400_000;
  if (d < 1) return "hari ini";
  if (d < 30) return `${Math.floor(d)} hari lalu`;
  if (d < 365) return `${Math.floor(d / 30)} bulan lalu`;
  return `${Math.floor(d / 365)} tahun lalu`;
}

export function GitHubSection({ data }: { data: GitHubData }) {
  return (
    <section id="github" className="relative py-[clamp(4rem,8vw,6rem)]">
      <div className="container-x">
        <SectionHeading index="05" eyebrow="open source" title="Live dari GitHub" />

        <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.8fr)_2fr]">
          {/* Kartu profil */}
          <motion.div {...reveal}>
            <SpotlightCard className="flex h-full flex-col p-6">
              <div className="flex items-center gap-4">
                <img src={data.avatarUrl} alt={`Avatar GitHub ${data.login}`} width={64} height={64}
                  className="size-16 rounded-2xl border border-line-strong object-cover" loading="lazy" />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-bold">{data.name ?? data.login}</p>
                  <p className="font-mono text-xs text-fg-3">@{data.login}</p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-3">
                {[["Repo publik", data.publicRepos], ["Followers", data.followers]].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-line bg-surface-2 px-4 py-3">
                    <dt className="mono-label text-[10px] text-fg-3">{k}</dt>
                    <dd className="mt-1 font-display text-2xl font-extrabold text-ember">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 flex items-center gap-2 font-mono text-[11px] text-fg-3">
                <span className="size-2 animate-pulse rounded-full bg-[#5bd69a]" /> sinkron otomatis tiap jam
              </p>
              <Magnet className="mt-auto pt-6">
                <a href={data.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[image:var(--grad-ember)] px-5 py-2.5 text-sm font-semibold text-[#170c05] shadow-[var(--glow-ember)]">
                  <GitHubIcon className="size-4" /> Lihat profil GitHub
                </a>
              </Magnet>
            </SpotlightCard>
          </motion.div>

          {/* Repositori */}
          <div className="grid gap-5 sm:grid-cols-2">
            {data.repos.length ? data.repos.map((r, i) => (
              <motion.a key={r.name} href={r.url} target="_blank" rel="noopener noreferrer"
                {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} className="group block">
                <SpotlightCard className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-mono text-sm font-medium text-fg">
                      <span className="text-fg-3">{data.login}/</span>{r.name}
                    </p>
                    <ArrowUpRight className="size-4 shrink-0 text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-fg-2">{r.description ?? "Belum ada deskripsi."}</p>
                  {r.topics.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {r.topics.map((t) => <span key={t} className="mono-label rounded-full border border-line px-2 py-0.5 text-[9px] text-fg-3">{t}</span>)}
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-4 pt-4 font-mono text-[11px] text-fg-3">
                    {r.language && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full" style={{ background: LANG_COLOR[r.language] ?? "#ff8a3d" }} />{r.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1"><Star className="size-3.5" />{r.stars}</span>
                    <span className="inline-flex items-center gap-1"><GitFork className="size-3.5" />{r.forks}</span>
                    <span>diperbarui {ago(r.pushedAt)}</span>
                  </div>
                </SpotlightCard>
              </motion.a>
            )) : (
              <p className="rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-sm text-fg-3 sm:col-span-2">
                Belum ada repositori publik.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
