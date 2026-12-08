#!/usr/bin/env node
/**
 * Snapshot of the GitHub repository for the home page's open-source section:
 * repo stats, every contributor (with a local copy of their avatar), and the
 * repo's daily commit counts for the last 26 weeks.
 *
 *   npm run contributors            # writes src/content/contributors.json + public/contributors/*.png
 *   GITHUB_TOKEN=… npm run contributors   # higher rate limit (5,000/h instead of 60/h)
 *
 * Why a build-time snapshot: the site promises that a visitor's browser makes
 * no third-party requests for the page itself, and the CSP is strict, so the
 * page never calls GitHub or hotlinks avatars. It renders this JSON statically
 * and shows when it was fetched. Nothing here is invented: if the API fails,
 * the script exits without touching the existing files.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OWNER = "positiveabhii";
const REPO = "kiss-the-pdf";
const WEEKS = 26;
const AVATAR_PX = 96;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_JSON = path.join(root, "src/content/contributors.json");
const OUT_AVATARS = path.join(root, "public/contributors");

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "contributors-snapshot-script",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

class RateLimitError extends Error {}

async function gh(pathname, { retries = 4 } = {}) {
  const url = pathname.startsWith("http") ? pathname : `https://api.github.com${pathname}`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers });
    const remaining = res.headers.get("x-ratelimit-remaining");
    if ((res.status === 403 || res.status === 429) && (remaining === "0" || res.headers.get("retry-after"))) {
      const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
      const retryAfter = Number(res.headers.get("retry-after")) * 1000;
      const waitMs = retryAfter || (reset ? reset - Date.now() : 60_000);
      // Short waits (secondary limits) are worth sitting out; an exhausted hourly quota is not.
      if (attempt < retries && waitMs <= 90_000) {
        console.warn(`Rate limited on ${url}; waiting ${Math.ceil(waitMs / 1000)} s…`);
        await new Promise((r) => setTimeout(r, Math.max(waitMs, 1000)));
        continue;
      }
      throw new RateLimitError(
        `GitHub rate limit reached${reset ? ` (resets ${new Date(reset).toISOString()})` : ""}. Set GITHUB_TOKEN for 5,000 requests an hour.`
      );
    }
    // Statistics endpoints answer 202 while GitHub computes them.
    if (res.status === 202 && attempt < retries) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}: ${(await res.text()).slice(0, 200)}`);
    return { data: await res.json(), link: res.headers.get("link") ?? "" };
  }
}

/** Follows `Link: rel="next"` until the list ends (or `max` pages). */
async function ghAll(pathname, max = 20) {
  const out = [];
  let next = `https://api.github.com${pathname}`;
  for (let page = 0; next && page < max; page++) {
    const { data, link } = await gh(next);
    out.push(...data);
    next = /<([^>]+)>;\s*rel="next"/.exec(link)?.[1] ?? null;
  }
  return out;
}

const day = (iso) => iso.slice(0, 10);
const isBot = (c) => c.type === "Bot" || /\[bot\]$/i.test(c.login);

async function main() {
  const repoPath = `/repos/${OWNER}/${REPO}`;
  const { data: repo } = await gh(repoPath);
  const branch = repo.default_branch;

  const contributorsRaw = (await ghAll(`${repoPath}/contributors?per_page=100`)).filter((c) => c.login && !isBot(c));

  const goodFirst = await gh(`/search/issues?q=${encodeURIComponent(`repo:${OWNER}/${REPO} is:issue is:open label:"good first issue"`)}&per_page=1`);
  const openIssues = await gh(`/search/issues?q=${encodeURIComponent(`repo:${OWNER}/${REPO} is:issue is:open`)}&per_page=1`);

  const { data: latest } = await gh(`${repoPath}/commits?sha=${branch}&per_page=1`);
  const lastCommit = latest[0]?.commit?.committer?.date ?? latest[0]?.commit?.author?.date ?? null;

  // The activity window: 26 whole weeks ending with the current week (weeks start on Sunday, as on GitHub).
  const today = new Date();
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - end.getUTCDay() - (WEEKS - 1) * 7);
  const days = [];
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) days.push(day(d.toISOString()));
  const counts = Object.fromEntries(days.map((d) => [d, 0]));

  const recent = await ghAll(`${repoPath}/commits?sha=${branch}&since=${start.toISOString()}&per_page=100`);
  const weeklyBy = new Map();
  const lastBy = new Map();
  for (const c of recent) {
    const d = day(c.commit.author?.date ?? c.commit.committer.date);
    if (!(d in counts)) continue;
    counts[d]++;
    const login = c.author?.login;
    if (login) {
      const week = Math.floor(days.indexOf(d) / 7);
      const arr = weeklyBy.get(login) ?? Array(WEEKS).fill(0);
      arr[week]++;
      weeklyBy.set(login, arr);
      if (!lastBy.has(login) || lastBy.get(login) < d) lastBy.set(login, d);
    }
  }

  const contributors = [];
  for (const c of contributorsRaw) {
    const [{ data: user }, { data: last }] = await Promise.all([gh(`/users/${c.login}`), gh(`${repoPath}/commits?sha=${branch}&author=${c.login}&per_page=1`)]);
    contributors.push({
      login: c.login,
      name: user.name?.trim() || null,
      profile: c.html_url,
      contributions: c.contributions,
      // The author filter misses commits whose email isn't on the account; the activity window catches recent ones.
      lastActive: [last[0] ? day(last[0].commit.author?.date ?? last[0].commit.committer.date) : null, lastBy.get(c.login) ?? null].filter(Boolean).sort().at(-1) ?? null,
      weekly: weeklyBy.get(c.login) ?? Array(WEEKS).fill(0),
      avatar: `/contributors/${c.login.toLowerCase()}.png`,
      avatarUrl: c.avatar_url,
    });
  }
  contributors.sort((a, b) => b.contributions - a.contributions || a.login.localeCompare(b.login));

  // Avatars: downloaded once here, resized and served from this site.
  await mkdir(OUT_AVATARS, { recursive: true });
  const keep = new Set();
  for (const c of contributors) {
    const src = `${c.avatarUrl}${c.avatarUrl.includes("?") ? "&" : "?"}s=${AVATAR_PX * 2}`;
    const res = await fetch(src, { headers: { "User-Agent": headers["User-Agent"] } });
    if (!res.ok) throw new Error(`Avatar ${res.status} for ${c.login}`);
    const png = await sharp(Buffer.from(await res.arrayBuffer())).resize(AVATAR_PX, AVATAR_PX, { fit: "cover" }).png({ compressionLevel: 9, palette: true }).toBuffer();
    const file = `${c.login.toLowerCase()}.png`;
    await writeFile(path.join(OUT_AVATARS, file), png);
    keep.add(file);
    delete c.avatarUrl;
  }
  // Remove avatars of people no longer listed.
  for (const file of await readdir(OUT_AVATARS)) if (file.endsWith(".png") && !keep.has(file)) await rm(path.join(OUT_AVATARS, file));

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    repo: {
      fullName: repo.full_name,
      url: repo.html_url,
      defaultBranch: branch,
      license: repo.license?.spdx_id ?? null,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      watchers: repo.subscribers_count,
      openIssues: openIssues.data.total_count,
      goodFirstIssues: goodFirst.data.total_count,
      lastCommit,
      createdAt: repo.created_at,
    },
    activity: {
      weeks: WEEKS,
      start: days[0],
      end: days.at(-1),
      days: days.map((d) => counts[d]),
      total: days.reduce((sum, d) => sum + counts[d], 0),
    },
    contributors,
  };

  await mkdir(path.dirname(OUT_JSON), { recursive: true });
  // One line per array of numbers, so the file diffs cleanly.
  const json = JSON.stringify(snapshot, null, 2).replace(/\[\s+(\d+(?:,\s+\d+)*)\s+\]/g, (_, nums) => `[${nums.split(/,\s+/).join(", ")}]`);
  await writeFile(OUT_JSON, `${json}\n`);
  console.log(
    `contributors.json: ${contributors.length} contributors, ${snapshot.repo.stars} stars, ${snapshot.repo.forks} forks, ${snapshot.activity.total} commits in ${WEEKS} weeks, ${snapshot.repo.goodFirstIssues} good first issues.`
  );
}

main().catch((err) => {
  console.error(err instanceof RateLimitError ? err.message : err);
  console.error("contributors.json was not changed.");
  process.exit(1);
});
