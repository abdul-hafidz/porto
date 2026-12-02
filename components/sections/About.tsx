"use client";
import { useRef } from "react";
import { Code2, FileText, Network, Wrench, ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { BrushReveal } from "./BrushReveal";
import { BlurText } from "@/components/reactbits/BlurText";
import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { Magnet } from "@/components/reactbits/Magnet";
import { scrollToId } from "@/components/providers/LenisProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { reveal } from "@/lib/motion";
import type { Profile } from "@/lib/data/schemas";

const ROLE_META = [
  { icon: Code2, label: "Frontend", text: "Antarmuka web yang cepat, rapi, dan responsif.", color: "text-ember" },
  { icon: Wrench, label: "IT Support", text: "Troubleshooting hardware & software sampai tuntas.", color: "text-solar" },
  { icon: Network, label: "Network", text: "Routing, switching, dan jaringan yang stabil.", color: "text-cyan" },
];

export function About({ profile }: { profile: Profile }) {
  const titleRef = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  // Judul "About Me" besar di tengah → mengecil & naik (seperti referensi).
  const { scrollYProgress } = useScroll({ target: titleRef, offset: ["start end", "end start"] });
  const titleScale = useTransform(scrollYProgress, [0.15, 0.6], reduce ? [1, 1] : [1.5, 0.75]);
  const titleY = useTransform(scrollYProgress, [0.15, 0.6], reduce ? ["0%", "0%"] : ["40%", "-20%"]);
  const titleOpacity = useTransform(scrollYProgress, [0.1, 0.3, 0.75, 0.95], [0, 1, 1, 0.2]);

  const altSrc = profile.avatarAltUrl || "/images/profile/profile-antimagic";
  const firstName = profile.fullName.split(" ").slice(0, -2).join(" ") || profile.fullName;
  const lastNames = profile.fullName.split(" ").slice(-2).join(" ");

  return (
    <section id="about" className="relative -mt-[20svh] pt-[20svh]" aria-labelledby="about-title">
      <div ref={titleRef} className="flex h-[55svh] items-center justify-center overflow-hidden">
        <motion.h2 id="about-title" style={{ scale: titleScale, y: titleY, opacity: titleOpacity }}
          className="font-display text-[clamp(3rem,9vw,8rem)] font-extrabold tracking-[-0.03em]">
          About <span className="text-gradient-ember">Me</span>
        </motion.h2>
      </div>

      <div className="container-x grid items-end gap-10 pb-24 md:grid-cols-[1fr_minmax(280px,460px)_1fr] md:gap-8">
        <motion.div {...reveal} className="order-2 md:order-1 md:pb-16">
          <p className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] font-extrabold leading-none text-ember">Hi, I&apos;m</p>
          <p className="mt-2 font-display text-[clamp(1.6rem,2.5vw,2.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            {firstName}
            <br />
            {lastNames}
          </p>
          <p className="mono-label mt-4 text-fg-3">
            <DecryptedText texts={profile.roles.length ? profile.roles : [profile.headline]} />
          </p>
          {profile.resumeUrl && (
            <Magnet className="mt-6">
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[image:var(--grad-ember)] px-5 py-2.5 text-sm font-semibold text-[#170c05] shadow-[var(--glow-ember)]">
                <FileText className="size-4" /> View CV
              </a>
            </Magnet>
          )}
        </motion.div>

        <motion.div {...reveal} className="relative order-1 mx-auto w-full max-w-[460px] md:order-2">
          <div className="pointer-events-none absolute inset-x-6 bottom-6 top-16 rounded-[40%] bg-[radial-gradient(closest-side,rgb(255_138_61/0.28),transparent)] blur-2xl" />
          <BrushReveal
            src={profile.avatarUrl}
            altSrc={altSrc}
            alt={`Foto ${profile.fullName}`}
            altLabel={profile.avatarAltUrl ? "wujud Asta" : "mode anti-magic"}
            className="aspect-[1536/2752] w-full [mask-image:linear-gradient(to_bottom,#000_70%,transparent)]"
          />
          <p className="mono-label pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-fg-3">
            <span className="max-md:hidden">hover</span><span className="md:hidden">sentuh &amp; geser</span> · anti-magic
          </p>
        </motion.div>

        <motion.div {...reveal} className="order-3 md:pb-16">
          <p className="text-[15px] leading-relaxed text-fg-2 md:text-base">
            <BlurText text={profile.bio} />
          </p>
          <Magnet className="mt-6">
            <a href="#portfolio" onClick={(e) => { e.preventDefault(); scrollToId("portfolio"); }}
              className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold hover:border-[rgb(255_138_61/0.5)]">
              View Projects <ArrowRight className="size-4" />
            </a>
          </Magnet>
        </motion.div>
      </div>

      <div className="container-x grid gap-4 pb-10 sm:grid-cols-3">
        {ROLE_META.map(({ icon: Icon, label, text, color }, i) => (
          <motion.div key={label} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}
            className="glass flex items-start gap-4 rounded-2xl p-5">
            <Icon className={`mt-0.5 size-5 shrink-0 ${color}`} aria-hidden />
            <div>
              <p className={`mono-label ${color}`}>&gt;_ {label}</p>
              <p className="mt-1.5 text-sm text-fg-2">{text}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
