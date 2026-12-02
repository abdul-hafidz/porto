/**
 * Garis kontur topografi prosedural (deterministik, dibuat sekali di server).
 * Beberapa "puncak" dengan kontur konsentris yang dideformasi gelombang sinus.
 */
type Peak = { cx: number; cy: number; rings: number; gap: number; a: number; b: number; ph: number };

function contour(p: Peak, r: number, k: number) {
  const pts: string[] = [];
  const steps = 72;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r * (1 + p.a * Math.sin(3 * t + p.ph + k * 0.35) + p.b * Math.sin(5 * t - p.ph * 1.7 + k * 0.2));
    pts.push(`${(p.cx + rr * Math.cos(t)).toFixed(1)},${(p.cy + rr * Math.sin(t) * 0.82).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PEAKS: Peak[] = [
  { cx: 220, cy: 260, rings: 11, gap: 34, a: 0.12, b: 0.06, ph: 0.4 },
  { cx: 1180, cy: 180, rings: 9, gap: 38, a: 0.1, b: 0.08, ph: 1.9 },
  { cx: 860, cy: 820, rings: 13, gap: 32, a: 0.14, b: 0.05, ph: 3.1 },
  { cx: 120, cy: 1180, rings: 10, gap: 36, a: 0.11, b: 0.07, ph: 4.4 },
  { cx: 1320, cy: 1300, rings: 12, gap: 34, a: 0.13, b: 0.06, ph: 5.2 },
];

const PATHS = PEAKS.flatMap((p) => Array.from({ length: p.rings }, (_, k) => contour(p, 18 + k * p.gap, k)));

export function TopoBackground({ className }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1440 1500">
        <defs>
          <pattern id="topo" width="1440" height="1500" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="rgb(255 237 220 / 0.055)" strokeWidth="1">
              {PATHS.map((d, i) => <path key={i} d={d} />)}
            </g>
          </pattern>
          <radialGradient id="topo-fade" cx="50%" cy="40%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
          </radialGradient>
          <mask id="topo-mask"><rect width="100%" height="100%" fill="url(#topo-fade)" /></mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#topo)" mask="url(#topo-mask)" />
      </svg>
    </div>
  );
}
