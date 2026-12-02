import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth/session";
import { apiError, clientIp, handle, rateLimit } from "@/lib/http";

const Body = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  return handle(async () => {
    if (!rateLimit(`login:${clientIp(req)}`, 5, 15 * 60_000)) {
      return apiError(429, "rate_limited", "Terlalu banyak percobaan. Coba lagi dalam 15 menit.");
    }
    const { email, password } = Body.parse(await req.json());
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!adminEmail || !hash) return apiError(500, "not_configured", "Admin belum dikonfigurasi di .env.local.");

    // Selalu jalankan bcrypt agar waktu respons tidak membocorkan email yang valid.
    const passOk = await bcrypt.compare(password, hash);
    if (email.toLowerCase() !== adminEmail || !passOk) {
      return apiError(401, "invalid_credentials", "Email atau password salah.");
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, await signSession(adminEmail), sessionCookieOptions);
    return res;
  });
}
