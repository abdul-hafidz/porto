"use client";
import { ArrowUp } from "lucide-react";
import { scrollToId } from "@/components/providers/LenisProvider";

export function Footer({ name }: { name: string }) {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="container-x flex flex-col items-center justify-between gap-4 py-8 text-sm text-fg-3 sm:flex-row">
        <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
        <button onClick={() => scrollToId("home")} className="mono-label inline-flex items-center gap-2 text-fg-2 transition-colors hover:text-ember">
          Kembali ke atas <ArrowUp className="size-4" />
        </button>
      </div>
    </footer>
  );
}
