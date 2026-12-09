import { describe, expect, it } from "vitest";
import { changeProblem } from "./change-password";

const base = { lock: "needs-password" as const, current: "old", next: "new-pass", confirm: "new-pass", owner: null };

describe("changeProblem", () => {
  it("accepts a complete form", () => expect(changeProblem(base)).toBeNull());
  it("needs a protected file", () => expect(changeProblem({ ...base, lock: "not-encrypted" })).toMatch(/Protect PDF/));
  it("needs the current password unless only restrictions apply", () => {
    expect(changeProblem({ ...base, current: "" })).toMatch(/current password/);
    expect(changeProblem({ ...base, lock: "owner-only", current: "" })).toBeNull();
  });
  it("checks the new password and its confirmation", () => {
    expect(changeProblem({ ...base, next: "", confirm: "" })).toMatch(/new password/);
    expect(changeProblem({ ...base, confirm: "x" })).toMatch(/don't match/);
  });
  it("checks a custom owner password", () => {
    expect(changeProblem({ ...base, owner: "" })).toMatch(/owner password/);
    expect(changeProblem({ ...base, owner: "new-pass" })).toMatch(/different/);
    expect(changeProblem({ ...base, owner: "boss" })).toBeNull();
  });
  it("catches an empty restriction set", () => expect(changeProblem({ ...base, restrictionsOnly: true })).toMatch(/Restrict/));
});
