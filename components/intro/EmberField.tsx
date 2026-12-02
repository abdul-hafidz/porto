"use client";
import { useEffect, useRef } from "react";

/** Partikel bara melayang naik (canvas 2D, ±70 partikel). Intensitas naik saat `burst`. */
export function EmberField({ burst = false }: { burst?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(burst);
  useEffect(() => { burstRef.current = burst; }, [burst]);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0;
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; hue: number };
    const spawn = (fromCenter = false): P => ({
      x: fromCenter ? w / 2 + (Math.random() - 0.5) * 120 : Math.random() * w,
      y: fromCenter ? h / 2 + (Math.random() - 0.5) * 60 : h + Math.random() * 40,
      vx: fromCenter ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 0.4,
      vy: fromCenter ? -Math.random() * 6 - 1 : -Math.random() * 0.9 - 0.3,
      r: Math.random() * 1.8 + 0.5,
      life: 0,
      max: 160 + Math.random() * 200,
      hue: Math.random() < 0.25 ? 352 : 22 + Math.random() * 18, // crimson / ember
    });
    const ps: P[] = Array.from({ length: 70 }, () => ({ ...spawn(), y: Math.random() * h }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      if (burstRef.current && ps.length < 240) for (let i = 0; i < 8; i++) ps.push(spawn(true));
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life++;
        p.x += p.vx + Math.sin((p.life + i) * 0.03) * 0.3;
        p.y += p.vy;
        p.vx *= 0.99;
        const a = Math.sin((p.life / p.max) * Math.PI) * (0.55 + Math.random() * 0.45);
        ctx.fillStyle = `hsla(${p.hue} 100% 60% / ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.life > p.max || p.y < -20) {
          if (ps.length > 70) ps.splice(i, 1);
          else ps[i] = spawn();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
