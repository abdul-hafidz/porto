"use client";
import { useState } from "react";
import { Archive, type PortfolioTab } from "./Archive";
import { PortfolioWord } from "./PortfolioWord";
import { Portfolio } from "./Portfolio";
import type { SiteContent } from "@/lib/data/repo";

/** Archive folder & tab Portfolio berbagi state tab aktif. */
export function PortfolioBlock({ c }: { c: SiteContent }) {
  const [tab, setTab] = useState<PortfolioTab>("projects");
  const first = (arr: { coverUrl?: string; imageUrl?: string }[]) =>
    arr.map((a) => a.coverUrl ?? a.imageUrl).filter((v): v is string => Boolean(v)).slice(0, 3);
  return (
    <>
      <Archive
        onOpen={setTab}
        folders={[
          { tab: "projects", label: "Projects", count: c.projects.length, previews: first(c.projects) },
          { tab: "certificates", label: "Certificates", count: c.certificates.length, previews: first(c.certificates) },
          { tab: "awards", label: "Awards", count: c.awards.length, previews: first(c.awards) },
        ]}
      />
      <PortfolioWord />
      <Portfolio projects={c.projects} certificates={c.certificates} awards={c.awards} tab={tab} setTab={setTab} />
    </>
  );
}
