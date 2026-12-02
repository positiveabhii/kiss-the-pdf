import { describe, expect, it } from "vitest";
import { compare, describeRange, diff, format, inc, maxSatisfying, parse, parseRange, satisfies, type ReleaseType } from "./semver-core";

const v = (s: string) => {
  const r = parse(s);
  if (!r) throw new Error(`bad test version ${s}`);
  return r;
};
const sat = (version: string, range: string) => satisfies(v(version), parseRange(range));

describe("parse", () => {
  it("reads all parts", () => {
    expect(parse("v1.2.3-beta.11+exp.sha.5114f85")).toEqual({ major: 1, minor: 2, patch: 3, prerelease: ["beta", 11], build: ["exp", "sha", "5114f85"] });
  });
  it("rejects invalid versions", () => {
    for (const bad of ["1.2", "01.2.3", "1.2.3-01", "1.2.3-", "1.2.3+", "1.2.3-a..b", "a.b.c", ""]) expect(parse(bad)).toBeNull();
  });
  it("accepts hyphens and zero in prerelease", () => {
    expect(parse("1.0.0-x-y-z.--")?.prerelease).toEqual(["x-y-z", "--"]);
    expect(parse("1.0.0-0")?.prerelease).toEqual([0]);
  });
});

describe("compare (SemVer 2.0.0 §11 example order)", () => {
  it("orders the spec example", () => {
    const order = ["1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0"];
    for (let i = 0; i < order.length - 1; i++) expect(compare(v(order[i]), v(order[i + 1]))).toBe(-1);
    const shuffled = [...order].reverse().map(v).sort(compare).map((x) => format(x));
    expect(shuffled).toEqual(order);
  });
  it("ignores build metadata", () => {
    expect(compare(v("1.0.0+a"), v("1.0.0+b"))).toBe(0);
  });
  it("compares numbers numerically", () => {
    expect(compare(v("1.10.0"), v("1.9.0"))).toBe(1);
  });
});

describe("inc (matches semver.inc)", () => {
  const cases: [string, ReleaseType, string, string][] = [
    ["1.2.3", "major", "", "2.0.0"],
    ["1.2.3", "minor", "", "1.3.0"],
    ["1.2.3", "patch", "", "1.2.4"],
    ["1.0.0-1", "major", "", "1.0.0"],
    ["1.1.0-1", "major", "", "2.0.0"],
    ["1.2.0-5", "minor", "", "1.2.0"],
    ["1.2.3-5", "minor", "", "1.3.0"],
    ["1.2.3-4", "patch", "", "1.2.3"],
    ["1.2.3", "premajor", "", "2.0.0-0"],
    ["1.2.3", "premajor", "alpha", "2.0.0-alpha.0"],
    ["1.2.3", "preminor", "beta", "1.3.0-beta.0"],
    ["1.2.3", "prepatch", "rc", "1.2.4-rc.0"],
    ["1.2.3", "prerelease", "", "1.2.4-0"],
    ["1.2.3", "prerelease", "beta", "1.2.4-beta.0"],
    ["1.2.4-beta.0", "prerelease", "beta", "1.2.4-beta.1"],
    ["1.2.4-alpha.3", "prerelease", "beta", "1.2.4-beta.0"],
    ["1.2.3-beta", "prerelease", "", "1.2.3-beta.0"],
    ["1.2.3-1", "prerelease", "", "1.2.3-2"],
    ["1.2.3-a.1.b", "prerelease", "", "1.2.3-a.2.b"],
  ];
  it.each(cases)("%s %s %s → %s", (from, type, id, out) => {
    expect(format(inc(v(from), type, id))).toBe(out);
  });
});

describe("diff", () => {
  it("names the biggest change", () => {
    expect(diff(v("1.2.3"), v("2.0.0"))).toBe("major");
    expect(diff(v("1.2.3"), v("1.3.0"))).toBe("minor");
    expect(diff(v("1.2.3"), v("1.2.4"))).toBe("patch");
    expect(diff(v("1.0.0-1"), v("1.0.0"))).toBe("major");
    expect(diff(v("1.2.3"), v("1.2.4-beta.0"))).toBe("prepatch");
    expect(diff(v("1.2.3-a"), v("1.2.3-b"))).toBe("prerelease");
    expect(diff(v("1.2.3"), v("1.2.3+build"))).toBeNull();
  });
});

describe("range desugaring (matches semver.validRange)", () => {
  const cases: [string, string][] = [
    ["^1.2.3", ">=1.2.3 <2.0.0-0"],
    ["^0.2.3", ">=0.2.3 <0.3.0-0"],
    ["^0.0.3", ">=0.0.3 <0.0.4-0"],
    ["^1.2.3-beta.2", ">=1.2.3-beta.2 <2.0.0-0"],
    ["^0.0.3-beta", ">=0.0.3-beta <0.0.4-0"],
    ["^1.2.x", ">=1.2.0 <2.0.0-0"],
    ["^0.0.x", "<0.1.0-0"],
    ["^0.0", "<0.1.0-0"],
    ["^1.x", ">=1.0.0 <2.0.0-0"],
    ["^0.x", "<1.0.0-0"],
    ["~1.2.3", ">=1.2.3 <1.3.0-0"],
    ["~1.2", ">=1.2.0 <1.3.0-0"],
    ["~1", ">=1.0.0 <2.0.0-0"],
    ["~0.2.3", ">=0.2.3 <0.3.0-0"],
    ["~1.2.3-beta.2", ">=1.2.3-beta.2 <1.3.0-0"],
    ["~>1.2.3", ">=1.2.3 <1.3.0-0"],
    ["1.x", ">=1.0.0 <2.0.0-0"],
    ["1.2.*", ">=1.2.0 <1.3.0-0"],
    ["1", ">=1.0.0 <2.0.0-0"],
    ["*", "*"],
    ["", "*"],
    ["x", "*"],
    [">1", ">=2.0.0"],
    [">1.2", ">=1.3.0"],
    [">=1.2", ">=1.2.0"],
    ["<1.2", "<1.2.0-0"],
    ["<=1.2", "<1.3.0-0"],
    ["<=1", "<2.0.0-0"],
    [">*", "<0.0.0-0"],
    ["1.2.3 - 2.3.4", ">=1.2.3 <=2.3.4"],
    ["1.2 - 2.3.4", ">=1.2.0 <=2.3.4"],
    ["1.2.3 - 2.3", ">=1.2.3 <2.4.0-0"],
    ["1.2.3 - 2", ">=1.2.3 <3.0.0-0"],
    [">= 1.2.3 < 2", ">=1.2.3 <2.0.0-0"],
    [">=1.2.7 <1.3.0", ">=1.2.7 <1.3.0"],
    ["1.2.7 || >=1.2.9 <2.0.0", "1.2.7 || >=1.2.9 <2.0.0"],
    ["=1.2.3", "=1.2.3"],
    ["v1.2.3", "1.2.3"],
  ];
  it.each(cases)("%s → %s", (range, out) => {
    expect(describeRange(parseRange(range))).toBe(out);
  });
  it("rejects nonsense", () => {
    expect(() => parseRange("^foo")).toThrow();
    expect(() => parseRange(">=1.2.3 bar")).toThrow();
  });
});

describe("satisfies (known node-semver outcomes)", () => {
  const yes: [string, string][] = [
    ["1.2.3", "^1.2.3"],
    ["1.9.9", "^1.2.3"],
    ["0.2.9", "^0.2.3"],
    ["0.0.3", "^0.0.3"],
    ["1.2.3-beta.4", "^1.2.3-beta.2"],
    ["1.2.4", "^1.2.3-beta.2"],
    ["1.2.9", "~1.2.3"],
    ["1.2.3", "1.2.3 - 2.3.4"],
    ["2.3.4", "1.2.3 - 2.3.4"],
    ["2.3.9", "1.2.3 - 2.3"],
    ["3.0.0", "*"],
    ["1.0.0", ">=1.0.0"],
    ["2.0.0", ">1.x"],
    ["1.2.3", "1.2.3"],
    ["1.2.3+build", "1.2.3"],
    ["1.2.3-alpha.7", ">1.2.3-alpha.3"],
    ["0.1.0", "<=0.1"],
  ];
  const no: [string, string][] = [
    ["2.0.0", "^1.2.3"],
    ["2.0.0-beta.1", "^1.2.3"],
    ["1.3.0-beta", "^1.2.3"],
    ["0.3.0", "^0.2.3"],
    ["0.0.4", "^0.0.3"],
    ["1.2.4-beta.2", "^1.2.3-beta.2"],
    ["1.3.0", "~1.2.3"],
    ["1.2.2", "~1.2.3"],
    ["2.3.5", "1.2.3 - 2.3.4"],
    ["2.4.0", "1.2.3 - 2.3"],
    ["1.2.8", "1.2.7 || >=1.2.9 <2.0.0"],
    ["3.4.5-alpha.9", ">1.2.3-alpha.3"],
    ["1.0.0-beta", "*"],
    ["1.0.0", "<1"],
    ["1.0.0-rc.1", "<1.0.0"],
    ["2.0.0-0", "<2"],
    ["1.2.3", ">*"],
  ];
  it.each(yes)("%s satisfies %s", (a, b) => expect(sat(a, b)).toBe(true));
  it.each(no)("%s does not satisfy %s", (a, b) => expect(sat(a, b)).toBe(false));
  it("includes prereleases when asked", () => {
    expect(satisfies(v("1.3.0-beta"), parseRange("^1.2.3", true))).toBe(true);
    expect(satisfies(v("1.0.0-beta"), parseRange("*", true))).toBe(true);
  });
  it("handles ORed sets", () => {
    expect(sat("1.2.7", "1.2.7 || >=1.2.9 <2.0.0")).toBe(true);
    expect(sat("1.4.6", "1.2.7 || >=1.2.9 <2.0.0")).toBe(true);
    expect(sat("2.0.0", "1.2.7 || >=1.2.9 <2.0.0")).toBe(false);
  });
});

describe("maxSatisfying", () => {
  it("picks the highest match", () => {
    const list = ["1.2.3", "1.2.4", "1.3.0", "2.0.0", "1.4.0-beta"].map(v);
    expect(format(maxSatisfying(list, parseRange("~1.2"))!)).toBe("1.2.4");
    expect(format(maxSatisfying(list, parseRange("^1"))!)).toBe("1.3.0");
    expect(maxSatisfying(list, parseRange("^3"))).toBeNull();
  });
});
