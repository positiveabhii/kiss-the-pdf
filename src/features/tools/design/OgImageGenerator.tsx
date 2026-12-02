"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Checkbox, Field, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { canvasToBlob, makeCanvas, slugName } from "./canvas";
import { parseColor, readableOn } from "./color";
import { OG_HEIGHT as H, OG_WIDTH as W, fitFontSize, ogMetaTags, wrapText } from "./img-og";
import { FONT_STACKS, readIconFile, stackFor } from "./icon-render";
import { CodeTabs, ErrorText, ExportButton } from "./icon-ui";
import { DesignAiRow } from "./ai-preview";
import { ogTextAction } from "./design-ai";

type Layout = "classic" | "centered" | "split" | "bold";
type Pattern = "none" | "dots" | "grid";

type Og = {
  layout: Layout;
  title: string;
  subtitle: string;
  tag: string;
  site: string;
  bg: string;
  bg2: string;
  gradient: boolean;
  angle: number;
  fg: string;
  accent: string;
  pattern: Pattern;
  font: string;
};

const THEMES: { name: string; bg: string; bg2: string; fg: string; accent: string; gradient: boolean }[] = [
  { name: "Violet", bg: "#5b3df5", bg2: "#ff9ccf", fg: "#ffffff", accent: "#ffd45c", gradient: true },
  { name: "Paper", bg: "#fffaf0", bg2: "#f3ead7", fg: "#1a1625", accent: "#5b3df5", gradient: false },
  { name: "Night", bg: "#0f172a", bg2: "#1e3a8a", fg: "#f8fafc", accent: "#38bdf8", gradient: true },
  { name: "Mint", bg: "#9bebc2", bg2: "#ffd45c", fg: "#10231a", accent: "#1a1625", gradient: true },
  { name: "Coral", bg: "#ff8a6b", bg2: "#ffd45c", fg: "#1a1625", accent: "#ffffff", gradient: true },
];

function font(o: Og, weight: number, size: number) {
  return `${weight} ${size}px ${stackFor(o.font)}`;
}

/** Draws word-wrapped text; returns the block height. */
function block(
  ctx: CanvasRenderingContext2D,
  text: string,
  o: { font: string; x: number; y: number; maxWidth: number; maxLines: number; lh: number; align: CanvasTextAlign; color: string; dryRun?: boolean }
): number {
  if (!text.trim()) return 0;
  ctx.font = o.font;
  const { lines } = wrapText(text, o.maxWidth, (s) => ctx.measureText(s).width, o.maxLines);
  if (!o.dryRun) {
    ctx.fillStyle = o.color;
    ctx.textAlign = o.align;
    ctx.textBaseline = "top";
    lines.forEach((l, i) => ctx.fillText(l, o.x, o.y + i * o.lh));
  }
  return lines.length * o.lh;
}

function pill(ctx: CanvasRenderingContext2D, o: Og, text: string, x: number, y: number, align: "left" | "center") {
  ctx.font = font(o, 700, 24);
  const w = ctx.measureText(text).width + 36;
  const left = align === "center" ? x - w / 2 : x;
  ctx.fillStyle = o.accent;
  ctx.beginPath();
  ctx.roundRect(left, y, w, 46, 23);
  ctx.fill();
  ctx.fillStyle = readableOn(parseColor(o.accent) ?? { r: 255, g: 255, b: 255 });
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, left + 18, y + 24);
  return 46;
}

function drawLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, x: number, y: number, size: number) {
  const k = Math.min(size / logo.naturalWidth, size / logo.naturalHeight);
  const w = logo.naturalWidth * k;
  const h = logo.naturalHeight * k;
  ctx.drawImage(logo, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

function footer(ctx: CanvasRenderingContext2D, o: Og, logo: HTMLImageElement | null, x: number, y: number, align: "left" | "center", color: string) {
  const size = 52;
  ctx.font = font(o, 700, 28);
  const tw = o.site.trim() ? ctx.measureText(o.site).width : 0;
  const total = (logo ? size + (tw ? 16 : 0) : 0) + tw;
  let cx = align === "center" ? x - total / 2 : x;
  if (logo) {
    drawLogo(ctx, logo, cx, y, size);
    cx += size + 16;
  }
  if (tw) {
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(o.site, cx, y + size / 2);
  }
}

export function drawOg(ctx: CanvasRenderingContext2D, o: Og, logo: HTMLImageElement | null) {
  ctx.clearRect(0, 0, W, H);
  // Background
  if (o.gradient) {
    const rad = ((o.angle - 90) * Math.PI) / 180;
    const len = Math.abs(W * Math.cos(rad)) + Math.abs(H * Math.sin(rad));
    const g = ctx.createLinearGradient(W / 2 - (Math.cos(rad) * len) / 2, H / 2 - (Math.sin(rad) * len) / 2, W / 2 + (Math.cos(rad) * len) / 2, H / 2 + (Math.sin(rad) * len) / 2);
    g.addColorStop(0, o.bg);
    g.addColorStop(1, o.bg2);
    ctx.fillStyle = g;
  } else ctx.fillStyle = o.bg;
  ctx.fillRect(0, 0, W, H);
  if (o.pattern !== "none") {
    ctx.save();
    ctx.globalAlpha = o.pattern === "dots" ? 0.16 : 0.1;
    ctx.fillStyle = o.fg;
    ctx.strokeStyle = o.fg;
    ctx.lineWidth = 1.5;
    if (o.pattern === "dots") {
      for (let y = 18; y < H; y += 30) for (let x = 18; x < W; x += 30) ctx.fillRect(x - 2, y - 2, 4, 4);
    } else {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 50) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = 0; y <= H; y += 50) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const measureAt = (weight: number) => (size: number) => {
    ctx.font = font(o, weight, size);
    return (s: string) => ctx.measureText(s).width;
  };
  const pad = 80;

  if (o.layout === "split") {
    const panelX = Math.round(W * 0.64);
    ctx.fillStyle = o.accent;
    ctx.fillRect(panelX, 0, W - panelX, H);
    const panelFg = readableOn(parseColor(o.accent) ?? { r: 255, g: 255, b: 255 });
    if (logo) drawLogo(ctx, logo, panelX + (W - panelX - 240) / 2, (H - 240) / 2, 240);
    else if (o.site.trim()) {
      ctx.font = font(o, 800, 200);
      ctx.fillStyle = panelFg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText([...o.site.trim()][0].toUpperCase(), panelX + (W - panelX) / 2, H / 2 + 8);
    }
    const maxW = panelX - pad * 2 + 20;
    let y = pad;
    if (o.tag.trim()) y += pill(ctx, o, o.tag, pad, y, "left") + 30;
    const size = fitFontSize(o.title, maxW, 4, 68, 38, measureAt(800));
    y += block(ctx, o.title, { font: font(o, 800, size), x: pad, y, maxWidth: maxW, maxLines: 4, lh: size * 1.12, align: "left", color: o.fg }) + 22;
    block(ctx, o.subtitle, { font: font(o, 400, 28), x: pad, y, maxWidth: maxW, maxLines: 3, lh: 38, align: "left", color: o.fg });
    if (o.site.trim() && logo) footer(ctx, o, null, pad, H - pad - 52, "left", o.fg);
    return;
  }

  if (o.layout === "bold") {
    const m = 44;
    const ink = "#1a1625";
    ctx.fillStyle = ink;
    ctx.fillRect(m + 14, m + 14, W - 2 * m, H - 2 * m);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(m, m, W - 2 * m, H - 2 * m);
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink;
    ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
    const x = m + 56;
    const maxW = W - 2 * m - 112;
    let y = m + 52;
    if (o.tag.trim()) y += pill(ctx, o, o.tag.toUpperCase(), x, y, "left") + 28;
    const size = fitFontSize(o.title, maxW, 3, 84, 40, measureAt(900));
    y += block(ctx, o.title, { font: font(o, 900, size), x, y, maxWidth: maxW, maxLines: 3, lh: size * 1.08, align: "left", color: ink }) + 18;
    block(ctx, o.subtitle, { font: font(o, 500, 28), x, y, maxWidth: maxW, maxLines: 2, lh: 36, align: "left", color: "#4a4458" });
    ctx.fillStyle = o.accent;
    ctx.fillRect(m, H - m - 18, W - 2 * m, 18);
    ctx.strokeRect(m, H - m - 18, W - 2 * m, 18);
    footer(ctx, o, logo, x, H - m - 18 - 26 - 52, "left", ink);
    return;
  }

  const center = o.layout === "centered";
  const x = center ? W / 2 : pad;
  const align = center ? "center" : "left";
  const maxW = W - pad * 2;
  const tagH = o.tag.trim() ? 46 + 30 : 0;
  const size = fitFontSize(o.title, maxW, 3, 76, 40, measureAt(800));
  const titleFont = font(o, 800, size);
  const subFont = font(o, 400, 32);
  const titleH = block(ctx, o.title, { font: titleFont, x, y: 0, maxWidth: maxW, maxLines: 3, lh: size * 1.12, align, color: o.fg, dryRun: true });
  const subH = block(ctx, o.subtitle, { font: subFont, x, y: 0, maxWidth: maxW, maxLines: 2, lh: 42, align, color: o.fg, dryRun: true });
  const footerH = o.site.trim() || logo ? 52 : 0;
  let y = center ? Math.max(pad - 20, (H - (tagH + titleH + (subH ? subH + 24 : 0) + (footerH ? footerH + 40 : 0))) / 2) : pad;
  if (tagH) y += pill(ctx, o, o.tag, x, y, center ? "center" : "left") + 30;
  y += block(ctx, o.title, { font: titleFont, x, y, maxWidth: maxW, maxLines: 3, lh: size * 1.12, align, color: o.fg }) + 24;
  ctx.save();
  ctx.globalAlpha = 0.85;
  y += block(ctx, o.subtitle, { font: subFont, x, y, maxWidth: maxW, maxLines: 2, lh: 42, align, color: o.fg });
  ctx.restore();
  if (footerH) footer(ctx, o, logo, x, center ? Math.min(H - pad - 52, y + 40) : H - pad - 52, center ? "center" : "left", o.fg);
}

/** 1200×630 Open Graph / Twitter card designer with PNG/JPG export and meta tags. */
export default function OgImageGenerator() {
  const [o, setO] = useState<Og>({
    layout: "classic",
    title: "How we cut our page load time in half",
    subtitle: "A practical guide to images, fonts and caching for faster websites.",
    tag: "Engineering blog",
    site: "example.com",
    ...THEMES[0],
    angle: 135,
    pattern: "dots",
    font: "sans",
  });
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoName, setLogoName] = useState("");
  const [error, setError] = useState("");
  const [pageUrl, setPageUrl] = useState("https://example.com/blog/faster-pages");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Og>(k: K, v: Og[K]) => setO((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawOg(ctx, o, logo);
  }, [o, logo]);

  const fileBase = slugName(o.title, "og-image");
  const exportAs = async (type: "image/png" | "image/jpeg") => {
    const { canvas, ctx } = makeCanvas(W, H);
    drawOg(ctx, o, logo);
    return canvasToBlob(canvas, type, 0.92);
  };
  const imageUrl = `${pageUrl.replace(/\/[^/]*$/, "") || "https://example.com"}/${fileBase}.png`;

  return (
    <SplitTool
      wide
      controls={
        <>
          <DesignAiRow
            title="AI card text"
            hint="Describe the page to write the title, subtitle and tag."
            actions={[
              {
                ...ogTextAction({ title: o.title, subtitle: o.subtitle, tag: o.tag, site: o.site }, (r) => setO((p) => ({ ...p, title: r.title, subtitle: r.subtitle, tag: r.tag }))),
                render: (r) => (
                  <div className="space-y-1.5">
                    {r.tag && <span className="inline-block rounded-full bg-butter px-2 py-0.5 text-[11px] font-bold text-ink">{r.tag}</span>}
                    <p className="font-display text-[17px] font-extrabold leading-tight text-ink">{r.title}</p>
                    {r.subtitle && <p className="text-[13px] text-ink-soft">{r.subtitle}</p>}
                    <p className="font-mono text-[10px] text-ink-muted">Title {r.title.length} characters</p>
                  </div>
                ),
              },
            ]}
          />
          <SegmentedControl
            label="Layout"
            size="sm"
            value={o.layout}
            onChange={(v) => set("layout", v)}
            options={[
              { value: "classic", label: "Classic" },
              { value: "centered", label: "Centred" },
              { value: "split", label: "Split" },
              { value: "bold", label: "Bold card" },
            ]}
          />
          <Field label="Title" htmlFor="og-title">
            <TextArea id="og-title" rows={2} value={o.title} onChange={(e) => set("title", e.target.value)} className="min-h-[56px]" />
          </Field>
          <Field label="Subtitle" htmlFor="og-sub">
            <TextArea id="og-sub" rows={2} value={o.subtitle} onChange={(e) => set("subtitle", e.target.value)} className="min-h-[56px]" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tag" htmlFor="og-tag">
              <TextInput id="og-tag" value={o.tag} onChange={(e) => set("tag", e.target.value)} />
            </Field>
            <Field label="Site name" htmlFor="og-site">
              <TextInput id="og-site" value={o.site} onChange={(e) => set("site", e.target.value)} />
            </Field>
          </div>
          <Field label="Page URL (for the meta tags)" htmlFor="og-url">
            <TextInput id="og-url" value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} className="font-mono text-xs" />
          </Field>
          <div className="space-y-2">
            <GroupLabel>Logo (optional)</GroupLabel>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <FileDropZone
                  compact
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                  title={logoName ? `Replace ${logoName}` : "Choose a logo"}
                  onFiles={async (f) => {
                    try {
                      const r = await readIconFile(f[0]);
                      setLogo(r.img);
                      setLogoName(f[0].name);
                      setError("");
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "This logo couldn't be read.");
                    }
                  }}
                  onRejected={() => setError("Use a PNG, JPG, WebP or SVG logo.")}
                />
              </div>
              {logo && (
                <button type="button" aria-label="Remove logo" onClick={() => (setLogo(null), setLogoName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Colours</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((t) => (
                <SmallButton key={t.name} onClick={() => setO((p) => ({ ...p, bg: t.bg, bg2: t.bg2, fg: t.fg, accent: t.accent, gradient: t.gradient }))}>
                  <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: t.gradient ? `linear-gradient(135deg, ${t.bg}, ${t.bg2})` : t.bg }} aria-hidden="true" />
                  {t.name}
                </SmallButton>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="og-bg" label="Background" value={o.bg} onChange={(v) => set("bg", v)} />
              {o.gradient && <ColorField id="og-bg2" label="Gradient end" value={o.bg2} onChange={(v) => set("bg2", v)} />}
              <ColorField id="og-fg" label="Text" value={o.fg} onChange={(v) => set("fg", v)} />
              <ColorField id="og-accent" label="Accent" value={o.accent} onChange={(v) => set("accent", v)} />
            </div>
            <Checkbox id="og-gradient" label="Gradient background" checked={o.gradient} onChange={(v) => set("gradient", v)} />
            {o.gradient && (
              <Field label="Gradient angle" htmlFor="og-angle">
                <RangeInput id="og-angle" min={0} max={360} value={o.angle} onChange={(v) => set("angle", v)} format={(v) => `${v}°`} />
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Pattern" htmlFor="og-pattern">
                <Select
                  id="og-pattern"
                  value={o.pattern}
                  onChange={(v) => set("pattern", v)}
                  options={[
                    { value: "none", label: "None" },
                    { value: "dots", label: "Dots" },
                    { value: "grid", label: "Grid" },
                  ]}
                />
              </Field>
              <Field label="Font" htmlFor="og-font">
                <Select id="og-font" value={o.font} onChange={(v) => set("font", v)} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
              </Field>
            </div>
          </div>
        </>
      }
    >
      <Panel title="Preview · 1200×630" bodyClassName="p-2 bg-cream">
        <canvas ref={ref} width={W} height={H} role="img" aria-label={`Social card: ${o.title}`} className="block h-auto w-full rounded-lg border-2 border-ink" />
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label="Download PNG" fileName={`${fileBase}.png`} onError={setError} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${fileBase}.jpg`} onError={setError} make={() => exportAs("image/jpeg")} />
        <span className="text-[11px] text-ink-muted">Fonts come from your device, so the image looks exactly like the preview.</span>
      </div>
      <ErrorText>{error}</ErrorText>
      <CodeTabs title="Meta tags" items={[{ label: "HTML", code: ogMetaTags({ title: o.title, description: o.subtitle, url: pageUrl, image: imageUrl, siteName: o.site }) }]} />
    </SplitTool>
  );
}
