"use client";
import { useEffect, useRef, useState } from "react";
import { Picture, pictureUrl } from "@/components/ui/Picture";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  altSrc: string;
  alt: string;
  altLabel: string;
  className?: string;
};

const RADIUS = 95;      // px (CSS) jari-jari kuas
const LIFE = 1100;      // ms sebelum jejak memudar penuh

/**
 * Brush reveal (PRD §4.3.1): gambar alternatif "terlukis" mengikuti jejak kursor/jari,
 * lalu memudar kembali. Kanvas hanya digambar ulang selama ada jejak aktif.
 */
export function BrushReveal({ src, altSrc, alt, altLabel, className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const points = useRef<{ x: number; y: number; t: number }[]>([]);
  const raf = useRef(0);
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(false);

  // Muat gambar alternatif hanya saat foto mendekati viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || img.current) return;
      const i = new Image();
      i.decoding = "async";
      i.src = pictureUrl(altSrc, 1080);
      img.current = i;
      io.disconnect();
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [altSrc, reduce]);

  // Ukuran kanvas mengikuti kontainer × devicePixelRatio (maks 2).
  useEffect(() => {
    const el = wrap.current, c = canvas.current;
    if (!el || !c) return;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(el.clientWidth * dpr);
      c.height = Math.round(el.clientHeight * dpr);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function draw() {
    const c = canvas.current, i = img.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const now = performance.now();
    points.current = points.current.filter((p) => now - p.t < LIFE);
    const dpr = c.width / (wrap.current?.clientWidth || 1);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, c.width, c.height);

    for (const p of points.current) {
      const life = 1 - (now - p.t) / LIFE;
      const r = RADIUS * dpr * (0.75 + 0.25 * life);
      // Tepi kuas lebih lembut (inti lebih kecil, gradasi lebih panjang).
      const g = ctx.createRadialGradient(p.x * dpr, p.y * dpr, 0, p.x * dpr, p.y * dpr, r);
      g.addColorStop(0, `rgba(0,0,0,${life})`);
      g.addColorStop(0.45, `rgba(0,0,0,${life * 0.8})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x * dpr, p.y * dpr, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Isi area kuas dengan gambar alternatif (ukuran sama → object-fit cover identik).
    if (i?.complete && i.naturalWidth) {
      ctx.globalCompositeOperation = "source-in";
      const s = Math.max(c.width / i.naturalWidth, c.height / i.naturalHeight);
      const w = i.naturalWidth * s, h = i.naturalHeight * s;
      ctx.drawImage(i, (c.width - w) / 2, (c.height - h) / 2, w, h);
      // Efek tipis: tint crimson + garis pindai halus di atas area yang terlukis.
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(255, 40, 60, 0.10)";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
      for (let y = 0; y < c.height; y += 4 * dpr) ctx.fillRect(0, y, c.width, dpr);
    }
    if (points.current.length) raf.current = requestAnimationFrame(draw);
    else { raf.current = 0; setActive(false); }
  }

  function addPoint(clientX: number, clientY: number) {
    const r = wrap.current?.getBoundingClientRect();
    if (!r || reduce) return;
    const x = clientX - r.left, y = clientY - r.top;
    const last = points.current.at(-1);
    const now = performance.now();
    // Interpolasi agar jejak tidak putus saat kursor cepat.
    if (last) {
      const d = Math.hypot(x - last.x, y - last.y);
      const steps = Math.floor(d / (RADIUS * 0.35));
      for (let s = 1; s < steps; s++) {
        points.current.push({ x: last.x + ((x - last.x) * s) / steps, y: last.y + ((y - last.y) * s) / steps, t: now });
      }
    }
    points.current.push({ x, y, t: now });
    if (points.current.length > 400) points.current.splice(0, points.current.length - 400);
    if (!raf.current) { setActive(true); raf.current = requestAnimationFrame(draw); }
  }

  return (
    <div
      ref={wrap}
      className={cn("relative touch-pan-y select-none", className)}
      onPointerMove={(e) => addPoint(e.clientX, e.clientY)}
      onPointerDown={(e) => addPoint(e.clientX, e.clientY)}
      role="img"
      aria-label={`${alt}. Gerakkan kursor di atas foto untuk memunculkan ${altLabel}.`}
    >
      <Picture src={src} alt="" sizes="(max-width: 767px) 80vw, 420px" className="block h-full w-full"
        imgClassName="h-full w-full object-cover" draggable={false} />
      <canvas
        ref={canvas}
        aria-hidden
        className={cn(
          // Opacity 85% → wajah asli samar terlihat di balik gambar hover; glow tipis.
          "pointer-events-none absolute inset-0 h-full w-full opacity-[0.85] transition-[filter] duration-300",
          active && "[filter:drop-shadow(0_0_6px_rgb(255_77_94/0.55))]",
        )}
      />
    </div>
  );
}
