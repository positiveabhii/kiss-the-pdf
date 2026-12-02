import { describe, expect, it } from "vitest";
import {
  borderRadiusCss,
  boxShadowCss,
  brutalCss,
  brutalTailwind,
  buttonCss,
  buttonTailwind,
  clampAt,
  clampCss,
  fluidScale,
  glassCss,
  longShadow,
  neuShades,
  neumorphismCss,
  outline,
  rgba,
  shorthand4,
  textShadowCss,
  twArbitrary,
  type ButtonOptions,
} from "./css-core";

describe("helpers", () => {
  it("rgba keeps opaque colours as hex", () => {
    expect(rgba("#5b3df5")).toBe("#5b3df5");
    expect(rgba("#000000", 25)).toBe("rgba(0, 0, 0, 0.25)");
    expect(rgba("#ffffff", 0)).toBe("rgba(255, 255, 255, 0)");
  });
  it("tailwind arbitrary values", () => {
    expect(twArbitrary("0 4px 6px rgba(0, 0, 0, 0.1)")).toBe("0_4px_6px_rgba(0,0,0,0.1)");
  });
});

describe("box-shadow", () => {
  it("joins layers and writes inset", () => {
    expect(
      boxShadowCss([
        { x: 0, y: 4, blur: 6, spread: -1, color: "#000000", opacity: 10, inset: false },
        { x: 0, y: 2, blur: 4, spread: 0, color: "#000000", opacity: 6, inset: true },
      ])
    ).toBe("0 4px 6px -1px rgba(0, 0, 0, 0.1), inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)");
    expect(boxShadowCss([])).toBe("none");
  });
});

describe("text-shadow", () => {
  it("builds layers", () => {
    expect(textShadowCss([{ x: 2, y: 2, blur: 0, color: "#111111", opacity: 100 }])).toBe("2px 2px 0 #111111");
  });
  it("long shadow has one step per pixel", () => {
    const l = longShadow(3, "#000", 45);
    expect(l).toHaveLength(3);
    expect(l[2]).toMatchObject({ x: 2.12, y: 2.12 });
  });
  it("outline is eight directions", () => {
    expect(outline(2, "#000")).toHaveLength(8);
  });
});

describe("border-radius", () => {
  it("collapses shorthands", () => {
    expect(shorthand4(["1px", "1px", "1px", "1px"])).toBe("1px");
    expect(shorthand4(["1px", "2px", "1px", "2px"])).toBe("1px 2px");
    expect(shorthand4(["1px", "2px", "3px", "2px"])).toBe("1px 2px 3px");
    expect(shorthand4(["1px", "2px", "3px", "4px"])).toBe("1px 2px 3px 4px");
  });
  it("writes elliptical radii with a slash", () => {
    const c = { tl: { x: 30, y: 70 }, tr: { x: 70, y: 30 }, br: { x: 30, y: 70 }, bl: { x: 70, y: 30 } };
    expect(borderRadiusCss(c, "%")).toBe("30% 70% / 70% 30%");
    const same = { tl: { x: 12, y: 12 }, tr: { x: 12, y: 12 }, br: { x: 12, y: 12 }, bl: { x: 12, y: 12 } };
    expect(borderRadiusCss(same, "px")).toBe("12px");
  });
});

describe("glass and neumorphism", () => {
  it("glass includes the webkit prefix", () => {
    const css = glassCss({ tint: "#ffffff", opacity: 20, blur: 12, saturation: 180, borderOpacity: 30, radius: 16, shadow: false });
    expect(css).toContain("-webkit-backdrop-filter: blur(12px) saturate(180%);");
    expect(css[0]).toBe("background: rgba(255, 255, 255, 0.2);");
  });
  it("neumorphism shades and shadow directions", () => {
    expect(neuShades("#e0e0e0", 0.15)).toMatchObject({ light: "#ffffff", dark: "#bebebe" });
    const css = neumorphismCss({ color: "#e0e0e0", radius: 50, distance: 20, blur: 60, intensity: 0.15, shape: "flat", light: "top-left" });
    expect(css[2]).toBe("box-shadow: 20px 20px 60px #bebebe, -20px -20px 60px #ffffff;");
    const pressed = neumorphismCss({ color: "#e0e0e0", radius: 50, distance: 10, blur: 20, intensity: 0.15, shape: "pressed", light: "bottom-right" });
    expect(pressed[2]).toBe("box-shadow: inset -10px -10px 20px #bebebe, inset 10px 10px 20px #ffffff;");
  });
});

describe("neo-brutalism", () => {
  const o = { bg: "#ffd45c", text: "#000000", border: "#000000", borderWidth: 3, offsetX: 6, offsetY: 6, shadow: "#000000", radius: 8, hoverLift: true };
  it("CSS and Tailwind", () => {
    expect(brutalCss(o)).toContain("box-shadow: 6px 6px 0 0 #000000;");
    expect(brutalCss(o)).toContain("transform: translate(-3px, -3px);");
    expect(brutalTailwind(o)).toContain("shadow-[6px_6px_0_0_#000000]");
  });
});

describe("button", () => {
  const state = { bg: "#5b3df5", text: "#ffffff", border: "#5b3df5", shadow: "soft" as const, lift: 0 };
  const o: ButtonOptions = {
    normal: state,
    hover: { ...state, bg: "#4a2ee0", lift: 1 },
    active: { ...state, bg: "#4a2ee0", lift: 0, shadow: "none" },
    focusRing: "#ffd45c",
    ringWidth: 3,
    ringOffset: 2,
    borderWidth: 2,
    radius: 10,
    padX: 20,
    padY: 10,
    fontSize: 15,
    fontWeight: 700,
    uppercase: false,
    duration: 150,
  };
  it("only writes what changes per state", () => {
    const css = buttonCss(o);
    expect(css).toContain(".btn:hover {\n  background: #4a2ee0;\n  box-shadow:");
    expect(css).toContain(".btn:active {\n  box-shadow: none;\n  transform: none;\n}");
    expect(css).toContain("outline: 3px solid #ffd45c;");
    expect(buttonCss(o, "btn", { hover: ".is-hover" })).toContain(".btn:hover,\n.btn.is-hover {");
  });
  it("tailwind classes", () => {
    const tw = buttonTailwind(o);
    expect(tw).toContain("hover:bg-[#4a2ee0]");
    expect(tw).toContain("hover:-translate-y-[1px]");
    expect(tw).toContain("active:shadow-none");
  });
});

describe("clamp", () => {
  const i = { minSize: 16, maxSize: 24, minVw: 320, maxVw: 1280, root: 16, unit: "rem" as const };
  it("matches the standard formula", () => {
    expect(clampCss(i)).toBe("clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem)");
    expect(clampCss({ ...i, unit: "px" })).toBe("clamp(16px, 13.33px + 0.8333vw, 24px)");
  });
  it("evaluates at a viewport and clamps at the ends", () => {
    expect(clampAt(i, 800)).toBeCloseTo(20, 6);
    expect(clampAt(i, 100)).toBe(16);
    expect(clampAt(i, 4000)).toBe(24);
  });
  it("handles shrinking values and equal values", () => {
    expect(clampCss({ ...i, minSize: 24, maxSize: 16 })).toBe("clamp(1rem, 1.6667rem - 0.8333vw, 1.5rem)");
    expect(clampCss({ ...i, maxSize: 16 })).toBe("1rem");
  });
  it("rejects a reversed viewport range", () => {
    expect(() => clampCss({ ...i, minVw: 1280, maxVw: 320 })).toThrow(/wider/);
  });
  it("builds a fluid scale", () => {
    const s = fluidScale({ minBase: 16, maxBase: 20, minRatio: 1.2, maxRatio: 1.25, from: -1, to: 2, minVw: 320, maxVw: 1280, root: 16, unit: "rem" });
    expect(s.map((x) => x.name)).toEqual(["xl", "lg", "base", "sm"]);
    expect(s[0].min).toBeCloseTo(23.04, 2);
    expect(s[0].max).toBeCloseTo(31.25, 2);
  });
});
