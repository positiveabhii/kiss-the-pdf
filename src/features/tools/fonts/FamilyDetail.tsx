"use client";

import Link from "@/i18n/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Checkbox, Field, RangeInput, TextArea } from "@/features/tools/core/ui";
import { Chip, CodeOutput, CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS, FONT_BY_SLUG, SCRIPT_LABELS, SCRIPT_SAMPLES, WEIGHT_NAMES, fontUrl, type FontFamily } from "./catalog";
import { fontFaceCss, fontStack, kb, usageCss } from "./font-css";
import { LATIN_GLYPHS, PANGRAMS, SCRIPT_GLYPHS } from "./glyphs";
import { MATCH_LABELS, MATCH_TONES, premiumLookalikes } from "./premium";
import { headingFirst } from "./pairing";
import { Specimen, Tag, ZipButton, nearestWeight } from "./fonts-ui";
import { useLocale, useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type TabId = "tester" | "weights" | "glyphs" | "pairings" | "css" | "licence";
const TABS: { id: TabId; label: string }[] = [
  { id: "tester", label: msg("Type tester") },
  { id: "weights", label: msg("Weights") },
  { id: "glyphs", label: msg("Glyphs") },
  { id: "pairings", label: msg("Pairings") },
  { id: "css", label: msg("Web & CSS") },
  { id: "licence", label: msg("Licence") },
];
const WATERFALL = [12, 16, 20, 28, 40, 56, 72];

/** One family: header with download, tabbed specimen/weights/glyphs/pairings/CSS/licence and a facts column. */
export function FamilyDetail({
  font: f,
  initialText,
  onBack,
  onOpen,
  backLabel,
}: {
  font: FontFamily;
  initialText: string;
  onBack: () => void;
  onOpen: (slug: string) => void;
  backLabel: string;
}) {
  const t = useT();
  const locale = useLocale();
  const [tab, setTab] = useState<TabId>("tester");
  const lookalikes = useMemo(() => premiumLookalikes(f.slug), [f.slug]);
  const ttfBytes = f.ttf.reduce((s, t) => s + t.bytes, 0);
  const scripts = f.subsets.map((s) => (SCRIPT_LABELS[s] ? t(SCRIPT_LABELS[s]) : s.replace(/-ext$/, " Extended").replace(/^./, (c) => c.toUpperCase())));
  // Only English lowercases the category in running text (German nouns keep their capital).
  const category = locale === "en" ? CATEGORY_LABELS[f.cat].toLowerCase() : t(CATEGORY_LABELS[f.cat]);
  const kind = f.style.toLowerCase().includes(f.cat === "sans" ? "sans" : f.cat) ? f.style : `${f.style} ${category}`;

  return (
    <Workbench className="flex flex-col gap-3 space-y-0 lg:h-[calc(100vh-190px)] lg:min-h-[560px]">
      <header className="flex shrink-0 flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-plum-soft p-3 shadow-chunky-sm">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink shadow-chunky-sm">
          <ArrowLeft size={13} aria-hidden="true" /> {backLabel}
        </button>
        <div className="min-w-0 flex-1">
          <Specimen slug={f.slug} text={f.family} size="clamp(1.6rem, 4vw, 2.5rem)" weight={nearestWeight(f, 700)} eager as="h2" className="leading-none text-ink" />
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {t("{kind} by {designer}", { kind, designer: f.designer })} · {f.variable ? t("variable {range}", { range: `${f.weights[0]}–${f.weights[f.weights.length - 1]}` }) : f.weights.length > 1 ? t("{count} weights", { count: f.weights.length }) : t("{count} weight", { count: f.weights.length })}
            {f.italic ? ` ${t("with italics")}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={fontStack(f)} label={msg("Copy font-family")} />
          <ZipButton fonts={[f]} primary label={msg("Download ZIP")} />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
          <div className="flex shrink-0 flex-wrap gap-1.5 border-b-2 border-ink bg-cream p-2" role="tablist" aria-label={t("{name} views", { name: f.family })}>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn("rounded-full border-2 border-ink px-3 py-1 text-xs font-bold", tab === item.id ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
          <div className="kp-scroll min-h-0 flex-1 overflow-y-auto p-3 max-lg:max-h-[70vh]" role="tabpanel">
            {tab === "tester" && <Tester f={f} initialText={initialText} />}
            {tab === "weights" && <Weights f={f} />}
            {tab === "glyphs" && <Glyphs f={f} />}
            {tab === "pairings" && <Pairings f={f} onOpen={onOpen} />}
            {tab === "css" && <CssTab f={f} />}
            {tab === "licence" && <LicenceTab f={f} />}
          </div>
        </section>

        <aside className="kp-scroll min-h-0 space-y-3 overflow-y-auto">
          <Panel title={msg("About")}>
            <p className="text-[12.5px] leading-relaxed text-ink-soft">{f.summary}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12px]">
              <dt className="font-mono font-bold text-ink-muted">{t("Designer")}</dt>
              <dd className="text-ink">{f.designer}</dd>
              <dt className="font-mono font-bold text-ink-muted">{t("Licence")}</dt>
              <dd className="text-ink">{f.licenseName}</dd>
              <dt className="font-mono font-bold text-ink-muted">{t("Scripts")}</dt>
              <dd className="text-ink">{scripts.join(", ")}</dd>
              <dt className="font-mono font-bold text-ink-muted">{t("In the ZIP")}</dt>
              <dd className="text-ink">
                {t("{ttf} TTF ({size}), {woff} WOFF2, CSS, licence", { ttf: f.ttf.length, size: kb(ttfBytes), woff: f.preview.length })}
              </dd>
            </dl>
          </Panel>
          <Panel title={msg("Static TTF files")}>
            <ul className="space-y-1 text-[12px]">
              {f.ttf.map((t) => (
                <li key={t.file} className="flex items-center gap-2">
                  <a href={fontUrl(f.slug, t.file)} download className="min-w-0 flex-1 truncate font-semibold text-violet underline decoration-2 underline-offset-2 hover:text-ink">
                    {t.file}
                  </a>
                  <span className="shrink-0 font-mono text-[10.5px] text-ink-muted">{kb(t.bytes)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-ink-muted">{t("Single files are fine for a quick install; the ZIP adds the licence, which you should keep with the fonts.")}</p>
          </Panel>
          {lookalikes.length > 0 && (
            <Panel title={msg("Free alternative to")}>
              <ul className="space-y-1.5">
                {lookalikes.map(({ premium, match }) => (
                  <li key={premium.id} className="flex items-center gap-2 text-[12px]">
                    <Link href={`/${premium.slug}`} className="min-w-0 flex-1 truncate font-semibold text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-violet">
                      {premium.name}
                    </Link>
                    <Tag tone={MATCH_TONES[match]}>{t(MATCH_LABELS[match])}</Tag>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-ink-muted">{t("{name} is a separate free design, not a copy of these paid typefaces.", { name: f.family })}</p>
            </Panel>
          )}
        </aside>
      </div>
    </Workbench>
  );
}

function Tester({ f, initialText }: { f: FontFamily; initialText: string }) {
  const t = useT();
  const [text, setText] = useState(initialText || (f.nativeScript ? SCRIPT_SAMPLES[f.nativeScript] : PANGRAMS[0]));
  const [size, setSize] = useState(48);
  const [weight, setWeight] = useState(nearestWeight(f, 400));
  const [italic, setItalic] = useState(false);
  const [dark, setDark] = useState(false);
  const [lineHeight, setLineHeight] = useState(1.25);
  const hasItalic = f.preview.some((p) => p.style === "italic");
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={msg("Your text")} htmlFor="fd-text">
          <TextArea id="fd-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} className="min-h-[60px]" />
        </Field>
        <div className="space-y-2">
          <Field label={msg("Size")} htmlFor="fd-size">
            <RangeInput id="fd-size" value={size} onChange={setSize} min={10} max={160} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Line height")} htmlFor="fd-lh">
            <RangeInput id="fd-lh" value={lineHeight} onChange={setLineHeight} min={0.9} max={2} step={0.05} format={(v) => v.toFixed(2)} />
          </Field>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("Weight")}>
        {f.weights.map((w) => (
          <Chip key={w} active={weight === w} onClick={() => setWeight(w)}>
            {t(WEIGHT_NAMES[w])} {w}
          </Chip>
        ))}
        <span className="ml-auto flex gap-3">
          {hasItalic && <Checkbox id="fd-italic" checked={italic} onChange={setItalic} label={msg("Italic")} />}
          <Checkbox id="fd-dark" checked={dark} onChange={setDark} label={msg("Dark")} />
        </span>
      </div>
      <div className={cn("rounded-xl border-2 border-ink p-4", dark ? "bg-ink text-white" : "bg-cream text-ink")}>
        <Specimen slug={f.slug} text={text || f.family} size={size} weight={weight} italic={italic} eager style={{ lineHeight }} className="whitespace-pre-wrap" />
      </div>
      <div className="space-y-2">
        <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Waterfall")}</h3>
        {WATERFALL.map((s) => (
          <div key={s} className="flex items-baseline gap-3 border-b border-ink/10 pb-1.5">
            <span className="w-10 shrink-0 font-mono text-[10.5px] font-bold text-ink-muted">{s}px</span>
            <Specimen slug={f.slug} text={text || PANGRAMS[1]} size={s} weight={weight} italic={italic} className="min-w-0 flex-1 truncate leading-tight text-ink" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Weights({ f }: { f: FontFamily }) {
  const t = useT();
  const inZip = new Set(f.ttf.filter((x) => x.style === "normal").map((x) => x.weight));
  const sample = f.nativeScript ? SCRIPT_SAMPLES[f.nativeScript] : PANGRAMS[2];
  return (
    <div className="space-y-3">
      {f.weights.map((w) => (
        <div key={w} className="border-b border-ink/10 pb-2">
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold text-ink-muted">
            {t(WEIGHT_NAMES[w])} {w}
            {inZip.has(w) && <Tag tone="bg-mint-soft">{t("TTF in ZIP")}</Tag>}
          </p>
          <Specimen slug={f.slug} text={sample} size={30} weight={w} className="leading-tight text-ink" />
        </div>
      ))}
      <p className="text-[11px] text-ink-muted">
        {f.variable
          ? t("Every weight above is in the variable WOFF2 web font in the ZIP; the ZIP also has static TTFs of the weights marked for desktop apps.")
          : t("The ZIP has static TTFs of the weights marked; the WOFF2 web fonts cover every weight shown.")}
      </p>
    </div>
  );
}

function Glyphs({ f }: { f: FontFamily }) {
  const t = useT();
  const sets = [...(f.nativeScript ? (SCRIPT_GLYPHS[f.nativeScript] ?? []) : []), ...LATIN_GLYPHS.map((g) => ({ label: g.label, chars: [...g.chars] }))];
  const [active, setActive] = useState(sets[0]?.chars[0] ?? "A");
  const cp = [...active].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`).join(" ");
  return (
    <div className="grid gap-3 md:grid-cols-[180px_1fr]">
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-ink bg-butter-soft p-3 md:sticky md:top-0 md:self-start">
        <Specimen slug={f.slug} text={active} size={110} weight={nearestWeight(f, 400)} eager className="leading-none text-ink" />
        <p className="mt-2 font-mono text-[11px] font-bold text-ink-soft">{cp}</p>
      </div>
      <div className="space-y-3">
        {sets.map((s, si) => (
          <div key={`${si}-${s.label}`}>
            <h3 className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t(s.label)}{si < sets.length - LATIN_GLYPHS.length ? ` (${t(SCRIPT_LABELS[f.nativeScript!])})` : ""}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1">
              {s.chars.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setActive(c)}
                  aria-label={t("Show {character}", { character: c })}
                  className={cn("flex h-10 items-center justify-center rounded-md border-[1.5px] border-ink/20 hover:border-ink", active === c && "border-ink bg-butter-soft")}
                >
                  <Specimen slug={f.slug} as="span" text={c} size={20} weight={nearestWeight(f, 400)} className="leading-none text-ink" />
                </button>
              ))}
            </div>
          </div>
        ))}
        {f.nativeScript && <p className="text-[11px] text-ink-muted">{t("Latin glyphs above may fall back to another font if this family covers {script} only partly.", { script: t(SCRIPT_LABELS[f.nativeScript]) })}</p>}
      </div>
    </div>
  );
}

function Pairings({ f, onOpen }: { f: FontFamily; onOpen: (slug: string) => void }) {
  const t = useT();
  return (
    <div className="space-y-3">
      {f.pairs.map((slug) => {
        const p = FONT_BY_SLUG.get(slug);
        if (!p) return null;
        const [h, b] = headingFirst(f, p);
        return (
          <article key={slug} className="rounded-xl border-2 border-ink bg-cream p-4">
            <p className="mb-2 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">
              {t("Heading: {heading} · Body: {body}", { heading: h.family, body: b.family })}
            </p>
            <Specimen slug={h.slug} as="h3" text={h.nativeScript ? SCRIPT_SAMPLES[h.nativeScript] : "Notes from a slow afternoon"} size={30} weight={nearestWeight(h, 700)} className="leading-tight text-ink" />
            <Specimen
              slug={b.slug}
              text={b.nativeScript ? SCRIPT_SAMPLES[b.nativeScript] : "Good type pairs share proportions but differ in structure. Set the body at 16 to 18 pixels with generous line height, then let the heading carry the personality."}
              size={15}
              weight={nearestWeight(b, 400)}
              style={{ lineHeight: 1.6 }}
              className="mt-2 text-ink-soft"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => onOpen(p.slug)} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink">
                {t("Open {name}", { name: p.family })}
              </button>
              <ZipButton fonts={[h, b]} label={msg("Download both")} />
            </div>
          </article>
        );
      })}
      <Link href="/font-pairing" className="inline-flex items-center gap-1 text-xs font-bold text-violet underline decoration-2 underline-offset-4">
        {t("More pairings and a pairing generator")} <ExternalLink size={12} aria-hidden="true" />
      </Link>
    </div>
  );
}

function CssTab({ f }: { f: FontFamily }) {
  const t = useT();
  const tailwind = `/* Tailwind CSS v4: in your main CSS file, after importing ${f.slug}.css */\n@theme {\n  --font-${f.cat === "mono" ? "mono" : f.cat === "serif" ? "serif" : "sans"}: ${fontStack(f)};\n}\n`;
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-ink-soft">
        {rich(t("Self-host {name}: download the ZIP, put its <code>webfonts</code> folder next to your CSS and use the rules below (they are also in <code>{file}</code> inside the ZIP). No request goes to a third-party font service.", { name: f.family, file: `${f.slug}.css` }), { code: (c) => <code className="font-mono">{c}</code> })}
      </p>
      <CodeOutput title={msg("@font-face (self-hosted WOFF2)")} code={fontFaceCss(f)} fileName={`${f.slug}.css`} mime="text/css" />
      <CodeOutput title="font-family" code={usageCss(f)} />
      <CodeOutput title="Tailwind CSS" code={tailwind} />
    </div>
  );
}

function LicenceTab({ f }: { f: FontFamily }) {
  const t = useT();
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    fetch(fontUrl(f.slug, f.licenseFile))
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((body) => alive && setText(body))
      .catch(() => alive && setError(msg("The licence text could not be loaded. It is included in the ZIP.")));
    return () => {
      alive = false;
    };
  }, [f.slug, f.licenseFile]);
  return (
    <div className="space-y-3 text-[12.5px] text-ink-soft">
      <p>
        {rich(t("<b>{name}</b> is licensed under the <b>{license}</b>. You can use it for free in personal and commercial work: print, logos, websites, apps, videos and PDFs, and you can embed it in documents and software.", { name: f.family, license: f.licenseName }), { b: (c) => <strong className="text-ink">{c}</strong> })}{" "}
        {f.license === "APACHE2" ? t("Keep the licence with the files if you pass them on.") : t("You can’t sell the font files on their own, and a modified version must use a different name.")}
      </p>
      {f.copyright && <p className="font-mono text-[11px]">{f.copyright}</p>}
      <div className="rounded-xl border-2 border-ink bg-cream">
        {error ? (
          <p className="p-3">{t(error)}</p>
        ) : (
          <pre className="kp-scroll max-h-[45vh] overflow-auto whitespace-pre-wrap p-3 font-mono text-[11px] leading-relaxed text-ink">{text ?? t("Loading licence…")}</pre>
        )}
      </div>
    </div>
  );
}
