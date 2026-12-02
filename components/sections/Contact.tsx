"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, ImagePlus, Loader2, MessageCircle, Send, User } from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import { socialLinks } from "@/components/layout/SocialDock";
import { Magnet } from "@/components/reactbits/Magnet";
import { Picture } from "@/components/ui/Picture";
import { reveal } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/data/schemas";
import type { SiteContent } from "@/lib/data/repo";

type Status = { kind: "idle" | "loading" | "ok" | "error"; message?: string; fields?: Record<string, string> };

const inputCls =
  "w-full rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm text-fg placeholder:text-fg-3 outline-none transition focus:border-ember focus:shadow-[0_0_0_3px_rgb(255_138_61/0.18)]";

async function submit(url: string, body: BodyInit, json: boolean): Promise<Status> {
  try {
    const res = await fetch(url, { method: "POST", body, headers: json ? { "Content-Type": "application/json" } : undefined });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { kind: "ok" };
    return { kind: "error", message: data?.error?.message ?? "Gagal mengirim.", fields: data?.error?.fields };
  } catch {
    return { kind: "error", message: "Koneksi gagal. Coba lagi." };
  }
}

function FieldError({ status, name }: { status: Status; name: string }) {
  const msg = status.fields?.[name];
  return msg ? <p className="mt-1 text-xs text-crimson">{msg}</p> : null;
}

function MessageForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setStatus({ kind: "loading" });
        const fd = Object.fromEntries(new FormData(form));
        const r = await submit("/api/contact", JSON.stringify(fd), true);
        setStatus(r.kind === "ok" ? { kind: "ok", message: "Pesan terkirim. Terima kasih!" } : r);
        if (r.kind === "ok") form.reset();
      }}
    >
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div>
        <label htmlFor="c-name" className="mono-label mb-1.5 block text-fg-3">Nama</label>
        <input id="c-name" name="name" required minLength={2} maxLength={80} placeholder="Nama kamu" className={inputCls} />
        <FieldError status={status} name="name" />
      </div>
      <div>
        <label htmlFor="c-email" className="mono-label mb-1.5 block text-fg-3">Email</label>
        <input id="c-email" name="email" type="email" required placeholder="email@kamu.com" className={inputCls} />
        <FieldError status={status} name="email" />
      </div>
      <div>
        <label htmlFor="c-body" className="mono-label mb-1.5 block text-fg-3">Pesan</label>
        <textarea id="c-body" name="body" required minLength={5} maxLength={3000} rows={5} placeholder="Ceritakan kebutuhanmu…" className={cn(inputCls, "resize-y")} />
        <FieldError status={status} name="body" />
      </div>
      <button disabled={status.kind === "loading"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[image:var(--grad-ember)] px-6 py-3 text-sm font-semibold text-[#170c05] shadow-[var(--glow-ember)] transition-opacity disabled:opacity-60">
        {status.kind === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Kirim Pesan
      </button>
      <p aria-live="polite" className={cn("text-sm", status.kind === "ok" ? "text-[#5bd69a]" : "text-crimson")}>
        {status.kind === "ok" || status.kind === "error" ? status.message : ""}
      </p>
    </form>
  );
}

function Guestbook({ comments }: { comments: SiteContent["comments"] }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex h-full flex-col gap-5">
      <form
        className="glass space-y-4 rounded-3xl p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          setStatus({ kind: "loading" });
          const r = await submit("/api/comments", new FormData(form), false);
          setStatus(r.kind === "ok" ? { kind: "ok", message: "Terima kasih! Komentarmu akan tampil setelah dimoderasi." } : r);
          if (r.kind === "ok") { form.reset(); setFileName(""); }
        }}
      >
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><MessageCircle className="size-5 text-ember" /> Tinggalkan Komentar</h3>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <div>
          <label htmlFor="g-name" className="mono-label mb-1.5 block text-fg-3">Nama</label>
          <input id="g-name" name="name" required minLength={2} maxLength={60} placeholder="Nama kamu" className={inputCls} />
          <FieldError status={status} name="name" />
        </div>
        <div>
          <label htmlFor="g-body" className="mono-label mb-1.5 block text-fg-3">Komentar</label>
          <textarea id="g-body" name="body" required minLength={2} maxLength={600} rows={3} placeholder="Tulis komentar kamu di sini…" className={cn(inputCls, "resize-y")} />
          <FieldError status={status} name="body" />
        </div>
        <div>
          <span className="mono-label mb-1.5 block text-fg-3">Foto profil (opsional)</span>
          <button type="button" onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong px-4 py-3 text-sm text-fg-2 transition-colors hover:border-ember hover:text-fg">
            <ImagePlus className="size-4" /> {fileName || "Pilih foto (maks 2MB)"}
          </button>
          <input ref={fileRef} type="file" name="avatar" accept="image/jpeg,image/png,image/webp" className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
          <FieldError status={status} name="avatar" />
        </div>
        <button disabled={status.kind === "loading"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ember/60 px-6 py-3 text-sm font-semibold text-ember transition-colors hover:bg-ember hover:text-[#170c05] disabled:opacity-60">
          {status.kind === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Kirim Komentar
        </button>
        <p aria-live="polite" className={cn("text-sm", status.kind === "ok" ? "text-[#5bd69a]" : "text-crimson")}>
          {status.kind === "ok" || status.kind === "error" ? status.message : ""}
        </p>
      </form>

      <div className="glass flex min-h-0 flex-1 flex-col rounded-3xl p-6">
        <h3 className="font-display text-lg font-bold">Komentar <span className="text-ember">({comments.length})</span></h3>
        {comments.length ? (
          <ul data-lenis-prevent className="mt-4 max-h-[360px] space-y-4 overflow-y-auto pr-2">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-3">
                {c.avatarUrl ? (
                  <Picture src={c.avatarUrl} alt="" className="size-9 shrink-0 overflow-hidden rounded-full" imgClassName="size-9 object-cover" />
                ) : (
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-fg-3"><User className="size-4" /></span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-semibold">{c.name}</p>
                    <time className="shrink-0 font-mono text-[10px] text-fg-3" dateTime={c.createdAt}>
                      {new Date(c.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </time>
                  </div>
                  <p className="mt-0.5 break-words text-sm text-fg-2">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-sm text-fg-3">Belum ada komentar. Jadilah yang pertama!</p>}
      </div>
    </div>
  );
}

export function Contact({ profile, comments }: { profile: Profile; comments: SiteContent["comments"] }) {
  return (
    <section id="contact" className="relative py-[clamp(5rem,10vw,8rem)]">
      <div className="container-x">
        <SectionHeading index="07" eyebrow="contact" title="Let's build something." />
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col gap-6">
            <motion.div {...reveal} className="glass rounded-3xl p-6">
              <p className="mb-5 text-sm text-fg-2">Punya project, butuh bantuan IT, atau sekadar ingin menyapa? Kirim pesan aja ya.</p>
              <MessageForm />
            </motion.div>
            <motion.div {...reveal} className="glass rounded-3xl p-6">
              <h3 className="font-display text-xl font-bold">Find Me</h3>
              <ul className="mt-4 divide-y divide-line">
                {socialLinks(profile.socials).map(({ label, href, icon: Icon, handle }) => (
                  <li key={label}>
                    <Magnet strength={0.15} className="w-full">
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                        className="group flex items-center gap-4 py-3">
                        <span className="grid size-10 place-items-center rounded-xl border border-line bg-surface-2 text-fg-2 transition-colors group-hover:border-ember group-hover:text-ember">
                          <Icon className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{label}</span>
                          <span className="block truncate font-mono text-[11px] text-fg-3">{handle}</span>
                        </span>
                        <ArrowUpRight className="size-4 text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember" />
                      </a>
                    </Magnet>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
          <motion.div {...reveal}><Guestbook comments={comments} /></motion.div>
        </div>
      </div>
    </section>
  );
}
