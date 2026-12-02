"use client";
import { useSyncExternalStore } from "react";

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

export function useMediaQuery(query: string, serverValue = false) {
  const s = mediaStore(query);
  return useSyncExternalStore(s.subscribe, s.get, () => serverValue);
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

export type DeviceTier = "desktop" | "tablet" | "mobile";
/** Tier perangkat untuk mengatur intensitas parallax (StyleGuide §6.4). */
export function useDeviceTier(): DeviceTier {
  const mobile = useMediaQuery("(max-width: 767px)");
  const tablet = useMediaQuery("(max-width: 1023px)");
  return mobile ? "mobile" : tablet ? "tablet" : "desktop";
}
