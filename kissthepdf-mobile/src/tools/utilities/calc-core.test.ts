import { describe, expect, it } from "vitest";
import { electricityBill } from "./calc-core";

const rows = [
  { id: 1, name: "Fan", watts: "75", qty: "2", hours: "10" }, // 1.5 kWh/day
  { id: 2, name: "Fridge", watts: "150", qty: "1", hours: "24" }, // 3.6 kWh/day
];

describe("electricityBill", () => {
  it("flat rate with fixed charge and tax", () => {
    const r = electricityBill(rows, [], "flat", "7", "30", "50", "10");
    if ("error" in r) throw new Error(r.error);
    expect(r.units).toBeCloseTo(153, 6); // (1.5 + 3.6) × 30
    expect(r.energy).toBeCloseTo(1071, 6);
    expect(r.taxAmount).toBeCloseTo(112.1, 6);
    expect(r.total).toBeCloseTo(1233.1, 6);
  });

  it("telescopic slabs", () => {
    const slabs = [
      { id: 1, upto: "100", rate: "3.5" },
      { id: 2, upto: "300", rate: "6" },
      { id: 3, upto: "", rate: "8" },
    ];
    const r = electricityBill(rows, slabs, "slab", "", "30", "0", "0");
    if ("error" in r) throw new Error(r.error);
    expect(r.energy).toBeCloseTo(100 * 3.5 + 53 * 6, 6);
    expect(r.parts).toHaveLength(2);
  });

  it("explains bad input", () => {
    expect(electricityBill(rows, [], "flat", "7", "0", "0", "0")).toHaveProperty("error");
    expect(electricityBill([{ id: 1, name: "X", watts: "10", qty: "1", hours: "25" }], [], "flat", "7", "30", "0", "0")).toHaveProperty("error");
    const bad = [
      { id: 1, upto: "", rate: "3" },
      { id: 2, upto: "100", rate: "4" },
    ];
    expect(electricityBill(rows, bad, "slab", "", "30", "0", "0")).toEqual({ error: "Only the last slab can have no upper limit." });
  });
});
