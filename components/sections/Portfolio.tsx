"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Award, ChevronLeft, ChevronRight, Code2, ExternalLink, GitBranch, ScrollText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SectionHeading, DraftBadge, EmptyState } from "./SectionHeading";
import type { PortfolioTab } from "./Archive";
import { TiltedCard } from "@/components/reactbits/TiltedCard";
import { Picture } from "@/components/ui/Picture";
import { EASE_OUT_EXPO, springs } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Achievement, Project } from "@/lib/data/schemas";

const TABS = [
  { id: "projects", label: "Projects", icon: Code2 },
  { id: "certificates", label: "Certificates", icon: ScrollText },
  { id: "awards", label: "Awards", icon: Award },
] as const;

const CATS = [
  { id: "all", label: "All" },
  { id: "web", label: "Web Dev" },
  { id: "it-system", label: "IT/System" },
  { id: "networking", label: "Networking" },
] as const;

const CAT_LABEL: Record<Project["category"], string> = { web: "Web Dev", "it-system": "IT/System", networking: "Networking" };

function Cover({ src, title, category }: { src?: string; title: string; category: string }) {
  if (src) return <Picture src={src} alt={`Tampilan ${title}`} className="block h-full w-full" imgClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />;
  // Placeholder bergaya terminal bila belum ada cover.
  return (
    <div aria-hidden className="relative flex h-full flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_80%_10%,rgb(255_138_61/0.25),transparent_55%),linear-gradient(160deg,#1c181f,#0d0b0f)] p-5">
      <span className="mono-label text-ember">{`> ${category.toLowerCase()}`}</span>
      <span className="absolute -bottom-6 right-3 font-display text-[9rem] font-extrabold leading-none text-fg/[0.06]">{title.charAt(0)}</span>
      <span className="font-mono text-[11px] text-fg-3">{"// cover segera diunggah"}</span>
    </div>
  );
}

function Carousel({ children, count }: { children: React.ReactNode; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(update, [count]);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="relative">
      <div ref={ref} onScroll={update} data-lenis-prevent-wheel={false}
        className="no-scrollbar -mx-[clamp(1.25rem,4vw,2.5rem)] flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,2.5rem)] px-[clamp(1.25rem,4vw,2.5rem)] pb-6 pt-2">
        {children}
      </div>
      {[-1, 1].map((d) => (
        <button key={d} onClick={() => go(d as 1 | -1)} aria-label={d < 0 ? "Sebelumnya" : "Berikutnya"}
          disabled={d < 0 ? edge.start : edge.end}
          className={cn("glass absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full text-fg transition-opacity hover:border-ember disabled:pointer-events-none disabled:opacity-0 md:grid",
            d < 0 ? "-left-3" : "-right-3")}>
          {d < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
        </button>
      ))}
    </div>
  );
}

export function Portfolio({ projects, certificates, awards, tab, setTab }: {
  projects: Project[]; certificates: Achievement[]; awards: Achievement[];
  tab: PortfolioTab; setTab: (t: PortfolioTab) => void;
}) {
  const [cat, setCat] = useState<(typeof CATS)[number]["id"]>("all");
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [lightbox, setLightbox] = useState<Achievement | null>(null);
  const shown = cat === "all" ? projects : projects.filter((p) => p.category === cat);
  const achievements = tab === "certificates" ? certificates : awards;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setOpenProject(null), setLightbox(null));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section id="portfolio" className="relative py-[clamp(4rem,8vw,6rem)]">
      <div className="container-x">
        <SectionHeading index="03" eyebrow="selected work" title="Projects, Certificates & Awards" />

        <div role="tablist" aria-label="Kategori portfolio" className="glass mx-auto mb-8 grid max-w-xl grid-cols-3 rounded-2xl p-1.5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={cn("relative flex flex-col items-center gap-1 rounded-xl px-3 py-3 text-sm font-semibold transition-colors",
                tab === id ? "text-[#170c05]" : "text-fg-2 hover:text-fg")}>
              {tab === id && <motion.span layoutId="pf-tab" transition={springs.layout} className="absolute inset-0 rounded-xl bg-[image:var(--grad-ember)] shadow-[var(--glow-ember)]" />}
              <Icon className="relative size-4" aria-hidden />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}>
            {tab === "projects" ? (
              <>
                <div className="mb-6 flex flex-wrap justify-center gap-2">
                  {CATS.map((c) => (
                    <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}
                      className={cn("mono-label rounded-full border px-3.5 py-1.5 transition-colors",
                        cat === c.id ? "border-ember bg-ember/10 text-ember" : "border-line text-fg-3 hover:text-fg")}>
                      {c.label}
                    </button>
                  ))}
                </div>
                {shown.length ? (
                  <Carousel count={shown.length}>
                    {shown.map((p) => (
                      <TiltedCard key={p.id} className="w-[min(84vw,360px)] shrink-0 snap-start">
                        <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface-1 transition-colors hover:border-ember/40">
                          <div className="aspect-[16/10] overflow-hidden"><Cover src={p.coverUrl} title={p.title} category={CAT_LABEL[p.category]} /></div>
                          <div className="flex flex-1 flex-col p-5">
                            <div className="flex items-center gap-2">
                              <span className="mono-label text-[10px] text-ember">{CAT_LABEL[p.category]}</span>
                              <DraftBadge show={p.status === "draft"} />
                            </div>
                            <h3 className="mt-2 font-display text-xl font-bold">{p.title}</h3>
                            <p className="mt-2 line-clamp-2 text-sm text-fg-2">{p.summary}</p>
                            <p className="mt-3 font-mono text-xs text-fg-3">{p.stack.join(" · ")}</p>
                            <button onClick={() => setOpenProject(p)}
                              className="mt-auto inline-flex w-fit items-center gap-1.5 pt-5 text-sm font-semibold text-ember hover:gap-2.5 transition-all">
                              Details <ArrowRight className="size-4" />
                            </button>
                          </div>
                        </article>
                      </TiltedCard>
                    ))}
                  </Carousel>
                ) : <EmptyState text="Project untuk kategori ini segera hadir." />}
              </>
            ) : achievements.length ? (
              <Carousel count={achievements.length}>
                {achievements.map((a) => (
                  <button key={a.id} onClick={() => setLightbox(a)}
                    className="group w-[min(84vw,340px)] shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface-1 text-left transition-colors hover:border-ember/40">
                    <div className="aspect-[4/3] overflow-hidden bg-surface-2">
                      <Cover src={a.imageUrl} title={a.title} category={a.kind === "award" ? "Award" : "Certificate"} />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2"><span className="mono-label text-[10px] text-fg-3">{a.issuer} · {a.year}</span><DraftBadge show={a.status === "draft"} /></div>
                      <p className="mt-1.5 font-display text-lg font-bold">{a.title}</p>
                    </div>
                  </button>
                ))}
              </Carousel>
            ) : <EmptyState text={`${tab === "awards" ? "Penghargaan" : "Sertifikat"} akan segera ditambahkan.`} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modal detail project */}
      <AnimatePresence>
        {openProject && (
          <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpenProject(null)}>
            <motion.div role="dialog" aria-modal aria-label={openProject.title} data-lenis-prevent
              initial={{ y: 40, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line-strong bg-surface-1">
              <div className="relative aspect-[16/9]"><Cover src={openProject.coverUrl} title={openProject.title} category={CAT_LABEL[openProject.category]} />
                <button onClick={() => setOpenProject(null)} aria-label="Tutup" className="glass absolute right-4 top-4 grid size-10 place-items-center rounded-full"><X className="size-5" /></button>
              </div>
              <div className="p-6 md:p-8">
                <p className="mono-label text-ember">{CAT_LABEL[openProject.category]}</p>
                <h3 className="mt-2 font-display text-3xl font-extrabold">{openProject.title}</h3>
                <p className="mt-4 whitespace-pre-line text-fg-2">{openProject.description || openProject.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {openProject.stack.map((s) => <span key={s} className="mono-label rounded-full border border-line px-3 py-1 text-[10px] text-fg-2">{s}</span>)}
                </div>
                {openProject.gallery.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {openProject.gallery.map((g) => <Picture key={g} src={g} alt="" className="block overflow-hidden rounded-xl" imgClassName="w-full" />)}
                  </div>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  {openProject.liveUrl && <a href={openProject.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[image:var(--grad-ember)] px-5 py-2.5 text-sm font-semibold text-[#170c05]"><ExternalLink className="size-4" /> Live</a>}
                  {openProject.repoUrl && <a href={openProject.repoUrl} target="_blank" rel="noopener noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"><GitBranch className="size-4" /> Repository</a>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox sertifikat / award */}
      <AnimatePresence>
        {lightbox && (
          <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.figure role="dialog" aria-modal aria-label={lightbox.title} initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}
              className="max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface-1">
                {lightbox.imageUrl ? <Picture src={lightbox.imageUrl} alt={lightbox.title} imgClassName="max-h-[75svh] w-auto" /> :
                  <div className="aspect-[4/3] w-[min(90vw,640px)]"><Cover title={lightbox.title} category={lightbox.issuer} /></div>}
              </div>
              <figcaption className="mt-4 flex items-center justify-between gap-4">
                <span><span className="font-display text-lg font-bold">{lightbox.title}</span><span className="block text-sm text-fg-3">{lightbox.issuer} · {lightbox.year}</span></span>
                {lightbox.credentialUrl && <a href={lightbox.credentialUrl} target="_blank" rel="noopener noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"><ExternalLink className="size-4" /> Kredensial</a>}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
