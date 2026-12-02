import { z } from "zod";

// Pesan validasi dalam Bahasa Indonesia (tampil di form publik & dashboard).
z.config(z.locales.id());

const id = z.string().min(1);
const status = z.enum(["draft", "published"]).default("draft");
const order = z.coerce.number().int().default(0);
const url = z.string().trim().max(500);
const optUrl = url.optional().or(z.literal("")).transform((v) => v || undefined);
const stringList = z
  .union([z.array(z.string()), z.string()])
  .transform((v) => (Array.isArray(v) ? v : v.split(/\r?\n|,/)).map((s) => s.trim()).filter(Boolean))
  .default([]);

export const ProfileSchema = z.object({
  id: z.literal("profile").default("profile"),
  fullName: z.string().trim().min(2).max(120),
  nickname: z.string().trim().min(1).max(40),
  headline: z.string().trim().max(200),
  roles: stringList,
  bio: z.string().trim().max(2000),
  location: z.string().trim().max(120).default(""),
  avatarUrl: url,
  avatarAltUrl: optUrl,
  resumeUrl: optUrl,
  availability: z.enum(["open", "busy"]).default("open"),
  socials: z.object({
    instagram: url,
    tiktok: url,
    whatsapp: z.string().trim().regex(/^\d{8,15}$/, "Nomor WA: angka saja, format 62xxxx"),
    linkedin: url,
    email: z.string().trim().email(),
    github: optUrl,
  }),
  updatedAt: z.string().optional(),
});

export const EducationSchema = z.object({
  id: id.optional(),
  institution: z.string().trim().min(2).max(160),
  program: z.string().trim().max(160),
  level: z.string().trim().max(60).default(""),
  startYear: z.coerce.number().int().min(1990).max(2100),
  endYear: z.coerce.number().int().min(1990).max(2100).nullable().optional()
    .or(z.literal("").transform(() => null)),
  note: z.string().trim().max(200).optional(),
  order,
  status,
});

export const ExperienceSchema = z.object({
  id: id.optional(),
  role: z.enum(["frontend", "it-support", "network"]),
  title: z.string().trim().min(2).max(160),
  organization: z.string().trim().min(1).max(160),
  location: z.string().trim().max(120).default(""),
  type: z.string().trim().max(60).default(""),
  startDate: z.string().trim().regex(/^\d{4}(-\d{2})?$/, "Format YYYY atau YYYY-MM"),
  endDate: z.string().trim().regex(/^\d{4}(-\d{2})?$/).nullable().optional()
    .or(z.literal("").transform(() => null)),
  highlights: stringList,
  tools: stringList,
  order,
  status,
});

export const ProjectSchema = z.object({
  id: id.optional(),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Huruf kecil, angka, dan tanda hubung").max(80),
  title: z.string().trim().min(2).max(120),
  category: z.enum(["web", "it-system", "networking"]),
  summary: z.string().trim().max(300),
  description: z.string().trim().max(4000).default(""),
  coverUrl: optUrl,
  gallery: stringList,
  stack: stringList,
  liveUrl: optUrl,
  repoUrl: optUrl,
  featured: z.coerce.boolean().default(false),
  order,
  status,
});

export const AchievementSchema = z.object({
  id: id.optional(),
  kind: z.enum(["certificate", "award"]),
  title: z.string().trim().min(2).max(160),
  issuer: z.string().trim().max(160),
  year: z.coerce.number().int().min(1990).max(2100),
  imageUrl: optUrl,
  credentialUrl: optUrl,
  order,
  status,
});

export const SkillSchema = z.object({
  id: id.optional(),
  name: z.string().trim().min(1).max(60),
  category: z.enum(["frontend", "it-support", "networking", "tools"]),
  level: z.coerce.number().int().min(1).max(5),
  showInMarquee: z.coerce.boolean().default(true),
  order,
  status: status.default("published"),
});

export const GallerySchema = z.object({
  id: id.optional(),
  imageUrl: url.min(1),
  caption: z.string().trim().max(160).optional(),
  order,
  status,
});

export const MessageSchema = z.object({
  id: id.optional(),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  body: z.string().trim().min(5).max(3000),
  status: z.enum(["unread", "read", "archived"]).default("unread"),
  createdAt: z.string().optional(),
  ipHash: z.string().optional(),
});

export const CommentSchema = z.object({
  id: id.optional(),
  name: z.string().trim().min(2).max(60),
  body: z.string().trim().min(2).max(600),
  avatarUrl: optUrl,
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  createdAt: z.string().optional(),
  ipHash: z.string().optional(),
});

export type Profile = z.output<typeof ProfileSchema>;
export type Education = z.output<typeof EducationSchema> & { id: string };
export type Experience = z.output<typeof ExperienceSchema> & { id: string };
export type Project = z.output<typeof ProjectSchema> & { id: string };
export type Achievement = z.output<typeof AchievementSchema> & { id: string };
export type Skill = z.output<typeof SkillSchema> & { id: string };
export type GalleryItem = z.output<typeof GallerySchema> & { id: string };
export type Message = z.output<typeof MessageSchema> & { id: string; createdAt: string };
export type Comment = z.output<typeof CommentSchema> & { id: string; createdAt: string };

/** Koleksi yang bisa di-CRUD lewat /api/admin/:resource */
export const RESOURCES = {
  education: EducationSchema,
  experiences: ExperienceSchema,
  projects: ProjectSchema,
  achievements: AchievementSchema,
  skills: SkillSchema,
  gallery: GallerySchema,
  messages: MessageSchema,
  comments: CommentSchema,
} as const;
export type ResourceName = keyof typeof RESOURCES;
export const isResource = (v: string): v is ResourceName => v in RESOURCES;
