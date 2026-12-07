import { describe, expect, it } from "vitest";
import { emi, tenureMax, tenureMonths } from "./emi";

describe("tenureMax", () => {
  it("caps years at 40", () => {
    expect(tenureMax("years")).toBe(40);
  });

  it("caps months at 480", () => {
    expect(tenureMax("months")).toBe(480);
  });
});

describe("tenureMonths", () => {
  it("converts years to months", () => {
    expect(tenureMonths(5, "years")).toBe(60);
  });

  it("leaves months unchanged", () => {
    expect(tenureMonths(60, "months")).toBe(60);
  });
});

describe("emi", () => {
  it("gives the same EMI for 5 years and 60 months", () => {
    const years = emi(500000, 9.5, tenureMonths(5, "years"));
    const months = emi(500000, 9.5, tenureMonths(60, "months"));
    expect(years).toBe(months);
  });
});
