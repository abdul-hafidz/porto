import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiError(status: number, code: string, message: string, fields?: Record<string, string>) {
  return NextResponse.json({ error: { code, message, fields } }, { status });
}

export function fromZod(err: ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) fields[issue.path.join(".") || "_"] ??= issue.message;
  return apiError(422, "validation_error", "Data tidak valid.", fields);
}

/** Bungkus handler: ZodError → 422, error lain → 500 tanpa membocorkan detail. */
export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ZodError) return fromZod(err);
    console.error(err);
    return apiError(500, "internal_error", "Terjadi kesalahan pada server.");
  }
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export const hashIp = (ip: string) =>
  createHash("sha256").update(`${ip}:${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 16);

/* Rate limit sederhana di memori (cukup untuk 1 instance; di serverless gunakan store eksternal). */
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
};

/** Validasi file gambar dari FormData: tipe & ukuran, plus cek magic bytes. */
export async function readImage(file: File, maxBytes: number) {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new UploadError("Format gambar harus JPG, PNG, WEBP, atau AVIF.");
  if (file.size > maxBytes) throw new UploadError(`Ukuran gambar maksimal ${Math.round(maxBytes / 1024 / 1024)}MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const head = buf.subarray(0, 12).toString("hex");
  const ok =
    head.startsWith("ffd8ff") || head.startsWith("89504e47") ||
    (head.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP") ||
    buf.subarray(4, 12).toString().startsWith("ftypavi");
  if (!ok) throw new UploadError("Isi file bukan gambar yang valid.");
  return { buf, ext, type: file.type };
}

export class UploadError extends Error {}
