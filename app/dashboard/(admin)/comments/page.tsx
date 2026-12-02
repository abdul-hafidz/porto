import { CommentsManager } from "@/components/dashboard/InboxManager";
import { list } from "@/lib/data/repo";
import type { Comment } from "@/lib/data/schemas";

export default async function CommentsPage() {
  const comments = await list<Comment>("comments");
  return (
    <div>
      <p className="mono-label text-ember">{"// comments"}</p>
      <h1 className="mb-6 mt-2 font-display text-3xl font-extrabold">Moderasi Komentar</h1>
      <CommentsManager comments={comments} />
    </div>
  );
}
