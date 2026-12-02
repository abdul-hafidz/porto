# PRD — Portofolio Dark Neon "Hafidz"
**Versi:** 2.0 · **Tanggal:** 2026-11-26 · **Status:** Disetujui pemilik untuk dieksekusi

> **v2.0:** struktur halaman mengikuti video referensi pemilik (`assets/reference/reference-video.mp4`,
> portofolio @ekawahyumaulidan). Dari referensi diambil **pola interaksi dan alurnya saja**. Konten,
> visual, dan identitas tetap milik Hafidz. Hero parallax tengkorak dari v1 dipertahankan sebagai
> pembuka (permintaan pemilik), ditambah layer L4 karakter.

## 1. Ringkasan Produk
Web portofolio pribadi bertema Dark Neon (Ember at Dusk). Hero **Multi-Layer Sinking Parallax**:
sosok Hafidz berdiri membelakangi kamera, menatap tengkorak raksasa saat senja. Saat di-scroll,
pepohonan depan membesar dan terbuka, judul **WELCOME TO MY PORTFOLIO** muncul *di belakang*
karakter, lalu seluruh adegan tenggelam ke kegelapan dan menyatu dengan section About.
Semua konten dikelola dari **Admin Dashboard** (`/dashboard`).

## 2. Data Pemilik (Seed Awal)
| Field | Nilai |
|---|---|
| Nama | Muhammad Nur Abdul Hafidz (panggilan: Hafidz) |
| Role | Frontend Developer · IT Support · Network Administrator |
| Instagram | https://www.instagram.com/mnahafidzz_/ |
| TikTok | https://www.tiktok.com/@fidz.3 |
| WhatsApp | 087735607522 → https://wa.me/6287735607522 |
| LinkedIn | https://www.linkedin.com/in/muhammad-nur-abdul-hafidz-167064452 |
| Email | abdulhafidz0987@gmail.com |

## 3. Tech Stack
Next.js (App Router) + TypeScript strict · Tailwind CSS v4 · `lenis` · `motion` (Framer Motion) ·
`lucide-react` · `zod` · `jose` + `bcryptjs` (auth) · repository data JSON ↔ Supabase · `sharp` +
`rembg` (pipeline aset, hanya dev).

## 4. Halaman Publik (`/`) — urutan section
### 4.1 Navbar Pill + Maskot
- Pill kaca di tengah atas: **Home · About · Portfolio · Contact** (+ ikon login kecil tersembunyi untuk admin via `/dashboard`).
- Item aktif = pill ember terisi. Di atasnya ada **maskot "ember eyes"**: kepala bulat kecil dengan dua mata menyala yang bergeser (spring) mengikuti item aktif dan berkedip sesekali.
- Scroll-spy otomatis. Mobile: pill tetap, label disingkat ke ikon.

### 4.2 Hero — Multi-Layer Sinking Parallax (pembuka)
- Section 300vh, stage sticky 100vh. Layer map: **StyleGuide §6**.
- Urutan layer (belakang → depan): L1 langit → L2 tengkorak + lanskap → **judul "WELCOME TO MY PORTFOLIO"** → **L4 karakter Hafidz** → L3 pohon & tanah depan → fade.
- Alur scroll (seperti referensi): (1) awal: adegan penuh, nama + role tampil kecil di bawah. (2) pohon depan membesar dan bergeser keluar kiri-kanan, judul besar muncul (blur → tajam) di belakang karakter. (3) judul dan tengkorak tenggelam turun, karakter ikut menjauh, semuanya melebur ke `--bg-void`.

### 4.3 About Me
- Judul besar **"About Me"** masuk di tengah lalu menyusut dan naik ke atas (sticky title, seperti referensi).
- Baris intro 3 kolom: kiri `Hi, I'm` (ember) + nama + tombol **View CV**; tengah **foto profil** (cutout, bawahnya fade ke gelap); kanan bio + tombol **View Projects**.
- **Reveal foto → Asta** (§4.3.1).
- Di bawahnya: role badge (DecryptedText) Frontend · IT Support · Network.

#### 4.3.1 Brush Reveal Foto → Asta
- Seperti efek di referensi: gambar alternatif **terlukis mengikuti jejak kursor** (trail kuas). Jejak memudar sekitar 1 detik setelah kursor berhenti, lalu kembali ke foto asli.
- Implementasi: `<canvas>` mask (radial brush, lingkaran berjejak) → dipakai sebagai `mask-image` pada layer alternatif. Hanya digambar saat pointer bergerak (rAF), lalu idle.
- Gambar alternatif = `profile.avatarAltUrl` (gambar Asta yang diunggah pemilik lewat dashboard). **Jika belum ada**, dipakai fallback orisinal: foto yang sama dengan grading "anti-magic" (duotone hitam-crimson + noise + glow merah), sehingga efeknya tetap jalan.
- Touch: drag di foto melukis. Reduced motion: tanpa efek.

### 4.4 Education & Experience
- Dua kolom (mobile: bertumpuk): **Education** dan **Experience**, timeline bernomor.
- Item yang berada di tengah viewport menyala (opacity 1, node ember); item lain redup (opacity 0.35). Detail: institusi + ikon, periode (mono), judul, sub-info, badge tipe.
- Experience bisa difilter per role: All · Frontend · IT Support · Network.

### 4.5 Archive Folders
- Tiga kartu folder: **Projects**, **Certificates**, **Awards** (jumlah dari data).
- Hover: 2–3 thumbnail "kertas" keluar dari folder (tilt + translate). Klik → scroll ke Portfolio dengan tab terkait aktif.

### 4.6 Transisi "PORTFOLIO"
- Kata **PORTFOLIO** raksasa (display) melintas dan membesar saat scroll (scrub), menjadi jembatan ke section Portfolio. Tetap tema gelap (tidak berganti ke terang).

### 4.7 Portfolio (Tabs + Carousel)
- Tab **Projects · Certificates · Awards** (indikator pill bergeser).
- Carousel kartu horizontal (drag/swipe + tombol ‹ ›). Kartu project: cover, judul, ringkasan, tombol **Details** → modal. Sertifikat/penghargaan: gambar + judul + penerbit + tahun → lightbox.
- Filter kategori project: All · Web Dev · IT/System · Networking.

### 4.8 Skills Marquee
- ScrollVelocity 2 baris + grid kategori (Frontend · IT Support & System · Networking · Tools).

### 4.9 Gallery Collage
- Foto kegiatan bertebaran miring seperti polaroid. Bisa di-drag, hover membawa foto ke depan. Data dari dashboard; section disembunyikan jika kosong.

### 4.10 Contact
- Kiri: form **Kirim Pesan** (nama, email, pesan) → Inbox dashboard. Di bawahnya kartu **Find Me** (LinkedIn, Instagram, TikTok, WhatsApp, Email) + foto.
- Kanan: **Buku Tamu / Komentar**: form (nama, komentar, foto profil opsional ≤ 2MB) + daftar komentar beserta jumlahnya. Komentar baru berstatus `pending` dan baru tampil setelah di-approve di dashboard (anti-spam).

### 4.11 Footer + Floating Social Dock
- Footer: © tahun · nama. Dock sosial melayang di kiri bawah (desktop) setelah hero.

### 4.12 Latar Global
- Pola **garis kontur topografi** (SVG, stroke `--border-subtle`) di belakang semua section setelah hero, dengan parallax sangat pelan.

## 5. Pustaka Komponen
SplitText, BlurText, ShinyText, DecryptedText, ScrollVelocity, Magnet, TiltedCard, SpotlightCard
(gaya React Bits) · GlassPillNav + Mascot, Timeline, FolderCard, Carousel, Tabs, Lightbox, Collage,
SocialDock, Dashboard shell (gaya 21st.dev). Semua mematuhi `prefers-reduced-motion`.

## 6. Pipeline Aset (sudah dijalankan)
| Sumber | Output | Proses |
|---|---|---|
| `Backgroung1.jfif` | `hero/hero-l1-sky-*` | Opak, optimasi |
| `Backgroung2.jfif` | `hero/hero-l2-skull-*` | Flood-fill latar putih + kantong tertutup, defringe |
| `Backgroung3.jfif` | `hero/hero-l3-foreground-*` | Idem (kantong ≥ 3px di sela daun) |
| `Background4.jpeg` (foto pemilik) | `hero/hero-l4-character-*` | `rembg` (birefnet-portrait) → komponen terbesar saja → grading senja (gelap, rim light amber dari arah matahari) → ditempatkan di kanvas 2752×1536 sesuai posisi di `BackgroundFull` |
| `Profil_About_Me.jfif` | `profile/profile-*` | Flood-fill latar abu-putih |
| `Background4.jfif` | `hero/hero-poster-*` | Opak, poster fallback |
Semua output: AVIF + WebP di beberapa lebar + `*.blur.txt`. Master lossless di `assets/processed/`.
Perintah: `cd scripts && npm run assets` (L4: jalankan `cutout_person.py` dulu).

## 7. Struktur Proyek
```
app/(site)/page.tsx, layout.tsx      app/dashboard/login, app/dashboard/(admin)/*
app/api/{contact,comments,auth/*,admin/[resource],admin/[resource]/[id],admin/upload}
components/{hero,sections,layout,ui,reactbits,dashboard}   lib/{data,auth,validation,motion}
data/seed/*.json  data/store/*.json (runtime, di-gitignore)  public/images, public/uploads
scripts/  legacy/ (situs HTML lama)  assets/{images,processed,reference}
```

## 8. Data Model
```ts
Profile     { fullName, nickname, headline, roles[], bio, location, avatarUrl, avatarAltUrl?,
              resumeUrl?, availability, socials{instagram,tiktok,whatsapp,linkedin,email}, updatedAt }
Education   { id, institution, program, level, startYear, endYear|null, note?, order, status }
Experience  { id, role:"frontend"|"it-support"|"network", title, organization, location,
              startDate, endDate|null, type, highlights[], tools[], order, status }
Project     { id, slug, title, category:"web"|"it-system"|"networking", summary, description,
              coverUrl, gallery[], stack[], liveUrl?, repoUrl?, featured, order, status }
Achievement { id, kind:"certificate"|"award", title, issuer, year, imageUrl, credentialUrl?, order, status }
Skill       { id, name, category:"frontend"|"it-support"|"networking"|"tools", level 1–5, showInMarquee, order }
GalleryItem { id, imageUrl, caption?, order, status }
Message     { id, name, email, body, status:"unread"|"read"|"archived", createdAt, ipHash }
Comment     { id, name, body, avatarUrl?, status:"pending"|"approved"|"rejected", createdAt, ipHash }
```
`status` konten = `"draft"|"published"`. Hanya `published`/`approved` yang tampil di publik.
Repository generik (`list/get/create/update/remove`), driver `DATA_DRIVER=json|supabase`.
JSON: tulis atomik + antrean per file. ⚠️ Hosting serverless wajib `supabase` (filesystem tidak persisten).

## 9. Admin Dashboard (`/dashboard`)
- **Login**: `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH` (bcrypt) dari env, JWT HS256 di cookie httpOnly 7 hari, rate limit 5×/15 menit. Middleware + verifikasi ulang di setiap handler.
- **Overview**: jumlah project/sertifikat/award/skill/edu/exp (published vs draft), pesan unread, komentar pending, aktivitas terbaru.
- **CRUD**: Profile & Social (termasuk unggah foto profil & gambar Asta), Education, Experience, Projects, Achievements, Skills, Gallery, **Inbox** (read/archive/delete/balas mailto), **Comments** (approve/reject/delete).
- Mutasi: Zod → repository → `revalidatePath("/")`.

## 10. API
| Method | Path | Auth |
|---|---|---|
| POST | `/api/contact` | publik (Zod, honeypot, 5/jam/IP) |
| POST | `/api/comments` | publik (Zod, honeypot, 3/jam/IP, avatar ≤ 2MB) |
| POST | `/api/auth/login`, `/api/auth/logout` | — |
| GET/POST | `/api/admin/:resource` | session |
| GET/PATCH/DELETE | `/api/admin/:resource/:id` | session |
| POST | `/api/admin/upload` | session (jpg/png/webp/avif ≤ 5MB) |
Error: `{ error: { code, message, fields? } }`.

## 11. Non-Fungsional
LCP < 2.5s · CLS < 0.05 · INP < 200ms · 60fps scroll · WCAG AA · SEO (metadata, OG, JSON-LD Person,
sitemap, robots; dashboard `noindex`).

## 12. Di Luar Lingkup v1
Multi-admin, blog, i18n, notifikasi email otomatis, tema terang.

## 13. Catatan Terbuka
1. **Gambar Asta**: belum ada. Unggah lewat Dashboard → Profile → "Gambar hover (Asta)". Gambar resmi Black Clover berhak cipta; untuk situs publik, fan art milik sendiri atau commission lebih aman. Sampai gambar diunggah, dipakai fallback "anti-magic".
2. Konten Education, Experience, Project, Sertifikat, Award, Galeri: seed berisi **draft contoh** (tidak tampil). Isi lewat dashboard lalu publish.
3. Hosting: lokal/VPS → JSON. Vercel → set `DATA_DRIVER=supabase`.
4. File CV: unggah lewat dashboard (field `resumeUrl`).
