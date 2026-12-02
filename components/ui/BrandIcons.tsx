// Ikon brand monokrom sederhana (currentColor). Lucide v1 tidak lagi menyertakan logo brand.
type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const InstagramIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const LinkedInIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M7.5 10.5v6M7.5 7.4v.1M11.5 16.5v-6M11.5 13.2c0-1.6 1.1-2.7 2.5-2.7s2.5.9 2.5 2.7v3.3" />
  </svg>
);

export const TikTokIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M14 3v11.2a3.8 3.8 0 1 1-3.8-3.8" />
    <path d="M14 3c.4 2.6 2.2 4.4 5 4.6" />
  </svg>
);

/** Ikon generik repositori/kode (bukan logo resmi): kurung kode di dalam kotak. */
export const GitHubIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <path d="M9.5 9L7 12l2.5 3M14.5 9L17 12l-2.5 3M12.8 8.5l-1.6 7" />
  </svg>
);

export const WhatsAppIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4.5 19.5l1.1-3.6A8.2 8.2 0 1 1 8.4 18.7z" />
    <path d="M9.2 8.6c.3-.5.7-.5 1-.1l.8 1.3c.2.3.1.6-.1.9l-.4.4c.5 1.1 1.4 2 2.5 2.5l.4-.4c.3-.2.6-.3.9-.1l1.3.8c.4.3.4.7-.1 1-.9.7-2 .8-3.1.2a8 8 0 0 1-3.3-3.3c-.6-1.1-.5-2.3.1-3.2z" fill="currentColor" stroke="none" />
  </svg>
);
