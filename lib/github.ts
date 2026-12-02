import "server-only";

/** Data publik GitHub (tanpa token). Di-cache 1 jam oleh Next.js; gagal → null, situs tetap jalan. */
export type GitHubRepo = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  topics: string[];
};

export type GitHubData = {
  login: string;
  name: string | null;
  avatarUrl: string;
  url: string;
  publicRepos: number;
  followers: number;
  repos: GitHubRepo[];
};

/** "https://github.com/abdul-hafidz" atau "abdul-hafidz" → "abdul-hafidz" */
export function githubUsername(value?: string) {
  if (!value) return null;
  const m = value.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([A-Za-z0-9-]{1,39})\/?$/);
  return m?.[1] ?? null;
}

const HEADERS = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site", "X-GitHub-Api-Version": "2022-11-28" };

export async function getGitHub(profileUrl?: string): Promise<GitHubData | null> {
  const user = githubUsername(profileUrl);
  if (!user) return null;
  try {
    const opts = { headers: HEADERS, next: { revalidate: 3600 } };
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${user}`, opts),
      fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=30`, opts),
    ]);
    if (!uRes.ok || !rRes.ok) return null;
    const u = await uRes.json();
    const repos = (await rRes.json()) as Array<Record<string, unknown>>;
    return {
      login: String(u.login),
      name: (u.name as string) || null,
      avatarUrl: String(u.avatar_url),
      url: String(u.html_url),
      publicRepos: Number(u.public_repos ?? 0),
      followers: Number(u.followers ?? 0),
      repos: repos
        .filter((r) => !r.fork && !r.archived)
        .slice(0, 6)
        .map((r) => ({
          name: String(r.name),
          description: (r.description as string) || null,
          url: String(r.html_url),
          homepage: (r.homepage as string) || null,
          language: (r.language as string) || null,
          stars: Number(r.stargazers_count ?? 0),
          forks: Number(r.forks_count ?? 0),
          pushedAt: String(r.pushed_at),
          topics: Array.isArray(r.topics) ? (r.topics as string[]).slice(0, 4) : [],
        })),
    };
  } catch {
    return null;
  }
}
