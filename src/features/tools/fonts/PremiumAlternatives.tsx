"use client";

import Link from "@/i18n/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ExternalLink, Search, Sparkles, X } from "lucide-react";
import { AiAssist } from "../ai-kit/AiAssist";
import { Field, Notice, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { FONT_BY_SLUG } from "./catalog";
import { MATCH_LABELS, MATCH_TONES, PREMIUM_BY_ID, PREMIUM_FONTS } from "./premium";
import type { PremiumFont, PremiumMatch } from "./types";
import { Specimen, Tag, ZipButton, nearestWeight } from "./fonts-ui";
import { alternativesAction, type AltPick } from "./fonts-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const GROUP_LABELS: Record<PremiumFont["group"], string> = { sans: msg("Sans serif"), serif: msg("Serif"), display: msg("Display"), script: msg("Script") };

/** Pick a paid typeface and compare the closest free fonts from the library with your own text. */
export default function PremiumAlternatives({ font }: { font?: string }) {
  const t = useT();
  const [id, setId] = useState(font && PREMIUM_BY_ID.has(font) ? font : "helvetica");
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [size, setSize] = useState(44);
  const [weight, setWeight] = useState<"400" | "700">("400");
  const dq = useDeferredValue(q.trim().toLowerCase());
  const [ai, setAi] = useState<{ query: string; picks: AltPick[] } | null>(null);
  const p = PREMIUM_BY_ID.get(id)!;

  const groups = useMemo(() => {
    const list = PREMIUM_FONTS.filter((x) => !dq || `${x.name} ${x.classification} ${x.foundry}`.toLowerCase().includes(dq));
    return (Object.keys(GROUP_LABELS) as PremiumFont["group"][]).map((g) => ({ g, items: list.filter((x) => x.group === g) })).filter((x) => x.items.length);
  }, [dq]);

  const sample = text || `${p.name} look-alikes, free to use`;

  return (
    <Workbench className="grid gap-3 space-y-0 lg:h-[calc(100vh-190px)] lg:min-h-[560px] lg:grid-cols-[250px_minmax(0,1fr)]">
      <nav className="flex min-h-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm" aria-label={t("Paid typefaces")}>
        <div className="shrink-0 border-b-2 border-ink bg-cream p-2">
          <label htmlFor="pa-q" className="sr-only">{t("Find a paid font")}</label>
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <TextInput id="pa-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Find a paid font")} className="pl-8" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-ink-soft">{t("Font not listed?")}</span>
            <AiAssist title={msg("Find free alternatives with AI")} label={msg("Ask AI")} actions={[alternativesAction(setAi)]} />
          </div>
        </div>
        <div className="kp-scroll min-h-0 flex-1 overflow-y-auto p-2 max-lg:max-h-[38vh]">
          {groups.length === 0 && <p className="p-2 text-xs text-ink-muted">{t("No paid font matches. Try the free library search instead.")}</p>}
          {groups.map(({ g, items }) => (
            <div key={g} className="mb-2">
              <p className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t(GROUP_LABELS[g])}</p>
              <ul>
                {items.map((x) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => setId(x.id)}
                      aria-current={x.id === id}
                      className={cn("w-full rounded-lg px-2 py-1.5 text-left text-[13px] font-semibold", x.id === id ? "bg-ink text-white" : "text-ink hover:bg-butter-soft")}
                    >
                      {x.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="kp-scroll flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
        {ai && (
          <section className="shrink-0 space-y-3 rounded-xl border-2 border-ink bg-lilac-soft p-3 shadow-chunky-sm" aria-label={t("AI suggestions")}>
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles size={15} aria-hidden="true" />
              <h2 className="font-display text-[15px] font-extrabold text-ink">{t("AI suggestions for “{query}”", { query: ai.query })}</h2>
              <button type="button" onClick={() => setAi(null)} className="ml-auto inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
                <X size={12} aria-hidden="true" /> {t("Clear")}
              </button>
            </div>
            <ol className="space-y-3">
              {ai.picks.map((alt, i) => (
                <AltCard key={alt.slug} slug={alt.slug} rank={i + 1} match={alt.match} note={alt.reason} sample={text || `${ai.query} look-alike, free to use`} size={size} weight={weight} />
              ))}
            </ol>
            <p className="text-[11px] text-ink-soft">{t("Suggested by AI from this library and not checked by us: compare the shapes yourself before you rely on a match.")}</p>
          </section>
        )}
        <section className="shrink-0 rounded-xl border-2 border-ink bg-plum-soft p-4 shadow-chunky-sm">
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Paid typeface · not offered here")}</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">{p.name}</h2>
          <p className="mt-0.5 text-xs font-semibold text-ink-soft">
            {p.classification} · {p.designer} · {p.year} · {t("licensed by {foundry}", { foundry: p.foundry })}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{p.about}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={t("Traits to look for")}>
            {p.traits.map((trait) => (
              <li key={trait} className="rounded-full border-[1.5px] border-ink bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">
                {trait}
              </li>
            ))}
          </ul>
        </section>

        <div className="grid shrink-0 gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <Field label={msg("Your text")} htmlFor="pa-text">
            <TextInput id="pa-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Type a headline or brand name")} maxLength={120} />
          </Field>
          <Field label={msg("Size")} htmlFor="pa-size">
            <RangeInput id="pa-size" value={size} onChange={setSize} min={16} max={96} format={(v) => `${v}px`} />
          </Field>
          <SegmentedControl
            size="sm"
            label={msg("Weight")}
            value={weight}
            onChange={setWeight}
            options={[
              { value: "400", label: msg("Regular") },
              { value: "700", label: msg("Bold") },
            ]}
          />
        </div>

        <ol className="space-y-3">
          {p.alternatives.map((alt, i) => (
            <AltCard key={alt.slug} slug={alt.slug} rank={i + 1} match={alt.match} note={alt.note} sample={sample} size={size} weight={weight} />
          ))}
        </ol>
        <Notice>
          {t("These free fonts are independent designs that resemble {name}; none of them is {name}. If your brand guidelines require the original, license it from {foundry}. We never host or render paid fonts.", { name: p.name, foundry: p.foundry })}
        </Notice>
      </div>
    </Workbench>
  );
}

function AltCard({ slug, rank, match, note, sample, size, weight }: { slug: string; rank: number; match: PremiumMatch; note: string; sample: string; size: number; weight: string }) {
  const t = useT();
  const f = FONT_BY_SLUG.get(slug);
  if (!f) return null;
  return (
    <li className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-bold text-ink-muted">#{rank}</span>
        <h3 className="font-display text-[16px] font-extrabold text-ink">{f.family}</h3>
        <Tag tone={MATCH_TONES[match]}>{t(MATCH_LABELS[match])}</Tag>
        <span className="text-[11px] text-ink-muted">{f.licenseName}</span>
        <span className="ml-auto flex items-center gap-2">
          <Link href={f.page} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm">
            {t("Open")} <ExternalLink size={12} aria-hidden="true" />
          </Link>
          <ZipButton fonts={[f]} label={msg("Download ZIP")} />
        </span>
      </div>
      <div className="mt-2 overflow-hidden rounded-lg bg-cream px-3 py-2">
        <Specimen slug={f.slug} text={sample} size={size} weight={nearestWeight(f, Number(weight))} className="leading-tight text-ink" />
      </div>
      {note && <p className="mt-2 text-[12.5px] leading-relaxed text-ink-soft">{note}</p>}
    </li>
  );
}
