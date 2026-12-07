import { describe, expect, it } from "vitest";
import { RateMeter } from "./rate";

describe("rate meter", () => {
  it("reports nothing until half a second of samples", () => {
    const m = new RateMeter();
    m.add(0, 0);
    m.add(200, 1000);
    expect(m.rate()).toBeNull();
    expect(m.eta(10_000)).toBeNull();
  });

  it("measures bytes per second and time left over a sliding window", () => {
    const m = new RateMeter(4000);
    for (let t = 0; t <= 10_000; t += 500) m.add(t, t * 1000); // 1 MB/s
    expect(m.rate()).toBeCloseTo(1_000_000, 0);
    expect(m.eta(20_000_000)).toBeCloseTo(10, 5);
    for (let t = 10_500; t <= 20_000; t += 500) m.add(t, 10_000_000 + (t - 10_000) * 2000); // speeds up to 2 MB/s
    expect(m.rate()).toBeCloseTo(2_000_000, 0);
  });

  it("starts over if progress goes backwards", () => {
    const m = new RateMeter();
    m.add(0, 0);
    m.add(1000, 5000);
    m.add(1500, 100);
    expect(m.rate()).toBeNull();
  });
});
