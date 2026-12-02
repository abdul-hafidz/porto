"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Check, Mail, MailOpen, Reply, Trash2, X } from "lucide-react";
import { useToast } from "./Toast";
import { cn } from "@/lib/utils";

type Msg = { id: string; name: string; email: string; body: string; status: "unread" | "read" | "archived"; createdAt: string };
type Cmt = { id: string; name: string; body: string; avatarUrl?: string; status: "pending" | "approved" | "rejected"; createdAt: string };

const fmt = (d: string) => new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

function useMutate(resource: string) {
  const router = useRouter();
  const toast = useToast();
  return async (id: string, method: "PATCH" | "DELETE", body?: object, msg = "Tersimpan") => {
    const res = await fetch(`/api/admin/${resource}/${id}`, {
      method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) { toast(msg); router.refresh(); } else toast("Gagal memproses", "error");
  };
}

export function InboxManager({ messages }: { messages: Msg[] }) {
  const [filter, setFilter] = useState<"inbox" | "archived">("inbox");
  const [open, setOpen] = useState<Msg | null>(null);
  const mutate = useMutate("messages");
  const list = [...messages].filter((m) => (filter === "archived" ? m.status === "archived" : m.status !== "archived"))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(280px,420px)_1fr]">
      <div className="rounded-2xl border border-line bg-surface-1">
        <div className="flex gap-1 border-b border-line p-2">
          {(["inbox", "archived"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-lg px-3 py-1.5 text-sm", filter === f ? "bg-surface-2 text-fg" : "text-fg-3 hover:text-fg")}>
              {f === "inbox" ? "Inbox" : "Arsip"}
            </button>
          ))}
        </div>
        <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
          {list.map((m) => (
            <li key={m.id}>
              <button onClick={() => { setOpen(m); if (m.status === "unread") mutate(m.id, "PATCH", { status: "read" }, "Ditandai dibaca"); }}
                className={cn("flex w-full gap-3 px-4 py-3 text-left hover:bg-surface-2", open?.id === m.id && "bg-surface-2")}>
                {m.status === "unread" ? <Mail className="mt-0.5 size-4 shrink-0 text-ember" /> : <MailOpen className="mt-0.5 size-4 shrink-0 text-fg-3" />}
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-sm", m.status === "unread" ? "font-bold" : "text-fg-2")}>{m.name}</span>
                  <span className="block truncate text-xs text-fg-3">{m.body}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-fg-3">{new Date(m.createdAt).toLocaleDateString("id-ID")}</span>
              </button>
            </li>
          ))}
          {!list.length && <li className="px-4 py-12 text-center text-sm text-fg-3">Tidak ada pesan.</li>}
        </ul>
      </div>
      <div className="rounded-2xl border border-line bg-surface-1 p-6">
        {open ? (
          <article>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold">{open.name}</h2>
                <a href={`mailto:${open.email}`} className="text-sm text-ember">{open.email}</a>
                <p className="mt-1 font-mono text-xs text-fg-3">{fmt(open.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${open.email}?subject=${encodeURIComponent("Re: Pesan dari portofolio")}`} className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-3 py-2 text-sm font-semibold text-[#170c05]"><Reply className="size-4" /> Balas</a>
                <button onClick={() => mutate(open.id, "PATCH", { status: open.status === "archived" ? "read" : "archived" }, "Status diperbarui")} className="rounded-lg border border-line-strong p-2 text-fg-2 hover:text-fg" aria-label="Arsipkan"><Archive className="size-4" /></button>
                <button onClick={() => { if (confirm("Hapus pesan ini?")) { mutate(open.id, "DELETE", undefined, "Pesan dihapus"); setOpen(null); } }} className="rounded-lg border border-line-strong p-2 text-fg-2 hover:text-crimson" aria-label="Hapus"><Trash2 className="size-4" /></button>
              </div>
            </div>
            <p className="mt-6 whitespace-pre-wrap text-fg-2">{open.body}</p>
          </article>
        ) : <p className="py-20 text-center text-sm text-fg-3">Pilih pesan untuk membaca.</p>}
      </div>
    </div>
  );
}

export function CommentsManager({ comments }: { comments: Cmt[] }) {
  const [filter, setFilter] = useState<Cmt["status"]>("pending");
  const mutate = useMutate("comments");
  const list = comments.filter((c) => c.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div>
      <div className="mb-5 flex gap-1">
        {(["pending", "approved", "rejected"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-lg px-3 py-1.5 text-sm capitalize", filter === f ? "bg-surface-2 text-fg" : "text-fg-3 hover:text-fg")}>
            {f} ({comments.filter((c) => c.status === f).length})
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        {list.map((c) => (
          <li key={c.id} className="flex flex-wrap items-start gap-4 rounded-2xl border border-line bg-surface-1 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.avatarUrl ? <img src={c.avatarUrl} alt="" className="size-10 rounded-full object-cover" /> : <span className="size-10 rounded-full bg-surface-2" />}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{c.name} <span className="ml-2 font-mono text-[10px] font-normal text-fg-3">{fmt(c.createdAt)}</span></p>
              <p className="mt-1 break-words text-sm text-fg-2">{c.body}</p>
            </div>
            <div className="flex gap-2">
              {c.status !== "approved" && <button onClick={() => mutate(c.id, "PATCH", { status: "approved" }, "Komentar ditampilkan")} className="inline-flex items-center gap-1 rounded-lg bg-[#5bd69a]/15 px-3 py-1.5 text-sm text-[#5bd69a]"><Check className="size-4" /> Approve</button>}
              {c.status !== "rejected" && <button onClick={() => mutate(c.id, "PATCH", { status: "rejected" }, "Komentar ditolak")} className="inline-flex items-center gap-1 rounded-lg bg-solar/10 px-3 py-1.5 text-sm text-solar"><X className="size-4" /> Tolak</button>}
              <button onClick={() => confirm("Hapus komentar?") && mutate(c.id, "DELETE", undefined, "Komentar dihapus")} className="rounded-lg p-2 text-fg-3 hover:text-crimson" aria-label="Hapus"><Trash2 className="size-4" /></button>
            </div>
          </li>
        ))}
        {!list.length && <li className="rounded-2xl border border-dashed border-line-strong py-12 text-center text-sm text-fg-3">Tidak ada komentar.</li>}
      </ul>
    </div>
  );
}
