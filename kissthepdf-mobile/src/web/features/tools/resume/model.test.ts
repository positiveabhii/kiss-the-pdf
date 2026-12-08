// Copied from kissthepdf-web/src/features/tools/resume/model.test.ts by scripts/sync-from-web.mjs (source sha256 1de746974044).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { checkResume, keywordMatch } from "./checks";
import { EXAMPLE_BY_ID, EXAMPLES } from "./examples";
import { layoutResume, planFor } from "./layout";
import { blankResume, cloneResume, dateRange, displayUrl, formatDate, hrefFor, initials, normalizeResume, resumeToJson } from "./model";
import { TEMPLATE_BY_ID, TEMPLATES, TEMPLATE_GROUPS } from "./templates";
import { facesFor } from "./test-fonts";

describe("model helpers", () => {
  it("formats dates and ranges", () => {
    expect(formatDate("2021-04", "mon-yyyy")).toBe("Apr 2021");
    expect(formatDate("2021-04", "month-yyyy")).toBe("April 2021");
    expect(formatDate("2021-04", "mm-yyyy")).toBe("04/2021");
    expect(formatDate("2021", "mon-yyyy")).toBe("2021");
    expect(formatDate("junk", "mon-yyyy")).toBe("");
    expect(dateRange({ start: "2021-04", end: "", current: true }, "mon-yyyy")).toBe("Apr 2021 – Present");
    expect(dateRange({ start: "2019", end: "2023", current: false }, "mon-yyyy")).toBe("2019 – 2023");
    expect(dateRange({ start: "", end: "2024-03", current: false }, "mon-yyyy")).toBe("Mar 2024");
  });

  it("makes links and initials", () => {
    expect(displayUrl("https://www.linkedin.com/in/ana/")).toBe("linkedin.com/in/ana");
    expect(hrefFor("url", "github.com/ana")).toBe("https://github.com/ana");
    expect(hrefFor("email", "a@b.co")).toBe("mailto:a@b.co");
    expect(hrefFor("email", "not an email")).toBe("");
    expect(hrefFor("phone", "+91 98450 12345")).toBe("tel:+919845012345");
    expect(initials("Ananya R. Iyer")).toBe("AI");
  });

  it("round-trips through JSON and rejects non-resumes", () => {
    const r = EXAMPLES[0].build();
    const back = normalizeResume(JSON.parse(resumeToJson(r)));
    expect(back.contact).toEqual(r.contact);
    expect(back.sections.map((s) => s.items.length)).toEqual(r.sections.map((s) => s.items.length));
    expect(() => normalizeResume({ hello: 1 })).toThrow(/isn't a saved resume/);
    expect(() => normalizeResume("x")).toThrow();
  });

  it("cleans hostile or broken data", () => {
    const r = normalizeResume({ contact: { name: 42, photo: "javascript:alert(1)" }, sections: [{ kind: "weird", items: [{ start: "2021-13", bullets: "a\nb" }] }], settings: { accent: "red", fontScale: 9 } });
    expect(r.contact.name).toBe("42");
    expect(r.contact.photo).toBe("");
    expect(r.sections[0].kind).toBe("custom");
    expect(r.sections[0].items[0].start).toBe("");
    expect(r.sections[0].items[0].bullets).toEqual(["a", "b"]);
    expect(r.settings.accent).toBe("#1f4e79");
    expect(r.settings.fontScale).toBe(1.15);
  });

  it("clones with fresh ids", () => {
    const r = EXAMPLES[0].build();
    const c = cloneResume(r);
    expect(c.sections[0].id).not.toBe(r.sections[0].id);
    expect(c.sections[1].items[0].title).toBe(r.sections[1].items[0].title);
  });
});

describe("templates", () => {
  it("ships at least 20 templates across every group with unique ids", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    for (const g of TEMPLATE_GROUPS) expect(TEMPLATES.some((t) => t.group === g), g).toBe(true);
  });

  it("keeps ATS templates single-column with no letter-spaced headings", () => {
    for (const t of TEMPLATES.filter((x) => x.ats)) {
      expect(t.columns, t.id).toBe("one");
      expect(t.tracking, t.id).toBe(0);
      expect(["center", "left"]).toContain(t.header);
    }
  });
});

describe("examples", () => {
  it("has at least 10 complete examples, each in an existing template", () => {
    expect(EXAMPLES.length).toBeGreaterThanOrEqual(10);
    for (const ex of EXAMPLES) {
      expect(TEMPLATE_BY_ID.has(ex.template), ex.id).toBe(true);
      const r = ex.build();
      expect(r.settings.template).toBe(ex.template);
      expect(r.contact.name).toBe(ex.name);
      expect(r.contact.email).toMatch(/@example\.(com|org)$/);
    }
  });

  for (const ex of EXAMPLES) {
    it(`${ex.id} fits its page target with no missing glyphs and passes the check`, () => {
      const r = ex.build();
      const l = layoutResume(r, facesFor(planFor(r)));
      expect(l.pages.length).toBeLessThanOrEqual(r.settings.targetPages);
      expect(l.missing).toEqual([]);
      const report = checkResume(r, { pages: l.pages.length, today: "2026-12-03" });
      expect(report.issues.filter((i) => i.level === "error")).toEqual([]);
      expect(report.score).toBeGreaterThanOrEqual(70);
    });
  }
});

describe("checks", () => {
  it("flags missing contact details, weak bullets, numbers and date mistakes", () => {
    const r = blankResume();
    const exp = r.sections.find((s) => s.kind === "experience")!;
    exp.items[0] = { ...exp.items[0], title: "Analyst", start: "2023-05", end: "2022-01", bullets: ["Responsible for reports", "Worked on dashboards", "Helped the team", "I made slides for [client]"] };
    const ids = checkResume(r, { pages: 3, today: "2026-12-03" }).issues.map((i) => i.id);
    for (const id of ["name", "email", "phone", "weak-verbs", "numbers", "pronouns", "placeholders", `order-${exp.items[0].id}`, "too-long"]) expect(ids).toContain(id);
  });

  it("matches job description keywords offline", () => {
    const r = EXAMPLE_BY_ID.get("data-analyst")!.build();
    const m = keywordMatch(r, "We need SQL and Power BI skills. SQL daily. Power BI dashboards. Snowflake experience and Snowflake pipelines. Stakeholder management.");
    const by = Object.fromEntries(m.map((x) => [x.term.toLowerCase(), x.found]));
    expect(by["sql"]).toBe(true);
    expect(by["snowflake"]).toBe(false);
    expect(m.some((x) => x.term.toLowerCase().includes("power bi") && x.found)).toBe(true);
  });
});
