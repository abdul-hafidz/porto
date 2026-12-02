import Link from "next/link";
import { Award, Briefcase, FolderKanban, GraduationCap, Inbox, MessageSquare, ScrollText, Sparkles } from "lucide-react";
import { getProfile, list } from "@/lib/data/repo";
import type { Achievement, Comment, Education, Experience, Message, Project, Skill } from "@/lib/data/schemas";

function split<T extends { status?: string }>(rows: T[]) {
  return { pub: rows.filter((r) => r.status === "published").length, draft: rows.filter((r) => r.status === "draft").length };
}

export default async function Overview() {
  const [profile, projects, achievements, education, experiences, skills, messages, comments] = await Promise.all([
    getProfile(), list<Project>("projects"), list<Achievement>("achievements"), list<Education>("education"),
    list<Experience>("experiences"), list<Skill>("skills"), list<Message>("messages"), list<Comment>("comments"),
  ]);

  const stats = [
    { label: "Projects", icon: FolderKanban, href: "/dashboard/projects", ...split(projects) },
    { label: "Certificates", icon: ScrollText, href: "/dashboard/achievements", ...split(achievements.filter((a) => a.kind === "certificate")) },
    { label: "Awards", icon: Award, href: "/dashboard/achievements", ...split(achievements.filter((a) => a.kind === "award")) },
    { label: "Experience", icon: Briefcase, href: "/dashboard/experiences", ...split(experiences) },
    { label: "Education", icon: GraduationCap, href: "/dashboard/education", ...split(education) },
    { label: "Skills", icon: Sparkles, href: "/dashboard/skills", ...split(skills) },
  ];
  const unread = messages.filter((m) => m.status === "unread").length;
  const pending = comments.filter((c) => c.status === "pending").length;
  const recentMsgs = [...messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <p className="mono-label text-ember">{"// overview"}</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Halo, {profile.nickname} 👋</h1>
        <p className="mt-1 text-sm text-fg-3">
          Status profil: <span className={profile.availability === "open" ? "text-[#5bd69a]" : "text-solar"}>
            {profile.availability === "open" ? "terbuka untuk project" : "sedang sibuk"}</span>
          {!profile.avatarAltUrl && " · gambar hover Asta belum diunggah"}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/inbox" className="flex items-center gap-4 rounded-2xl border border-line bg-surface-1 p-5 hover:border-ember/40">
          <Inbox className="size-8 text-ember" />
          <div><p className="font-display text-3xl font-extrabold">{unread}</p><p className="text-sm text-fg-3">pesan belum dibaca · {messages.length} total</p></div>
        </Link>
        <Link href="/dashboard/comments" className="flex items-center gap-4 rounded-2xl border border-line bg-surface-1 p-5 hover:border-ember/40">
          <MessageSquare className="size-8 text-solar" />
          <div><p className="font-display text-3xl font-extrabold">{pending}</p><p className="text-sm text-fg-3">komentar menunggu moderasi · {comments.length} total</p></div>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, icon: Icon, href, pub, draft }) => (
          <Link key={label} href={href} className="rounded-2xl border border-line bg-surface-1 p-5 hover:border-ember/40">
            <div className="flex items-center justify-between"><p className="text-sm text-fg-2">{label}</p><Icon className="size-4 text-fg-3" /></div>
            <p className="mt-3 font-display text-3xl font-extrabold">{pub + draft}</p>
            <p className="mt-1 text-xs"><span className="text-[#5bd69a]">{pub} published</span> · <span className="text-solar">{draft} draft</span></p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-surface-1 p-5">
        <h2 className="font-display text-lg font-bold">Pesan terbaru</h2>
        <ul className="mt-3 divide-y divide-line">
          {recentMsgs.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="min-w-0"><span className={m.status === "unread" ? "font-bold" : ""}>{m.name}</span><span className="block truncate text-fg-3">{m.body}</span></span>
              <span className="shrink-0 font-mono text-xs text-fg-3">{new Date(m.createdAt).toLocaleDateString("id-ID")}</span>
            </li>
          ))}
          {!recentMsgs.length && <li className="py-6 text-center text-sm text-fg-3">Belum ada pesan.</li>}
        </ul>
      </section>
    </div>
  );
}
