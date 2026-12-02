import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/** Satu record = objek dengan id string. Profile disimpan sebagai koleksi berisi 1 item (id "profile"). */
export type Row = { id: string } & Record<string, unknown>;

export interface Driver {
  readAll(collection: string): Promise<Row[]>;
  writeAll(collection: string, rows: Row[]): Promise<void>;
  saveFile(name: string, data: Buffer, contentType: string): Promise<string>;
}

/* ---------------- JSON driver (lokal / VPS) ---------------- */
const DATA_DIR = path.join(process.cwd(), "data");
const STORE = path.join(DATA_DIR, "store");
const SEED = path.join(DATA_DIR, "seed");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

// Antrean per file: penulisan berurutan, tidak saling menimpa.
const queues = new Map<string, Promise<unknown>>();
function enqueue<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) ?? Promise.resolve();
  const next = prev.then(task, task);
  queues.set(key, next.catch(() => undefined));
  return next;
}

const jsonDriver: Driver = {
  async readAll(collection) {
    const file = path.join(STORE, `${collection}.json`);
    try {
      return JSON.parse(await fs.readFile(file, "utf8")) as Row[];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      // Belum ada store → mulai dari seed.
      try {
        const seed = JSON.parse(await fs.readFile(path.join(SEED, `${collection}.json`), "utf8")) as Row[];
        await this.writeAll(collection, seed);
        return seed;
      } catch {
        return [];
      }
    }
  },
  writeAll(collection, rows) {
    const file = path.join(STORE, `${collection}.json`);
    return enqueue(file, async () => {
      await fs.mkdir(STORE, { recursive: true });
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(rows, null, 2), "utf8");
      await fs.rename(tmp, file); // atomik
    });
  },
  async saveFile(name, data) {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), data);
    return `/media/${name}`;
  },
};

/* ---------------- Supabase driver (produksi serverless) ----------------
 * Tabel: portfolio_<collection>(id text primary key, data jsonb not null, updated_at timestamptz)
 * Storage bucket publik: "media". Lihat supabase/migrations/0001_init.sql
 */
function supabaseDriver(): Driver {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi untuk DATA_DRIVER=supabase");
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const table = (c: string) => `${base}/rest/v1/portfolio_${c.replace(/[^a-z_]/g, "")}`;

  return {
    async readAll(collection) {
      const res = await fetch(`${table(collection)}?select=data&order=updated_at.asc`, { headers, cache: "no-store" });
      if (!res.ok) throw new Error(`Supabase read ${collection}: ${res.status}`);
      return ((await res.json()) as { data: Row }[]).map((r) => r.data);
    },
    async writeAll(collection, rows) {
      // Ganti seluruh koleksi: hapus id yang tidak ada lagi, upsert sisanya.
      const ids = rows.map((r) => `"${r.id.replace(/"/g, "")}"`).join(",");
      const del = await fetch(`${table(collection)}?id=not.in.(${ids || '""'})`, { method: "DELETE", headers });
      if (!del.ok) throw new Error(`Supabase delete ${collection}: ${del.status}`);
      if (!rows.length) return;
      const now = new Date().toISOString();
      const up = await fetch(table(collection), {
        method: "POST",
        headers: { ...headers, Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(rows.map((r) => ({ id: r.id, data: r, updated_at: now }))),
      });
      if (!up.ok) throw new Error(`Supabase upsert ${collection}: ${up.status}`);
    },
    async saveFile(name, data, contentType) {
      const res = await fetch(`${base}/storage/v1/object/media/${name}`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": contentType, "x-upsert": "true" },
        body: new Uint8Array(data),
      });
      if (!res.ok) throw new Error(`Supabase upload: ${res.status}`);
      return `${base}/storage/v1/object/public/media/${name}`;
    },
  };
}

let cached: Driver | null = null;
export function driver(): Driver {
  if (!cached) cached = process.env.DATA_DRIVER === "supabase" ? supabaseDriver() : jsonDriver;
  return cached;
}
