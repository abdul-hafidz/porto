import { HeroParallax } from "@/components/hero/HeroParallax";
import { PillNav } from "@/components/layout/PillNav";
import { SocialDock } from "@/components/layout/SocialDock";
import { Footer } from "@/components/layout/Footer";
import { About } from "@/components/sections/About";
import { Journey } from "@/components/sections/Journey";
import { PortfolioBlock } from "@/components/sections/SiteBody";
import { Skills } from "@/components/sections/Skills";
import { Gallery } from "@/components/sections/Gallery";
import { Contact } from "@/components/sections/Contact";
import { TopoBackground } from "@/components/ui/TopoBackground";
import { getSiteContent } from "@/lib/data/repo";
import { getGitHub } from "@/lib/github";
import { GitHubSection } from "@/components/sections/GitHubSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const c = await getSiteContent();
  const { profile } = c;
  const github = await getGitHub(profile.socials.github);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    alternateName: profile.nickname,
    jobTitle: profile.roles,
    email: `mailto:${profile.socials.email}`,
    sameAs: [profile.socials.linkedin, profile.socials.instagram, profile.socials.tiktok, profile.socials.github].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PillNav />
      <main>
        <HeroParallax fullName={profile.fullName} roles={profile.roles} />
        <div className="relative">
          <TopoBackground />
          <About profile={profile} />
          <Journey education={c.education} experiences={c.experiences} />
          <PortfolioBlock c={c} />
          {github && <GitHubSection data={github} />}
          <Skills skills={c.skills} />
          <Gallery items={c.gallery} />
          <Contact profile={profile} comments={c.comments} />
        </div>
      </main>
      <Footer name={profile.fullName} />
      <SocialDock socials={profile.socials} />
    </>
  );
}
