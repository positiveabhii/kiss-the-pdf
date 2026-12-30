import { describe, expect, it } from "vitest";
import { matchesAccept } from "./accept";

const fakeFile = (name: string, type = ""): File => ({ name, type } as File);

describe("matchesAccept", () => {
  it("accepts everything for empty filter or wildcards", () => {
    const file = fakeFile("notes.txt", "text/plain");
    expect(matchesAccept(file, "")).toBe(true);
    expect(matchesAccept(file, "*")).toBe(true);
    expect(matchesAccept(file, "*/*")).toBe(true);
  });

  it("matches file extensions case-insensitively", () => {
    expect(matchesAccept(fakeFile("REPORT.PDF"), ".pdf")).toBe(true);
    expect(matchesAccept(fakeFile("photo.png"), ".pdf, .jpg")).toBe(false);
  });

  it("matches MIME wildcards and exact types even with MIME parameters", () => {
    expect(matchesAccept(fakeFile("notes.txt", "text/plain; charset=utf-8"), "text/plain")).toBe(true);
    expect(matchesAccept(fakeFile("data.json", "application/json;charset=utf-8"), "application/json; charset=utf-8")).toBe(true);
    expect(matchesAccept(fakeFile("img.webp", "image/webp; charset=binary"), "image/*")).toBe(true);
    expect(matchesAccept(fakeFile("doc.pdf", "application/pdf"), "image/*")).toBe(false);
  });
});
