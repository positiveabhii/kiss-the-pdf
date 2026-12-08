import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor } from "../color";
import { CODE_THEMES } from "../code-tokenize";
import { HARMONIES } from "../color-palette";
import { PATTERN_KINDS } from "../gen-pattern";
import { FONT_STACKS } from "../icon-render";
import { RATIOS, SYSTEM_STACKS, spacingScale, typeScale } from "../type-core";
import { BACKGROUND_TEMPLATES } from "./backgrounds";
import { BLOB_TEMPLATES } from "./blobs";
import { BUTTON_TEMPLATES } from "./buttons";
import { CODE_FRAMES, CODE_TEMPLATES } from "./code";
import { GRADIENT_TEMPLATES } from "./gradients";
import { EMOJI_GROUP, ICON_TEMPLATES } from "./icons";
import { LIBRARY_FONTS, designFontStack } from "./library-fonts";
import { MESH_TEMPLATES } from "./meshes";
import { NOISE_TEMPLATES } from "./noise";
import { OG_TEMPLATES } from "./og";
import { PALETTE_ROLES, PALETTE_TEMPLATES } from "./palettes";
import { PATTERN_TEMPLATES } from "./patterns";
import { PLACEHOLDER_TEMPLATES } from "./placeholders";
import { TYPE_SCALE_TEMPLATES, SPACING_TEMPLATES } from "./scales";
import { BOX_SHADOW_TEMPLATES, TEXT_SHADOW_TEMPLATES } from "./shadows";
import { BRUTAL_TEMPLATES, GLASS_TEMPLATES, NEU_TEMPLATES, RADIUS_TEMPLATES } from "./surfaces";
import { FANCY_TEMPLATES, buildFancy } from "../../fonts/fancy-templates";
import { FANCY_BY_ID } from "../../fonts/fancy-text";
import { CURATED_PAIRS } from "../../fonts/pairing";

const ratio = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);
const fontKeys = new Set([...FONT_STACKS.map((f) => f.value), ...LIBRARY_FONTS.map((f) => f.key)]);

const LISTS: Record<string, { id: string; name: string; group?: string; description?: string }[]> = {
  gradients: GRADIENT_TEMPLATES,
  meshes: MESH_TEMPLATES,
  backgrounds: BACKGROUND_TEMPLATES,
  palettes: PALETTE_TEMPLATES,
  patterns: PATTERN_TEMPLATES,
  blobs: BLOB_TEMPLATES,
  noise: NOISE_TEMPLATES,
  boxShadows: BOX_SHADOW_TEMPLATES,
  textShadows: TEXT_SHADOW_TEMPLATES,
  glass: GLASS_TEMPLATES,
  neumorphism: NEU_TEMPLATES,
  brutal: BRUTAL_TEMPLATES,
  radius: RADIUS_TEMPLATES,
  buttons: BUTTON_TEMPLATES,
  typeScales: TYPE_SCALE_TEMPLATES,
  spacing: SPACING_TEMPLATES,
  og: OG_TEMPLATES,
  placeholders: PLACEHOLDER_TEMPLATES,
  icons: ICON_TEMPLATES,
  code: CODE_TEMPLATES,
  fancy: FANCY_TEMPLATES,
  pairs: CURATED_PAIRS,
};

describe("design and font templates", () => {
  for (const [name, list] of Object.entries(LISTS)) {
    it(`${name}: at least 20 named, grouped templates with unique ids and names`, () => {
      expect(list.length).toBeGreaterThanOrEqual(20);
      expect(new Set(list.map((t) => t.id)).size).toBe(list.length);
      expect(new Set(list.map((t) => t.name)).size).toBe(list.length);
      for (const t of list) {
        expect(t.group, t.id).toBeTruthy();
        expect(t.name.length, t.id).toBeLessThanOrEqual(26);
      }
      // A useful filter needs several groups, none of them a dumping ground.
      const groups = new Set(list.map((t) => t.group));
      expect(groups.size).toBeGreaterThanOrEqual(4);
    });
  }

  it("every colour in every template parses", () => {
    const json = JSON.stringify(LISTS);
    for (const hex of json.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []) expect(parseColor(hex), hex).not.toBeNull();
  });

  it("palette ink passes WCAG AA on its surface, and roles are distinct", () => {
    for (const t of PALETTE_TEMPLATES) {
      expect(ratio(t.roles.ink, t.roles.surface), t.id).toBeGreaterThanOrEqual(4.5);
      expect(new Set(PALETTE_ROLES.map((r) => t.roles[r].toLowerCase())).size, t.id).toBe(5);
      expect(HARMONIES.some((h) => h.value === t.harmony), t.id).toBe(true);
    }
  });

  it("social card text passes WCAG AA on its background (both gradient ends)", () => {
    for (const t of OG_TEMPLATES) {
      expect(fontKeys.has(t.style.font), t.id).toBe(true);
      if (t.style.layout === "bold") continue; // ink on a white card, fixed
      const ends = t.style.gradient ? [t.style.bg, t.style.bg2] : [t.style.bg];
      for (const bg of ends) expect(ratio(t.style.fg, bg), `${t.id} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(t.sample.title.length, t.id).toBeLessThanOrEqual(80);
    }
  });

  it("placeholder labels pass WCAG AA", () => {
    for (const t of PLACEHOLDER_TEMPLATES) expect(ratio(t.fg, t.bg), t.id).toBeGreaterThanOrEqual(4.5);
  });

  it("icon letters reach 3:1 against their backgrounds (graphics contrast)", () => {
    for (const t of ICON_TEMPLATES) {
      expect(fontKeys.has(t.font), t.id).toBe(true);
      if (t.group === EMOJI_GROUP || !t.bg) continue;
      for (const bg of [t.bg, ...(t.gradient ? [t.gradient.to] : [])]) expect(ratio(t.fg, bg), `${t.id} on ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("button labels pass WCAG AA in normal, hover and active states", () => {
    for (const t of BUTTON_TEMPLATES)
      for (const s of [t.o.normal, t.o.hover, t.o.active]) expect(ratio(s.text, s.bg), `${t.id} ${s.bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it("neo-brutal card text passes WCAG AA", () => {
    for (const t of BRUTAL_TEMPLATES) expect(ratio(t.o.text, t.o.bg), t.id).toBeGreaterThanOrEqual(4.5);
  });

  it("type and spacing templates produce valid scales", () => {
    for (const t of TYPE_SCALE_TEMPLATES) {
      expect(RATIOS.some((r) => r.value === t.ratio), t.id).toBe(true);
      expect(SYSTEM_STACKS.some((s) => s.id === t.font), t.id).toBe(true);
      expect(typeScale(t.base, t.ratio, t.up, t.down).length).toBe(t.up + t.down + 1);
    }
    for (const t of SPACING_TEMPLATES) expect(spacingScale(t.mode, t.base, t.count, t.ratio, 16, t.zero).length).toBeGreaterThan(5);
  });

  it("code templates use existing themes and frames", () => {
    for (const t of CODE_TEMPLATES) {
      expect(CODE_THEMES.some((x) => x.name === t.theme), t.id).toBe(true);
      expect(CODE_FRAMES.some((x) => x.name === t.frame), t.id).toBe(true);
    }
  });

  it("pattern, background and noise templates use supported options", () => {
    const kinds = new Set<string>(PATTERN_KINDS.map((k) => k.value));
    for (const t of PATTERN_TEMPLATES) expect(kinds.has(t.o.kind), t.id).toBe(true);
    for (const t of BACKGROUND_TEMPLATES) {
      expect(t.state.pattern === "none" || kinds.has(t.state.pattern), t.id).toBe(true);
      expect(t.size.w * t.size.h).toBeGreaterThan(0);
    }
    for (const t of NOISE_TEMPLATES) expect(t.o.octaves >= 1 && t.o.octaves <= 8 && t.o.opacity > 0 && t.o.opacity <= 1, t.id).toBe(true);
  });

  it("library fonts resolve to an aliased stack with a fallback", () => {
    expect(designFontStack("lib:fraunces")).toBe('"KPD Fraunces", Georgia, serif');
    expect(designFontStack("mono")).toContain("monospace");
  });

  it("fancy templates style the person's own text", () => {
    for (const t of FANCY_TEMPLATES) {
      expect(FANCY_BY_ID.has(t.style), t.id).toBe(true);
      expect(t.frame).toContain("{t}");
      expect(buildFancy(t, "Ana")).not.toContain("{t}");
    }
    expect(buildFancy({ style: "bold", frame: "✧ {t} ✧" }, "Hi")).toBe("✧ \u{1D407}\u{1D422} ✧");
    expect(buildFancy({ style: "monospace", frame: "{ {t} }" }, "a")).toBe("{ \u{1D68A} }");
  });
});
