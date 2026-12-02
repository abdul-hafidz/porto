import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminRequest } from "@/lib/auth/guard";
import { get, remove, update } from "@/lib/data/repo";
import { isResource } from "@/lib/data/schemas";
import { apiError, handle } from "@/lib/http";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  if (!(await isAdminRequest())) return { error: apiError(401, "unauthorized", "Silakan login.") };
  const { resource, id } = await ctx.params;
  if (!isResource(resource)) return { error: apiError(404, "not_found", "Resource tidak dikenal.") };
  return { resource, id };
}

export async function GET(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const r = await resolve(ctx);
    if ("error" in r) return r.error!;
    const row = await get(r.resource, r.id);
    return row ? NextResponse.json({ data: row }) : apiError(404, "not_found", "Data tidak ditemukan.");
  });
}

export async function PATCH(req: Request, ctx: Ctx) {
  return handle(async () => {
    const r = await resolve(ctx);
    if ("error" in r) return r.error!;
    const row = await update(r.resource, r.id, await req.json());
    if (!row) return apiError(404, "not_found", "Data tidak ditemukan.");
    revalidatePath("/", "layout");
    return NextResponse.json({ data: row });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const r = await resolve(ctx);
    if ("error" in r) return r.error!;
    if (!(await remove(r.resource, r.id))) return apiError(404, "not_found", "Data tidak ditemukan.");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  });
}
