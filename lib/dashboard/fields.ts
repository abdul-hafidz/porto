// Konfigurasi form & tabel per resource dashboard (aman untuk client).
export type Field =
  | { name: string; label: string; type: "text" | "textarea" | "url" | "number" | "month"; required?: boolean; placeholder?: string; hint?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; required?: boolean }
  | { name: string; label: string; type: "list"; hint?: string }
  | { name: string; label: string; type: "boolean" }
  | { name: string; label: string; type: "image"; hint?: string; accept?: string };

export type ResourceConfig = {
  title: string;
  singular: string;
  columns: { key: string; label: string }[];
  fields: Field[];
  defaults: Record<string, unknown>;
};

const STATUS: Field = {
  name: "status", label: "Status", type: "select", required: true,
  options: [{ value: "draft", label: "Draft (tersembunyi)" }, { value: "published", label: "Published (tampil)" }],
};
const ORDER: Field = { name: "order", label: "Urutan", type: "number", hint: "Angka kecil tampil lebih dulu" };

export const RESOURCE_CONFIG: Record<string, ResourceConfig> = {
  education: {
    title: "Education", singular: "pendidikan",
    columns: [{ key: "institution", label: "Institusi" }, { key: "program", label: "Program" }, { key: "startYear", label: "Mulai" }, { key: "status", label: "Status" }],
    fields: [
      { name: "institution", label: "Institusi", type: "text", required: true },
      { name: "program", label: "Program / Jurusan", type: "text", required: true },
      { name: "level", label: "Jenjang", type: "text", placeholder: "Undergraduate, Vocational, …" },
      { name: "startYear", label: "Tahun mulai", type: "number", required: true },
      { name: "endYear", label: "Tahun selesai", type: "number", hint: "Kosongkan jika masih berjalan" },
      { name: "note", label: "Catatan", type: "text" },
      ORDER, STATUS,
    ],
    defaults: { startYear: new Date().getFullYear(), order: 0, status: "draft" },
  },
  experiences: {
    title: "Experience", singular: "pengalaman",
    columns: [{ key: "title", label: "Posisi" }, { key: "organization", label: "Organisasi" }, { key: "role", label: "Peran" }, { key: "status", label: "Status" }],
    fields: [
      { name: "role", label: "Kategori peran", type: "select", required: true, options: [
        { value: "frontend", label: "Frontend Developer" }, { value: "it-support", label: "IT Support" }, { value: "network", label: "Network Administrator" }] },
      { name: "title", label: "Posisi", type: "text", required: true },
      { name: "organization", label: "Organisasi / Perusahaan", type: "text", required: true },
      { name: "location", label: "Lokasi", type: "text" },
      { name: "type", label: "Tipe", type: "text", placeholder: "Full-time, Internship, Freelance…" },
      { name: "startDate", label: "Mulai", type: "month", required: true, hint: "YYYY atau YYYY-MM" },
      { name: "endDate", label: "Selesai", type: "month", hint: "Kosongkan jika masih berjalan" },
      { name: "highlights", label: "Pencapaian", type: "list", hint: "Satu poin per baris" },
      { name: "tools", label: "Tools", type: "list", hint: "Pisahkan dengan koma atau baris" },
      ORDER, STATUS,
    ],
    defaults: { role: "frontend", order: 0, status: "draft", highlights: [], tools: [] },
  },
  projects: {
    title: "Projects", singular: "project",
    columns: [{ key: "title", label: "Judul" }, { key: "category", label: "Kategori" }, { key: "featured", label: "Featured" }, { key: "status", label: "Status" }],
    fields: [
      { name: "title", label: "Judul", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true, hint: "huruf-kecil-dan-tanda-hubung" },
      { name: "category", label: "Kategori", type: "select", required: true, options: [
        { value: "web", label: "Web Dev" }, { value: "it-system", label: "IT/System" }, { value: "networking", label: "Networking" }] },
      { name: "summary", label: "Ringkasan", type: "textarea", required: true },
      { name: "description", label: "Deskripsi lengkap", type: "textarea" },
      { name: "coverUrl", label: "Cover", type: "image" },
      { name: "gallery", label: "Galeri (URL gambar)", type: "list", hint: "Satu URL per baris" },
      { name: "stack", label: "Stack", type: "list" },
      { name: "liveUrl", label: "Live URL", type: "url" },
      { name: "repoUrl", label: "Repository URL", type: "url" },
      { name: "featured", label: "Featured", type: "boolean" },
      ORDER, STATUS,
    ],
    defaults: { category: "web", featured: false, order: 0, status: "draft", gallery: [], stack: [] },
  },
  achievements: {
    title: "Certificates & Awards", singular: "sertifikat/award",
    columns: [{ key: "title", label: "Judul" }, { key: "kind", label: "Jenis" }, { key: "issuer", label: "Penerbit" }, { key: "year", label: "Tahun" }, { key: "status", label: "Status" }],
    fields: [
      { name: "kind", label: "Jenis", type: "select", required: true, options: [{ value: "certificate", label: "Sertifikat" }, { value: "award", label: "Penghargaan" }] },
      { name: "title", label: "Judul", type: "text", required: true },
      { name: "issuer", label: "Penerbit / Penyelenggara", type: "text", required: true },
      { name: "year", label: "Tahun", type: "number", required: true },
      { name: "imageUrl", label: "Gambar", type: "image" },
      { name: "credentialUrl", label: "URL kredensial", type: "url" },
      ORDER, STATUS,
    ],
    defaults: { kind: "certificate", year: new Date().getFullYear(), order: 0, status: "draft" },
  },
  skills: {
    title: "Skills", singular: "skill",
    columns: [{ key: "name", label: "Nama" }, { key: "category", label: "Kategori" }, { key: "level", label: "Level" }, { key: "showInMarquee", label: "Marquee" }],
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "category", label: "Kategori", type: "select", required: true, options: [
        { value: "frontend", label: "Frontend" }, { value: "it-support", label: "IT Support & System" }, { value: "networking", label: "Networking" }, { value: "tools", label: "Tools" }] },
      { name: "level", label: "Level (1–5)", type: "number", required: true },
      { name: "showInMarquee", label: "Tampilkan di marquee", type: "boolean" },
      ORDER, STATUS,
    ],
    defaults: { category: "frontend", level: 3, showInMarquee: true, order: 0, status: "published" },
  },
  gallery: {
    title: "Gallery", singular: "foto",
    columns: [{ key: "caption", label: "Caption" }, { key: "order", label: "Urutan" }, { key: "status", label: "Status" }],
    fields: [
      { name: "imageUrl", label: "Foto", type: "image" },
      { name: "caption", label: "Caption", type: "text" },
      ORDER, STATUS,
    ],
    defaults: { order: 0, status: "published" },
  },
};
