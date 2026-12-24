/**
 * Parses the many shapes of GitHub URLs (web, raw, SSH, clone, jsDelivr,
 * shorthand) and generates every related link. Pure string work: nothing is
 * fetched, so a branch name that contains "/" can't be told apart from a
 * folder; the caller chooses how many path segments belong to the ref.
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
export type GithubKind = "repo" | "tree" | "blob" | "raw" | "blame" | "commit" | "pull" | "issue" | "release" | "releases" | "archive" | "compare" | "actions" | "gist" | "user";

export type GithubRef = {
  kind: GithubKind;
  owner: string;
  repo: string;
  ref?: string;
  path?: string;
  number?: number;
  sha?: string;
  lines?: string;
  gistId?: string;
  /** The ref/path split may be ambiguous (branch names can contain "/"). */
  ambiguous?: boolean;
};

const NAME = /^[A-Za-z0-9_.-]+$/;

function clean(repo: string) {
  return repo.replace(/\.git$/, "");
}

function splitRefPath(segs: string[], refSegments: number): { ref?: string; path?: string; ambiguous: boolean } {
  if (!segs.length) return { ambiguous: false };
  const n = Math.max(1, Math.min(refSegments, segs.length));
  const ref = segs.slice(0, n).join("/");
  const path = segs.slice(n).join("/");
  // A 40-hex SHA or a single remaining segment can't be split differently.
  const ambiguous = !/^[0-9a-f]{40}$/.test(segs[0]) && segs.length > 1;
  return { ref, path: path || undefined, ambiguous };
}

function decode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Throws an Error with a helpful message when the input isn't a GitHub URL. */
export function parseGithubUrl(input: string, refSegments = 1): GithubRef {
  let s = input.trim();
  if (!s) throw new Error(msg("Paste a GitHub URL, an SSH clone address or owner/repo."));

  // SSH: git@github.com:owner/repo.git
  let m = /^(?:ssh:\/\/)?git@github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(s);
  if (m) return { kind: "repo", owner: m[1], repo: clean(m[2]) };
  m = /^git:\/\/github\.com\/([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(s);
  if (m) return { kind: "repo", owner: m[1], repo: clean(m[2]) };

  // Shorthand owner/repo (optionally with @ref or #ref)
  m = /^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[@#]([^\s]+))?$/.exec(s);
  if (m && !s.includes(".com") && !s.includes(".net")) return { kind: m[3] ? "tree" : "repo", owner: m[1], repo: m[2], ref: m[3] };

  if (!/^[a-z]+:\/\//i.test(s)) s = `https://${s}`;
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    throw new Error(msg("That doesn't look like a URL. Try https://github.com/owner/repo."));
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const segs = url.pathname.split("/").filter(Boolean).map(decode);
  const hash = url.hash.replace(/^#/, "");
  const lines = /^L\d+(?:C\d+)?(?:-L\d+(?:C\d+)?)?$/.test(hash) ? hash : undefined;

  if (host === "raw.githubusercontent.com") {
    if (segs.length < 3) throw new Error(msg("A raw URL needs owner, repo, branch and file path."));
    const [owner, repo, ...rest] = segs;
    // Newer raw links spell the ref out: refs/heads/<branch>/path
    if (rest[0] === "refs" && (rest[1] === "heads" || rest[1] === "tags") && rest.length > 2) {
      const { ref, path, ambiguous } = splitRefPath(rest.slice(2), refSegments);
      return { kind: "raw", owner, repo, ref, path, ambiguous };
    }
    const { ref, path, ambiguous } = splitRefPath(rest, refSegments);
    return { kind: "raw", owner, repo, ref, path, ambiguous };
  }

  if (host === "cdn.jsdelivr.net" && segs[0] === "gh" && segs.length >= 3) {
    const [repoRef, ...path] = segs.slice(2);
    const [repo, ref] = repoRef.split("@");
    return { kind: path.length ? "blob" : "tree", owner: segs[1], repo, ref, path: path.join("/") || undefined };
  }

  if (host === "gist.github.com" || host === "gist.githubusercontent.com") {
    if (segs.length >= 2) return { kind: "gist", owner: segs[0], repo: "", gistId: segs[1] };
    throw new Error(msg("A gist URL looks like gist.github.com/user/id."));
  }

  if (host !== "github.com") throw new UiError(msg("\"{host}\" is not github.com. This tool reads github.com, raw.githubusercontent.com, gist and jsDelivr links."), { host });
  if (segs.length === 0) throw new Error(msg("Add the owner and repository, e.g. github.com/vercel/next.js."));
  const [owner, rawRepo, section, ...rest] = segs;
  if (!rawRepo) return { kind: "user", owner, repo: "" };
  if (!NAME.test(owner) || !NAME.test(rawRepo)) throw new Error(msg("The owner or repository name has characters GitHub doesn't allow."));
  const repo = clean(rawRepo);
  const base = { owner, repo };

  switch (section) {
    case undefined:
      return { kind: "repo", ...base };
    case "tree":
    case "blob":
    case "raw":
    case "blame": {
      const { ref, path, ambiguous } = splitRefPath(rest, refSegments);
      if (!ref) return { kind: "repo", ...base };
      return { kind: section, ...base, ref, path, ambiguous, lines };
    }
    case "commit":
    case "commits":
      return rest[0] ? { kind: "commit", ...base, sha: rest[0], ref: rest[0] } : { kind: "repo", ...base };
    case "pull":
    case "pulls":
      return rest[0] && /^\d+$/.test(rest[0]) ? { kind: "pull", ...base, number: Number(rest[0]) } : { kind: "repo", ...base };
    case "issues":
      return rest[0] && /^\d+$/.test(rest[0]) ? { kind: "issue", ...base, number: Number(rest[0]) } : { kind: "repo", ...base };
    case "releases":
      if (rest[0] === "tag" && rest[1]) return { kind: "release", ...base, ref: rest.slice(1).join("/") };
      if (rest[0] === "download" && rest[1]) return { kind: "release", ...base, ref: rest[1], path: rest.slice(2).join("/") || undefined };
      return { kind: "releases", ...base };
    case "archive": {
      const file = rest.join("/").replace(/\.(zip|tar\.gz)$/, "");
      const ref = file.replace(/^refs\/(heads|tags)\//, "");
      return { kind: "archive", ...base, ref };
    }
    case "compare":
      return { kind: "compare", ...base, ref: rest.join("/") };
    case "actions":
      return { kind: "actions", ...base };
    default:
      return { kind: "repo", ...base };
  }
}

export type GithubLink = { label: string; value: string; hint?: string };

const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");

/** Every useful link or command for a parsed reference. `defaultRef` fills in when the URL has no branch. */
export function githubLinks(r: GithubRef, defaultRef = "main"): GithubLink[] {
  if (r.kind === "gist") {
    return [
      { label: msg("Gist"), value: `https://gist.github.com/${r.owner}/${r.gistId}` },
      { label: msg("Clone (HTTPS)"), value: `git clone https://gist.github.com/${r.gistId}.git` },
      { label: msg("Clone (SSH)"), value: `git clone git@gist.github.com:${r.gistId}.git` },
      { label: msg("Embed script"), value: `<script src="https://gist.github.com/${r.owner}/${r.gistId}.js"></script>` },
    ];
  }
  if (r.kind === "user") return [{ label: msg("Profile"), value: `https://github.com/${r.owner}` }, { label: msg("Repositories"), value: `https://github.com/${r.owner}?tab=repositories` }];

  const repoUrl = `https://github.com/${r.owner}/${r.repo}`;
  const isRefLike = r.kind !== "pull" && r.kind !== "issue" && r.kind !== "compare";
  const ref = (isRefLike && r.ref) || defaultRef;
  const path = r.path ? enc(r.path) : "";
  const lineHash = r.lines ? `#${r.lines}` : "";
  const out: GithubLink[] = [{ label: msg("Repository"), value: repoUrl }];

  if (r.kind === "pull") out.push({ label: msg("Pull request"), value: `${repoUrl}/pull/${r.number}` }, { label: msg("PR diff"), value: `${repoUrl}/pull/${r.number}.diff` }, { label: msg("PR patch"), value: `${repoUrl}/pull/${r.number}.patch` }, { label: msg("Check out the PR"), value: `gh pr checkout ${r.number} -R ${r.owner}/${r.repo}` });
  if (r.kind === "issue") out.push({ label: msg("Issue"), value: `${repoUrl}/issues/${r.number}` });
  if (r.kind === "commit") out.push({ label: msg("Commit"), value: `${repoUrl}/commit/${r.sha}` }, { label: msg("Commit patch"), value: `${repoUrl}/commit/${r.sha}.patch` });
  if (r.kind === "release") out.push({ label: msg("Release"), value: `${repoUrl}/releases/tag/${enc(r.ref!)}` });

  if (path) {
    out.push(
      { label: msg("File (blob)"), value: `${repoUrl}/blob/${enc(ref)}/${path}${lineHash}` },
      { label: msg("Raw file"), value: `https://raw.githubusercontent.com/${r.owner}/${r.repo}/${enc(ref)}/${path}` },
      { label: msg("Folder (tree)"), value: `${repoUrl}/tree/${enc(ref)}/${path.split("/").slice(0, -1).join("/")}`.replace(/\/$/, "") },
      { label: msg("Blame"), value: `${repoUrl}/blame/${enc(ref)}/${path}` },
      { label: msg("History of this file"), value: `${repoUrl}/commits/${enc(ref)}/${path}` },
      { label: msg("jsDelivr CDN"), value: `https://cdn.jsdelivr.net/gh/${r.owner}/${r.repo}@${ref}/${path}`, hint: msg("Public repos only. Pin a tag or commit for production.") }
    );
  } else {
    out.push({ label: msg("Tree at ref"), value: `${repoUrl}/tree/${enc(ref)}` });
  }

  out.push(
    { label: msg("Clone (HTTPS)"), value: `git clone ${repoUrl}.git` },
    { label: msg("Clone (SSH)"), value: `git clone git@github.com:${r.owner}/${r.repo}.git` },
    { label: msg("Clone this ref only"), value: `git clone --branch ${ref} --single-branch --depth 1 ${repoUrl}.git`, hint: r.kind === "commit" ? msg("--branch needs a branch or tag; for a commit, clone then git checkout the SHA.") : undefined },
    { label: msg("GitHub CLI"), value: `gh repo clone ${r.owner}/${r.repo}` },
    { label: msg("Download ZIP"), value: `${repoUrl}/archive/${enc(ref)}.zip` },
    { label: msg("Download tar.gz"), value: `${repoUrl}/archive/${enc(ref)}.tar.gz` },
    { label: msg("npm install from GitHub"), value: `npm install github:${r.owner}/${r.repo}#${ref}` },
    { label: msg("REST API"), value: `https://api.github.com/repos/${r.owner}/${r.repo}` }
  );
  return out;
}
