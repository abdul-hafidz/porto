"use client";
import { useSyncExternalStore } from "react";

/** Status welcome screen: hero menunggu sampai intro selesai sebelum memutar animasi masuknya. */
let done = false;
const subs = new Set<() => void>();

export const introStore = {
  get: () => done,
  set(v: boolean) {
    if (done === v) return;
    done = v;
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => { subs.delete(f); };
  },
};

export const useIntroDone = () => useSyncExternalStore(introStore.subscribe, introStore.get, () => false);

export const INTRO_KEY = "hafidz-intro-seen";
