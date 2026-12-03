"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { buildManifest, faviconHtml } from "./icon-ico";
import { faviconIco, faviconZip, readIconFile, type IconShape, type IconSource, type IconStyle } from "./icon-render";
import { CodeTabs, ErrorText, ExportButton, IconCanvas } from "./icon-ui";
import { EMOJI_GROUP, ICON_TEMPLATES, type IconTemplate } from "./templates/icons";
import { IconTemplateThumb, useDesignFont } from "./templates/icon-thumb";
import { DESIGN_FONT_OPTIONS, designFontStack } from "./templates/library-fonts";
import { TemplatePicker } from "./templates/ui";

const EMOJI = ["🚀", "🔥", "⭐", "💜", "🌿", "☕", "🎯", "📚", "🍕", "⚡"];

/**
 * Favicon generator: from an uploaded image/SVG or from letters/emoji, builds
 * favicon.ico (16/32/48), PNG sizes, apple-touch-icon, Android/PWA icons,
 * site.webmanifest and the HTML tags, as one ZIP.
 */
export default function FaviconGenerator({ source = "image", text: initialText = "K" }: { source?: string; text?: string }) {
  const [mode, setMode] = useState<"image" | "text">(source === "text" ? "text" : "image");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [fit, setFit] = useState<"contain" | "cover">("contain");

  const [text, setText] = useState(initialText);
  const [font, setFont] = useState("sans");
  const [weight, setWeight] = useState("800");
  const [fg, setFg] = useState("#ffffff");

  const [transparent, setTransparent] = useState(source !== "text");
  const [bg, setBg] = useState("#5b3df5");
  const [shape, setShape] = useState<IconShape>(source === "text" ? "rounded" : "square");
  const [radius, setRadius] = useState(22);
  const [padding, setPadding] = useState(source === "text" ? 12 : 0);
  const [gradient, setGradient] = useState<IconStyle["gradient"]>(null);
  const [ring, setRing] = useState<IconStyle["ring"]>(null);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [ownText, setOwnText] = useState(source === "text" && initialText !== "K");
  const fontTick = useDesignFont(font, mode === "text");

  const [name, setName] = useState("My Site");
  const [shortName, setShortName] = useState("");
  const [theme, setTheme] = useState("#5b3df5");
  const [path, setPath] = useState("/");
  const [maskable, setMaskable] = useState(true);

  const src: IconSource = useMemo(
    () => (mode === "image" ? { kind: "image", img, fit } : { kind: "text", text, font: designFontStack(font), weight: Number(weight), color: fg }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fontTick redraws once a library font has loaded
    [mode, img, fit, text, font, weight, fg, fontTick]
  );
  const iconStyle: IconStyle = useMemo(
    () => ({ background: transparent ? null : bg, shape, radius, padding, gradient: transparent ? null : gradient, ring }),
    [transparent, bg, shape, radius, padding, gradient, ring]
  );

  /** Styles the letters/emoji icon. Your own letters are kept, except for emoji templates. */
  const applyTemplate = (t: IconTemplate) => {
    setTemplateId(t.id);
    setMode("text");
    if (!ownText || t.group === EMOJI_GROUP) setText(t.text);
    setFont(t.font);
    setWeight(String(t.weight));
    setFg(t.fg);
    setTransparent(t.bg === null);
    if (t.bg) {
      setBg(t.bg);
      setTheme(t.bg);
    }
    setGradient(t.gradient);
    setShape(t.shape);
    setRadius(t.radius);
    setPadding(t.padding);
    setRing(t.ring);
  };
  const manifestOpts = { name, shortName, themeColor: theme, backgroundColor: transparent ? "#ffffff" : bg, maskable, path };
  const svgOut = mode === "image" ? svg : null;
  const ready = mode === "image" ? !!img : !!text.trim();

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError("");
    try {
      const r = await readIconFile(f);
      setImg(r.img);
      setSvg(r.svg);
      setFileName(f.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "This file couldn't be read.");
    }
  };

  return (
    <SplitTool
      controls={
        <>
          <TemplatePicker
            title="Icon templates"
            templates={ICON_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => <IconTemplateThumb t={t} />}
          />
          <SegmentedControl
            label="Source"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "image", label: "Image or SVG" },
              { value: "text", label: "Letters or emoji" },
            ]}
          />
          {mode === "image" ? (
            <div className="space-y-3">
              <FileDropZone
                compact
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg,image/avif,image/bmp"
                title={fileName ? `Replace ${fileName}` : "Choose a logo (PNG, SVG, JPG…)"}
                onFiles={onFile}
                onRejected={() => setError("That file type isn't supported. Use PNG, JPG, WebP, GIF or SVG.")}
              />
              <ErrorText>{error}</ErrorText>
              <SegmentedControl
                label="Fit"
                size="sm"
                value={fit}
                onChange={setFit}
                options={[
                  { value: "contain", label: "Fit whole image" },
                  { value: "cover", label: "Fill and crop" },
                ]}
              />
              <p className="text-[11px] text-ink-muted">A square image of at least 512 px works best. SVG files are also added to the bundle as favicon.svg.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <Field label="Text" htmlFor="fav-text" hint="One to three letters, or a single emoji, read best at 16 px.">
                <TextInput id="fav-text" value={text} maxLength={8} onChange={(e) => (setText(e.target.value), setOwnText(true))} />
              </Field>
              <div className="flex flex-wrap gap-1.5">
                {EMOJI.map((e) => (
                  <SmallButton key={e} onClick={() => setText(e)} ariaLabel={`Use ${e}`} active={text === e}>
                    <span className="text-base leading-none">{e}</span>
                  </SmallButton>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Font" htmlFor="fav-font">
                  <Select id="fav-font" value={font} onChange={setFont} options={DESIGN_FONT_OPTIONS} />
                </Field>
                <Field label="Weight" htmlFor="fav-weight">
                  <Select
                    id="fav-weight"
                    value={weight}
                    onChange={setWeight}
                    options={[
                      { value: "400", label: "Regular" },
                      { value: "600", label: "Semibold" },
                      { value: "700", label: "Bold" },
                      { value: "800", label: "Extra bold" },
                    ]}
                  />
                </Field>
              </div>
              <ColorField id="fav-fg" label="Text colour" value={fg} onChange={setFg} />
            </div>
          )}

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Background and shape</GroupLabel>
            <Checkbox id="fav-transparent" label="Transparent background" checked={transparent} onChange={setTransparent} />
            {!transparent && <ColorField id="fav-bg" label="Background colour" value={bg} onChange={setBg} />}
            {!transparent && (
              <Checkbox id="fav-grad" label="Gradient background" checked={!!gradient} onChange={(v) => setGradient(v ? { to: "#ff9ccf", angle: 135 } : null)} />
            )}
            {!transparent && gradient && (
              <div className="grid grid-cols-2 items-end gap-3">
                <ColorField id="fav-grad-to" label="Gradient end" value={gradient.to} onChange={(c) => setGradient({ ...gradient, to: c })} />
                <Field label="Angle" htmlFor="fav-grad-angle">
                  <RangeInput id="fav-grad-angle" min={0} max={360} value={gradient.angle} onChange={(v) => setGradient({ ...gradient, angle: v })} format={(v) => `${v}°`} />
                </Field>
              </div>
            )}
            <Checkbox id="fav-ring" label="Ring outline" checked={!!ring} onChange={(v) => setRing(v ? { color: fg, width: 5 } : null)} />
            {ring && (
              <div className="grid grid-cols-2 items-end gap-3">
                <ColorField id="fav-ring-color" label="Ring colour" value={ring.color} onChange={(c) => setRing({ ...ring, color: c })} />
                <Field label="Ring width" htmlFor="fav-ring-w">
                  <RangeInput id="fav-ring-w" min={1} max={12} value={ring.width} onChange={(v) => setRing({ ...ring, width: v })} format={(v) => `${v}%`} />
                </Field>
              </div>
            )}
            <SegmentedControl
              label="Shape"
              size="sm"
              value={shape}
              onChange={setShape}
              options={[
                { value: "square", label: "Square" },
                { value: "rounded", label: "Rounded" },
                { value: "circle", label: "Circle" },
              ]}
            />
            {shape === "rounded" && (
              <Field label="Corner radius" htmlFor="fav-radius">
                <RangeInput id="fav-radius" min={0} max={50} value={radius} onChange={setRadius} format={(v) => `${v}%`} />
              </Field>
            )}
            <Field label="Padding" htmlFor="fav-pad">
              <RangeInput id="fav-pad" min={0} max={35} value={padding} onChange={setPadding} format={(v) => `${v}%`} />
            </Field>
          </div>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Web app manifest</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Site name" htmlFor="fav-name">
                <TextInput id="fav-name" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Short name" htmlFor="fav-short">
                <TextInput id="fav-short" value={shortName} placeholder={name.slice(0, 12)} onChange={(e) => setShortName(e.target.value)} />
              </Field>
            </div>
            <ColorField id="fav-theme" label="Theme colour" value={theme} onChange={setTheme} />
            <Field label="Icon folder on your site" htmlFor="fav-path" hint="Use / if the files sit at the root of your site.">
              <TextInput id="fav-path" value={path} onChange={(e) => setPath(e.target.value)} className="font-mono" />
            </Field>
            <Checkbox id="fav-maskable" label="Add a maskable icon for Android" checked={maskable} onChange={setMaskable} />
          </div>
        </>
      }
    >
      <Panel title="Preview">
        {ready ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-4">
              {[16, 32, 48].map((s) => (
                <figure key={s} className="flex flex-col items-center gap-1">
                  <div className="kp-checker flex h-[72px] w-[72px] items-center justify-center rounded-lg border-2 border-ink">
                    <IconCanvas size={s} display={s === 16 ? 32 : s === 32 ? 48 : 64} src={src} iconStyle={iconStyle} label={`${s} px favicon`} />
                  </div>
                  <figcaption className="font-mono text-[10px] text-ink-muted">{s}×{s}</figcaption>
                </figure>
              ))}
              <figure className="flex flex-col items-center gap-1">
                <IconCanvas size={180} display={72} src={src} iconStyle={iconStyle} role="opaque" className="rounded-[16px] border-2 border-ink" label="Apple touch icon" />
                <figcaption className="font-mono text-[10px] text-ink-muted">Apple 180</figcaption>
              </figure>
              {maskable && (
                <figure className="flex flex-col items-center gap-1">
                  <IconCanvas size={192} display={72} src={src} iconStyle={iconStyle} role="maskable" className="rounded-full border-2 border-ink" label="Maskable icon in a circle mask" />
                  <figcaption className="font-mono text-[10px] text-ink-muted">Maskable</figcaption>
                </figure>
              )}
            </div>
            <div className="overflow-hidden rounded-lg border-2 border-ink bg-stone-soft">
              <div className="flex items-end gap-1 px-2 pt-2">
                <div className="flex max-w-[240px] min-w-0 items-center gap-2 rounded-t-lg border-2 border-b-0 border-ink bg-white px-3 py-1.5">
                  <IconCanvas size={32} display={16} src={src} iconStyle={iconStyle} label="Favicon in a browser tab" />
                  <span className="truncate text-xs font-semibold text-ink">{name || "My Site"}</span>
                </div>
              </div>
              <div className="border-t-2 border-ink bg-white px-3 py-1.5 font-mono text-[11px] text-ink-muted">https://example.com</div>
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-ink-muted">{mode === "image" ? "Choose an image to see your favicons." : "Type a letter or pick an emoji."}</p>
        )}
      </Panel>

      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label="Download ZIP" fileName="favicons.zip" disabled={!ready} onError={setExportError} make={() => faviconZip(src, iconStyle, manifestOpts, svgOut)} />
        <ExportButton label="favicon.ico" fileName="favicon.ico" disabled={!ready} onError={setExportError} make={() => faviconIco(src, iconStyle)} />
        <span className="text-[11px] text-ink-muted">ICO (16, 32, 48), PNGs, Apple, Android and manifest. Made on your device.</span>
      </div>

      <ErrorText>{exportError}</ErrorText>
      <CodeTabs
        title="Code"
        items={[
          { label: "HTML <head>", code: faviconHtml({ path, themeColor: theme, svg: !!svgOut }) },
          { label: "site.webmanifest", code: buildManifest(manifestOpts), fileName: "site.webmanifest", mime: "application/manifest+json" },
        ]}
      />
    </SplitTool>
  );
}
