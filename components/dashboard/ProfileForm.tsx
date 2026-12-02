"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { FieldInput, ImageField } from "./FieldInput";
import { useToast } from "./Toast";
import type { Field } from "@/lib/dashboard/fields";
import type { Profile } from "@/lib/data/schemas";

const MAIN: Field[] = [
  { name: "fullName", label: "Nama lengkap", type: "text", required: true },
  { name: "nickname", label: "Nama panggilan", type: "text", required: true },
  { name: "headline", label: "Headline", type: "text" },
  { name: "roles", label: "Role (ditampilkan bergiliran)", type: "list", hint: "Satu role per baris" },
  { name: "bio", label: "Bio", type: "textarea" },
  { name: "location", label: "Lokasi", type: "text" },
  { name: "availability", label: "Ketersediaan", type: "select", options: [{ value: "open", label: "Terbuka untuk project" }, { value: "busy", label: "Sedang sibuk" }] },
];

const SOCIAL: { key: keyof Profile["socials"]; label: string; hint?: string }[] = [
  { key: "whatsapp", label: "WhatsApp", hint: "Format internasional tanpa +, mis. 6287735607522" },
  { key: "email", label: "Email" },
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "instagram", label: "Instagram URL" },
  { key: "tiktok", label: "TikTok URL" },
  { key: "github", label: "GitHub URL", hint: "Repo publik otomatis tampil di section GitHub (diperbarui tiap jam)" },
];

export function ProfileForm({ profile }: { profile: Profile }) {
  const [p, setP] = useState<Profile>(profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setErrors(data?.error?.fields ?? {}); toast(data?.error?.message ?? "Gagal menyimpan", "error"); return; }
    setErrors({});
    toast("Profil disimpan");
    router.refresh();
  }

  const card = "rounded-2xl border border-line bg-surface-1 p-6";
  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
      <div className={`${card} space-y-5`}>
        <h2 className="font-display text-lg font-bold">Identitas</h2>
        {MAIN.map((f) => (
          <FieldInput key={f.name} field={f} value={p[f.name as keyof Profile]} error={errors[f.name]}
            onChange={(v) => setP((x) => ({ ...x, [f.name]: v }))} />
        ))}
      </div>
      <div className="space-y-6">
        <div className={`${card} space-y-5`}>
          <h2 className="font-display text-lg font-bold">Foto & Dokumen</h2>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-fg-2">Foto profil (About)</p>
            <ImageField value={p.avatarUrl} onChange={(v) => setP((x) => ({ ...x, avatarUrl: v }))} />
            <p className="text-xs text-fg-3">Disarankan potret 9:16 berlatar transparan (PNG/WebP).</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-fg-2">Gambar hover (Asta)</p>
            <ImageField value={p.avatarAltUrl} onChange={(v) => setP((x) => ({ ...x, avatarAltUrl: v || undefined }))} />
            <p className="text-xs text-fg-3">
              Muncul mengikuti jejak kursor di foto About. Gunakan rasio & posisi kepala yang sama dengan foto profil.
              Kosongkan untuk memakai efek &quot;anti-magic&quot; bawaan.
            </p>
            {errors.avatarAltUrl && <p className="text-xs text-crimson">{errors.avatarAltUrl}</p>}
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-fg-2">CV (PDF)</p>
            <ImageField value={p.resumeUrl} accept="application/pdf" onChange={(v) => setP((x) => ({ ...x, resumeUrl: v || undefined }))} />
          </div>
        </div>
        <div className={`${card} space-y-5`}>
          <h2 className="font-display text-lg font-bold">Kontak & Sosial</h2>
          {SOCIAL.map((s) => (
            <FieldInput key={s.key} field={{ name: s.key, label: s.label, type: "text", required: s.key !== "github", hint: s.hint }}
              value={p.socials[s.key] ?? ""} error={errors[`socials.${s.key}`]}
              onChange={(v) => setP((x) => ({ ...x, socials: { ...x.socials, [s.key]: String(v) } }))} />
          ))}
        </div>
        <button disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-5 py-3 text-sm font-semibold text-[#170c05] disabled:opacity-60">
          {saving && <Loader2 className="size-4 animate-spin" />} Simpan profil
        </button>
      </div>
    </form>
  );
}
