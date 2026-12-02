import { InboxManager } from "@/components/dashboard/InboxManager";
import { list } from "@/lib/data/repo";
import type { Message } from "@/lib/data/schemas";

export default async function InboxPage() {
  const messages = await list<Message>("messages");
  return (
    <div>
      <p className="mono-label text-ember">{"// inbox"}</p>
      <h1 className="mb-6 mt-2 font-display text-3xl font-extrabold">Inbox</h1>
      <InboxManager messages={messages} />
    </div>
  );
}
