"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import { Picture } from "@/components/ui/Picture";
import type { GalleryItem } from "@/lib/data/schemas";

// Posisi acak tapi deterministik (konsisten antara server & client).
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Kolase foto bergaya polaroid yang bisa di-drag. */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const area = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<string | null>(null);
  if (!items.length) return null;

  return (
    <section id="gallery" className="relative py-[clamp(5rem,10vw,8rem)]">
      <div className="container-x">
        <SectionHeading index="06" eyebrow="moments" title="Gallery" />
        <div ref={area} className="relative mx-auto h-[min(80svh,640px)] max-w-5xl">
          {items.slice(0, 12).map((g, i) => {
            const left = 4 + rand(i, 1) * 62;
            const topPos = 4 + rand(i, 2) * 50;
            const rot = (rand(i, 3) - 0.5) * 18;
            return (
              <motion.figure
                key={g.id}
                drag
                dragConstraints={area}
                dragElastic={0.15}
                onPointerDown={() => setTop(g.id)}
                initial={{ opacity: 0, scale: 0.8, rotate: rot * 2 }}
                whileInView={{ opacity: 1, scale: 1, rotate: rot }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ scale: 1.04, rotate: 0, zIndex: 50 }}
                whileDrag={{ scale: 1.06, cursor: "grabbing" }}
                style={{ left: `${left}%`, top: `${topPos}%`, zIndex: top === g.id ? 40 : i }}
                className="absolute w-[clamp(140px,22vw,230px)] cursor-grab touch-none rounded-md bg-[#f5ede6] p-2 pb-8 shadow-[0_20px_50px_rgb(0_0_0/0.55)]"
              >
                <Picture src={g.imageUrl} alt={g.caption ?? "Foto kegiatan"} className="block aspect-[4/5] overflow-hidden rounded-sm"
                  imgClassName="pointer-events-none h-full w-full object-cover" draggable={false} />
                {g.caption && <figcaption className="absolute inset-x-2 bottom-2 truncate text-center font-mono text-[10px] text-[#2a2026]">{g.caption}</figcaption>}
              </motion.figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
