"use client";
import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import type Lenis from "lenis";
import { usePrefersReducedMotion } from "@/lib/hooks";

let instance: Lenis | undefined;

function Capture() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    instance = lenis;
    // Welcome screen masih tampil → tahan scroll sampai intro selesai.
    if (document.documentElement.style.overflow === "hidden") lenis.stop();
  }, [lenis]);
  return null;
}

export const getLenis = () => instance;

/** Scroll ke section dengan Lenis (fallback native). Offset untuk navbar melayang. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (instance) instance.scrollTo(el, { offset: id === "home" ? 0 : -24, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", id === "home" ? " " : `#${id}`);
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, syncTouch: false, wheelMultiplier: 1 }}>
      <Capture />
      {children}
    </ReactLenis>
  );
}
