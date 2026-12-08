import snapshot from "@/content/contributors.json";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/site-facts";

/**
 * The GitHub snapshot behind the home page's open-source section and the
 * footer strip. Written by `npm run contributors` (scripts/contributors.mjs);
 * the page never calls GitHub from the visitor's browser.
 */

export type Contributor = (typeof snapshot.contributors)[number];

export const REPO = snapshot.repo;
export const CONTRIBUTORS: Contributor[] = snapshot.contributors;
export const ACTIVITY = snapshot.activity;

const repoUrl = siteConfig.contact.github;

/** Where each "help out" action goes. Templates live in the repo's .github/ISSUE_TEMPLATE. */
export const REPO_LINKS = {
  repo: repoUrl,
  goodFirstIssues: `${repoUrl}/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22`,
  openIssues: `${repoUrl}/issues`,
  suggestIdea: `${repoUrl}/issues/new?template=feature_request.yml`,
  proposeTool: `${repoUrl}/issues/new?template=new_tool.yml`,
  contributing: `${repoUrl}/blob/main/CONTRIBUTING.md`,
  licence: `${repoUrl}/blob/main/LICENSE`,
  contributors: `${repoUrl}/graphs/contributors`,
} as const;

const isoDay = (iso: string) => iso.slice(0, 10);

/** "8 December 2026": when the snapshot was taken. */
export const SNAPSHOT_DATE = formatDate(isoDay(snapshot.fetchedAt));
/** Date of the newest commit on the default branch, as of the snapshot. */
export const LAST_COMMIT_DATE = REPO.lastCommit ? formatDate(isoDay(REPO.lastCommit)) : null;

/** "8 Dec 2026" for tight spaces. */
export function shortDate(iso: string): string {
  return new Date(`${isoDay(iso)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Commits per week across the activity window (the daily counts summed by week). */
export const WEEKLY_COMMITS: number[] = Array.from({ length: ACTIVITY.weeks }, (_, w) => ACTIVITY.days.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0));
/** Weeks in the window with at least one commit. */
export const ACTIVE_WEEKS = WEEKLY_COMMITS.filter((n) => n > 0).length;

/** Consecutive weeks with commits, counting back from the current week. */
export function weekStreak(weekly: number[]): number {
  let streak = 0;
  for (let i = weekly.length - 1; i >= 0 && weekly[i] > 0; i--) streak++;
  return streak;
}

/** 0–4 intensity for a heatmap cell: none, 1, 2–4, 5–9, 10 or more commits. */
export function level(count: number): 0 | 1 | 2 | 3 | 4 {
  return count <= 0 ? 0 : count === 1 ? 1 : count < 5 ? 2 : count < 10 ? 3 : 4;
}
export const LEVEL_LABELS = ["No commits", "1 commit", "2–4 commits", "5–9 commits", "10+ commits"] as const;

/** Tailwind fill per intensity level (mint scale, matching the "active" dots elsewhere). */
export const LEVEL_FILL = ["bg-ink/[0.08]", "bg-[#c9f3dc]", "bg-mint", "bg-[#4fcf8d]", "bg-[#1f9a5c]"] as const;

/** Name to show for a contributor: their GitHub display name, else the login. */
export const displayName = (c: Contributor) => c.name ?? c.login;
