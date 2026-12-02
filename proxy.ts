import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

// Next.js 16: "proxy" menggantikan middleware. Lapisan pertama perlindungan dashboard & API admin.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return NextResponse.json({ error: { code: "unauthorized", message: "Silakan login." } }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname === "/dashboard/login") {
    return session ? NextResponse.redirect(new URL("/dashboard", req.url)) : NextResponse.next();
  }

  if (!session) {
    const url = new URL("/dashboard/login", req.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/admin/:path*"],
};
