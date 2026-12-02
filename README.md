# Portofolio Hafidz — Dark Neon (Ember at Dusk)

Next.js 16 · TypeScript · Tailwind v4 · Lenis · Motion. Hero multi-layer sinking parallax + admin dashboard.

## Menjalankan
```bash
npm install
npm run dev          # http://localhost:3000   (dashboard: /dashboard)
npm run build && npm start
```
`.env.local` sudah berisi kredensial admin. Ganti password:
```bash
npm run hash-password -- "passwordBaruMinimal10"
```
Salin hasilnya ke `ADMIN_PASSWORD_HASH`, **escape setiap `$` menjadi `\$`** (loader env Next.js mengekspansi `$`).

## Konten
Semua konten dikelola dari `/dashboard`. Data tersimpan di `data/store/*.json` (dibuat dari `data/seed/` saat pertama dibaca).
Upload tersimpan di `data/uploads/` dan disajikan lewat `/media/*`.
- Item `draft` hanya tampil jika `SHOW_DRAFTS=true` (default di `.env.local` untuk preview). Set `false` saat produksi.
- Gambar hover About (Asta): Dashboard → Profile → "Gambar hover (Asta)".

## Deploy
- **VPS / server Node**: `DATA_DRIVER=json` cukup (pastikan folder `data/` persisten & di-backup).
- **Vercel / serverless**: wajib `DATA_DRIVER=supabase`. Jalankan `supabase/migrations/0001_init.sql`, isi `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`. Rate limit memakai memori per instance.

## Aset
```bash
cd scripts && npm install
.venv/Scripts/python.exe -I cutout_person.py u2net_human_seg   # hanya jika foto L4 berubah (butuh: python -m venv .venv && pip install "rembg[cpu]")
npm run assets                                                  # atau: npm run assets -- hero-l4-character
```
Sumber asli di `assets/images/` tidak pernah ditimpa. Output: `public/images/{hero,profile}/*.{avif,webp}`.

## Dokumen
`PRD.md` (apa) · `StyleGuide.md` (bagaimana, termasuk layer map hero §6) · `Task.md` (status) · `agent.ai` (aturan agent).
