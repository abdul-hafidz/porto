# StyleGuide — Portofolio Dark Neon "Hafidz"
**Versi:** 1.0 · **Tanggal:** 2026-11-26

## 1. Arah Visual
**"Ember Neon at Dusk."** Komposisi `BackgroundFull` adalah senja hangat: langit oranye-amber,
matahari di kanan belakang tengkorak (±x 75%, y 45%), rim light oranye di sisi kiri sosok
karakter, sementara pepohonan dan tanah depan nyaris hitam. Neon di situs ini **berasal dari
cahaya matahari itu**: ember/amber sebagai neon utama, crimson sebagai aksen panas, dan
satu warna dingin (cyan) yang dipakai hemat khusus untuk nuansa teknis/jaringan.
Hindari neon hijau/ungu RGB "gamer" yang bertabrakan dengan palet gambar.

## 2. Palet Warna
### 2.1 Diekstrak dari BackgroundFull (referensi)
| Nama | Hex | Sumber |
|---|---|---|
| Dusk Orange | `#DA9168` | Langit dekat horizon |
| Solar Amber | `#F4B860` | Inti matahari |
| Cloud Crimson | `#6B2A2E` | Awan gelap |
| Bone | `#CDB9AE` | Tulang tengkorak |
| Forest Shadow | `#1A2318` | Daun dalam bayangan |
| Foreground Black | `#070707` | Tanah depan |

### 2.2 Token
```css
:root {
  /* Surface — Obsidian / Deep Void (sedikit hangat agar menyatu dengan hero) */
  --bg-void:        #070608;  /* dasar halaman; sama dengan ujung gradient hero */
  --bg-obsidian:    #0D0B0F;  /* section bergantian */
  --surface-1:      #141116;  /* kartu */
  --surface-2:      #1C181F;  /* kartu hover, input */
  --surface-glass:  rgb(20 17 22 / 0.55);
  --border-subtle:  rgb(255 237 220 / 0.08);
  --border-strong:  rgb(255 237 220 / 0.16);

  /* Text */
  --text-primary:   #F5EDE6;  /* putih hangat, bukan #FFF */
  --text-secondary: #B8ACA3;
  --text-muted:     #7C716A;

  /* Neon */
  --neon-ember:     #FF8A3D;  /* primer: CTA, link aktif, garis timeline */
  --neon-solar:     #FFC46B;  /* highlight, ShinyText */
  --neon-crimson:   #FF4D5E;  /* aksen sekunder, badge "unread", error ringan */
  --neon-cyan:      #4FD8E0;  /* KHUSUS teknis: IP, status network, terminal prompt */

  /* Glow (dipakai di box-shadow statis / drop-shadow, tidak dianimasikan) */
  --glow-ember:   0 0 24px rgb(255 138 61 / 0.35), 0 0 2px rgb(255 138 61 / 0.9);
  --glow-cyan:    0 0 18px rgb(79 216 224 / 0.30);

  /* Status */
  --success: #5BD69A;  --warning: #FFC46B;  --danger: #FF4D5E;

  /* Gradient */
  --grad-ember: linear-gradient(135deg, #FFC46B 0%, #FF8A3D 45%, #FF4D5E 100%);
  --grad-hero-fade: linear-gradient(to bottom,
      rgb(7 6 8 / 0) 0%, rgb(7 6 8 / 0.55) 45%, rgb(7 6 8 / 0.92) 75%, #070608 100%);
}
```
**Aturan pakai:** neon ≤ 10% luas layar per viewport. Body text tidak pernah neon.
`--neon-cyan` hanya untuk elemen monospace/teknis. Kontras `--text-secondary` di atas
`--bg-void` ≈ 9.1:1, `--neon-ember` di atas `--bg-void` ≈ 8.6:1 (lolos AA).

## 3. Tipografi
| Peran | Font | Bobot | Pakai |
|---|---|---|---|
| Display | **Syne** | 700, 800 | Judul hero "HAFIDZ", heading section |
| Body | **Plus Jakarta Sans** | 400, 500, 600 | Paragraf, UI, dashboard |
| Mono | **JetBrains Mono** | 400, 500 | Badge role, IP/network, periode timeline, label teknis, angka statistik |

Dimuat via `next/font/google` (subset latin, `display: swap`), diekspos sebagai
`--font-display`, `--font-body`, `--font-mono`.

### Skala (fluid, `clamp`)
| Token | Ukuran | Line-height | Tracking | Pakai |
|---|---|---|---|---|
| `display-hero` | `clamp(4.5rem, 16vw, 15rem)` | 0.85 | -0.04em | "HAFIDZ" (uppercase) |
| `display-xl` | `clamp(2.75rem, 6vw, 5rem)` | 0.95 | -0.03em | Heading section |
| `display-lg` | `clamp(2rem, 4vw, 3rem)` | 1.05 | -0.02em | Sub-heading |
| `title` | 1.375rem | 1.3 | -0.01em | Judul kartu |
| `body-lg` | 1.125rem | 1.65 | 0 | Lead paragraf |
| `body` | 1rem | 1.6 | 0 | Default |
| `body-sm` | 0.875rem | 1.55 | 0 | Meta, dashboard tabel |
| `mono-label` | 0.75rem | 1.4 | 0.12em, UPPERCASE | Badge, eyebrow section (`// 02 — EXPERIENCE`) |

Pola eyebrow section: mono, `--neon-ember`, format `// 0N — NAMA SECTION`.

## 4. Spacing, Radius, Elevasi
- Spacing basis 4px; jarak antar-section `clamp(6rem, 12vw, 10rem)`.
- Container: `max-width 1280px`, padding inline `clamp(1.25rem, 4vw, 2.5rem)`.
- Radius: `sm 8px` (input) · `md 14px` (kartu kecil) · `lg 22px` (bento/kartu) · `pill 999px` (navbar, tombol).
- Kaca: `background: var(--surface-glass); backdrop-filter: blur(16px) saturate(140%); border: 1px solid var(--border-subtle)`.
- Bento grid gap 16px (mobile 12px).

## 5. Motion & Transition System
### 5.1 Easing
| Token | Nilai | Pakai |
|---|---|---|
| `ease-out-expo` (**default**) | `cubic-bezier(0.22, 1, 0.36, 1)` | Reveal, modal, hover |
| `ease-in-out-quart` | `cubic-bezier(0.76, 0, 0.24, 1)` | Perpindahan tab, sheet |
| `ease-in-quick` | `cubic-bezier(0.55, 0, 1, 0.45)` | Elemen keluar |
| linear | — | Parallax (dikendalikan scroll), marquee |

### 5.2 Durasi
`instant 120ms` (hover warna) · `fast 220ms` (tombol, toggle) · `base 450ms` (kartu, tab) ·
`slow 800ms` (reveal section) · `cinematic 1200ms` (intro hero). Stagger antar-item 60ms,
antar-huruf SplitText 35ms.

### 5.3 Spring (Framer Motion)
```ts
export const springs = {
  magnet:  { type: "spring", stiffness: 150, damping: 15, mass: 0.1 },
  tilt:    { type: "spring", stiffness: 200, damping: 20 },
  layout:  { type: "spring", stiffness: 380, damping: 32 },   // indikator tab/nav
  dock:    { type: "spring", stiffness: 300, damping: 24, mass: 0.4 },
};
```
Parallax **tidak** memakai spring (Lenis sudah menghaluskan; lihat agent.ai P5).

### 5.4 Lenis
`{ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false }` — sentuhan di mobile
memakai scroll native. Anchor link memakai `lenis.scrollTo(target, { offset: -96, duration: 1.4 })`.

### 5.5 Reveal Section (standar)
Masuk viewport (`amount: 0.25`, `once: true`): `opacity 0→1`, `y 32px→0`, `filter blur(8px)→0`,
durasi `slow`, easing `ease-out-expo`. Heading memakai SplitText/BlurText, body mengikuti 120ms kemudian.

## 6. Hero Multi-Layer Sinking Parallax — Layer Map (SUMBER KEBENARAN)
> **v2 (terimplementasi)** — sumber kode: `components/hero/HeroParallax.tsx`.

### 6.1 Mekanika
- `<section id="home">` tinggi **300svh** (mobile 240svh); stage `sticky top-0 h-svh overflow-hidden`.
- `useScroll({ target, offset: ["start start", "end end"] })` → p 0 → 1 selama 200svh scroll.
- **Semua layer berbagi kanvas 2752×1536** (dari pipeline aset, termasuk L4 yang sudah ditempatkan
  di posisi BackgroundFull). Satu "scene box" berukuran `max(100vw, 179svh) × max(100svh, 55.8vw)`,
  dijangkar bawah-tengah, lalu setiap layer hanya diberi `translateY` + `scale` (GPU).
- Fase: **A (p 0–0.45)** dolly-in — pohon depan membesar ×2 dan "melewati kamera", judul muncul.
  **B (p 0.5–0.95)** sinking — judul & tengkorak turun, tanah depan naik menutup, fade ke void.

### 6.2 Tabel Layer (belakang → depan)
| z | Layer | Output | translateY | Scale | Opacity | Origin |
|---|---|---|---|---|---|---|
| 0 | **L1 Langit** | `hero-l1-sky` | 0 → +12vh (p 0–1) | 1.04 → 1.09 | 1 | 50% 100% |
| 10 | **L2 Tengkorak + lanskap** | `hero-l2-skull` | 0 → +22vh (p 0.5–0.95) | 1 → 1.10 (p 0–0.45) | 1 | 50% 60% |
| 20 | **Judul "WELCOME TO MY PORTFOLIO"** | Syne 800, ≤ 100vw | +14vh → 0 (p 0.06–0.32), 0 → +42vh (p 0.55–0.92) | 0.88 → 1 | 0→1 (p 0.06–0.28), 1→0 (p 0.62–0.86); blur 14→0px | center |
| 30 | **L3 Pohon + tanah depan** (+ ekstensi `#070707` di bawahnya) | `hero-l3-foreground` | 0 → −10vh (p 0.5–0.95) | 1 → **2.0** (p 0–0.4) | 1 | 50% 78% |
| 40 | **L4 Karakter (Hafidz)** | `hero-l4-character` | 0 → +8vh (p 0.5–0.95) | 1 → 1.12 (p 0–0.45) | 1 | 50% 94% |
| 50 | Gradasi bawah 38% + overlay void | CSS | — | — | overlay 0 → 1 (p 0.6–0.97) | — |
| 60 | UI hero (nama, role, CTA) | — | 0 → −6vh (p 0–0.12) | — | 1 → 0 (p 0–0.12) | — |
| 100 | Navbar pill + maskot | fixed | — | — | — | — |

**Kenapa L4 di atas L3:** di BackgroundFull kaki karakter berdiri di jalan setapak *di depan* tanah L3.
**Kenapa terlihat "tenggelam":** judul berada di belakang L3 & L4. Pada fase B judul turun +42vh
sementara tanah L3 naik −10vh → judul masuk ke balik tanah dan punggung karakter, lalu overlay void
menelan semuanya. Gerak turun + tertutup dari depan, bukan sekadar fade.

### 6.3 Karakter L4
Foto pemilik (`Background4.jpeg`) → `rembg u2net_human_seg` → komponen terbesar → grading
backlit (desaturasi, gelap, kurva menekan highlight kulit) → rim light amber berarah dari matahari
(kanan-atas) → bayangan kontak di kaki → ditempatkan di kanvas (kepala y≈458, kaki y≈1446, x≈1381).

### 6.4 Mode per Perangkat
| Kondisi | Perilaku |
|---|---|
| Desktop ≥ 1024px | Tabel 6.2 penuh |
| Tablet 768–1023px | translate × 0.8, scale × 0.6 |
| Mobile < 768px | translate × 0.55, **tanpa scale**, section 240svh, judul 9.6vw |
| `prefers-reduced-motion` | Section 100svh statis, judul tampil langsung, Lenis nonaktif |

### 6.5 Transisi Seamless ke About
1. L3 punya ekstensi `#070707` di bawahnya (div yang ikut translate) agar tidak ada celah.
2. Layer 50 menebal (opacity → 1) hingga bawah stage menjadi `--bg-void` penuh.
3. Section About dimulai dengan `margin-top: -20vh` dan background `--bg-void` sehingga konten About naik ke area yang sudah gelap.
4. Opsional: ember "spark" partikel (≤ 24 elemen, CSS transform) melayang dari celah antar-layer ke About sebagai penghubung visual.
5. Tidak boleh ada `border`/`box-shadow` di tepi atas About.

## 7. Komponen — Aturan Visual
- **Tombol primer:** pill, `--grad-ember`, teks `#170C05`, hover: Magnet + glow `--glow-ember`.
- **Tombol ghost:** pill, border `--border-strong`, teks primary, hover border ember.
- **Kartu:** `--surface-1`, radius lg, border subtle; hover: spotlight radial ember 12% mengikuti kursor + border ember 40%.
- **Badge role:** mono-label, border 1px, ikon `>_` (Frontend: ember · IT Support: solar · Network: cyan).
- **Input:** `--surface-2`, radius sm, fokus ring 2px ember + glow.
- **Dashboard:** tema yang sama namun lebih tenang: sidebar `--bg-obsidian`, neon hanya untuk state aktif dan angka statistik; tabel body-sm; tanpa efek parallax.

## 8. Ikonografi & Gambar
- Lucide stroke 1.5px; ikon brand SVG monokrom yang diwarnai `currentColor`.
- Foto profil: cutout latar putih → letakkan di atas gradient ember dengan rim light (drop-shadow ember lembut di sisi kiri, meniru cahaya karakter di BackgroundFull).
- Cover project: rasio 16:10, overlay gradient bawah `--bg-void` 60%.

## 9. Brush Reveal Foto → Asta (v2, mengikuti referensi)
Sumber: `components/sections/BrushReveal.tsx`.
| Properti | Nilai |
|---|---|
| Mekanik | Kanvas di atas foto; setiap titik kursor = kuas radial r 70px (interpolasi agar tidak putus) |
| Isi kuas | `profile.avatarAltUrl` (gambar Asta unggahan pemilik) via `source-in`; fallback `profile-antimagic` (duotone hitam-crimson dari foto pemilik) |
| Umur jejak | 1100ms, memudar linear; rAF berhenti otomatis saat jejak habis |
| Glow | `drop-shadow(0 0 14px crimson 75%)` hanya saat aktif |
| Touch | pointerdown/move melukis; `touch-pan-y` agar scroll halaman tetap jalan |
| Reduced motion | Nonaktif |
| Lazy | Gambar alternatif baru dimuat saat foto ±400px dari viewport |

## 10. Navbar Pill + Maskot
Pill kaca di tengah (`top: 44px`), item aktif = pill `--grad-ember` (layoutId spring). Maskot orisinal
"roh bara" (SVG: tubuh bulat gradien ember, nyala kecil di kepala, dua mata yang berkedip tiap 4.2s)
duduk di atas item aktif dan meluncur dengan spring `dock`. Mobile: label → ikon.
