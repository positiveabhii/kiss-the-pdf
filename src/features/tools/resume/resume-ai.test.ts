import { describe, expect, it } from "vitest";
import { runWithReply } from "../ai-kit/test-utils";
import { EXAMPLE_BY_ID } from "./examples";
import { blankResume, type Resume } from "./model";
import { bulletsAction, coverLetterAction, keywordsAction, mergeTranslation, resumeDigest, summaryAction, tailorAction, translateAction, withSkills } from "./resume-ai";

function harness(r: Resume) {
  let cur = r;
  const applied: string[] = [];
  return { get: () => cur, set: (n: Resume, label: string) => { cur = n; applied.push(label); }, applied, current: () => cur };
}

const se = () => EXAMPLE_BY_ID.get("software-engineer")!.build();

describe("resume digest", () => {
  it("includes entries and bullets, with ids when asked, and no email or phone", () => {
    const r = se();
    const d = resumeDigest(r, { ids: true });
    const exp = r.sections.find((s) => s.kind === "experience")!;
    expect(d).toContain(`[${exp.items[0].id}] Senior Software Engineer | Kestrel Commerce (B2C marketplace) | Bengaluru | Apr 2022 – Present`);
    expect(d).toContain("1. Re-architected checkout pricing");
    expect(d).not.toContain("example.com");
    expect(d).not.toContain("98450");
  });
});

describe("summary", () => {
  it("sends the resume without the old summary as data, and applies on click", async () => {
    const h = harness(se());
    const action = summaryAction(h.get, h.set);
    const { value, body } = await runWithReply(action, '{"summary":"Backend engineer with 6 years building payment systems."}', "Aim at staff roles");
    const user = body.messages[1].content;
    expect(user).toContain("Improve this summary");
    expect(user).toContain("Instruction: Aim at staff roles");
    expect(user).toContain('<data label="resume">');
    expect(body.messages[0].content).toContain("Never invent");
    expect(value.summary).toBe("Backend engineer with 6 years building payment systems.");
    expect(h.applied).toEqual([]);
    action.apply!(value);
    expect(h.current().sections.find((s) => s.kind === "summary")!.text).toBe(value.summary);
    expect(h.applied).toEqual(["AI summary"]);
  });

  it("refuses an empty resume without sending anything", async () => {
    const h = harness(blankResume());
    await expect(runWithReply(summaryAction(h.get, h.set), "{}")).rejects.toThrow(/Add some experience/);
  });

  it("rejects a reply without a summary", async () => {
    const h = harness(se());
    await expect(runWithReply(summaryAction(h.get, h.set), '{"text":"x"}')).rejects.toBeTruthy();
  });
});

describe("bullets", () => {
  it("only accepts known entry ids and applies per entry", async () => {
    const h = harness(se());
    const exp = h.get().sections.find((s) => s.kind === "experience")!;
    const id = exp.items[1].id;
    const reply = JSON.stringify({ entries: [{ id, bullets: ["- Built reconciliation for 2.1M daily transactions at 99.98% accuracy", "  "] }, { id: "nope", bullets: ["x"] }] });
    const action = bulletsAction(h.get, h.set);
    const { value, body } = await runWithReply(action, reply, "shorter");
    expect(body.messages[1].content).toContain(`[${id}] Software Engineer II | Finlo Payments`);
    expect(value).toHaveLength(1);
    expect(value[0].after).toEqual(["Built reconciliation for 2.1M daily transactions at 99.98% accuracy"]);
    expect(value[0].before.length).toBe(3);
    expect((action.applyLabel as (v: typeof value) => string)(value)).toBe("Apply to 1 role");
    action.apply!(value);
    expect(h.current().sections.find((s) => s.kind === "experience")!.items[1].bullets).toEqual(value[0].after);
  });

  it("asks for bullets when there are none", async () => {
    const h = harness(blankResume());
    await expect(runWithReply(bulletsAction(h.get, h.set), "{}")).rejects.toThrow(/at least one job/);
  });
});

describe("tailor", () => {
  it("needs a job description and maps changes to real bullets", async () => {
    const h = harness(se());
    const action = tailorAction(h.get, h.set);
    await expect(runWithReply(action, "{}", "")).rejects.toThrow(/Job description/);
    const e = h.get().sections.find((s) => s.kind === "experience")!.items[0];
    const reply = JSON.stringify({
      summary: "Backend engineer focused on payments reliability.",
      changes: [
        { id: e.id, index: 2, text: "Led 4 engineers moving order processing to Kafka events, cutting failed orders 37%", reason: "JD asks for Kafka leadership" },
        { id: e.id, index: 0, text: "Added on-call dashboards in Grafana", reason: "JD mentions observability" },
        { id: "missing", index: 1, text: "x" },
      ],
      skills: ["Grafana", "Kafka", "Go"],
    });
    const { value, body } = await runWithReply(action, reply, "We need a senior Go engineer with Kafka and Grafana");
    expect(body.messages[1].content).toContain('<data label="job description">');
    expect(value.changes.map((c) => c.index)).toEqual([1, -1]);
    expect(value.changes[0].before).toContain("Led a team of 4 engineers");
    action.apply!(value);
    const after = h.current();
    const bullets = after.sections.find((s) => s.kind === "experience")!.items[0].bullets;
    expect(bullets[1]).toContain("cutting failed orders 37%");
    expect(bullets[bullets.length - 1]).toBe("Added on-call dashboards in Grafana");
    expect(after.sections.find((s) => s.kind === "summary")!.text).toBe("Backend engineer focused on payments reliability.");
  });
});

describe("keywords and skills", () => {
  it("parses, sorts by importance and adds only new skills", async () => {
    const h = harness(se());
    const action = keywordsAction(h.get, h.set);
    const reply = JSON.stringify({ matched: ["Go", "Kafka"], missing: [{ keyword: "Rust", importance: "low" }, { keyword: "gRPC", importance: "high", suggestion: "Already in skills" }, { keyword: "", importance: "high" }] });
    const { value } = await runWithReply(action, reply, "JD text");
    expect(value.missing.map((m) => m.keyword)).toEqual(["gRPC", "Rust"]);
    action.apply!(value);
    const skills = h.current().sections.find((s) => s.kind === "skills")!.items[0].subtitle;
    expect(skills.endsWith(", Rust")).toBe(true);
    expect(skills.match(/gRPC/g)).toBeNull(); // gRPC is listed in another group already
  });

  it("creates a skills section when there is none", () => {
    const r = { ...se(), sections: se().sections.filter((s) => s.kind !== "skills") };
    expect(withSkills(r, ["SQL"]).sections.at(-1)!.items[0].subtitle).toBe("SQL");
  });
});

describe("cover letter", () => {
  it("returns text and works without a job description", async () => {
    const h = harness(se());
    const { value, body } = await runWithReply(coverLetterAction(h.get), "Dear Hiring Manager,\n\nI am applying…", "");
    expect(body.messages[1].content).toContain("No job description given");
    expect(value).toContain("Dear Hiring Manager");
  });
});

describe("translate", () => {
  it("merges by id and keeps names, contact details and untranslated fields", async () => {
    const h = harness(se());
    const r = h.get();
    const exp = r.sections.find((s) => s.kind === "experience")!;
    const reply = JSON.stringify({ headline: "Senior-Softwareentwickler", sections: [{ id: exp.id, title: "Berufserfahrung", items: [{ id: exp.items[0].id, title: "Senior-Softwareentwickler", bullets: ["a", "b", "c", "d"] }] }] });
    const action = translateAction(h.get, h.set);
    const { value, body } = await runWithReply(action, reply, "German");
    expect(body.messages[1].content).toContain("Translate into German.");
    expect(body.messages[1].content).not.toContain("ishaan.kulkarni@example.com");
    const t = value.sections.find((s) => s.id === exp.id)!;
    expect(t.title).toBe("Berufserfahrung");
    expect(t.items[0].bullets).toEqual(["a", "b", "c", "d"]);
    expect(t.items[0].subtitle).toBe(exp.items[0].subtitle);
    expect(t.items[1]).toEqual(exp.items[1]);
    expect(value.contact.email).toBe(r.contact.email);
    expect(value.contact.title).toBe("Senior-Softwareentwickler");
  });

  it("rejects a reply that matches nothing", () => {
    expect(() => mergeTranslation(se(), { sections: [{ id: "zzz" }] })).toThrow(/didn't contain/);
  });
});
