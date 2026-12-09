import { describe, expect, it } from "vitest";
import { checkAts, itemsToTextByPosition, type AtsExpect } from "./ats";

const expectSpec: AtsExpect = {
  name: "Asha Rao",
  contact: ["asha@example.com", "+91 98765 43210"],
  sections: [
    { heading: "EXPERIENCE", firstItem: "Senior Engineer", dates: ["Apr 2022 – Present"] },
    { heading: "SKILLS", dates: [] },
  ],
  sentence: "Cut checkout latency from 820 ms to 190 ms by caching prices",
};

const good = `Asha Rao
asha@example.com · +91 98765 43210
EXPERIENCE
Senior Engineer Apr 2022 – Present
Cut checkout latency from 820 ms to
190 ms by caching prices
SKILLS
Go, SQL`;

describe("checkAts", () => {
  it("passes clean single-column text", () => {
    const r = checkAts(good.repeat(1) + "\n" + "word ".repeat(60), expectSpec);
    expect(r.checks.map((c) => [c.id, c.pass])).toEqual([
      ["text", true], ["name", true], ["contact", true], ["headings", true], ["order", true], ["dates", true], ["sentences", true],
    ]);
    expect(r.pass).toBe(true);
  });

  it("fails reading order when a column interleaves", () => {
    const bad = good.replace("EXPERIENCE\nSenior Engineer", "EXPERIENCE\nSKILLS\nSenior Engineer") + "\n" + "w ".repeat(60);
    const r = checkAts(bad, expectSpec);
    expect(r.checks.find((c) => c.id === "order")!.pass).toBe(false);
  });

  it("fails headings glued to other text, split dates and broken contact details", () => {
    const bad = good.replace("SKILLS", "SKILLS Go").replace("Apr 2022 – Present", "Apr 2022\n–\nPres ent").replace("asha@example.com", "asha@ example.com");
    const r = checkAts(bad, expectSpec);
    const by = Object.fromEntries(r.checks.map((c) => [c.id, c.pass]));
    expect(by.headings).toBe(false);
    expect(r.checks.find((c) => c.id === "headings")!.detail).toContain("SKILLS (shares a line with body text)");
    expect(by.dates).toBe(false);
    expect(by.contact).toBe(false);
    expect(by.text).toBe(false);
    expect(r.pass).toBe(false);
  });
});

describe("checkAts letter-spaced headings", () => {
  it("names the problem when tracking makes a heading read as single letters", () => {
    const r = checkAts(good.replace("SKILLS", "S K I L L S"), expectSpec);
    expect(r.checks.find((c) => c.id === "headings")!.detail).toContain('letter-spaced: reads as "S K I L L S"');
  });
});

describe("checkAts wrapped entries", () => {
  it("finds a first entry that wraps onto two lines under its heading", () => {
    const spec: AtsExpect = { name: "A B", contact: [], sections: [{ heading: "CERTIFICATIONS", firstItem: "AWS Certified Solutions Architect – Associate", dates: [] }] };
    const r = checkAts("A B\nCERTIFICATIONS\nAWS Certified Solutions Architect\n– Associate\n" + "w ".repeat(60), spec);
    expect(r.checks.find((c) => c.id === "order")!.pass).toBe(true);
  });
});

describe("itemsToTextByPosition", () => {
  it("orders rows top to bottom and items left to right, merging columns on one baseline", () => {
    const it = (str: string, x: number, y: number) => ({ str, transform: [1, 0, 0, 1, x, y] });
    expect(itemsToTextByPosition([it("right", 300, 700), it("left", 50, 700.5), it("below", 50, 680)])).toBe("left right\nbelow");
  });
});
