import { describe, expect, it } from "vitest";
import { LIBRARY, LIBRARY_CATEGORIES } from "./regex-library-data";

describe("regex library", () => {
  it("has unique ids and known categories", () => {
    expect(new Set(LIBRARY.map((p) => p.id)).size).toBe(LIBRARY.length);
    for (const p of LIBRARY) expect(LIBRARY_CATEGORIES).toContain(p.category);
  });

  for (const p of LIBRARY) {
    describe(p.name, () => {
      const re = () => new RegExp(p.pattern, p.flags.replace(/[gy]/g, ""));
      it("compiles", () => {
        expect(() => re()).not.toThrow();
        expect(p.valid.length).toBeGreaterThan(0);
        expect(p.invalid.length).toBeGreaterThan(0);
      });
      it.each(p.valid)("matches %j", (s) => expect(re().test(s)).toBe(true));
      it.each(p.invalid)("rejects %j", (s) => expect(re().test(s)).toBe(false));
    });
  }

  it("captures whole hashtags including combining marks", () => {
    const p = LIBRARY.find((x) => x.id === "hashtag")!;
    expect("x #दिवाली #Café".match(new RegExp(p.pattern, p.flags))).toEqual(["#दिवाली", "#Café"]);
  });
});
