import "server-only";
import { randomUUID } from "node:crypto";
import { driver, type Row } from "./driver";
import {
  RESOURCES, ProfileSchema, type ResourceName, type Profile, type Education, type Experience,
  type Project, type Achievement, type Skill, type GalleryItem, type Message, type Comment,
} from "./schemas";

const byOrder = (a: Row, b: Row) => Number(a.order ?? 0) - Number(b.order ?? 0);

export async function list<T = Row>(resource: ResourceName): Promise<T[]> {
  const rows = await driver().readAll(resource);
  return [...rows].sort(byOrder) as T[];
}

export async function get(resource: ResourceName, id: string) {
  return (await driver().readAll(resource)).find((r) => r.id === id) ?? null;
}

export async function create(resource: ResourceName, input: unknown) {
  const parsed = RESOURCES[resource].parse(input) as Record<string, unknown>;
  const rows = await driver().readAll(resource);
  const now = new Date().toISOString();
  const row: Row = { ...parsed, id: randomUUID(), createdAt: (parsed.createdAt as string) ?? now, updatedAt: now };
  await driver().writeAll(resource, [...rows, row]);
  return row;
}

export async function update(resource: ResourceName, id: string, patch: unknown) {
  const rows = await driver().readAll(resource);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  // Validasi objek hasil gabungan, bukan hanya patch.
  const merged = RESOURCES[resource].parse({ ...rows[idx], ...(patch as object) }) as Record<string, unknown>;
  const row: Row = { ...rows[idx], ...merged, id, updatedAt: new Date().toISOString() };
  rows[idx] = row;
  await driver().writeAll(resource, rows);
  return row;
}

export async function remove(resource: ResourceName, id: string) {
  const rows = await driver().readAll(resource);
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await driver().writeAll(resource, next);
  return true;
}

/* ---------- Profile (singleton) ---------- */
export async function getProfile(): Promise<Profile> {
  const rows = await driver().readAll("profile");
  return ProfileSchema.parse(rows[0]);
}

export async function saveProfile(input: unknown): Promise<Profile> {
  const current = await getProfile();
  const next = ProfileSchema.parse({ ...current, ...(input as object), id: "profile" });
  const row = { ...next, updatedAt: new Date().toISOString() };
  await driver().writeAll("profile", [row]);
  return row;
}

/* ---------- Konten halaman publik ---------- */
export type SiteContent = {
  profile: Profile;
  education: Education[];
  experiences: Experience[];
  projects: Project[];
  certificates: Achievement[];
  awards: Achievement[];
  skills: Skill[];
  gallery: GalleryItem[];
  comments: Pick<Comment, "id" | "name" | "body" | "avatarUrl" | "createdAt">[];
  showDrafts: boolean;
};

export async function getSiteContent(): Promise<SiteContent> {
  const showDrafts = process.env.SHOW_DRAFTS === "true";
  const visible = <T extends { status?: string }>(rows: T[]) =>
    rows.filter((r) => r.status === "published" || (showDrafts && r.status === "draft"));

  const [profile, education, experiences, projects, achievements, skills, gallery, comments] = await Promise.all([
    getProfile(),
    list<Education>("education"),
    list<Experience>("experiences"),
    list<Project>("projects"),
    list<Achievement>("achievements"),
    list<Skill>("skills"),
    list<GalleryItem>("gallery"),
    driver().readAll("comments") as Promise<Comment[]>,
  ]);
  const ach = visible(achievements);
  return {
    profile,
    education: visible(education),
    experiences: visible(experiences),
    projects: visible(projects).sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order),
    certificates: ach.filter((a) => a.kind === "certificate"),
    awards: ach.filter((a) => a.kind === "award"),
    skills: visible(skills),
    gallery: visible(gallery),
    comments: comments
      .filter((c) => c.status === "approved")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ id, name, body, avatarUrl, createdAt }) => ({ id, name, body, avatarUrl, createdAt })),
    showDrafts,
  };
}

export type { Message, Comment };
