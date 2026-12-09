import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, renderSvg } from "./chart";
import { CHART_TEMPLATES, sampleModel } from "./chart-templates";

describe("chart themes", () => {
  const model = sampleModel("bar", true);
  it("default render is unchanged by an empty theme", () => {
    const o = { width: 400, height: 250, title: "T" };
    expect(renderSvg(model, "bar", { ...o, theme: {} })).toBe(renderSvg(model, "bar", o));
    expect(renderSvg(model, "bar", o)).toContain(`fill="${DEFAULT_THEME.background}"`);
  });
  it("applies background, font, dashed grid, left title and baseline", () => {
    const svg = renderSvg(model, "bar", {
      width: 400,
      height: 250,
      title: "Revenue",
      theme: { background: "#0f1424", font: "Georgia, serif", gridDash: "3 5", titleAlign: "left", axisLine: true, radius: 0 },
    });
    expect(svg).toContain('<rect width="400" height="250" fill="#0f1424"/>');
    expect(svg).toContain('font-family="Georgia, serif"');
    expect(svg).toContain('stroke-dasharray="3 5"');
    expect(svg).toContain('text-anchor="start" font-size="18"');
    expect(svg).toMatch(/stroke-width="1.5"\/>/);
    expect(svg).toContain('rx="0"');
  });
  it("draws a full pie when donut is 0 and a ring otherwise", () => {
    const pie = sampleModel("pie");
    const full = renderSvg(pie, "pie", { width: 400, height: 300, theme: { donut: 0 } });
    expect(full).not.toContain(">total<");
    expect(full).toMatch(/<path d="M[\d.]+,[\d.]+L/);
    expect(renderSvg(pie, "pie", { width: 400, height: 300 })).toContain(">total<");
  });
});

describe("chart templates", () => {
  it("ships at least 20 unique templates that all render", () => {
    expect(CHART_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(CHART_TEMPLATES.map((t) => t.id)).size).toBe(CHART_TEMPLATES.length);
    for (const t of CHART_TEMPLATES) {
      const svg = renderSvg(sampleModel(t.type, true), t.type, { width: 400, height: 250, title: t.name, colors: t.colors, theme: t.theme, values: t.values, grid: t.grid, horizontal: t.horizontal });
      expect(svg.startsWith("<svg"), t.id).toBe(true);
      expect(svg).not.toContain("NaN");
      expect(t.colors.length, t.id).toBeGreaterThan(0);
    }
  });
});
