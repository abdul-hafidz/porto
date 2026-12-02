"use client";
import { Code2, Network, Wrench, Hammer } from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import { ScrollVelocity } from "@/components/reactbits/ScrollVelocity";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { reveal } from "@/lib/motion";
import type { Skill } from "@/lib/data/schemas";

const CATEGORIES = [
  { id: "frontend", label: "Frontend", icon: Code2, color: "bg-ember" },
  { id: "it-support", label: "IT Support & System", icon: Wrench, color: "bg-solar" },
  { id: "networking", label: "Networking", icon: Network, color: "bg-cyan" },
  { id: "tools", label: "Tools", icon: Hammer, color: "bg-crimson" },
] as const;

function Row({ items }: { items: Skill[] }) {
  return (
    <>
      {items.map((s) => (
        <span key={s.id} className="mx-5 inline-flex items-center gap-5 font-display text-[clamp(1.8rem,4.5vw,3.6rem)] font-extrabold uppercase tracking-[-0.02em] text-fg/90">
          {s.name}
          <span className="text-ember">✦</span>
        </span>
      ))}
    </>
  );
}

export function Skills({ skills }: { skills: Skill[] }) {
  const marquee = skills.filter((s) => s.showInMarquee);
  const half = Math.ceil(marquee.length / 2);

  return (
    <section id="skills" className="relative py-[clamp(5rem,10vw,8rem)]">
      {marquee.length > 0 && (
        <div className="mb-20 space-y-3 border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <ScrollVelocity baseVelocity={-2.2}><Row items={marquee.slice(0, half)} /></ScrollVelocity>
          <ScrollVelocity baseVelocity={2.2}><Row items={marquee.slice(half).length ? marquee.slice(half) : marquee} /></ScrollVelocity>
        </div>
      )}
      <div className="container-x">
        <SectionHeading index="04" eyebrow="stack & tools" title="Skills & Tools" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map(({ id, label, icon: Icon, color }, i) => {
            const items = skills.filter((s) => s.category === id);
            if (!items.length) return null;
            return (
              <motion.div key={id} {...reveal} transition={{ ...reveal.transition, delay: i * 0.07 }}>
                <SpotlightCard className="h-full p-6">
                  <Icon className="size-6 text-ember" aria-hidden />
                  <h3 className="mt-4 font-display text-lg font-bold">{label}</h3>
                  <ul className="mt-5 space-y-4">
                    {items.map((s) => (
                      <li key={s.id}>
                        <div className="flex items-center justify-between text-sm">
                          <span>{s.name}</span>
                          <span className="font-mono text-[11px] text-fg-3">{s.level}/5</span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden>
                          {Array.from({ length: 5 }, (_, k) => (
                            <span key={k} className={`h-1 rounded-full ${k < s.level ? color : "bg-line-strong"}`} />
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
