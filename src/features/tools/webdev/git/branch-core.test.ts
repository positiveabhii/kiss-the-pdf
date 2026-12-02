import { describe, expect, it } from "vitest";
import { buildBranch, slugify, transliterate, truncate, validateBranch, type BranchOptions } from "./branch-core";

const base: BranchOptions = {
  prefix: "feature",
  ticket: "PROJ-142",
  title: "Add password reset via e-mail",
  user: "",
  separator: "-",
  prefixSeparator: "/",
  lowercase: true,
  maxLength: 60,
  stopWords: false,
};

describe("slugify", () => {
  it("transliterates accents and removes punctuation", () => {
    expect(transliterate("Crème brûlée & Straße")).toBe("Creme brulee  and  Strasse");
    expect(slugify("Fix: user's “café” page (iOS) 💥", "-")).toBe("fix-users-cafe-page-ios");
    expect(slugify("Hello World", "_", false)).toBe("Hello_World");
  });
  it("drops stop words when asked", () => {
    expect(slugify("Fix the crash when the user logs in", "-", true, true)).toBe("fix-crash-user-logs");
  });
});

describe("truncate", () => {
  it("cuts on word boundaries", () => {
    expect(truncate("add-password-reset-via-email", 20, "-")).toBe("add-password-reset");
    expect(truncate("short", 20, "-")).toBe("short");
  });
});

describe("buildBranch", () => {
  it("builds the common style", () => {
    expect(buildBranch(base)).toBe("feature/proj-142-add-password-reset-via-e-mail");
  });
  it("supports user prefix, underscores and uppercase ticket", () => {
    expect(buildBranch({ ...base, user: "Ana Lima", separator: "_", lowercase: false })).toBe("ana-lima/feature/PROJ-142_Add_password_reset_via_e_mail");
  });
  it("respects the max length", () => {
    const b = buildBranch({ ...base, maxLength: 30 });
    expect(b.length).toBeLessThanOrEqual(30);
    expect(b).toBe("feature/proj-142-add-password");
  });
  it("works without prefix or ticket", () => {
    expect(buildBranch({ ...base, prefix: "", ticket: "" })).toBe("add-password-reset-via-e-mail");
    expect(buildBranch({ ...base, prefix: "", ticket: "", title: "" })).toBe("");
  });
  it("always produces valid names", () => {
    for (const title of ["..lock", "a/b\\c", "--weird--", "end.", "@{x}", "日本語のタイトル", "x".repeat(300)]) {
      const b = buildBranch({ ...base, title });
      expect(validateBranch(b).errors, `${title} → ${b}`).toEqual([]);
    }
  });
});

describe("validateBranch (git check-ref-format --branch)", () => {
  it("accepts good names", () => {
    for (const n of ["feature/login", "fix-123", "release/1.4.0", "user/ana/wip"]) expect(validateBranch(n).errors, n).toEqual([]);
  });
  it("rejects bad names with reasons", () => {
    const cases: [string, RegExp][] = [
      ["-x", /hyphen/],
      ["a..b", /two dots/],
      ["a b", /spaces/],
      ["a~b", /"~"/],
      ["a^b:c", /"\^", ":"/],
      ["what?", /"\?"/],
      ["a*", /"\*"/],
      ["a[b", /"\["/],
      ["a\\b", /"\\"/],
      ["/a", /slash/],
      ["a/", /slash/],
      ["a//b", /consecutive/],
      ["a.", /end with a dot/],
      ["a/.b", /start with a dot/],
      ["x.lock", /\.lock/],
      ["a@{b", /@\{/],
      ["@", /single/],
      ["HEAD", /reserved/],
      ["", /empty/],
    ];
    for (const [n, re] of cases) expect(validateBranch(n).errors.join(" "), n).toMatch(re);
  });
  it("warns about upper case", () => {
    expect(validateBranch("Feature/X").warnings[0]).toMatch(/case-insensitive/);
  });
});
