import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { Packer } from "docx";
import { EXAMPLE_BY_ID } from "./examples";
import { buildDocx, resumeToText } from "./export-docs";

describe("plain text export", () => {
  it("lists contact, headings, entries and bullets without markup", () => {
    const r = EXAMPLE_BY_ID.get("fresher")!.build();
    r.sections[0].text = "I build **fast** web apps.";
    const t = resumeToText(r);
    expect(t.startsWith("ADITI SHARMA\nB.Tech Computer Science · Graduating 2026\naditi.sharma@example.com | +91 94140 33445")).toBe(true);
    expect(t).toContain("\nOBJECTIVE\nI build fast web apps.");
    expect(t).toContain("B.Tech, Computer Science and Engineering — Rajputana Institute of Technology, Jaipur (Aug 2022 – Jun 2026)");
    expect(t).toContain("CGPA 8.9/10 (till 7th semester)");
    expect(t).toContain("- Built a React and Node.js dashboard");
    expect(t).toContain("Languages: Java, Python, JavaScript, SQL, C");
    expect(t).not.toContain("**");
  });

  it("skips hidden sections", () => {
    const r = EXAMPLE_BY_ID.get("teacher")!.build();
    r.sections.find((s) => s.kind === "certifications")!.hidden = true;
    expect(resumeToText(r)).not.toContain("CERTIFICATIONS");
  });
});

describe("Word export", () => {
  it("writes a .docx with headings, bullets, tabs and links", async () => {
    const r = EXAMPLE_BY_ID.get("chartered-accountant")!.build();
    const buf = await Packer.toBuffer(await buildDocx(r));
    const zip = await JSZip.loadAsync(buf);
    const xml = await zip.file("word/document.xml")!.async("string");
    expect(xml).toContain("Priya Venkatesh");
    expect(xml).toContain("CAREER OBJECTIVE");
    expect(xml).toContain("Velan Auto Components Pvt. Ltd.");
    expect(xml).toContain("₹640 crore");
    expect(xml).toContain("w:numPr"); // real Word bullets
    expect(xml).toContain('w:val="right"'); // right tab for dates
    const rels = await zip.file("word/_rels/document.xml.rels")!.async("string");
    expect(rels).toContain("mailto:priya.venkatesh@example.com");
    const core = await zip.file("docProps/core.xml")!.async("string");
    expect(core).toContain("Priya Venkatesh – Resume");
  });
});
