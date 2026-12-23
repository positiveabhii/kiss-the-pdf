"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Field, Notice, RangeInput, TextArea } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { SplitTool } from "./design-ui";
import { blockOf, isPrintable, readFontMeta, type FontMeta } from "./type-font";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Loaded = { id: string; family: string; fileName: string; size: number; meta: FontMeta; face: FontFace };
type Tab = "specimen" | "waterfall" | "glyphs" | "info";

const ACCEPT = ".ttf,.otf,.woff,.woff2,.ttc,font/ttf,font/otf,font/woff,font/woff2,font/collection,application/font-woff,application/x-font-ttf,application/x-font-otf";
const WATERFALL = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64, 80, 96];
const FALLBACK_CHARS = Array.from({ length: 0x7f - 0x21 }, (_, i) => 0x21 + i).concat(Array.from({ length: 0x100 - 0xa1 }, (_, i) => 0xa1 + i));
const PAGE = 600;

let counter = 0;

/** Preview uploaded font files: specimen, waterfall, glyph grid and file info. */
export default function FontViewer() {
  const t = useT();
  const [fonts, setFonts] = useState<Loaded[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("specimen");
  const [text, setText] = useState("Sphinx of black quartz, judge my vow.");
  const [size, setSize] = useState(48);
  const [lineHeight, setLineHeight] = useState(1.3);
  const [tracking, setTracking] = useState(0);
  const [axes, setAxes] = useState<Record<string, number>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [picked, setPicked] = useState<number | null>(null);
  const fontsRef = useRef<Loaded[]>([]);

  useEffect(() => {
    fontsRef.current = fonts;
  }, [fonts]);
  // Remove our faces from the document when the tool closes.
  useEffect(() => () => fontsRef.current.forEach((f) => document.fonts.delete(f.face)), []);

  const active = fonts.find((f) => f.id === activeId) ?? fonts[0];

  const select = (f: Loaded) => {
    setActiveId(f.id);
    setAxes(Object.fromEntries(f.meta.axes.map((a) => [a.tag, a.default])));
    setLimit(PAGE);
    setPicked(null);
  };

  const onFiles = async (files: File[]) => {
    setBusy(true);
    const errs: string[] = [];
    const added: Loaded[] = [];
    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const meta = await readFontMeta(buf).catch(() => ({ format: "Unknown", parsed: false, names: {}, axes: [], codepoints: [], tables: [] }) as FontMeta);
        const family = `kp-font-${++counter}`;
        const face = new FontFace(family, buf);
        await face.load();
        document.fonts.add(face);
        added.push({ id: family, family, fileName: file.name, size: file.size, meta, face });
      } catch {
        errs.push(t("{name}: the browser couldn't load this as a font. Use a valid TTF, OTF, WOFF or WOFF2 file.", { name: file.name }));
      }
    }
    setErrors(errs);
    if (added.length) {
      setFonts((prev) => [...prev, ...added]);
      select(added[0]);
    }
    setBusy(false);
  };

  const remove = (f: Loaded) => {
    document.fonts.delete(f.face);
    setFonts((prev) => prev.filter((x) => x.id !== f.id));
    if (activeId === f.id) setActiveId(null);
  };

  const glyphs = useMemo(() => {
    if (!active) return [];
    const list = active.meta.codepoints.length ? active.meta.codepoints.filter(isPrintable) : FALLBACK_CHARS;
    return list;
  }, [active]);

  if (!active) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone accept={ACCEPT} multiple onFiles={(f) => void onFiles(f)} onRejected={(f) => setErrors(f.map((x) => t("{name} isn't a font file (TTF, OTF, WOFF or WOFF2).", { name: x.name })))} title={msg("Drop font files")} subtitle={msg("TTF, OTF, WOFF or WOFF2. Several at once is fine.")} formatsLabel={msg("Fonts · stays on your device")} disabled={busy} />
        {errors.map((e) => (
          <Notice key={e} tone="error">
            {e}
          </Notice>
        ))}
      </div>
    );
  }

  const variation = active.meta.axes.length ? active.meta.axes.map((a) => `"${a.tag}" ${axes[a.tag] ?? a.default}`).join(", ") : undefined;
  const style: React.CSSProperties = { fontFamily: `"${active.family}", system-ui`, fontVariationSettings: variation, letterSpacing: `${tracking}em`, lineHeight };
  const name = active.meta.names.fullName || active.meta.names.family || active.fileName;
  const m = active.meta;

  const info = [
    { label: msg("Family"), value: m.names.typoFamily || m.names.family || "—" },
    { label: msg("Style"), value: m.names.typoSubfamily || m.names.subfamily || "—" },
    { label: msg("Format"), value: m.format },
    { label: msg("File size"), value: bytes(active.size) },
    { label: msg("Glyphs"), value: m.glyphCount ? num(m.glyphCount, 0) : "—" },
    { label: msg("Characters mapped"), value: m.codepoints.length ? num(m.codepoints.length, 0) : "—" },
    { label: msg("Weight class"), value: m.weightClass ? String(m.weightClass) : "—" },
    { label: msg("Units per em"), value: m.unitsPerEm ? String(m.unitsPerEm) : "—" },
    { label: msg("Version"), value: m.names.version || "—" },
    { label: msg("PostScript name"), value: m.names.postscript || "—" },
    { label: msg("Designer"), value: m.names.designer || "—" },
    { label: msg("Manufacturer"), value: m.names.manufacturer || "—" },
  ];

  const blocks = new Map<string, number>();
  for (const cp of glyphs) blocks.set(blockOf(cp), (blocks.get(blockOf(cp)) ?? 0) + 1);

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="space-y-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Loaded fonts")}</span>
            <ul className="space-y-1.5">
              {fonts.map((f) => (
                <li key={f.id} className={`flex items-center gap-2 rounded-lg border-2 border-ink px-2 py-1 ${f.id === active.id ? "bg-butter-soft" : "bg-white"}`}>
                  <button type="button" onClick={() => select(f)} className="min-w-0 flex-1 truncate text-left text-sm text-ink" style={{ fontFamily: `"${f.family}", system-ui` }} aria-pressed={f.id === active.id}>
                    {f.meta.names.fullName || f.fileName}
                  </button>
                  <button type="button" aria-label={t("Remove {name}", { name: f.fileName })} onClick={() => remove(f)} className="rounded p-0.5 text-ink hover:bg-coral-soft">
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <FileDropZone compact accept={ACCEPT} multiple onFiles={(f) => void onFiles(f)} onRejected={(f) => setErrors(f.map((x) => t("{name} isn't a font file.", { name: x.name })))} title={msg("Add font files")} disabled={busy} />
          </div>
          <Field label={msg("Preview text")} htmlFor="fv-text">
            <TextArea id="fv-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
          </Field>
          <Field label={msg("Size")} htmlFor="fv-size">
            <RangeInput id="fv-size" min={8} max={200} value={size} onChange={setSize} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Line height")} htmlFor="fv-lh">
            <RangeInput id="fv-lh" min={0.8} max={2.5} step={0.05} value={lineHeight} onChange={setLineHeight} />
          </Field>
          <Field label={msg("Letter spacing")} htmlFor="fv-ls">
            <RangeInput id="fv-ls" min={-0.1} max={0.5} step={0.01} value={tracking} onChange={setTracking} format={(v) => `${v}em`} />
          </Field>
          {m.axes.length > 0 && (
            <div className="space-y-3 rounded-xl border-2 border-ink bg-cream p-3">
              <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Variable axes")}</span>
              {m.axes.map((a) => (
                <Field key={a.tag} label={`${a.name ?? a.tag} (${a.tag})`} htmlFor={`fv-axis-${a.tag}`}>
                  <RangeInput id={`fv-axis-${a.tag}`} min={a.min} max={a.max} step={a.max - a.min > 10 ? 1 : 0.1} value={axes[a.tag] ?? a.default} onChange={(v) => setAxes((x) => ({ ...x, [a.tag]: v }))} />
                </Field>
              ))}
            </div>
          )}
          {errors.map((e) => (
            <Notice key={e} tone="error">
              {e}
            </Notice>
          ))}
        </>
      }
    >
      <SegmentedControl
        size="sm"
        label={name}
        value={tab}
        onChange={setTab}
        options={[
          { value: "specimen", label: msg("Specimen") },
          { value: "waterfall", label: msg("Waterfall") },
          { value: "glyphs", label: m.codepoints.length ? t("Glyphs ({count})", { count: num(glyphs.length, 0) }) : msg("Glyphs") },
          { value: "info", label: msg("Info") },
        ]}
      />

      {tab === "specimen" && (
        <Panel title={msg("Specimen")} bodyClassName="p-0">
          <div className="kp-scroll max-h-[58dvh] space-y-5 overflow-auto p-4 text-ink" style={style}>
            <p className="break-words" style={{ fontSize: size }}>
              {text || t("Type something")}
            </p>
            <p className="break-words text-[28px]">ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
            <p className="break-words text-[28px]">abcdefghijklmnopqrstuvwxyz</p>
            <p className="break-words text-[28px]">0123456789 !?&amp;@#%(){"{}"}[]</p>
            <p className="max-w-prose text-[16px]">
              {t("Good typography is invisible until it is missing. Set this paragraph at body size to check how the font reads in running text: the spacing between letters and words, the shape of the counters, and how comfortably your eye travels from one line to the next.")}
            </p>
          </div>
        </Panel>
      )}

      {tab === "waterfall" && (
        <Panel title={msg("Waterfall")} bodyClassName="p-0">
          <ul className="kp-scroll max-h-[58dvh] divide-y divide-ink/10 overflow-auto">
            {WATERFALL.map((s) => (
              <li key={s} className="flex items-baseline gap-3 px-3 py-1.5">
                <span className="w-10 shrink-0 font-mono text-[11px] font-bold text-ink-muted">{s}px</span>
                <span className="min-w-0 flex-1 truncate text-ink" style={{ ...style, fontSize: s, lineHeight: 1.25 }}>
                  {text || t("The quick brown fox")}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === "glyphs" && (
        <Panel
          title={m.codepoints.length ? t("{count} characters", { count: num(glyphs.length, 0) }) : msg("Basic Latin & Latin-1")}
          bodyClassName="p-0"
          actions={picked !== null ? <CopyButton text={String.fromCodePoint(picked)} label={t("Copy {value}", { value: `U+${picked.toString(16).toUpperCase().padStart(4, "0")}` })} /> : undefined}
        >
          {!m.codepoints.length && (
            <div className="p-3 pb-0">
              <Notice>{t("Character coverage can only be read from TTF, OTF and WOFF files. For {format} files this grid shows common Latin characters; any the font lacks appear in a fallback font.", { format: m.format })}</Notice>
            </div>
          )}
          {picked !== null && (
            <div className="flex items-center gap-4 border-b-2 border-ink/10 p-3">
              <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-cream text-[64px] leading-none text-ink" style={style}>
                {String.fromCodePoint(picked)}
              </span>
              <dl className="font-mono text-xs text-ink">
                <dt className="text-ink-muted">{t("Code point")}</dt>
                <dd className="font-bold">U+{picked.toString(16).toUpperCase().padStart(4, "0")}</dd>
                <dt className="mt-1 text-ink-muted">{t("Block")}</dt>
                <dd className="font-bold">{blockOf(picked)}</dd>
                <dt className="mt-1 text-ink-muted">HTML</dt>
                <dd className="font-bold">&amp;#{picked};</dd>
              </dl>
            </div>
          )}
          <div className="kp-scroll max-h-[50dvh] overflow-auto p-3">
            {blocks.size > 1 && (
              <p className="mb-2 text-[11px] text-ink-muted">
                {[...blocks].map(([b, n]) => `${b} ${n}`).join(" · ")}
              </p>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1">
              {glyphs.slice(0, limit).map((cp) => (
                <button
                  key={cp}
                  type="button"
                  onClick={() => setPicked(cp)}
                  title={`U+${cp.toString(16).toUpperCase().padStart(4, "0")}`}
                  aria-label={t("Character {code}", { code: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}` })}
                  className={`flex aspect-square items-center justify-center rounded-md border text-[22px] text-ink hover:border-ink hover:bg-butter-soft ${picked === cp ? "border-2 border-ink bg-butter-soft" : "border-ink/15 bg-white"}`}
                  style={{ fontFamily: style.fontFamily, fontVariationSettings: variation }}
                >
                  {String.fromCodePoint(cp)}
                </button>
              ))}
            </div>
            {glyphs.length > limit && (
              <div className="mt-3 flex justify-center">
                <Chip onClick={() => setLimit((l) => l + PAGE * 2)}>{t("Show more ({count} left)", { count: num(glyphs.length - limit, 0) })}</Chip>
              </div>
            )}
          </div>
        </Panel>
      )}

      {tab === "info" && (
        <div className="space-y-3">
          {!m.parsed && <Notice>{m.format === "WOFF2" ? t("WOFF2 files are Brotli-compressed with transformed tables that browsers don't let pages decode, so names and metrics can't be read here. The font still previews normally. Convert it to TTF or WOFF to see its details.") : t("This file's tables couldn't be read. It may still preview if your browser accepts it.")}</Notice>}
          <div className="kp-scroll max-h-[55dvh] overflow-auto">
            <StatGrid items={info} columns={3} />
          </div>
          {m.names.license && <Notice>{t("License: {text}", { text: m.names.license.slice(0, 400) })}</Notice>}
          {m.names.copyright && <p className="text-xs text-ink-muted">{m.names.copyright}</p>}
        </div>
      )}
    </SplitTool>
  );
}
