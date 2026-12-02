// Menyejajarkan gambar hover (unggahan pemilik) ke kanvas foto profil 1536×2752,
// supaya wajah bertumpuk tepat dan brush reveal terlihat "menyatu".
import sharp from "sharp";

export const PROFILE_CANVAS = { width: 1536, height: 2752 };
// Diukur dari profile master (grid): mata kiri (755,835), kanan (905,845), mulut y≈985.
// Titik acuan = tengah antara garis mata dan mulut → proporsi anime vs foto tetap seimbang.
// (+10px: diverifikasi dengan overlay close-up agar mulut Asta jatuh di mulut pemilik.)
const PROFILE_ANCHOR = { x: 830, y: 922 };

/**
 * @param {string} cutoutPath  PNG RGBA hasil rembg
 * @param {{anchor:{x:number,y:number}, scale:number}} ref  titik acuan yang sama di gambar sumber & skala
 */
export async function buildAligned(cutoutPath, ref) {
  const meta = await sharp(cutoutPath).metadata();
  const w = Math.round(meta.width * ref.scale);
  const h = Math.round(meta.height * ref.scale);
  const scaled = await sharp(cutoutPath).resize(w, h, { kernel: "lanczos3" }).sharpen({ sigma: 0.7 }).png().toBuffer();

  const left = Math.round(PROFILE_ANCHOR.x - ref.anchor.x * ref.scale);
  const top = Math.round(PROFILE_ANCHOR.y - ref.anchor.y * ref.scale);
  // Potong bagian yang keluar kanvas (sharp composite butuh area di dalam kanvas).
  const cropL = Math.max(0, -left), cropT = Math.max(0, -top);
  const cw = Math.min(w - cropL, PROFILE_CANVAS.width - Math.max(0, left));
  const ch = Math.min(h - cropT, PROFILE_CANVAS.height - Math.max(0, top));
  const piece = await sharp(scaled).extract({ left: cropL, top: cropT, width: cw, height: ch }).png().toBuffer();

  return sharp({ create: { ...PROFILE_CANVAS, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: piece, left: Math.max(0, left), top: Math.max(0, top) }])
    .png().toBuffer();
}
