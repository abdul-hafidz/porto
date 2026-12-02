"use client";
import { SplitText } from "@/components/reactbits/SplitText";
import { cn } from "@/lib/utils";

export function SectionHeading({ index, eyebrow, title, className, id }: { index: string; eyebrow: string; title: string; className?: string; id?: string }) {
  return (
    <div className={cn("mb-10 md:mb-14", className)}>
      <p className="mono-label mb-3 text-ember">{`// ${index} — ${eyebrow}`}</p>
      <SplitText as="h2" text={title} by="words" stagger={0.07}
        className="font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]" />
      {id && <span id={id} className="sr-only">{title}</span>}
    </div>
  );
}

export function DraftBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return <span className="mono-label rounded-full border border-dashed border-solar/50 px-2 py-0.5 text-[10px] text-solar">draft</span>;
}

export function EmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-sm text-fg-3">{text}</p>
  );
}
