import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "./session";

/** Dipakai di Server Component dashboard. */
export async function requireAdminPage() {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect("/dashboard/login");
  return session;
}

/** Dipakai di route handler admin (defense in depth di samping proxy.ts). */
export async function isAdminRequest() {
  return Boolean(await verifySession((await cookies()).get(SESSION_COOKIE)?.value));
}
