import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminRequest } from "@/lib/auth/guard";
import { create, getProfile, list, saveProfile } from "@/lib/data/repo";
import { isResource } from "@/lib/data/schemas";
import { apiError, handle } from "@/lib/http";

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    if (!(await isAdminRequest())) return apiError(401, "unauthorized", "Silakan login.");
    const { resource } = await params;
    if (resource === "profile") return NextResponse.json({ data: await getProfile() });
    if (!isResource(resource)) return apiError(404, "not_found", "Resource tidak dikenal.");
    return NextResponse.json({ data: await list(resource) });
  });
}

export async function POST(req: Request, { params }: Ctx) {
  return handle(async () => {
    if (!(await isAdminRequest())) return apiError(401, "unauthorized", "Silakan login.");
    const { resource } = await params;
    if (!isResource(resource)) return apiError(404, "not_found", "Resource tidak dikenal.");
    const row = await create(resource, await req.json());
    revalidatePath("/", "layout");
    return NextResponse.json({ data: row }, { status: 201 });
  });
}

/** Profile adalah singleton: PATCH /api/admin/profile */
export async function PATCH(req: Request, { params }: Ctx) {
  return handle(async () => {
    if (!(await isAdminRequest())) return apiError(401, "unauthorized", "Silakan login.");
    const { resource } = await params;
    if (resource !== "profile") return apiError(405, "method_not_allowed", "Gunakan /api/admin/:resource/:id.");
    const data = await saveProfile(await req.json());
    revalidatePath("/", "layout");
    return NextResponse.json({ data });
  });
}
