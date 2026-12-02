// L4: grading karakter agar menyatu dengan adegan senja, lalu ditempatkan di kanvas hero 2752×1536
// pada posisi yang sama dengan sosok di BackgroundFull. Semua layer hero berbagi kanvas yang sama,
// jadi di CSS cukup memakai object-fit/posisi yang identik.
import sharp from "sharp";

export const CANVAS = { width: 2752, height: 1536 };
// Diukur dari BackgroundFull: kepala y≈458, telapak kaki y≈1446, pusat x≈1381 (px kanvas).
const PLACE = { centerX: 1381, top: 458, bottom: 1446 };

const clamp = (v, a = 0, b = 255) => (v < a ? a : v > b ? b : v);

export async function buildCharacter(maskPath) {
  // 1) Potong ke bounding box alpha.
  const src = sharp(maskPath).ensureAlpha();
  const { data, info } = await src.raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
  const crop = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };

  // 2) Skala ke tinggi target.
  const targetH = PLACE.bottom - PLACE.top;
  const scaled = await sharp(maskPath).ensureAlpha().extract(crop)
    .resize({ height: targetH, kernel: "lanczos3" }).sharpen({ sigma: 0.6 })
    .raw().toBuffer({ resolveWithObject: true });
  const W = scaled.info.width, H = scaled.info.height;
  const px = scaled.data;

  // 3) Alpha: kikis 1px tepi (buang halo terang dari foto asli).
  const alpha = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) alpha[i] = px[i * 4 + 3] / 255;
  const eroded = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let m = 1;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          m = Math.min(m, xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : alpha[yy * W + xx]);
        }
      eroded[y * W + x] = alpha[y * W + x] * 0.4 + m * 0.6;
    }

  // 4) Alpha blur untuk menghitung pita rim light dan arah normal tepi.
  const alphaBuf = Buffer.from(eroded.map((a) => a * 255));
  const blurred = await sharp(alphaBuf, { raw: { width: W, height: H, channels: 1 } })
    .blur(7).extractChannel(0).raw().toBuffer(); // pastikan 1 channel (sharp bisa mengembalikan 3)
  const B = (x, y) => blurred[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)] / 255;

  // Arah cahaya: matahari di kanan-belakang tengkorak → rim terkuat di sisi kanan & atas.
  const L = { x: 0.82, y: -0.57 };
  const out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const a = eroded[i];
      if (a <= 0.01) continue;
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      // Grading: desaturasi 45%, gelapkan (adegan backlit), bayangan sedikit ungu-hangat.
      // Kurva gelap: highlight (kulit, kaki) ditekan lebih kuat daripada bayangan.
      const tone = (c) => 255 * 0.42 * Math.pow((lum + (c - lum) * 0.55) / 255, 1.2);
      const yt = y / H;
      const ground = 1 - 0.4 * clamp((yt - 0.86) / 0.14, 0, 1); // kaki tenggelam di bayangan tanah
      let R = (tone(r) + 9) * ground, G = (tone(g) + 6) * ground, Bc = (tone(b) + 10) * ground;
      // Hangat bertahap dari kiri ke kanan (pantulan langit).
      const xt = x / W;
      R += 10 * xt; G += 4 * xt;
      // Rim light: piksel di dalam tepi (alpha tinggi, blur rendah).
      const edge = clamp((a - B(x, y)) * 3.2, 0, 1);
      if (edge > 0) {
        const nx = -(B(x + 3, y) - B(x - 3, y)), ny = -(B(x, y + 3) - B(x, y - 3));
        const nl = Math.hypot(nx, ny) || 1;
        const dir = Math.max(0, (nx / nl) * L.x + (ny / nl) * L.y);
        // Hampir nol di sisi yang membelakangi matahari, kuat di kanan/atas.
        const s = edge * (0.06 + 0.94 * Math.pow(dir, 1.4)) * (1 - 0.6 * yt);
        R += 255 * s; G += 150 * s; Bc += 70 * s;
      }
      out[i * 4] = clamp(R); out[i * 4 + 1] = clamp(G); out[i * 4 + 2] = clamp(Bc);
      out[i * 4 + 3] = clamp(a * 255);
    }
  const person = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();

  // 5) Bayangan kontak di bawah kaki.
  const shW = Math.round(W * 1.5), shH = 56;
  const shadowSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${shW}" height="${shH}">
      <defs><radialGradient id="g"><stop offset="0" stop-color="#000" stop-opacity=".7"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${shW / 2}" cy="${shH / 2}" rx="${shW / 2}" ry="${shH / 2}" fill="url(#g)"/></svg>`,
  );
  const left = Math.round(PLACE.centerX - W / 2);
  return sharp({ create: { ...CANVAS, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: shadowSvg, left: Math.round(PLACE.centerX - shW / 2), top: PLACE.bottom - shH / 2 - 6 },
      { input: person, left, top: PLACE.top },
    ])
    .png().toBuffer();
}

// Fallback hover "anti-magic" untuk foto About: duotone hitam → crimson pada foto pemilik sendiri.
export async function buildAntiMagic(profileMasterBuf) {
  const { data, info } = await sharp(profileMasterBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const stops = [[0, [4, 2, 4]], [0.35, [40, 4, 10]], [0.65, [150, 18, 34]], [0.88, [255, 77, 94]], [1, [255, 214, 200]]];
  const ramp = (t) => {
    for (let k = 1; k < stops.length; k++) if (t <= stops[k][0]) {
      const [t0, c0] = stops[k - 1], [t1, c1] = stops[k], f = (t - t0) / (t1 - t0);
      return c0.map((c, j) => c + (c1[j] - c) * f);
    }
    return stops.at(-1)[1];
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < info.width * info.height; i++) {
    const lum = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    const t = clamp(Math.pow(lum, 0.85) * 1.15 + (rnd() - 0.5) * 0.06, 0, 1);
    const [r, g, b] = ramp(t);
    data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b;
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
