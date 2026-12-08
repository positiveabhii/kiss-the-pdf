import { describe, expect, it, vi } from "vitest";
import { runWithReply } from "../ai-kit/test-utils";
import { buttonAction, gradientAction, meshAction, ogTextAction, paletteAction, shadowAction } from "./design-ai";
import type { ButtonOptions } from "./css-core";

const noop = () => {};

describe("gradient action", () => {
  const action = gradientAction({ kind: "linear", angle: 90, stops: [{ color: "#000000", at: 0 }, { color: "#ffffff", at: 100 }] }, noop);

  it("sends the description and current stops, and clamps the reply", async () => {
    const { value, body } = await runWithReply(
      action,
      JSON.stringify({ name: "Sunrise", kind: "conic", angle: 500, stops: [{ color: "#FF8A6B", at: 120 }, { color: "not-a-colour", at: 50 }, { color: "gold", at: -10 }] }),
      "sunrise over the sea"
    );
    expect(body.messages[1].content).toContain("sunrise over the sea");
    expect(body.messages[1].content).toContain("#000000");
    expect(value.kind).toBe("conic");
    expect(value.angle).toBe(360);
    expect(value.stops).toEqual([
      { color: "#ffd700", at: 0 },
      { color: "#ff8a6b", at: 100 },
    ]);
  });

  it("rejects a reply with fewer than two valid colours", async () => {
    await expect(runWithReply(action, JSON.stringify({ kind: "linear", angle: 0, stops: [{ color: "#fff", at: 0 }, { color: "nope", at: 100 }] }), "x")).rejects.toMatchObject({ kind: "format" });
  });

  it("rejects prose", async () => {
    await expect(runWithReply(action, "A nice orange to pink gradient.", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("palette action", () => {
  const apply = vi.fn();
  const action = paletteAction({ base: "#5b3df5", harmony: "complementary", name: "brand" }, apply);

  it("validates base, harmony and swatches", async () => {
    const { value } = await runWithReply(
      action,
      "```json\n" +
        JSON.stringify({ name: "Earthy Skin Care!", base: "#7A8B5C", harmony: "analogous", swatches: [{ name: "moss", hex: "#7a8b5c" }, { name: "x", hex: "zzz" }], notes: "Moss for buttons." }) +
        "\n```",
      "organic skincare"
    );
    expect(value).toEqual({ name: "earthy-skin-care", base: "#7a8b5c", harmony: "analogous", swatches: [{ name: "moss", hex: "#7a8b5c" }], notes: "Moss for buttons." });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("falls back to a known harmony and rejects a bad base", async () => {
    const { value } = await runWithReply(action, JSON.stringify({ base: "teal", harmony: "rainbow", swatches: [] }), "x");
    expect(value.harmony).toBe("complementary");
    expect(value.base).toBe("#008080");
    await expect(runWithReply(action, JSON.stringify({ base: "nope", harmony: "triadic", swatches: [] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("shadow action", () => {
  it("clamps layers to the slider ranges and defaults bad colours", async () => {
    const action = shadowAction([], noop);
    const { value } = await runWithReply(
      action,
      JSON.stringify({ layers: [{ x: 0, y: 300, blur: 999, spread: -80, color: "???", opacity: 140, inset: "yes" }], box: "#fff", background: "nah" }),
      "soft floating card"
    );
    expect(value.layers).toEqual([{ x: 0, y: 100, blur: 150, spread: -50, color: "#000000", opacity: 100, inset: false }]);
    expect(value.box).toBe("#ffffff");
    expect(value.stage).toBeNull();
    await expect(runWithReply(action, JSON.stringify({ layers: [] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("button action", () => {
  const state = { bg: "#5b3df5", text: "#ffffff", border: "#5b3df5", shadow: "soft" as const, lift: 0 };
  const current: ButtonOptions = { normal: state, hover: state, active: state, focusRing: "#ffd45c", ringWidth: 3, ringOffset: 2, borderWidth: 2, radius: 10, padX: 22, padY: 11, fontSize: 15, fontWeight: 700, uppercase: false, duration: 150 };

  it("maps states, pill radius and ranges; keeps current values for invalid fields", async () => {
    const action = buttonAction(current, "Get started", noop);
    const { value, body } = await runWithReply(
      action,
      JSON.stringify({
        label: "Shop plants",
        normal: { bg: "#2f7d32", text: "#ffffff", border: "#2f7d32", shadow: "sparkly", lift: 9 },
        hover: { bg: "#256628", text: "#fff", border: "nope", shadow: "medium", lift: 2 },
        active: {},
        pill: true,
        fontWeight: 650,
        fontSize: 40,
      }),
      "gardening shop"
    );
    expect(body.messages[1].content).toContain("Get started");
    expect(value.label).toBe("Shop plants");
    expect(value.options.normal).toEqual({ bg: "#2f7d32", text: "#ffffff", border: "#2f7d32", shadow: "soft", lift: 6 });
    expect(value.options.hover.border).toBe("#2f7d32");
    expect(value.options.active.bg).toBe("#2f7d32");
    expect(value.options.radius).toBe(999);
    expect(value.options.fontWeight).toBe(700);
    expect(value.options.fontSize).toBe(28);
    expect(value.options.focusRing).toBe("#ffd45c");
  });

  it("rejects a reply without a usable background", async () => {
    await expect(runWithReply(buttonAction(current, "Go", noop), JSON.stringify({ normal: { bg: "x" }, hover: {}, active: {} }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("mesh action", () => {
  it("clamps points into the canvas and drops invalid colours", async () => {
    const action = meshAction({ points: [], softness: 0.5, grain: 0.1 }, noop);
    const { value } = await runWithReply(
      action,
      JSON.stringify({ points: [{ x: -1, y: 2, color: "#C8BCFF" }, { x: 0.5, y: 0.5, color: "nope" }, { x: 0.9, y: 0.1, color: "pink" }], softness: 3, grain: -1 }),
      "pastel dawn"
    );
    expect(value.points).toEqual([
      { x: 0, y: 1, color: "#c8bcff" },
      { x: 0.9, y: 0.1, color: "#ffc0cb" },
    ]);
    expect(value.softness).toBe(1.2);
    expect(value.grain).toBe(0);
  });
});

describe("OG text action", () => {
  const action = ogTextAction({ title: "Old", subtitle: "", tag: "", site: "example.com" }, noop);

  it("trims to the card limits", async () => {
    const { value, body } = await runWithReply(action, JSON.stringify({ title: "T".repeat(120), subtitle: "Sub", tag: "Engineering blog posts" }), "AWS bill cut by 40% with spot instances");
    expect(body.messages[1].content).toContain("example.com");
    expect(value.title.length).toBe(90);
    expect(value.subtitle).toBe("Sub");
    expect(value.tag).toBe("Engineering blog posts");
  });

  it("needs a description before sending", async () => {
    await expect(runWithReply(action, "{}", "blog")).rejects.toThrow("Describe the page");
  });

  it("rejects an empty title", async () => {
    await expect(runWithReply(action, JSON.stringify({ title: "  ", subtitle: "x", tag: "" }), "a launch post for an app")).rejects.toMatchObject({ kind: "format" });
  });
});
