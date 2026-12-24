import type { CommitInput } from "./commit-core";
import { msg } from "@/i18n/msg";

/**
 * Commit message templates for everyday situations. Each fills the type,
 * scope, subject, body and footers with a worked example that follows
 * Conventional Commits 1.0.0, so you only replace the specifics. Co-authors
 * and the wrap width you set are kept.
 */
export type CommitTemplate = {
  id: string;
  name: string;
  group: "Features" | "Fixes" | "Breaking" | "Dependencies & build" | "Docs & tests" | "Releases & reverts";
  description: string;
  commit: Pick<CommitInput, "type" | "scope" | "subject" | "body" | "breaking" | "breakingNote" | "issues" | "issueKeyword">;
  tags?: string[];
};

const c = (
  type: string,
  scope: string,
  subject: string,
  body = "",
  extra: Partial<Pick<CommitInput, "breaking" | "breakingNote" | "issues" | "issueKeyword">> = {}
): CommitTemplate["commit"] => ({ type, scope, subject, body, breaking: false, breakingNote: "", issues: "", issueKeyword: "Closes", ...extra });

export const COMMIT_TEMPLATES: CommitTemplate[] = [
  {
    id: "feat-scoped",
    name: "New feature with scope",
    group: msg("Features"),
    description: "A user-facing feature in one area, closing its issue.",
    commit: c("feat", "checkout", "add saved addresses at checkout", "Signed-in customers can pick a saved address instead of typing it again. Up to five addresses are stored per account.", { issues: "214" }),
  },
  {
    id: "feat-flagged",
    name: "Feature behind a flag",
    group: msg("Features"),
    description: "Ship code dark and say how to switch it on.",
    commit: c("feat", "search", "add typo-tolerant search behind a flag", "Disabled by default. Set SEARCH_FUZZY=true to enable it for testing.\n\n- matches up to two typos per word\n- exact matches still rank first", { issues: "PROJ-88", issueKeyword: "Refs" }),
  },
  {
    id: "feat-api-endpoint",
    name: "New API endpoint",
    group: msg("Features"),
    description: "Document a new endpoint and its response in the body.",
    commit: c("feat", "api", "add GET /v1/invoices/{id}/pdf", "Returns the invoice as a PDF with Content-Disposition: attachment. Responds 404 for invoices the caller cannot see.", { issues: "301" }),
  },
  {
    id: "feat-ui",
    name: "UI improvement",
    group: msg("Features"),
    description: "A visible change to a screen or component.",
    commit: c("feat", "ui", "show upload progress on large files", "Files over 5 MB now show a progress bar and a cancel button."),
  },
  {
    id: "fix-with-issue",
    name: "Bug fix with issue",
    group: msg("Fixes"),
    description: "Explain the cause and the fix, and close the report.",
    commit: c("fix", "auth", "keep users signed in after token refresh", "The refresh handler replaced the session cookie without its SameSite attribute, so some browsers dropped it on the next request.", { issues: "512", issueKeyword: "Fixes" }),
  },
  {
    id: "fix-crash",
    name: "Crash fix",
    group: msg("Fixes"),
    description: "A guard against a crash, with how to reproduce it.",
    commit: c("fix", "reports", "handle empty date ranges without crashing", "Choosing the same start and end date divided by zero when averaging per day. Treat it as a one-day range instead.", { issues: "77", issueKeyword: "Fixes" }),
  },
  {
    id: "fix-security",
    name: "Security fix",
    group: msg("Fixes"),
    description: "A vulnerability fix, described without exploit detail.",
    commit: c("fix", "uploads", "reject file names with path separators", "Uploaded file names are now reduced to their base name before saving.", { issues: "SEC-12", issueKeyword: "Refs" }),
  },
  {
    id: "perf",
    name: "Performance improvement",
    group: msg("Fixes"),
    description: "A measurable speed-up; give the before and after.",
    commit: c("perf", "db", "add index on orders.customer_id", "The order history query went from about 900 ms to 12 ms on a copy of production data."),
  },
  {
    id: "hotfix",
    name: "Production hotfix",
    group: msg("Fixes"),
    description: "An urgent fix that patch-releases straight away.",
    commit: c("fix", "payments", "retry webhook delivery on 502 responses", "The payment provider returns 502 during its deploys; we now retry three times with backoff before marking the event failed.", { issues: "INC-41", issueKeyword: "Refs" }),
  },
  {
    id: "breaking-api",
    name: "Breaking API change",
    group: msg("Breaking"),
    description: "Adds ! and a BREAKING CHANGE footer with the migration.",
    commit: c("feat", "api", "require an API version header", "", { breaking: true, breakingNote: "Requests without an Api-Version header are rejected with 400. Send Api-Version: 2026-01-01 to keep the current behaviour." }),
  },
  {
    id: "breaking-config",
    name: "Renamed config option",
    group: msg("Breaking"),
    description: "A setting renamed or removed, with the new name.",
    commit: c("refactor", "config", "rename cacheTTL to cacheMaxAge", "", { breaking: true, breakingNote: "cacheTTL is no longer read. Rename it to cacheMaxAge in your config; the value and unit (seconds) are unchanged." }),
  },
  {
    id: "breaking-runtime",
    name: "Dropped runtime support",
    group: msg("Breaking"),
    description: "Raising the minimum Node, Python or browser version.",
    commit: c("build", "", "drop support for Node 18", "Node 18 is past end of life.", { breaking: true, breakingNote: "Node 20 or later is required." }),
  },
  {
    id: "deps-bump",
    name: "Dependency bump",
    group: msg("Dependencies & build"),
    description: "Routine version update of one package.",
    commit: c("build", "deps", "bump pdf-lib from 1.17.0 to 1.17.1", "Patch release with a fix for fonts with empty name tables."),
  },
  {
    id: "deps-security",
    name: "Security update of a dependency",
    group: msg("Dependencies & build"),
    description: "Upgrade a package to pick up an advisory fix.",
    commit: c("fix", "deps", "upgrade the XML parser to a patched release", "Picks up the upstream fix for entity expansion. No API changes for us."),
  },
  {
    id: "ci-workflow",
    name: "CI workflow change",
    group: msg("Dependencies & build"),
    description: "Changes to the pipeline only; no release.",
    commit: c("ci", "", "run tests on pull requests in parallel shards", "Splits the suite into four shards, cutting CI time from 14 to about 5 minutes."),
  },
  {
    id: "build-tooling",
    name: "Build tooling",
    group: msg("Dependencies & build"),
    description: "Bundler, compiler or Docker image changes.",
    commit: c("build", "docker", "use a multi-stage build for the API image", "The final image no longer contains the compiler toolchain; it shrinks from 1.1 GB to 180 MB."),
  },
  {
    id: "refactor",
    name: "Refactor",
    group: msg("Dependencies & build"),
    description: "Restructure code with no change in behaviour.",
    commit: c("refactor", "orders", "extract tax calculation into its own module", "No behaviour change. Makes the GST and VAT rules testable on their own."),
  },
  {
    id: "chore",
    name: "Housekeeping",
    group: msg("Dependencies & build"),
    description: "Maintenance that touches neither src nor tests.",
    commit: c("chore", "", "remove unused feature flags", "Both flags have been on for every customer since March."),
  },
  {
    id: "docs-readme",
    name: "Documentation update",
    group: msg("Docs & tests"),
    description: "README, guides or code comments only.",
    commit: c("docs", "readme", "explain local setup with Docker Compose"),
  },
  {
    id: "test-regression",
    name: "Regression test",
    group: msg("Docs & tests"),
    description: "Add a test that pins a fixed bug.",
    commit: c("test", "auth", "cover token refresh across tabs", "Reproduces the sign-out bug fixed earlier so it cannot come back.", { issues: "512", issueKeyword: "Refs" }),
  },
  {
    id: "style-format",
    name: "Formatting only",
    group: msg("Docs & tests"),
    description: "Whitespace or formatter run with no code change.",
    commit: c("style", "", "apply formatter to the whole repository", "Generated by the formatter; no manual edits. Add this commit to .git-blame-ignore-revs."),
  },
  {
    id: "release",
    name: "Release commit",
    group: msg("Releases & reverts"),
    description: "Version bump and changelog for a release.",
    commit: c("chore", "release", "2.4.0", "Updates the version in package.json and adds the 2.4.0 section to CHANGELOG.md."),
  },
  {
    id: "revert",
    name: "Revert a commit",
    group: msg("Releases & reverts"),
    description: "Undo an earlier commit and say why.",
    commit: c("revert", "", "add saved addresses at checkout", "This reverts commit 1a2b3c4. The address picker broke guest checkout on mobile; it will return after a fix.", { issues: "220", issueKeyword: "Refs" }),
  },
  {
    id: "wip-squash",
    name: "Squash-merge summary",
    group: msg("Releases & reverts"),
    description: "One commit summarising a merged pull request.",
    commit: c("feat", "profile", "let users upload a profile photo", "- crop and resize in the browser before upload\n- store photos at 256 and 64 px\n- fall back to initials when there is none", { issues: "180, 181" }),
  },
];
