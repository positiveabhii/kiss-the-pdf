import { describe, expect, it } from "vitest";
import { githubLinks, parseGithubUrl } from "./github-url-core";

describe("parseGithubUrl", () => {
  it("reads repo URLs in every common form", () => {
    for (const s of [
      "https://github.com/vercel/next.js",
      "https://github.com/vercel/next.js.git",
      "github.com/vercel/next.js/",
      "http://www.github.com/vercel/next.js?tab=readme",
      "git@github.com:vercel/next.js.git",
      "ssh://git@github.com/vercel/next.js.git",
      "git://github.com/vercel/next.js.git",
      "vercel/next.js",
    ]) {
      expect(parseGithubUrl(s), s).toMatchObject({ kind: "repo", owner: "vercel", repo: "next.js" });
    }
  });
  it("splits blob URLs into ref and path, keeping line anchors", () => {
    expect(parseGithubUrl("https://github.com/facebook/react/blob/main/packages/react/index.js#L10-L20")).toEqual({
      kind: "blob",
      owner: "facebook",
      repo: "react",
      ref: "main",
      path: "packages/react/index.js",
      lines: "L10-L20",
      ambiguous: true,
    });
  });
  it("lets the caller resolve branch names with slashes", () => {
    const r = parseGithubUrl("https://github.com/o/r/tree/feature/login/src/app", 2);
    expect(r).toMatchObject({ kind: "tree", ref: "feature/login", path: "src/app" });
  });
  it("is not ambiguous for full SHAs", () => {
    const sha = "a".repeat(40);
    expect(parseGithubUrl(`https://github.com/o/r/blob/${sha}/README.md`).ambiguous).toBe(false);
  });
  it("reads raw URLs, including refs/heads form", () => {
    expect(parseGithubUrl("https://raw.githubusercontent.com/o/r/v1.2.0/dist/app.js")).toMatchObject({ kind: "raw", ref: "v1.2.0", path: "dist/app.js" });
    expect(parseGithubUrl("https://raw.githubusercontent.com/o/r/refs/heads/main/a.txt")).toMatchObject({ kind: "raw", ref: "main", path: "a.txt" });
  });
  it("reads commits, PRs, issues, releases and archives", () => {
    expect(parseGithubUrl("https://github.com/o/r/pull/12/files")).toMatchObject({ kind: "pull", number: 12 });
    expect(parseGithubUrl("https://github.com/o/r/issues/7")).toMatchObject({ kind: "issue", number: 7 });
    expect(parseGithubUrl("https://github.com/o/r/commit/abc1234")).toMatchObject({ kind: "commit", sha: "abc1234" });
    expect(parseGithubUrl("https://github.com/o/r/releases/tag/v2.0.0")).toMatchObject({ kind: "release", ref: "v2.0.0" });
    expect(parseGithubUrl("https://github.com/o/r/archive/refs/heads/dev.zip")).toMatchObject({ kind: "archive", ref: "dev" });
  });
  it("reads jsDelivr and gist links", () => {
    expect(parseGithubUrl("https://cdn.jsdelivr.net/gh/o/r@1.0.0/dist/x.min.js")).toMatchObject({ kind: "blob", owner: "o", repo: "r", ref: "1.0.0", path: "dist/x.min.js" });
    expect(parseGithubUrl("https://gist.github.com/octocat/6cad326836d38bd3a7ae")).toMatchObject({ kind: "gist", gistId: "6cad326836d38bd3a7ae" });
  });
  it("decodes encoded paths", () => {
    expect(parseGithubUrl("https://github.com/o/r/blob/main/docs/My%20File.md").path).toBe("docs/My File.md");
  });
  it("explains bad input", () => {
    expect(() => parseGithubUrl("")).toThrow(/Paste/);
    expect(() => parseGithubUrl("https://gitlab.com/o/r")).toThrow(/not github.com/);
  });
});

describe("githubLinks", () => {
  it("builds file links", () => {
    const links = Object.fromEntries(githubLinks(parseGithubUrl("https://github.com/o/r/blob/dev/src/My File.ts#L3")).map((l) => [l.label, l.value]));
    expect(links["Raw file"]).toBe("https://raw.githubusercontent.com/o/r/dev/src/My%20File.ts");
    expect(links["File (blob)"]).toBe("https://github.com/o/r/blob/dev/src/My%20File.ts#L3");
    expect(links["Folder (tree)"]).toBe("https://github.com/o/r/tree/dev/src");
    expect(links["Clone (SSH)"]).toBe("git clone git@github.com:o/r.git");
    expect(links["Download ZIP"]).toBe("https://github.com/o/r/archive/dev.zip");
    expect(links["jsDelivr CDN"]).toBe("https://cdn.jsdelivr.net/gh/o/r@dev/src/My%20File.ts");
  });
  it("uses the default branch for a bare repo", () => {
    const links = Object.fromEntries(githubLinks(parseGithubUrl("o/r"), "master").map((l) => [l.label, l.value]));
    expect(links["Tree at ref"]).toBe("https://github.com/o/r/tree/master");
    expect(links["GitHub CLI"]).toBe("gh repo clone o/r");
  });
});
