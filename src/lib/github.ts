import "server-only";

/**
 * Public GitHub activity for the home page. No token: the unauthenticated API
 * allows 60 requests an hour per server, and this runs at most once an hour
 * (Next.js caches the fetches), using 1 + up to 4 requests. Any failure
 * returns null and the section hides itself.
 */

export const GITHUB_USER = "NicksonX";

export interface RepoActivity {
  name: string;
  url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  pushedAt: string;
  lastCommit: { message: string; url: string; date: string } | null;
}

export interface GitHubActivity {
  profileUrl: string;
  publicRepos: number;
  repos: RepoActivity[];
}

const HEADERS = { Accept: "application/vnd.github+json", "User-Agent": "nickson-labs-portfolio" };
const HOUR = 3600;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: HOUR } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface ApiRepo {
  name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  pushed_at: string;
  fork: boolean;
  full_name: string;
}

interface ApiCommit {
  html_url: string;
  commit: { message: string; author: { date: string } | null };
}

export async function getGitHubActivity(limit = 4): Promise<GitHubActivity | null> {
  const [user, repos] = await Promise.all([
    getJson<{ public_repos: number; html_url: string }>(`https://api.github.com/users/${GITHUB_USER}`),
    getJson<ApiRepo[]>(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=12`),
  ]);
  if (!user || !repos) return null;

  // Skip forks and throwaway test repositories
  const picked = repos.filter((r) => !r.fork && !/test/i.test(r.name)).slice(0, limit);

  const withCommits = await Promise.all(
    picked.map(async (r): Promise<RepoActivity> => {
      const commits = await getJson<ApiCommit[]>(`https://api.github.com/repos/${r.full_name}/commits?per_page=1`);
      const c = commits?.[0];
      return {
        name: r.name.replace(/-+$/, ""),
        url: r.html_url,
        homepage: r.homepage || null,
        description: r.description?.trim() || null,
        language: r.language,
        pushedAt: r.pushed_at,
        lastCommit: c
          ? { message: c.commit.message.split("\n")[0], url: c.html_url, date: c.commit.author?.date ?? r.pushed_at }
          : null,
      };
    }),
  );

  return { profileUrl: user.html_url, publicRepos: user.public_repos, repos: withCommits };
}

/** "3 hours ago", "yesterday", "12 days ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  if (d === 1) return "yesterday";
  if (d < 30) return `${d} days ago`;
  const m = Math.round(d / 30);
  return m === 1 ? "a month ago" : `${m} months ago`;
}
