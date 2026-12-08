import fontkit from "@pdf-lib/fontkit";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { metricsFromFontkit, type FaceMetrics } from "@web/features/tools/resume/fonts";
import { AVATAR_TEMPLATES } from "@web/features/tools/social/avatar-templates";
import { MEME_TEMPLATES } from "@web/features/tools/social/meme-templates";
import { SIZE_BY_ID } from "@web/features/tools/social/platforms";
import { POST_TEMPLATES } from "@web/features/tools/social/post-templates";
import { applyLook, lookMatrix } from "@web/features/tools/social/tpl-visual-avatar";
import { ALL_FACES, faceFor, fontKeyFromFamilies, makeResolver, parseCssFont } from "../font-map";
import { asContext, splitColor, SvgCanvas } from "../svg-canvas";
import { avatarSvg, memeSvg, postSvg } from "../render";

const root = resolve(__dirname, "../../../..");
const loaded = new Map<string, FaceMetrics>();
for (const face of ALL_FACES()) loaded.set(face.id, metricsFromFontkit(fontkit.create(readFileSync(resolve(root, face.file))) as never));
const resolver = makeResolver((f) => loaded.get(f.id) ?? null);

/** Every opened tag is closed in order (a cheap well-formedness check). */
function balanced(xml: string): boolean {
  const stack: string[] = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    if (m[3]) continue;
    if (m[1]) {
      if (stack.pop() !== m[2]) return false;
    } else stack.push(m[2]);
  }
  return stack.length === 0;
}

describe("SvgCanvas", () => {
  it("records shapes in device coordinates under transforms", () => {
    const c = new SvgCanvas(100, 100, resolver);
    const ctx = asContext(c);
    ctx.translate(10, 20);
    ctx.fillStyle = "rgba(255,0,0,0.5)";
    ctx.fillRect(0, 0, 5, 5);
    const svg = c.toSvg();
    expect(svg).toContain('d="M10 20L15 20L15 25L10 25Z"');
    expect(svg).toContain('fill="rgb(255,0,0)" fill-opacity="0.5"');
  });

  it("turns a full circle into closed Bézier curves", () => {
    const c = new SvgCanvas(100, 100, resolver);
    const ctx = asContext(c);
    ctx.beginPath();
    ctx.arc(50, 50, 10, 0, Math.PI * 2);
    ctx.fill();
    const d = /d="([^"]+)"/.exec(c.toSvg())![1];
    expect(d.startsWith("M60 50")).toBe(true);
    expect((d.match(/C/g) ?? []).length).toBe(4);
    expect(d.endsWith("60 50")).toBe(true);
  });

  it("opens a clip group and closes it on restore", () => {
    const c = new SvgCanvas(50, 50, resolver);
    const ctx = asContext(c);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 10, 10);
    ctx.clip();
    ctx.fillRect(0, 0, 50, 50);
    ctx.restore();
    ctx.fillRect(0, 0, 1, 1);
    const svg = c.toSvg();
    expect(svg).toMatch(/<g clip-path="url\(#k\w+\)"><path[^>]+\/><\/g><path/);
    expect(balanced(svg)).toBe(true);
  });

  it("puts text on the alphabetic baseline for each textBaseline", () => {
    const c = new SvgCanvas(200, 100, resolver);
    const ctx = asContext(c);
    ctx.font = "700 40px Inter, sans-serif";
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    ctx.fillText("Hi & <you>", 100, 0);
    const svg = c.toSvg();
    const asc = resolver("700 40px Inter, sans-serif").ascent;
    expect(svg).toContain(`transform="matrix(1 0 0 1 100 ${Math.round(asc * 100) / 100})"`);
    expect(svg).toContain('text-anchor="middle"');
    expect(svg).toContain("Hi &amp; &lt;you&gt;");
  });

  it("measures with the bundled font that draws the text", () => {
    const m = resolver("800 100px \"KPT Inter\", sans-serif");
    expect(m.family).toBe("inter-600");
    const w = m.measure("Hello");
    expect(w).toBeGreaterThan(200);
    expect(w).toBeLessThan(320);
    expect(resolver("100px 'KPT Inter'").measure("Hello")).toBeLessThan(w);
  });

  it("squeezes text wider than maxWidth", () => {
    const c = new SvgCanvas(100, 100, resolver);
    const ctx = asContext(c);
    ctx.font = "40px sans-serif";
    ctx.fillText("A very long line of text", 0, 50, 50);
    expect(c.toSvg()).toMatch(/matrix\(0\.\d+ 0 0 1 0 50\)/);
  });

  it("clips drawImage to the destination and maps the source rect", () => {
    const c = new SvgCanvas(100, 100, resolver);
    asContext(c).drawImage({ uri: "file:///a.jpg", naturalWidth: 400, naturalHeight: 200 } as never, 100, 0, 200, 200, 0, 0, 100, 100);
    const svg = c.toSvg();
    expect(svg).toContain('<rect x="0" y="0" width="100" height="100"/>');
    expect(svg).toContain('<image x="-50" y="0" width="200" height="100" preserveAspectRatio="none" href="file:///a.jpg"');
  });
});

describe("colours and fonts", () => {
  it("splits alpha out of colours", () => {
    expect(splitColor("rgba(26,22,37,0.38)")).toEqual({ color: "rgb(26,22,37)", opacity: 0.38 });
    expect(splitColor("#ff000080").opacity).toBeCloseTo(0.502, 2);
    expect(splitColor("#123456")).toEqual({ color: "#123456", opacity: 1 });
    expect(splitColor("transparent").opacity).toBe(0);
  });

  it("maps CSS font strings to template keys and bundled faces", () => {
    expect(parseCssFont('italic 700 32px "KPT Playfair Display", Georgia, serif')).toEqual({ italic: true, weight: 700, size: 32, families: '"KPT Playfair Display", Georgia, serif' });
    expect(fontKeyFromFamilies('"KPT Anton", Impact, sans-serif')).toBe("anton");
    expect(fontKeyFromFamilies("Impact, 'KPT Anton', Anton, sans-serif")).toBe("anton");
    expect(fontKeyFromFamilies("Georgia, 'Times New Roman', serif")).toBe("serif");
    expect(fontKeyFromFamilies("system-ui, sans-serif")).toBe("sans");
    expect(faceFor("anton", 400).id).toBe("montserrat-700");
    expect(faceFor("inter", 400).id).toBe("inter-400");
    expect(faceFor("unknown-font", 800).id).toBe("roboto-700");
  });
});

describe("website templates through the SVG canvas", () => {
  const photo = { uri: "file:///photo.jpg", naturalWidth: 1600, naturalHeight: 1200 };

  it("draws every post template at several sizes", () => {
    for (const id of ["instagram-portrait", "x-header", "instagram-story", "youtube-thumbnail"]) {
      const p = SIZE_BY_ID.get(id)!;
      for (const tp of POST_TEMPLATES) {
        const d = { layout: tp.layout, ...tp.sample, ...tp.style, focusX: 0.5, focusY: 0.5, scale: 1 };
        const svg = postSvg(d, p.width, p.height, null, p, resolver);
        expect(balanced(svg), `${tp.id} @ ${id}`).toBe(true);
        expect(svg).toContain(`viewBox="0 0 ${p.width} ${p.height}"`);
        if (tp.sample.headline.trim()) expect(svg, tp.id).toContain("<text");
      }
    }
  });

  it("draws a photo background", () => {
    const tp = POST_TEMPLATES[0];
    const svg = postSvg({ layout: tp.layout, ...tp.sample, ...tp.style, bgType: "photo", focusX: 0.5, focusY: 0.5, scale: 1 }, 1080, 1080, photo, undefined, resolver);
    expect(svg).toContain('href="file:///photo.jpg"');
  });

  it("draws every meme template, with and without pictures", () => {
    for (const tp of MEME_TEMPLATES) {
      const m = { layout: tp.layout, ...tp.text, labels: [...tp.text.labels], ...tp.style };
      const blank = memeSvg(m, { imgs: [null, null, null, null], blankW: 1080, blankH: 1080 }, resolver);
      expect(balanced(blank.xml), tp.id).toBe(true);
      expect(blank.width).toBeGreaterThan(100);
      const withPic = memeSvg(m, { imgs: [photo, photo, photo, photo] as never, blankW: 1080, blankH: 1080 }, resolver);
      expect(withPic.xml).toContain("file:///photo.jpg");
    }
  });

  it("draws every avatar template and applies photo looks as a colour matrix", () => {
    for (const tp of AVATAR_TEMPLATES) {
      const a = { shape: "circle" as const, ...tp.style, zoom: 1, focusX: 0.5, focusY: 0.5, transparent: false };
      const svg = avatarSvg(a, 1080, photo, true, resolver);
      expect(balanced(svg), tp.id).toBe(true);
      if (a.look !== "none") expect(svg, tp.id).toContain("feColorMatrix");
      if (a.bannerText.trim()) expect(svg, tp.id).toContain("<text");
    }
  });
});

describe("lookMatrix matches applyLook", () => {
  const px = [
    [12, 80, 200],
    [128, 128, 128],
    [250, 200, 30],
    [90, 140, 60],
  ];
  for (const look of ["mono", "duotone", "warm", "cool"] as const) {
    it(look, () => {
      const m = lookMatrix(look, "#1a1625", "#ffd45c")!;
      for (const [r, g, b] of px) {
        const data = new Uint8ClampedArray([r, g, b, 255]);
        applyLook(data, look, "#1a1625", "#ffd45c");
        const v = [r / 255, g / 255, b / 255, 1];
        for (let ch = 0; ch < 3; ch++) {
          const row = m.slice(ch * 5, ch * 5 + 5);
          const out = Math.max(0, Math.min(1, row[0] * v[0] + row[1] * v[1] + row[2] * v[2] + row[3] * v[3] + row[4])) * 255;
          expect(Math.abs(out - data[ch]), `${look} ${r},${g},${b} ch${ch}`).toBeLessThanOrEqual(1);
        }
      }
    });
  }
});
