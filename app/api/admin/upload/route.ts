import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isAdminRequest } from "@/lib/auth/guard";
import { driver } from "@/lib/data/driver";
import { apiError, handle, readImage, UploadError } from "@/lib/http";

export async function POST(req: Request) {
  return handle(async () => {
    if (!(await isAdminRequest())) return apiError(401, "unauthorized", "Silakan login.");
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) return apiError(400, "no_file", "File tidak ditemukan.");

    // CV (PDF) juga boleh diunggah.
    if (file.type === "application/pdf") {
      if (file.size > 8 * 1024 * 1024) return apiError(422, "invalid_file", "PDF maksimal 8MB.");
      const buf = Buffer.from(await file.arrayBuffer());
      if (buf.subarray(0, 4).toString() !== "%PDF") return apiError(422, "invalid_file", "File bukan PDF yang valid.");
      return NextResponse.json({ url: await driver().saveFile(`doc-${randomUUID()}.pdf`, buf, file.type) });
    }
    try {
      const img = await readImage(file, 5 * 1024 * 1024);
      return NextResponse.json({ url: await driver().saveFile(`img-${randomUUID()}.${img.ext}`, img.buf, img.type) });
    } catch (err) {
      if (err instanceof UploadError) return apiError(422, "invalid_file", err.message);
      throw err;
    }
  });
}
