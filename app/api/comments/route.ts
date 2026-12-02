import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { create } from "@/lib/data/repo";
import { driver } from "@/lib/data/driver";
import { CommentSchema } from "@/lib/data/schemas";
import { apiError, clientIp, handle, hashIp, rateLimit, readImage, UploadError } from "@/lib/http";

const Body = CommentSchema.pick({ name: true, body: true });

export async function POST(req: Request) {
  return handle(async () => {
    const form = await req.formData();
    if (String(form.get("website") ?? "")) return NextResponse.json({ ok: true }); // honeypot

    const ip = clientIp(req);
    if (!rateLimit(`comment:${ip}`, 3, 60 * 60_000)) {
      return apiError(429, "rate_limited", "Terlalu banyak komentar. Coba lagi nanti.");
    }
    const data = Body.parse({ name: form.get("name"), body: form.get("body") });

    let avatarUrl: string | undefined;
    const file = form.get("avatar");
    if (file instanceof File && file.size > 0) {
      try {
        const img = await readImage(file, 2 * 1024 * 1024);
        avatarUrl = await driver().saveFile(`avatar-${randomUUID()}.${img.ext}`, img.buf, img.type);
      } catch (err) {
        if (err instanceof UploadError) return apiError(422, "invalid_file", err.message, { avatar: err.message });
        throw err;
      }
    }

    await create("comments", {
      ...data, avatarUrl, status: "pending", createdAt: new Date().toISOString(), ipHash: hashIp(ip),
    });
    revalidatePath("/dashboard", "layout");
    return NextResponse.json({ ok: true, moderated: true }, { status: 201 });
  });
}
