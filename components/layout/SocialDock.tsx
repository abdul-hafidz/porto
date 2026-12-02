"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { GitHubIcon, InstagramIcon, LinkedInIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import type { Profile } from "@/lib/data/schemas";
import { springs } from "@/lib/motion";
import { waLink } from "@/lib/utils";

export function socialLinks(s: Profile["socials"]) {
  return [
    { label: "WhatsApp", href: waLink(s.whatsapp, "Halo Hafidz, saya melihat portofolio kamu."), icon: WhatsAppIcon, handle: `+${s.whatsapp}` },
    { label: "Email", href: `mailto:${s.email}`, icon: Mail, handle: s.email },
    { label: "LinkedIn", href: s.linkedin, icon: LinkedInIcon, handle: "Muhammad Nur Abdul Hafidz" },
    { label: "Instagram", href: s.instagram, icon: InstagramIcon, handle: "@" + s.instagram.replace(/\/$/, "").split("/").pop() },
    { label: "TikTok", href: s.tiktok, icon: TikTokIcon, handle: s.tiktok.split("/").pop()?.split("?")[0] ?? "" },
    ...(s.github ? [{ label: "GitHub", href: s.github, icon: GitHubIcon, handle: "@" + s.github.replace(/\/$/, "").split("/").pop() }] : []),
  ];
}

export function SocialDock({ socials }: { socials: Profile["socials"] }) {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > window.innerHeight * 2.2));

  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          aria-label="Media sosial"
          initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
          className="glass fixed bottom-6 left-5 z-[90] hidden flex-col gap-1 rounded-full p-1.5 lg:flex"
        >
          {socialLinks(socials).map(({ label, href, icon: Icon }) => (
            <motion.a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
              whileHover={{ scale: 1.25, x: 4 }} transition={springs.dock}
              className="grid size-10 place-items-center rounded-full text-fg-2 transition-colors hover:bg-surface-2 hover:text-ember">
              <Icon className="size-[18px]" />
            </motion.a>
          ))}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
