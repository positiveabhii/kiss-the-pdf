"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS, FONTS, FONT_BY_SLUG, SCRIPT_SAMPLES, type FontCategory, type FontFamily } from "./catalog";
import { fontStack } from "./font-css";
import { CURATED_PAIRS, suggestBodies, type CuratedPair } from "./pairing";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { Specimen, ZipButton, nearestWeight } from "./fonts-ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { pairingAction, type PairPick } from "./fonts-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Mode = "curated" | "generator" | "ai";

/** The curated pairs as templates for the shared picker (searchable by family names too). */
const PAIR_TEMPLATES = CURATED_PAIRS.map((p) => ({
  ...p,
  description: p.use,
  tags: [FONT_BY_SLUG.get(p.heading)?.family ?? p.heading, FONT_BY_SLUG.get(p.body)?.family ?? p.body, p.use],
}));

function PairThumb({ p }: { p: CuratedPair }) {
  const ph = FONT_BY_SLUG.get(p.heading)!;
  const pb = FONT_BY_SLUG.get(p.body)!;
  const headline = ph.nativeScript ? SCRIPT_SAMPLES[ph.nativeScript].split(" ").slice(0, 2).join(" ") : "Aa";
  return (
    <div className="flex h-full w-full flex-col justify-center gap-0.5 overflow-hidden bg-white px-2.5">
      <Specimen slug={ph.slug} as="span" text={headline} size={30} weight={nearestWeight(ph, 700)} className="block truncate leading-none text-ink" />
      <Specimen slug={pb.slug} as="span" text={`${ph.family} + ${pb.family}`} size={10.5} className="block truncate leading-tight text-ink-soft" />
    </div>
  );
}
type View = "hero" | "article" | "card";

const CATS: FontCategory[] = ["sans", "serif", "display", "handwriting", "mono"];

function FontSelect({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink">
      {CATS.map((c) => (
        <optgroup key={c} label={t(CATEGORY_LABELS[c])}>
          {FONTS.filter((f) => f.cat === c)
            .sort((a, b) => a.family.localeCompare(b.family))
            .map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.family}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

/** Curated and rule-generated heading/body pairs, previewed on a hero, an article and a card. */
export default function FontPairingStudio() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("curated");
  const [heading, setHeading] = useState(CURATED_PAIRS[0].heading);
  const [body, setBody] = useState(CURATED_PAIRS[0].body);
  const [view, setView] = useState<View>("hero");
  const [hWeight, setHWeight] = useState(700);
  const [scale, setScale] = useState(1);
  const [aiPairs, setAiPairs] = useState<PairPick[]>([]);

  const h = FONT_BY_SLUG.get(heading)!;
  const b = FONT_BY_SLUG.get(body)!;
  const suggestions = useMemo(() => suggestBodies(h, undefined, undefined, t), [h, t]);
  const css = `h1, h2, h3 {\n  font-family: ${fontStack(h)};\n  font-weight: ${nearestWeight(h, hWeight)};\n}\n\nbody {\n  font-family: ${fontStack(b)};\n  line-height: 1.6;\n}\n`;

  const pick = (hs: string, bs: string) => {
    setHeading(hs);
    setBody(bs);
  };
  const applyAi = (pairs: PairPick[]) => {
    setAiPairs(pairs);
    setMode("ai");
    pick(pairs[0].heading, pairs[0].body);
  };

  return (
    <Workbench className="grid gap-3 space-y-0 lg:h-[calc(100vh-190px)] lg:min-h-[560px] lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="flex min-h-0 flex-col gap-3">
        <SegmentedControl
          value={mode}
          onChange={setMode}
          options={[
            { value: "curated", label: t("Curated ({count})", { count: CURATED_PAIRS.length }) },
            { value: "generator", label: msg("Generator") },
            ...(aiPairs.length ? [{ value: "ai" as const, label: t("AI ({count})", { count: aiPairs.length }) }] : []),
          ]}
        />
        <div className="grid shrink-0 grid-cols-[1fr_auto] items-end gap-2">
          <div className="space-y-2">
            <Field label={msg("Heading font")} htmlFor="fp-h">
              <FontSelect id="fp-h" value={heading} onChange={setHeading} />
            </Field>
            <Field label={msg("Body font")} htmlFor="fp-b">
              <FontSelect id="fp-b" value={body} onChange={setBody} />
            </Field>
          </div>
          <button type="button" onClick={() => pick(body, heading)} aria-label={t("Swap heading and body")} title={t("Swap heading and body")} className="mb-1 rounded-lg border-2 border-ink bg-white p-2 text-ink shadow-chunky-sm">
            <ArrowUpDown size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="kp-scroll min-h-0 flex-1 overflow-y-auto rounded-xl border-2 border-ink bg-white p-2 max-lg:max-h-[45vh]">
          {mode === "ai" && aiPairs.length ? (
            <ul className="space-y-1.5">
              {aiPairs.map((p) => {
                const ph = FONT_BY_SLUG.get(p.heading)!;
                const pb = FONT_BY_SLUG.get(p.body)!;
                const active = p.heading === heading && p.body === body;
                return (
                  <li key={`${p.heading}-${p.body}`}>
                    <button type="button" onClick={() => pick(p.heading, p.body)} aria-pressed={active} className={cn("w-full rounded-lg border-2 px-2.5 py-2 text-left", active ? "border-ink bg-lilac-soft" : "border-transparent hover:border-ink/30")}>
                      <Specimen slug={ph.slug} as="span" text={`${ph.family} + ${pb.family}`} size={17} weight={nearestWeight(ph, 700)} className="block leading-tight text-ink" />
                      {p.reason && <span className="mt-0.5 block text-[11px] text-ink-muted">{p.reason}</span>}
                    </button>
                  </li>
                );
              })}
              <li className="px-1 pt-1 text-[10.5px] text-ink-muted">{t("Suggested by AI from this library. Judge them on the preview.")}</li>
            </ul>
          ) : mode === "curated" ? (
            <TemplateGallery
              title={msg("Pairing templates")}
              templates={PAIR_TEMPLATES.map((x) => ({ ...x, name: t(x.name), description: t(x.use) }))}
              selectedId={PAIR_TEMPLATES.find((p) => p.heading === heading && p.body === body)?.id}
              onSelect={(p) => pick(p.heading, p.body)}
              renderPreview={(p) => <PairThumb p={p} />}
              columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-2"
              previewClassName="aspect-[16/9]"
            />
          ) : (
            <div className="space-y-2">
              <p className="px-1 text-[11.5px] text-ink-soft">{t("Body fonts that suit {name}, ranked by contrast, x-height, weights and script coverage:", { name: h.family })}</p>
              <ul className="space-y-1.5">
                {suggestions.map((s) => (
                  <li key={s.body.slug}>
                    <button type="button" onClick={() => setBody(s.body.slug)} aria-pressed={s.body.slug === body} className={cn("w-full rounded-lg border-2 px-2.5 py-2 text-left", s.body.slug === body ? "border-ink bg-butter-soft" : "border-transparent hover:border-ink/30")}>
                      <span className="flex items-baseline gap-2">
                        <Specimen slug={s.body.slug} as="span" text={s.body.family} size={16} className="flex-1 leading-tight text-ink" />
                        <span className="font-mono text-[10px] font-bold text-ink-muted">{s.score}</span>
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">{s.reasons.slice(0, 2).join(" · ")}</span>
                    </button>
                  </li>
                ))}
                {suggestions.length === 0 && <li className="p-2 text-xs text-ink-muted">{t("No body font in the library covers this heading's script.")}</li>}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-col gap-3">
        <div className="flex shrink-0 flex-wrap items-end gap-3">
          <SegmentedControl
            size="sm"
            label={msg("Preview")}
            value={view}
            onChange={setView}
            options={[
              { value: "hero", label: msg("Hero") },
              { value: "article", label: msg("Article") },
              { value: "card", label: msg("Card") },
            ]}
          />
          <div className="w-56">
            <Field label={msg("Heading size")} htmlFor="fp-scale">
              <RangeInput id="fp-scale" value={scale} onChange={setScale} min={0.7} max={1.5} step={0.05} format={(v) => `${Math.round(v * 100)}%`} />
            </Field>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Heading weight")}</span>
            <select value={hWeight} onChange={(e) => setHWeight(Number(e.target.value))} className="rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink">
              {h.weights.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            <AiAssist title={msg("Font pairings with AI")} actions={[pairingAction(applyAi, { heading, body })]} />
            <CopyButton text={css} label={msg("Copy CSS")} />
            <ZipButton fonts={heading === body ? [h] : [h, b]} label={msg("Download both")} primary />
          </span>
        </div>
        <div className="kp-scroll min-h-0 flex-1 overflow-y-auto rounded-xl border-2 border-ink bg-white shadow-chunky-sm max-lg:max-h-[70vh]">
          <Preview view={view} h={h} b={b} weight={nearestWeight(h, hWeight)} scale={scale} />
        </div>
      </div>
    </Workbench>
  );
}

function bodyText(b: FontFamily, latin: string) {
  return b.nativeScript ? `${SCRIPT_SAMPLES[b.nativeScript]}. ${latin}` : latin;
}

function Preview({ view, h, b, weight, scale }: { view: View; h: FontFamily; b: FontFamily; weight: number; scale: number }) {
  const headline = h.nativeScript ? SCRIPT_SAMPLES[h.nativeScript] : "Make something people keep";
  if (view === "hero") {
    return (
      <div className="flex min-h-full flex-col justify-center gap-4 bg-violet-soft p-6 sm:p-10">
        <Specimen slug={b.slug} as="span" text="NEW · SPRING COLLECTION" size={12} weight={nearestWeight(b, 700)} className="tracking-[0.2em] text-ink-soft" />
        <Specimen slug={h.slug} as="h2" text={headline} size={`calc(${scale} * clamp(2rem, 5vw, 3.6rem))`} weight={weight} className="max-w-[16ch] leading-[1.05] text-ink" />
        <Specimen
          slug={b.slug}
          text={bodyText(b, "A short, honest promise that explains what you do and who it is for, set at a comfortable reading size.")}
          size={18}
          style={{ lineHeight: 1.55 }}
          className="max-w-[52ch] text-ink-soft"
        />
        <div className="flex gap-2">
          <span className="rounded-full border-2 border-ink bg-ink px-4 py-2 text-white">
            <Specimen slug={b.slug} as="span" text="Get started" size={15} weight={nearestWeight(b, 700)} />
          </span>
          <span className="rounded-full border-2 border-ink bg-white px-4 py-2 text-ink">
            <Specimen slug={b.slug} as="span" text="See pricing" size={15} weight={nearestWeight(b, 600)} />
          </span>
        </div>
      </div>
    );
  }
  if (view === "article") {
    return (
      <article className="mx-auto max-w-[680px] space-y-4 p-6 sm:p-10">
        <Specimen slug={b.slug} as="span" text="ESSAY · 6 MIN READ" size={12} weight={nearestWeight(b, 700)} className="tracking-[0.18em] text-violet" />
        <Specimen slug={h.slug} as="h2" text={h.nativeScript ? headline : "Why the best tools feel invisible"} size={`calc(${scale} * 2.4rem)`} weight={weight} className="leading-[1.1] text-ink" />
        {[
          "Good typography is mostly restraint. The reader should notice the ideas, not the letters, and that comes down to a few decisions: a comfortable measure of about sixty-five characters, generous line height and a clear contrast between headings and text.",
          "Headings can carry personality because they are short. Body text has to survive paragraphs, so it needs open shapes, a sturdy regular weight and a bold that is distinct without shouting.",
        ].map((t) => (
          <Specimen key={t} slug={b.slug} text={bodyText(b, t)} size={17} style={{ lineHeight: 1.7 }} className="text-ink-soft" />
        ))}
        <Specimen slug={h.slug} as="h3" text="A smaller heading" size={`calc(${scale} * 1.5rem)`} weight={weight} className="pt-2 text-ink" />
        <Specimen slug={b.slug} text={bodyText(b, "Second-level headings test how the pair behaves at moderate sizes, where many display faces start to look cramped.")} size={17} style={{ lineHeight: 1.7 }} className="text-ink-soft" />
      </article>
    );
  }
  return (
    <div className="flex min-h-full items-center justify-center bg-cream p-6">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-chunky">
        <div className="h-32 bg-gradient-to-br from-peach to-pink" aria-hidden="true" />
        <div className="space-y-2 p-5">
          <Specimen slug={b.slug} as="span" text="PRO PLAN" size={11} weight={nearestWeight(b, 700)} className="tracking-[0.18em] text-ink-muted" />
          <Specimen slug={h.slug} as="h3" text={h.nativeScript ? headline : "Studio Membership"} size={`calc(${scale} * 1.6rem)`} weight={weight} className="leading-tight text-ink" />
          <Specimen slug={b.slug} text={bodyText(b, "Unlimited projects, shared libraries and priority support for growing teams.")} size={14} style={{ lineHeight: 1.55 }} className="text-ink-soft" />
          <div className="flex items-baseline gap-1 pt-1">
            <Specimen slug={h.slug} as="span" text="$24" size={`calc(${scale} * 2rem)`} weight={weight} className="text-ink" />
            <Specimen slug={b.slug} as="span" text="/ month" size={13} className="text-ink-muted" />
          </div>
          <span className="mt-2 block rounded-xl border-2 border-ink bg-violet py-2 text-center text-white">
            <Specimen slug={b.slug} as="span" text="Choose plan" size={14} weight={nearestWeight(b, 700)} />
          </span>
        </div>
      </div>
    </div>
  );
}
