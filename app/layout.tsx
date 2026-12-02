import type { Metadata, Viewport } from "next";
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-syne", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jakarta", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "Hafidz — Frontend Developer · IT Support · Network Administrator", template: "%s · Hafidz" },
  description:
    "Portofolio Muhammad Nur Abdul Hafidz: Frontend Developer, IT Support, dan Network Administrator.",
  openGraph: {
    type: "website",
    title: "Hafidz — Portfolio",
    description: "Frontend Developer · IT Support · Network Administrator",
    images: ["/images/hero/hero-poster-1280.webp"],
  },
};

export const viewport: Viewport = { themeColor: "#070608", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: skrip intro di (site)/layout menyetel style/data-* pada <html> sebelum hydrate.
    <html lang="id" suppressHydrationWarning className={`${syne.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
