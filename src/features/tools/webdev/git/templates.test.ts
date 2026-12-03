import { describe, expect, it } from "vitest";
import { COMMIT_TEMPLATES } from "./commit-templates";
import { buildMessage, lint, type CommitInput } from "./commit-core";
import { CRON_TEMPLATES, fieldValues, scheduleShape } from "./cron-templates";
import { nextRuns, validate } from "./cron-core";
import { GITIGNORE_TEMPLATES } from "./gitignore-templates";

const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe("cron templates", () => {
  it("has at least 24 unique templates", () => {
    expect(CRON_TEMPLATES.length).toBeGreaterThanOrEqual(24);
    expect(unique(CRON_TEMPLATES.map((t) => t.id))).toBe(true);
    expect(unique(CRON_TEMPLATES.map((t) => t.expr))).toBe(true);
  });
  for (const t of CRON_TEMPLATES) {
    it(`${t.id} is valid and runs`, () => {
      expect(validate(t.expr)).toBeNull();
      expect(nextRuns(t.expr, "UTC", new Date("2026-01-05T00:00:00Z"), 3)).toHaveLength(3);
    });
  }
  it("reads field values for the thumbnail", () => {
    expect(fieldValues("hour", "9-17")).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(fieldValues("hour", "*/6")).toEqual([0, 6, 12, 18]);
    expect(fieldValues("dow", "1-5")).toEqual([1, 2, 3, 4, 5]);
    expect(fieldValues("dow", "5L")).toBeNull();
    expect(scheduleShape("0 6 1 1,4,7,10 *").months).toEqual([1, 4, 7, 10]);
  });
  it("runs the weekday report only Monday to Friday at 09:00", () => {
    const runs = nextRuns("0 9 * * 1-5", "UTC", new Date("2026-01-03T00:00:00Z"), 5);
    expect(runs.map((d) => d.getUTCDay())).toEqual([1, 2, 3, 4, 5]);
    expect(runs.every((d) => d.getUTCHours() === 9)).toBe(true);
  });
});

describe("commit templates", () => {
  it("has at least 20 unique templates", () => {
    expect(COMMIT_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(unique(COMMIT_TEMPLATES.map((t) => t.id))).toBe(true);
  });
  for (const t of COMMIT_TEMPLATES) {
    it(`${t.id} lints clean`, () => {
      const input: CommitInput = { ...t.commit, coAuthors: "", wrap: 72 };
      expect(lint(input)).toEqual([]);
      expect(buildMessage(input).header.length).toBeLessThanOrEqual(72);
    });
  }
  it("breaking templates carry a migration note", () => {
    for (const t of COMMIT_TEMPLATES.filter((x) => x.commit.breaking)) expect(t.commit.breakingNote).not.toBe("");
  });
});

describe("gitignore templates", () => {
  it("each has a use-case line", () => {
    for (const t of GITIGNORE_TEMPLATES) expect(t.description.length).toBeGreaterThan(10);
  });
});
