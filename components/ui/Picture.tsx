/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";
import manifest from "@/public/images/manifest.json";

/** Hash isi dari pipeline aset → ?v= agar browser mengambil ulang saat gambar berubah. */
const VERSIONS = manifest as Record<string, string>;
const ver = (base: string) => (VERSIONS[base] ? `?v=${VERSIONS[base]}` : "");

/** Lebar yang dihasilkan pipeline aset (scripts/process-assets.mjs). */
const WIDTHS: Record<string, number[]> = {
  hero: [768, 1280, 1920, 2752],
  "hero-poster": [768, 1280, 1920],
  profile: [480, 768, 1080, 1536],
};

type Props = {
  /** Basis pipeline tanpa ekstensi (mis. "/images/hero/hero-l1-sky") atau URL biasa (upload). */
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  draggable?: boolean;
};

export const isPipelineSrc = (src: string) => src.startsWith("/images/") && !/\.[a-z0-9]+$/i.test(src);

function widthsFor(src: string) {
  if (src.includes("hero-poster")) return WIDTHS["hero-poster"];
  if (src.includes("/profile/")) return WIDTHS.profile;
  return WIDTHS.hero;
}

export function Picture({ src, alt, sizes = "100vw", className, imgClassName, priority, width, height, draggable }: Props) {
  if (!isPipelineSrc(src)) {
    return (
      <img src={src} alt={alt} className={cn(className, imgClassName)} loading={priority ? "eager" : "lazy"}
        decoding="async" width={width} height={height} draggable={draggable} />
    );
  }
  const ws = widthsFor(src);
  const v = ver(src);
  const set = (ext: string) => ws.map((w) => `${src}-${w}.${ext}${v} ${w}w`).join(", ");
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${src}-${ws[Math.min(1, ws.length - 1)]}.webp${v}`}
        alt={alt}
        sizes={sizes}
        className={imgClassName}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        width={width}
        height={height}
        draggable={draggable}
      />
    </picture>
  );
}

/** URL tunggal (dipakai canvas / CSS) dengan lebar mendekati target. */
export function pictureUrl(src: string, target = 768) {
  if (!isPipelineSrc(src)) return src;
  const ws = widthsFor(src);
  return `${src}-${ws.find((w) => w >= target) ?? ws.at(-1)}.webp${ver(src)}`;
}
