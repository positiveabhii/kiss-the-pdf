import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { DEFAULT_PDF_NEXT, HANDOFF_ACCEPT, NEXT_STEPS, nextStepsFor, resolveToolId } from "./next-steps";

const ids = new Set(tools.map((t) => t.id));
const file = (name: string, type: string) => new File([], name, { type });
const pdf = file("out.pdf", "application/pdf");

describe("next steps", () => {
  it("only names tools that exist", () => {
    const all = [...Object.keys(NEXT_STEPS), ...Object.values(NEXT_STEPS).flat(), ...DEFAULT_PDF_NEXT, ...Object.keys(HANDOFF_ACCEPT)];
    expect(all.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("maps merge to compress, page numbers and protect with the file handed over", () => {
    const steps = nextStepsFor("merge-pdf", [pdf]);
    expect(steps.map((s) => s.id).slice(0, 3)).toEqual(["compress-pdf", "page-numbers", "protect-pdf"]);
    expect(steps.every((s) => s.handoff)).toBe(true);
  });

  it("falls back to PDF defaults without the current tool, and to nothing for other files", () => {
    expect(nextStepsFor("compress-pdf-unknown", [pdf]).map((s) => s.id)).toEqual([...DEFAULT_PDF_NEXT]);
    expect(nextStepsFor("page-numbers", [pdf]).map((s) => s.id)).not.toContain("page-numbers");
    expect(nextStepsFor("json-formatter", [file("a.json", "application/json")])).toEqual([]);
  });

  it("links a .docx result to the word counter without handing it over", () => {
    expect(nextStepsFor("pdf-to-word", [file("a.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")])).toEqual([
      { id: "word-counter", handoff: false },
    ]);
  });

  it("offers nothing after locking a PDF", () => {
    expect(nextStepsFor("protect-pdf", [pdf])).toEqual([]);
  });

  it("resolves preset pages to their base tool", () => {
    const list = [{ id: "compress-pdf", href: "/compress-pdf" }, { id: "compress", href: "/compress" }];
    expect(resolveToolId("/compress-pdf", list)).toBe("compress-pdf");
    expect(resolveToolId("/compress-pdf-to-100kb", list)).toBe("compress-pdf");
    expect(resolveToolId("/about", list)).toBeUndefined();
  });
});
