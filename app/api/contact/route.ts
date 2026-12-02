import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { create } from "@/lib/data/repo";
import { MessageSchema } from "@/lib/data/schemas";
import { apiError, clientIp, handle, hashIp, rateLimit } from "@/lib/http";

const Body = MessageSchema.pick({ name: true, email: true, body: true });

export async function POST(req: Request) {
  return handle(async () => {
    const json = (await req.json()) as Record<string, unknown>;
    // Honeypot: bot mengisi field tersembunyi → pura-pura sukses.
    if (typeof json.website === "string" && json.website.length > 0) return NextResponse.json({ ok: true });

    const ip = clientIp(req);
    if (!rateLimit(`contact:${ip}`, 5, 60 * 60_000)) {
      return apiError(429, "rate_limited", "Terlalu banyak pesan. Coba lagi nanti.");
    }
    const data = Body.parse(json);
    await create("messages", { ...data, status: "unread", createdAt: new Date().toISOString(), ipHash: hashIp(ip) });
    revalidatePath("/dashboard", "layout");
    return NextResponse.json({ ok: true }, { status: 201 });
  });
}
