"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { FieldInput } from "./FieldInput";
import { useToast } from "./Toast";
import { RESOURCE_CONFIG } from "@/lib/dashboard/fields";
import { cn } from "@/lib/utils";

type Row = { id: string } & Record<string, unknown>;

function Cell({ v }: { v: unknown }) {
  if (v === "published" || v === "approved") return <span className="rounded-full bg-[#5bd69a]/15 px-2 py-0.5 text-xs text-[#5bd69a]">{String(v)}</span>;
  if (v === "draft" || v === "pending") return <span className="rounded-full bg-solar/15 px-2 py-0.5 text-xs text-solar">{String(v)}</span>;
  if (typeof v === "boolean") return <span className={v ? "text-ember" : "text-fg-3"}>{v ? "Ya" : "—"}</span>;
  return <span className="line-clamp-1">{v === null || v === undefined || v === "" ? "—" : String(v)}</span>;
}

export function ResourceManager({ resource, rows }: { resource: string; rows: Row[] }) {
  const cfg = RESOURCE_CONFIG[resource];
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => rows.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())),
    [rows, q],
  );

  const open = (row: Row | "new") => {
    setEditing(row);
    setErrors({});
    setDraft(row === "new" ? { ...cfg.defaults } : { ...row });
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const isNew = editing === "new";
    const res = await fetch(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${(editing as Row).id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setErrors(data?.error?.fields ?? {});
      toast(data?.error?.message ?? "Gagal menyimpan", "error");
      return;
    }
    toast(isNew ? "Data ditambahkan" : "Perubahan disimpan");
    setEditing(null);
    router.refresh();
  }

  async function del(row: Row) {
    if (!confirm(`Hapus ${cfg.singular} ini? Tindakan tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/admin/${resource}/${row.id}`, { method: "DELETE" });
    if (res.ok) { toast("Data dihapus"); router.refresh(); } else toast("Gagal menghapus", "error");
  }

  async function quickStatus(row: Row) {
    const next = row.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/${resource}/${row.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }),
    });
    if (res.ok) { toast(`Status → ${next}`); router.refresh(); } else toast("Gagal mengubah status", "error");
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari…" aria-label="Cari"
            className="w-full rounded-lg border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm outline-none focus:border-ember" />
        </label>
        <button onClick={() => open("new")} className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-[#170c05]">
          <Plus className="size-4" /> Tambah {cfg.singular}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-1 text-xs uppercase tracking-wider text-fg-3">
            <tr>
              {cfg.columns.map((c) => <th key={c.key} className="px-4 py-3 font-medium">{c.label}</th>)}
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-surface-1/60">
                {cfg.columns.map((c) => (
                  <td key={c.key} className="max-w-[260px] px-4 py-3">
                    {c.key === "status" ? (
                      <button onClick={() => quickStatus(r)} title="Klik untuk ganti status"><Cell v={r[c.key]} /></button>
                    ) : <Cell v={r[c.key]} />}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => open(r)} aria-label="Edit" className="rounded-md p-2 text-fg-2 hover:bg-surface-2 hover:text-fg"><Pencil className="size-4" /></button>
                    <button onClick={() => del(r)} aria-label="Hapus" className="rounded-md p-2 text-fg-2 hover:bg-crimson/10 hover:text-crimson"><Trash2 className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td colSpan={cfg.columns.length + 1} className="px-4 py-12 text-center text-fg-3">Belum ada data.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {editing && (
          <motion.div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditing(null)}>
            <motion.form onSubmit={save} onClick={(e) => e.stopPropagation()}
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full max-w-lg flex-col border-l border-line bg-obsidian">
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <h2 className="font-display text-lg font-bold">{editing === "new" ? "Tambah" : "Edit"} {cfg.singular}</h2>
                <button type="button" onClick={() => setEditing(null)} aria-label="Tutup" className="rounded-md p-2 hover:bg-surface-2"><X className="size-5" /></button>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {cfg.fields.map((f) => (
                  <FieldInput key={f.name} field={f} value={draft[f.name]} error={errors[f.name]}
                    onChange={(v) => setDraft((d) => ({ ...d, [f.name]: v }))} />
                ))}
              </div>
              <div className="flex justify-end gap-3 border-t border-line px-6 py-4">
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-4 py-2 text-sm text-fg-2 hover:bg-surface-2">Batal</button>
                <button disabled={saving} className={cn("inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2 text-sm font-semibold text-[#170c05]", saving && "opacity-60")}>
                  {saving && <Loader2 className="size-4 animate-spin" />} Simpan
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
