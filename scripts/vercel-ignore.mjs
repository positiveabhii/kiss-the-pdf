#!/usr/bin/env node
/**
 * Vercel's "Ignored Build Step" (vercel.json → ignoreCommand). Exit 0 skips the
 * deployment, exit 1 builds it.
 *
 * Every deployment starts with an empty ISR cache, so each translated page is
 * rendered and written again on its next visit. Commits that can't change the
 * site (docs, tests, CI, the MCP package, reports) therefore skip deploying.
 * When in doubt (no previous deployment, unknown history) it builds.
 */
import { execFileSync } from "node:child_process";

const NOT_THE_SITE = [
  /^[^/]+\.md$/, // README, CONTRIBUTING, ROADMAP… (the site only links to them)
  /^\.github\//,
  /^packages\//, // the MCP server is published separately
  /^reports\//,
  /^scripts\/proof\//,
  /\.test\.tsx?$/,
  /^LICENSE$/,
];

const previous = process.env.VERCEL_GIT_PREVIOUS_SHA;
const current = process.env.VERCEL_GIT_COMMIT_SHA || "HEAD";
if (!previous) {
  console.log("vercel-ignore: no previous deployment, building");
  process.exit(1);
}

let changed;
try {
  changed = execFileSync("git", ["diff", "--name-only", previous, current], { encoding: "utf8" }).split("\n").filter(Boolean);
} catch {
  console.log("vercel-ignore: previous deployment's commit isn't in this clone, building");
  process.exit(1);
}

const site = changed.filter((file) => !NOT_THE_SITE.some((pattern) => pattern.test(file)));
if (changed.length > 0 && site.length === 0) {
  console.log(`vercel-ignore: ${changed.length} changed file(s), none part of the site, skipping`);
  process.exit(0);
}
console.log(`vercel-ignore: ${site.length} site file(s) changed (e.g. ${site.slice(0, 3).join(", ") || "none listed"}), building`);
process.exit(1);
