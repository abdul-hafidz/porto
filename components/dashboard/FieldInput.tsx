"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import type { Field } from "@/lib/dashboard/fields";
import { pictureUrl } from "@/components/ui/Picture";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-fg placeholder:text-fg-3 outline-none transition focus:border-ember focus:shadow-[0_0_0_3px_rgb(255_138_61/0.15)]";

export async function uploadFile(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message ?? "Upload gagal");
  return data.url as string;
}

export function ImageField({ value, onChange, accept = "image/jpeg,image/png,image/webp,image/avif" }: { value?: string; onChange: (v: string) => void; accept?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isPdf = accept.includes("pdf");
  return (
    <div className="space-y-2">
      {value && !isPdf && (
        <div className="relative w-fit">
          <img src={pictureUrl(value, 480)} alt="" className="h-28 rounded-lg border border-line object-cover" />
          <button type="button" onClick={() => onChange("")} aria-label="Hapus gambar"
            className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-crimson text-[#170c05]"><X className="size-3.5" /></button>
        </div>
      )}
      <div className="flex gap-2">
        <input className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="URL atau unggah file →" />
        <label className={cn("inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-3 text-sm text-fg-2 hover:border-ember hover:text-fg", busy && "pointer-events-none opacity-60")}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Unggah
          <input type="file" accept={accept} className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true); setErr("");
            try { onChange(await uploadFile(f)); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); e.target.value = ""; }
          }} />
        </label>
      </div>
      {err && <p className="text-xs text-crimson">{err}</p>}
    </div>
  );
}

export function FieldInput({ field, value, onChange, error }: { field: Field; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const id = `f-${field.name}`;
  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = <textarea id={id} rows={4} className={cn(inputCls, "resize-y")} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} required={field.required} />;
      break;
    case "list":
      control = <textarea id={id} rows={3} className={cn(inputCls, "resize-y font-mono text-xs")}
        value={Array.isArray(value) ? value.join("\n") : String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "select":
      control = (
        <select id={id} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} required={field.required}>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    case "boolean":
      control = (
        <button type="button" role="switch" aria-checked={Boolean(value)} id={id} onClick={() => onChange(!value)}
          className={cn("relative h-6 w-11 rounded-full border transition-colors", value ? "border-ember bg-ember" : "border-line-strong bg-surface-2")}>
          <span className={cn("absolute top-0.5 size-[18px] rounded-full bg-fg transition-transform", value ? "translate-x-[22px]" : "translate-x-0.5")} />
        </button>
      );
      break;
    case "image":
      control = <ImageField value={value as string | undefined} onChange={onChange} accept={field.accept} />;
      break;
    default:
      control = (
        <input id={id} type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"} className={inputCls}
          value={value === null || value === undefined ? "" : String(value)} onChange={(e) => onChange(e.target.value)}
          required={field.required} placeholder={"placeholder" in field ? field.placeholder : undefined} />
      );
  }
  return (
    <div className={field.type === "boolean" ? "flex items-center justify-between gap-4" : "space-y-1.5"}>
      <label htmlFor={id} className="block text-sm font-medium text-fg-2">
        {field.label}{"required" in field && field.required && <span className="text-ember"> *</span>}
      </label>
      {control}
      {"hint" in field && field.hint && <p className="text-xs text-fg-3">{field.hint}</p>}
      {error && <p className="text-xs text-crimson">{error}</p>}
    </div>
  );
}
