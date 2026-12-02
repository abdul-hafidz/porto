"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award, Briefcase, ExternalLink, FolderKanban, GraduationCap, Image as ImageIcon, Inbox, LayoutDashboard,
  LogOut, MessageSquare, Sparkles, UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile & Social", icon: UserRound },
  { href: "/dashboard/education", label: "Education", icon: GraduationCap },
  { href: "/dashboard/experiences", label: "Experience", icon: Briefcase },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/achievements", label: "Certificates & Awards", icon: Award },
  { href: "/dashboard/skills", label: "Skills", icon: Sparkles },
  { href: "/dashboard/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/dashboard/inbox", label: "Inbox", icon: Inbox, badge: "unread" as const },
  { href: "/dashboard/comments", label: "Comments", icon: MessageSquare, badge: "pending" as const },
];

export function Sidebar({ counts }: { counts: { unread: number; pending: number } }) {
  const path = usePathname();
  const router = useRouter();
  return (
    <aside className="flex h-full flex-col border-r border-line bg-obsidian">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="grid size-8 place-items-center rounded-lg bg-[image:var(--grad-ember)] font-display text-sm font-extrabold text-[#170c05]">H</span>
        <span className="font-display font-bold">Hafidz <span className="text-fg-3">/ admin</span></span>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = href === "/dashboard" ? path === href : path.startsWith(href);
          const n = badge ? counts[badge] : 0;
          return (
            <Link key={href} href={href}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active ? "bg-surface-2 text-fg" : "text-fg-2 hover:bg-surface-1 hover:text-fg")}>
              <Icon className={cn("size-4", active && "text-ember")} /> <span className="flex-1">{label}</span>
              {n > 0 && <span className="rounded-full bg-ember px-1.5 text-[11px] font-bold text-[#170c05]">{n}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-line p-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-fg-2 hover:bg-surface-1 hover:text-fg">
          <ExternalLink className="size-4" /> Lihat situs
        </a>
        <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/dashboard/login"); router.refresh(); }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-fg-2 hover:bg-crimson/10 hover:text-crimson">
          <LogOut className="size-4" /> Keluar
        </button>
      </div>
    </aside>
  );
}
