import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        // URL pipeline sudah diberi ?v=hash; tetap tidak "immutable" agar nama file yang sama
        // tanpa versi (mis. diganti manual) masih bisa diperbarui.
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
