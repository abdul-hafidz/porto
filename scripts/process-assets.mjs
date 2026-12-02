// Asset pipeline: hapus latar putih → transparan, lalu ekspor AVIF + WebP responsif.
// Jalankan dari folder scripts:  npm run assets
// Aset asli di assets/images TIDAK pernah ditimpa (agent.ai R6).
import sharp from "sharp";
import { mkdir, writeFile, stat, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildCharacter, buildAntiMagic } from "./l4-character.mjs";
import { buildAligned } from "./align-alt.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "assets/images");
const OUT = path.join(ROOT, "public/images");
const MASTER = path.join(ROOT, "assets/processed"); // master lossless (tidak di-serve)

/**
 * key       : nama output (kebab-case)
 * dir       : subfolder di public/images
 * cutout    : opsi penghapusan latar; null = tanpa transparansi
 *   seedMin   : nilai min(R,G,B) minimal agar piksel dianggap latar (flood-fill dari tepi)
 *   chroma    : selisih max-min maksimal (latar = netral/abu)
 *   bg        : warna latar rata-rata untuk dekontaminasi tepi
 *   soft      : rentang nilai di bawah bg tempat alpha memudar (tepi halus)
 *   band      : lebar (px) pita tepi yang diberi alpha halus
 *   holes     : hapus juga "kantong" latar yang tertutup (celah daun, celah tanduk)
 *   holeMin   : syarat min(R,G,B) untuk kantong tertutup (lebih ketat)
 *   holeSize  : ukuran minimal kantong (px) agar dihapus
 */
const JOBS = [
  { file: "Backgroung1.jfif", key: "hero-l1-sky", dir: "hero", cutout: null, widths: [768, 1280, 1920, 2752] },
  {
    file: "Backgroung2.jfif", key: "hero-l2-skull", dir: "hero", widths: [768, 1280, 1920, 2752],
    cutout: { seedMin: 238, chroma: 14, bg: 255, soft: 70, band: 2, holes: true, holeMin: 250, holeSize: 40 },
  },
  {
    file: "Backgroung3.jfif", key: "hero-l3-foreground", dir: "hero", widths: [768, 1280, 1920, 2752],
    // Daun punya banyak celah kecil berisi langit putih → kantong sekecil 3px pun dihapus.
    cutout: { seedMin: 236, chroma: 16, bg: 255, soft: 70, band: 2, holes: true, holeMin: 240, holeSize: 3 },
  },
  {
    file: "Profil_About_Me.jfif", key: "profile", dir: "profile", widths: [480, 768, 1080, 1536],
    // Kantong latar di antara lengan & badan. Ukuran minimal besar agar putih mata tidak ikut terhapus.
    cutout: { seedMin: 226, chroma: 12, bg: 246, soft: 80, band: 3, holes: true, holeMin: 238, holeSize: 400 },
  },
  { file: "Background4.jfif", key: "hero-poster", dir: "hero", cutout: null, widths: [768, 1280, 1920] },
  // L4: butuh assets/processed/l4-person-mask.png dari cutout_person.py (rembg).
  {
    key: "hero-l4-character", dir: "hero", widths: [768, 1280, 1920, 2752],
    build: () => buildCharacter(path.join(MASTER, "l4-person-mask.png")),
  },
  // Gambar hover About dari pemilik (assets/images/asta.jpg → cutout isnet-anime),
  // disejajarkan ke kanvas foto profil. anchor = tengah antara mata (428,226) & mulut (y≈258) di sumber.
  // scale 3.2 → wajah ±25% lebih besar dari wajah di foto (menutup rambut juga).
  {
    key: "profile-asta", dir: "profile", widths: [480, 768, 1080, 1536],
    build: () => buildAligned(path.join(MASTER, "asta-cutout.png"), { anchor: { x: 428, y: 242 }, scale: 3.2 }),
  },
  // Fallback hover About (duotone "anti-magic" dari foto pemilik sendiri).
  {
    key: "profile-antimagic", dir: "profile", widths: [480, 768, 1080, 1536],
    build: async () => buildAntiMagic(await sharp(path.join(MASTER, "profile.webp")).png().toBuffer()),
  },
];

const N8 = [-1, 0, 1];

function removeWhite(rgb, w, h, o) {
  const n = w * h;
  const isBg = (i, minT) => {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    return mn >= minT && mx - mn <= o.chroma;
  };

  // 1) Flood-fill dari semua piksel tepi.
  const bg = new Uint8Array(n);
  const stack = new Int32Array(n);
  let sp = 0;
  const seed = (i) => { if (!bg[i] && isBg(i, o.seedMin)) { bg[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  while (sp) {
    const i = stack[--sp], x = i % w, y = (i / w) | 0;
    if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1);
    if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
  }

  // 2) Kantong latar tertutup (celah di antara daun / tanduk).
  let holesRemoved = 0;
  if (o.holes) {
    const seen = new Uint8Array(n);
    const comp = new Int32Array(n);
    for (let s = 0; s < n; s++) {
      if (bg[s] || seen[s] || !isBg(s, o.holeMin)) continue;
      let cs = 0; sp = 0; stack[sp++] = s; seen[s] = 1;
      while (sp) {
        const i = stack[--sp]; comp[cs++] = i;
        const x = i % w, y = (i / w) | 0;
        const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
        for (const j of nb) if (j >= 0 && !seen[j] && !bg[j] && isBg(j, o.seedMin)) { seen[j] = 1; stack[sp++] = j; }
      }
      if (cs >= o.holeSize) { for (let k = 0; k < cs; k++) bg[comp[k]] = 1; holesRemoved++; }
    }
  }

  // 3) Jarak (chebyshev) ke latar, dibatasi `band`, untuk pita tepi halus.
  const dist = new Uint8Array(n).fill(255);
  for (let i = 0; i < n; i++) if (bg[i]) dist[i] = 0;
  for (let pass = 1; pass <= o.band; pass++) {
    for (let i = 0; i < n; i++) {
      if (dist[i] !== 255) continue;
      const x = i % w, y = (i / w) | 0;
      outer: for (const dy of N8) for (const dx of N8) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        if (dist[yy * w + xx] === pass - 1) { dist[i] = pass; break outer; }
      }
    }
  }

  // 4) RGBA + alpha halus + dekontaminasi warna tepi (hilangkan halo putih).
  const out = Buffer.alloc(n * 4);
  const lo = o.bg - o.soft;
  for (let i = 0; i < n; i++) {
    let r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    let a = 1;
    if (bg[i]) a = 0;
    else if (dist[i] <= o.band) {
      const mn = Math.min(r, g, b);
      a = Math.min(1, Math.max(0, (o.bg - mn) / (o.bg - lo)));
      if (a < 0.08) a = 0;
      if (a > 0 && a < 1) {
        r = Math.min(255, Math.max(0, (r - (1 - a) * o.bg) / a));
        g = Math.min(255, Math.max(0, (g - (1 - a) * o.bg) / a));
        b = Math.min(255, Math.max(0, (b - (1 - a) * o.bg) / a));
      }
    }
    out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = Math.round(a * 255);
  }
  return { rgba: out, holesRemoved, bgRatio: bg.reduce((s, v) => s + v, 0) / n };
}

const kb = async (f) => ((await stat(f)).size / 1024).toFixed(0) + "KB";

const only = process.argv.slice(2); // opsional: npm run assets -- hero-l4-character
const MANIFEST = path.join(OUT, "manifest.json");
const manifest = await readFile(MANIFEST, "utf8").then(JSON.parse).catch(() => ({}));
for (const job of JOBS) {
  if (only.length && !only.includes(job.key)) continue;
  let masterBuf, w, h, note = "opak", srcName = job.file ?? "(build)";
  if (job.build) {
    masterBuf = await job.build();
    ({ width: w, height: h } = await sharp(masterBuf).metadata());
    note = "build khusus";
  } else {
    const { data, info } = await sharp(path.join(SRC, job.file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    ({ width: w, height: h } = info);
    let base;
    if (job.cutout) {
      const res = removeWhite(data, w, h, job.cutout);
      base = sharp(res.rgba, { raw: { width: w, height: h, channels: 4 } });
      note = `transparan ${(res.bgRatio * 100).toFixed(1)}%, kantong dihapus: ${res.holesRemoved}`;
    } else {
      base = sharp(data, { raw: { width: w, height: h, channels: 3 } });
    }
    masterBuf = await base.png().toBuffer();
  }

  await mkdir(MASTER, { recursive: true });
  const masterFile = path.join(MASTER, `${job.key}.webp`);
  await sharp(masterBuf).webp({ lossless: true, effort: 4 }).toFile(masterFile);

  const dir = path.join(OUT, job.dir);
  await mkdir(dir, { recursive: true });
  const report = [];
  for (const tw of job.widths) {
    const width = Math.min(tw, w);
    const pipe = () => {
      let p = sharp(masterBuf).resize({ width, kernel: "lanczos3" });
      if (width < w) p = p.sharpen({ sigma: 0.5 }); // jaga ketajaman garis anime setelah downscale
      return p;
    };
    const webp = path.join(dir, `${job.key}-${width}.webp`);
    const avif = path.join(dir, `${job.key}-${width}.avif`);
    await pipe().webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(webp);
    await pipe().avif({ quality: 55, effort: 6, chromaSubsampling: "4:4:4" }).toFile(avif);
    report.push(`${width}w avif ${await kb(avif)} / webp ${await kb(webp)}`);
  }

  // Placeholder blur 24px (base64) untuk next/image.
  const blur = await sharp(masterBuf).resize({ width: 24 }).webp({ quality: 50 }).toBuffer();
  await writeFile(path.join(dir, `${job.key}.blur.txt`), `data:image/webp;base64,${blur.toString("base64")}`);

  // Hash isi untuk cache-busting (?v=) — dibaca oleh components/ui/Picture.tsx.
  manifest[`/images/${job.dir}/${job.key}`] = createHash("sha1").update(masterBuf).digest("hex").slice(0, 8);

  console.log(`\n${srcName} → ${job.key} (${w}x${h}, ${note})\n  ${report.join("\n  ")}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`\nmanifest: ${Object.keys(manifest).length} entri`);
