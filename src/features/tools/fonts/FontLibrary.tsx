"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { AiAssist } from "../ai-kit/AiAssist";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { Chip, Workbench } from "@/features/tools/kit/ui";
import { CATEGORY_LABELS, FONTS, FONT_BY_SLUG, SCRIPT_LABELS, WEIGHT_NAMES, type FontFamily } from "./catalog";
import { filterFonts, INDIAN, type CatFilter, type Sort, type WeightFilter } from "./search";
import { FamilyDetail } from "./FamilyDetail";
import { Specimen, Tag, ZipButton, nearestWeight, sampleFor } from "./fonts-ui";
import { recommendFontsAction, type FontPick } from "./fonts-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const DEFAULT_TEXT = "Whereas recognition of the inherent dignity";
const SCRIPTS = Object.keys(SCRIPT_LABELS);

/** The free font library: live specimens of every self-hosted family, filters, and a detail view per family. */
export default function FontLibrary({ family }: { family?: string }) {
  const t = useT();
  const initial = family && FONT_BY_SLUG.has(family) ? family : undefined;
  const [selected, setSelected] = useState<string | undefined>(initial);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatFilter>("all");
  const [script, setScript] = useState("any");
  const [weights, setWeights] = useState<WeightFilter>("any");
  const [sort, setSort] = useState<Sort>("popular");
  const [popularOnly, setPopularOnly] = useState(false);
  const [italicOnly, setItalicOnly] = useState(false);
  const [text, setText] = useState("");
  const [size, setSize] = useState(34);
  const [weight, setWeight] = useState(400);
  const dq = useDeferredValue(q);
  const dtext = useDeferredValue(text);
  // AI recommendations replace the filtered list until cleared.
  const [aiPicks, setAiPicks] = useState<FontPick[] | null>(null);

  const filtered = useMemo(
    () => filterFonts(FONTS, { q: dq, cat, script, weights, popularOnly, italicOnly, sort }),
    [dq, cat, script, weights, popularOnly, italicOnly, sort]
  );
  const list = aiPicks ? aiPicks.map((p) => FONT_BY_SLUG.get(p.slug)!).filter(Boolean) : filtered;
  const reasons = new Map(aiPicks?.map((p) => [p.slug, p.reason]) ?? []);

  const current = selected ? FONT_BY_SLUG.get(selected) : undefined;
  if (current) {
    return (
      <FamilyDetail
        key={current.slug}
        font={current}
        initialText={text}
        onBack={() => setSelected(undefined)}
        onOpen={(slug) => setSelected(slug)}
        backLabel={initial ? t("Browse all {count} fonts", { count: FONTS.length }) : t("All fonts")}
      />
    );
  }

  const reset = () => {
    setQ("");
    setCat("all");
    setScript("any");
    setWeights("any");
    setPopularOnly(false);
    setItalicOnly(false);
  };

  return (
    <Workbench className="flex flex-col gap-2.5 space-y-0 lg:h-[calc(100dvh-140px)] lg:min-h-[560px]">
      <section className="shrink-0 space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm" aria-label={t("Preview and filter")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.6fr_1fr_0.8fr]">
          <Field label={msg("Search")} htmlFor="fl-q">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <TextInput id="fl-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Name, designer, style or a paid font")} className="pl-8" />
            </div>
          </Field>
          <Field label={msg("Preview text")} htmlFor="fl-text">
            <TextInput id="fl-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Type something to preview")} maxLength={200} />
          </Field>
          <Field label={msg("Size")} htmlFor="fl-size">
            <RangeInput id="fl-size" value={size} onChange={setSize} min={14} max={96} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Weight")} htmlFor="fl-weight">
            <Select
              id="fl-weight"
              value={String(weight)}
              onChange={(v) => setWeight(Number(v))}
              options={[300, 400, 500, 600, 700, 800, 900].map((w) => ({ value: String(w), label: `${t(WEIGHT_NAMES[w])} ${w}` }))}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Category")}>
            {(["all", "sans", "serif", "display", "handwriting", "mono", "indian"] as CatFilter[]).map((c) => (
              <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
                {c === "all" ? t("All") : c === "indian" ? t("Indian scripts") : t(CATEGORY_LABELS[c])}
              </Chip>
            ))}
          </div>
          <label className="sr-only" htmlFor="fl-script">{t("Script")}</label>
          <select id="fl-script" value={script} onChange={(e) => setScript(e.target.value)} className="rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink">
            <option value="any">{t("Any script")}</option>
            {SCRIPTS.map((s) => (
              <option key={s} value={s}>{t(SCRIPT_LABELS[s])}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="fl-weights">{t("Weights")}</label>
          <select id="fl-weights" value={weights} onChange={(e) => setWeights(e.target.value as WeightFilter)} className="rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink">
            <option value="any">{t("Any weights")}</option>
            <option value="variable">{t("Variable fonts")}</option>
            <option value="multi">{t("4+ weights")}</option>
            <option value="single">{t("Single weight")}</option>
          </select>
          <label className="sr-only" htmlFor="fl-sort">{t("Sort")}</label>
          <select id="fl-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink">
            <option value="popular">{t("Sort: Popular")}</option>
            <option value="name">{t("Sort: A–Z")}</option>
            <option value="newest">{t("Sort: Newest")}</option>
            <option value="weights">{t("Sort: Most weights")}</option>
          </select>
          <Checkbox id="fl-pop" checked={popularOnly} onChange={setPopularOnly} label={msg("Popular")} />
          <Checkbox id="fl-ital" checked={italicOnly} onChange={setItalicOnly} label={msg("Has italic")} />
          <span className="ml-auto flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-ink-muted" aria-live="polite">
              {t("{shown} of {total} families", { shown: list.length, total: FONTS.length })}
            </span>
            <AiAssist title={msg("Find fonts with AI")} actions={[recommendFontsAction(setAiPicks)]} />
          </span>
        </div>
        {aiPicks && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-ink bg-lilac-soft px-3 py-1.5 text-xs font-semibold text-ink">
            <Sparkles size={13} aria-hidden="true" />
            {t("Showing {count} AI recommendations from this library. Filters are paused.", { count: aiPicks.length })}
            <button type="button" onClick={() => setAiPicks(null)} className="ml-auto inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-bold">
              <X size={12} aria-hidden="true" /> {t("Show all fonts")}
            </button>
          </div>
        )}
      </section>

      <div className="kp-scroll min-h-0 flex-1 overflow-y-auto pb-1.5 pr-1.5 max-lg:max-h-[75vh]">
        <h2 className="sr-only">{t("Font families")}</h2>
        {list.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center text-sm text-ink-soft">
            <p>{t("No family matches these filters.")}</p>
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink">
              <X size={13} aria-hidden="true" /> {t("Clear filters")}
            </button>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((f) => (
              <FontCard key={f.slug} f={f} text={dtext} size={size} weight={weight} onOpen={() => setSelected(f.slug)} note={reasons.get(f.slug)} />
            ))}
          </ul>
        )}
      </div>
      <p className="shrink-0 text-[11px] text-ink-muted">
        {t("Every family is free under the SIL Open Font License, Apache License 2.0 or Ubuntu Font Licence and is served from this site; nothing is fetched from Google or any other service while you browse.")}
      </p>
    </Workbench>
  );
}

function FontCard({ f, text, size, weight, onOpen, note }: { f: FontFamily; text: string; size: number; weight: number; onOpen: () => void; note?: string }) {
  const t = useT();
  const w = nearestWeight(f, weight);
  const scripts = f.subsets.filter((s) => INDIAN.has(s));
  return (
    <li className="group flex min-w-0 flex-col rounded-xl border-2 border-ink bg-white shadow-chunky-sm transition-transform focus-within:-translate-y-0.5 hover:-translate-y-0.5">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col gap-2 p-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" aria-label={t("Open {name}", { name: f.family })}>
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate font-display text-[15px] font-extrabold text-ink">{f.family}</span>
          <span className="shrink-0 font-mono text-[10.5px] font-bold text-ink-muted">{f.variable ? `${f.weights[0]}–${f.weights[f.weights.length - 1]}` : t("{count} wt", { count: f.weights.length })}</span>
        </div>
        <p className="truncate text-[11.5px] text-ink-muted">
          {f.style} · {f.designer}
        </p>
        {note && <p className="rounded-md bg-lilac-soft px-2 py-1 text-[11.5px] leading-snug text-ink">{note}</p>}
        <div className="flex min-h-[84px] items-center overflow-hidden">
          <Specimen slug={f.slug} text={sampleFor(f, text, DEFAULT_TEXT)} size={size} weight={w} className="line-clamp-3 leading-[1.15] text-ink" />
        </div>
      </button>
      <div className="flex items-center gap-1.5 border-t-2 border-ink/10 px-3 py-2">
        <Tag tone="bg-plum-soft">{t(CATEGORY_LABELS[f.cat])}</Tag>
        {f.variable && <Tag tone="bg-lilac-soft">{t("Variable")}</Tag>}
        {scripts.map((s) => (
          <Tag key={s} tone="bg-peach-soft">{s}</Tag>
        ))}
        <span className="ml-auto flex items-center gap-1.5">
          <ZipButton fonts={[f]} compact label={msg("Download ZIP")} />
          <button type="button" onClick={onOpen} aria-label={t("Details for {name}", { name: f.family })} className="inline-flex items-center rounded-lg border-2 border-ink bg-butter p-1.5 text-ink shadow-chunky-sm">
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </span>
      </div>
    </li>
  );
}
