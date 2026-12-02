"use client";
import { useRef } from "react";
import { cn } from "@/lib/utils";

/** Kartu dengan spotlight radial ember yang mengikuti kursor (CSS var, tanpa re-render). */
export function SpotlightCard({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "article" | "li" }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "group/spot relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface-1 transition-colors duration-300",
        "hover:border-[rgb(255_138_61/0.35)]",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100",
        "before:bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgb(255_138_61/0.12),transparent_60%)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
