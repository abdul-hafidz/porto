import { Sidebar } from "@/components/dashboard/Sidebar";
import { requireAdminPage } from "@/lib/auth/guard";
import { list } from "@/lib/data/repo";
import type { Comment, Message } from "@/lib/data/schemas";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const [messages, comments] = await Promise.all([list<Message>("messages"), list<Comment>("comments")]);
  const counts = {
    unread: messages.filter((m) => m.status === "unread").length,
    pending: comments.filter((c) => c.status === "pending").length,
  };
  return (
    <div className="grid min-h-svh lg:grid-cols-[260px_1fr]">
      <div className="hidden lg:block lg:sticky lg:top-0 lg:h-svh"><Sidebar counts={counts} /></div>
      <div className="min-w-0">
        <details className="border-b border-line lg:hidden">
          <summary className="cursor-pointer px-5 py-4 font-display font-bold">☰ Menu</summary>
          <div className="h-[70svh]"><Sidebar counts={counts} /></div>
        </details>
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
