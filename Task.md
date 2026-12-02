# Task.md — Checklist Pengerjaan
Legenda: `- [ ]` belum · `- [x]` selesai & terverifikasi · `- [!]` terblokir (+alasan) · ⛔ GATE = review pemilik.
Aturan pembaruan: lihat `agent.ai` §1 (R3–R4). Terakhir diperbarui: 2026-11-26.

## Fase 0 — Blueprint
- [x] Inspeksi aset `assets/images/` (dimensi, alpha, isi tiap layer)
- [x] `agent.ai`, `PRD.md`, `StyleGuide.md`, `Task.md`
- [x] Revisi v2 mengikuti video referensi (frame diekstrak dengan ffmpeg & dianalisis)
- [x] Spesifikasi brush reveal foto → Asta

## Fase 1 — Setup, Aset, Token
- [x] File lama dipindah ke `legacy/`, video referensi ke `assets/reference/`
- [x] Next.js 16 (App Router, TS strict, ESLint, Tailwind v4), struktur folder sesuai PRD §7
- [x] `.env.example`, `.env.local` (admin + secret acak), `.gitignore`
- [x] Pipeline aset `scripts/process-assets.mjs` (sharp): flood-fill latar putih L2/L3/profil, kantong tertutup, defringe, AVIF+WebP multi-lebar, blur placeholder
- [x] L4 karakter: `scripts/cutout_person.py` (rembg u2net_human_seg; birefnet kehabisan memori) + grading backlit & rim light (`scripts/l4-character.mjs`)
- [x] Fallback hover `profile-antimagic` (duotone dari foto pemilik)
- [x] Verifikasi visual tumpukan L1→L4 vs BackgroundFull
- [x] Font (Syne, Plus Jakarta Sans, JetBrains Mono) + token warna/motion
- [ ] `git init` + commit awal (belum dilakukan — menunggu pemilik)

## Fase 2 — Lenis & Hero Parallax
- [x] LenisProvider + `scrollToId`
- [x] HeroParallax: scene box bersama, L1/L2/judul/L3/L4, fase dolly-in & sinking (StyleGuide §6)
- [x] Mode tablet/mobile/reduced-motion; `will-change` dilepas saat hero keluar viewport
- [x] Screenshot terverifikasi di p = 0, 25, 45, 70, 90% (desktop 1440 & mobile 390)
- [ ] Profiling Performance panel CPU 4× (belum diukur)
- [ ] ⛔ GATE: Pemilik mereview rasa "tenggelam" (angka di StyleGuide §6.2 bisa dituning)

## Fase 3 — Komponen & Section Publik
- [x] React Bits-style: SplitText, BlurText, ShinyText, DecryptedText, ScrollVelocity, Magnet, TiltedCard, SpotlightCard
- [x] PillNav + maskot orisinal, SocialDock, Footer, TopoBackground
- [x] About (judul sticky, intro 3 kolom, BrushReveal, role cards)
- [x] Journey (Education & Experience, highlight item di tengah viewport, filter role)
- [x] Archive folders → buka tab Portfolio
- [x] Transisi kata PORTFOLIO
- [x] Portfolio tabs + carousel + modal project + lightbox sertifikat/award
- [x] Skills marquee + grid
- [x] Gallery collage (drag) — tersembunyi jika kosong
- [x] Contact: form pesan, Find Me, buku tamu + upload avatar + moderasi
- [x] Gambar hover dari pemilik (`assets/images/asta.jpg`) → cutout `isnet-anime` → disejajarkan ke mata foto profil (`scripts/align-alt.mjs`) → `profile-asta`, terpasang di `avatarAltUrl`

### 3.4 Welcome screen & penyempurnaan hover
- [x] Welcome screen "Membuka Grimoire" (desain orisinal): sigil terisi sesuai loading nyata → klik/Enter → sampul terbuka + ledakan cahaya → retakan anti-magic + nama → layar terbelah. Sekali per sesi, tombol Lewati, Esc, reduced-motion.
- [x] Hero menunggu intro selesai (`lib/intro.ts`) sebelum animasi masuk
- [x] Hover Asta: diselaraskan ulang dengan grid (mata 755/905, mulut 985), skala 3.2, opacity 85%, tint crimson + scanline tipis, kuas r 95px, foto About 460px
- [x] Cache-busting `public/images/manifest.json` (?v=hash); header `/images` tidak lagi immutable

### 3.5 GitHub
- [x] `socials.github` (opsional) di schema, seed, dashboard Profile, Find Me, dock, JSON-LD
- [x] Section "Live dari GitHub" (`lib/github.ts`): profil + 6 repo non-fork terbaru via API publik, cache 1 jam, hilang otomatis bila API gagal

## Fase 4 — Dashboard & Data
- [x] Zod schema (pesan error Bahasa Indonesia) + repository JSON (atomik, antrean) + driver Supabase (REST) + migrasi SQL
- [x] Auth: bcrypt + JWT cookie httpOnly, rate limit login, `proxy.ts` + cek ulang di handler
- [x] API: contact, comments, admin CRUD, upload (gambar/PDF, cek magic bytes), `/media/*`
- [x] Dashboard: login, overview, Profile & Social (foto, gambar Asta, CV), Education, Experience, Projects, Achievements, Skills, Gallery, Inbox, Comments
- [x] Uji E2E 22 skenario lolos (401/redirect tanpa login, validasi 422, CRUD, revalidasi publik, moderasi komentar)
- [ ] ⛔ GATE: Pemilik mengisi konten asli & publish

## Fase 5 — Polishing & Verifikasi
- [x] `tsc`, `eslint`, `next build` bersih
- [x] Metadata, OG image, JSON-LD Person, favicon, dashboard `noindex`
- [ ] sitemap.xml & robots.txt (butuh domain final)
- [ ] Lighthouse & uji perangkat nyata
- [ ] ⛔ GATE: Review akhir pemilik

## Decision Log
| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-11-26 | Next.js App Router + Framer Motion saja | Butuh API routes; satu engine animasi |
| 2026-11-26 | Hapus latar putih dengan flood-fill dari tepi | Highlight tengkorak RGB 243,235,232 akan ikut terhapus bila threshold global |
| 2026-11-26 | Struktur halaman mengikuti video referensi, tema tetap Dark Ember (tidak berganti terang) | Permintaan pemilik + konsistensi dengan hero |
| 2026-11-26 | L4 di atas L3 | Kaki karakter di BackgroundFull berdiri di depan tanah L3 |
| 2026-11-26 | Pohon L3 scale ×2 saat dolly-in | Judul tertutup pohon pada scale 1.32; meniru "jungle zoom" referensi |
| 2026-11-26 | Semua layer hero pada kanvas 2752×1536 yang sama | Alignment identik tanpa kalkulasi posisi per layer |
| 2026-11-26 | Upload disajikan lewat `/media/[file]` | Next.js hanya menyajikan `/public` yang ada saat build |
| 2026-11-26 | `SHOW_DRAFTS=true` di `.env.local` | Agar pemilik bisa melihat layout dengan konten contoh; set false saat produksi |
| 2026-11-26 | Maskot navbar orisinal (roh bara) | Tidak meniru maskot referensi |

## Backlog / Usulan
- Notifikasi email pesan masuk (Resend) · Versi bahasa Inggris · Halaman `/projects/[slug]` · Reorder drag-and-drop di dashboard
