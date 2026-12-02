import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/dashboard/ResourceManager";
import { RESOURCE_CONFIG } from "@/lib/dashboard/fields";
import { list } from "@/lib/data/repo";
import { isResource } from "@/lib/data/schemas";

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const cfg = RESOURCE_CONFIG[resource];
  if (!cfg || !isResource(resource)) notFound();
  const rows = await list<{ id: string } & Record<string, unknown>>(resource);
  return (
    <div>
      <p className="mono-label text-ember">{`// ${resource}`}</p>
      <h1 className="mb-6 mt-2 font-display text-3xl font-extrabold">{cfg.title}</h1>
      <ResourceManager resource={resource} rows={rows} />
    </div>
  );
}
