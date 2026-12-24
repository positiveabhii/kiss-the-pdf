/**
 * AI actions for the git and cron tools. Every reply is checked with the
 * tool's own logic before it can be applied: cron expressions with the cron
 * validator, .gitignore templates against the bundled template ids, branch
 * names with git's ref rules, commit types against Conventional Commits.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { asArray, asEnum, asObject, asString, dataBlock, defineAiAction, optString } from "@/features/tools/ai-kit/core";
import { buildBranch, validateBranch, type BranchOptions } from "./branch-core";
import { COMMIT_TYPES, type CommitInput } from "./commit-core";
import { describe, validate } from "./cron-core";
import { GIT_SECTIONS, UNDO_RECIPES, type GitCommand } from "./git-commands";
import { GITIGNORE_TEMPLATES } from "./gitignore-templates";
import { msg } from "@/i18n/msg";

const formatError = (message: string) => new AiError(message, "format");

// --- Cron -------------------------------------------------------------------

export type CronSuggestion = { expression: string; explanation: string; description: string };

export function parseCronSuggestion(v: unknown): CronSuggestion {
  const o = asObject(v);
  const expression = asString(o.expression, "a cron expression").trim().replace(/^`+|`+$/g, "").replace(/\s+/g, " ");
  const problem = validate(expression);
  if (problem) throw formatError(`The suggested expression "${expression}" isn't valid: ${problem} Try again, or rephrase the request.`);
  return { expression, explanation: optString(o.explanation), description: describe(expression, true) };
}

export const cronAction = (ctx: { current: string; timeZone: string }, apply: (expr: string) => void) =>
  defineAiAction<CronSuggestion>({
    id: "cron-from-text",
    label: msg("From English"),
    description: msg("Describe the schedule in words; the expression is checked by the tool's own cron parser before you can use it."),
    input: {
      label: msg("Describe the schedule"),
      required: true,
      placeholder: msg("Every weekday at 9:30 and 17:30, except in August"),
      examples: ["Every 10 minutes during office hours on weekdays", "At midnight on the last day of every month", "Every Sunday at 3am"],
    },
    system: [
      "You convert schedules written in plain language into one standard cron expression.",
      "Use five fields (minute hour day-of-month month day-of-week) unless the user asks for seconds; then use six fields with seconds first.",
      "Allowed syntax: numbers, *, lists, ranges, steps, JAN-DEC, SUN-SAT, L in day-of-month, and @daily-style shortcuts. Avoid ? and W.",
      "If something can't be expressed in a single cron expression, give the closest one and say what differs in the explanation.",
    ].join(" "),
    prompt: (input) =>
      [
        `Schedule: ${dataBlock("description", input, 2000)}`,
        `Current expression in the tool: ${ctx.current || "(empty)"}.`,
        `The user's time zone is ${ctx.timeZone}; cron has no time zone of its own, so write times as the user states them.`,
      ].join("\n"),
    output: {
      schema: {
        type: "object",
        properties: { expression: { type: "string" }, explanation: { type: "string", description: "One or two sentences, including any limitation" } },
        required: ["expression"],
      },
      parse: parseCronSuggestion,
    },
    apply: (r) => apply(r.expression),
    applyLabel: msg("Use this expression"),
  });

// --- .gitignore -------------------------------------------------------------

export type GitignoreSuggestion = { templates: string[]; unknown: string[]; custom: string[]; notes: string };

const TEMPLATE_IDS = new Set(GITIGNORE_TEMPLATES.map((t) => t.id));

export function parseGitignoreSuggestion(v: unknown): GitignoreSuggestion {
  const o = asObject(v);
  const asked = asArray(o.templates ?? [], "a list of template ids").map((x) => optString(x).trim().toLowerCase()).filter(Boolean);
  const templates = [...new Set(asked.filter((id) => TEMPLATE_IDS.has(id)))];
  const unknown = asked.filter((id) => !TEMPLATE_IDS.has(id));
  const custom = asArray(o.custom ?? [], "a list of patterns")
    .map((x) => optString(x).replace(/\s+$/, ""))
    .filter((l) => l.trim() && !/^\s/.test(l) && l.length <= 200);
  if (!templates.length && !custom.length) throw formatError(msg("The suggestion didn't name any known template or pattern. Try again, or rephrase the request."));
  return { templates, unknown, custom, notes: optString(o.notes) };
}

export const gitignoreAction = (apply: (s: GitignoreSuggestion) => void) =>
  defineAiAction<GitignoreSuggestion>({
    id: "gitignore-stack",
    label: msg("Pick for my stack"),
    description: msg("Describe your project; you get the matching bundled templates plus a few extra patterns. Only your description and the template list are sent."),
    input: {
      label: msg("Describe your stack"),
      required: true,
      placeholder: msg("Next.js + Prisma app, deployed with Docker, devs on Mac and Windows using VS Code and WebStorm"),
      examples: ["Unity game with Rider on Windows", "Python FastAPI service with Poetry, pytest and a .env file"],
    },
    system: [
      "You choose .gitignore templates for a project. Pick only ids from the provided template list.",
      "Add `custom` patterns only for things the templates don't cover (tool-specific caches, build folders, local data), one pattern per item, using standard .gitignore syntax, # for comments.",
      "Never ignore lock files (package-lock.json, poetry.lock, Cargo.lock for apps) or source folders.",
    ].join(" "),
    prompt: (input) =>
      [
        `Project: ${dataBlock("description", input, 4000)}`,
        `Available templates (id: name): ${GITIGNORE_TEMPLATES.map((t) => `${t.id}: ${t.name}`).join("; ")}`,
      ].join("\n"),
    output: {
      schema: {
        type: "object",
        properties: {
          templates: { type: "array", items: { type: "string" }, description: "Template ids from the list" },
          custom: { type: "array", items: { type: "string" }, description: "Extra .gitignore lines" },
          notes: { type: "string" },
        },
        required: ["templates"],
      },
      parse: parseGitignoreSuggestion,
    },
    apply,
    applyLabel: (r) => `Use ${r.templates.length} template${r.templates.length === 1 ? "" : "s"}${r.custom.length ? ` + ${r.custom.length} lines` : ""}`,
  });

// --- Git command finder -----------------------------------------------------

export type GitAnswer = { steps: GitCommand[]; note: string };

const RISKY: [RegExp, string][] = [
  [/reset\s+--hard/, "Discards uncommitted changes for good."],
  [/push\b.*(\s-f\b|--force(?!-with-lease))/, "Overwrites the remote branch; others' commits can be lost. Prefer --force-with-lease."],
  [/push\b.*--force-with-lease/, "Rewrites the remote branch; tell anyone else using it."],
  [/clean\s+-\w*f/, "Deletes untracked files permanently."],
  [/(checkout|restore)\s+(--\s+)?\.(\s|$)|checkout\s+--\s/, "Discards local changes to those files."],
  [/branch\s+-D\b/, "Deletes the branch even if it isn't merged."],
  [/stash\s+(drop|clear)/, "Deletes stashed changes."],
  [/(rebase|filter-branch|filter-repo|commit\s+--amend)/, "Rewrites history; avoid on commits others already pulled."],
];

const KNOWN: Map<string, string> = new Map(
  [...GIT_SECTIONS.flatMap((s) => s.commands), ...UNDO_RECIPES.flatMap((r) => r.steps)].filter((c) => c.danger).map((c) => [c.cmd, c.danger!])
);

/** The cheat sheet's own warning, else a pattern-based one, else the model's. */
export function dangerFor(cmd: string, modelDanger: string): string | undefined {
  return KNOWN.get(cmd) ?? RISKY.find(([re]) => re.test(cmd))?.[1] ?? (modelDanger.trim() || undefined);
}

export function parseGitAnswer(v: unknown): GitAnswer {
  const o = asObject(v);
  const steps = asArray(o.steps, "a list of commands")
    .map((s) => {
      const x = asObject(s, "commands");
      const cmd = optString(x.cmd ?? x.command).trim().replace(/^\$\s+/, "");
      return { cmd, desc: optString(x.desc ?? x.description), danger: dangerFor(cmd, optString(x.danger)) };
    })
    .filter((s) => s.cmd);
  if (!steps.length) throw formatError(msg("The answer had no commands. Try again, or rephrase the request."));
  return { steps: steps.map((s) => (s.danger ? s : { cmd: s.cmd, desc: s.desc })), note: optString(o.note) };
}

export const gitHowToAction = () =>
  defineAiAction<GitAnswer>({
    id: "git-how",
    label: msg("Find the command"),
    description: msg("Describe what you want to do in git; you get the commands in order, with a warning on anything that discards work or rewrites history."),
    input: {
      label: msg("What do you want to do?"),
      required: true,
      placeholder: msg("I committed to main by mistake and want those commits on a new branch instead"),
      examples: ["Undo my last commit but keep the changes", "Rename a branch locally and on GitHub", "Find which commit introduced a bug"],
    },
    system: [
      "You are a careful git expert. Give the shortest safe sequence of commands for the task, with real flags and <placeholders> for names.",
      "Prefer non-destructive options (git switch/restore, --force-with-lease). Mark any step that discards work or rewrites shared history in `danger`.",
      "If it depends on whether commits were pushed, say so in `note`.",
    ].join(" "),
    prompt: (input) => `Task: ${dataBlock("task", input, 4000)}`,
    output: {
      schema: {
        type: "object",
        properties: {
          steps: {
            type: "array",
            items: { type: "object", properties: { cmd: { type: "string" }, desc: { type: "string" }, danger: { type: "string" } }, required: ["cmd", "desc"] },
          },
          note: { type: "string" },
        },
        required: ["steps"],
      },
      parse: parseGitAnswer,
    },
  });

// --- Conventional commit ----------------------------------------------------

export type CommitSuggestion = Pick<CommitInput, "type" | "scope" | "subject" | "body" | "breaking" | "breakingNote">;

const TYPES = COMMIT_TYPES.map((t) => t.type);

export function parseCommitSuggestion(v: unknown): CommitSuggestion {
  const o = asObject(v);
  const subject = asString(o.subject, "a subject line")
    .trim()
    .replace(/\.$/, "")
    .replace(/^\w+(\([^)]*\))?!?:\s*/, ""); // drop a "feat(x): " the model may repeat
  if (!subject) throw formatError(msg("The suggestion had an empty subject. Try again, or rephrase the request."));
  const breaking = o.breaking === true || o.breaking === "true";
  return {
    type: asEnum(optString(o.type).toLowerCase(), TYPES, "chore"),
    scope: optString(o.scope).trim().toLowerCase().replace(/[^a-z0-9._/-]+/g, "-").replace(/^-|-$/g, ""),
    subject: subject.charAt(0).toLowerCase() + subject.slice(1),
    body: optString(o.body).trim(),
    breaking,
    breakingNote: breaking ? optString(o.breakingNote).trim() : "",
  };
}

export const commitAction = (apply: (s: CommitSuggestion) => void) =>
  defineAiAction<CommitSuggestion>({
    id: "commit-from-diff",
    label: msg("Write from diff"),
    description: msg("Paste a diff (git diff --staged) or describe the change; you get the type, scope, subject, body and breaking flag. Only what you paste is sent."),
    input: {
      label: msg("Diff or description"),
      required: true,
      placeholder: msg("Paste the output of git diff --staged, or describe what changed and why"),
      examples: ["Fixed the login form crashing when the email has a plus sign", "Removed the deprecated v1 /users endpoint; clients must use /v2/users"],
    },
    system: [
      "You write Conventional Commits 1.0 messages.",
      `type is one of: ${TYPES.join(", ")}. scope is a short lowercase area (optional).`,
      "subject: imperative mood, lowercase start, no trailing period, at most 60 characters. body: what and why in 1-3 short paragraphs or a '- ' list; leave empty for trivial changes.",
      "Set breaking only if existing users must change something; breakingNote then says what breaks and how to migrate.",
    ].join(" "),
    prompt: (input) => `Change to describe:\n${dataBlock("diff or description", input)}`,
    output: {
      schema: {
        type: "object",
        properties: {
          type: { type: "string", enum: TYPES },
          scope: { type: "string" },
          subject: { type: "string" },
          body: { type: "string" },
          breaking: { type: "boolean" },
          breakingNote: { type: "string" },
        },
        required: ["type", "subject"],
      },
      parse: parseCommitSuggestion,
    },
    apply,
    applyLabel: msg("Fill the message"),
  });

// --- Branch name ------------------------------------------------------------

export const BRANCH_PREFIXES = ["feature", "bugfix", "hotfix", "release", "chore", "docs", "refactor", "test", "experiment"];

export type BranchSuggestion = { prefix: string; ticket: string; title: string };

export function parseBranchSuggestion(v: unknown, options: BranchOptions): BranchSuggestion & { name: string } {
  const o = asObject(v);
  const s = {
    prefix: asEnum(optString(o.prefix).toLowerCase(), BRANCH_PREFIXES, "feature"),
    ticket: optString(o.ticket).trim(),
    title: asString(o.title, "a short title").trim(),
  };
  const name = buildBranch({ ...options, ...s });
  const { errors } = validateBranch(name);
  if (!name || errors.length) throw formatError(`The suggested name isn't a valid git branch (${errors[0] ?? "empty"}). Try again, or rephrase the request.`);
  return { ...s, name };
}

export const branchAction = (options: BranchOptions, apply: (s: BranchSuggestion) => void) =>
  defineAiAction<BranchSuggestion & { name: string }>({
    id: "branch-from-task",
    label: msg("From a task"),
    description: msg("Paste an issue or describe the task; you get the type, ticket and a short English summary, built with your current naming options."),
    input: {
      label: msg("Issue or task"),
      required: true,
      placeholder: msg("JIRA PAY-318: Customers in Brazil see the wrong currency symbol on the checkout summary after switching language"),
      examples: ["Bug: dark mode toggle resets after reload", "Prepare release 2.4.0"],
    },
    system: [
      `Pick a branch type from: ${BRANCH_PREFIXES.join(", ")}.`,
      "ticket: the issue key or number if one is given (e.g. PAY-318 or 42), else empty.",
      "title: a 3-6 word English summary of the change, plain words, no punctuation.",
    ].join(" "),
    prompt: (input) => `Task: ${dataBlock("task", input, 4000)}`,
    output: {
      schema: {
        type: "object",
        properties: { prefix: { type: "string", enum: BRANCH_PREFIXES }, ticket: { type: "string" }, title: { type: "string" } },
        required: ["prefix", "title"],
      },
      parse: (v) => parseBranchSuggestion(v, options),
    },
    apply: (r) => apply({ prefix: r.prefix, ticket: r.ticket, title: r.title }),
    applyLabel: (r) => `Use ${r.name}`,
  });
