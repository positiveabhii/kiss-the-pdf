"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, NumberInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { parseReplacements, slugify, slugifyLines, type SlugOptions } from "./slug-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `10 Tips for Writing Great URLs & Slugs
Crème Brûlée: A Beginner's Guide
Müller & Søn — Größe 42 Schuhe`;

/** Turns titles into clean, readable URL slugs, one or many at a time. */
export default function SlugGenerator() {
  const t = useT();
  const [separator, setSeparator] = useState<SlugOptions["separator"]>("-");
  const [lowercase, setLowercase] = useState(true);
  const [maxLength, setMaxLength] = useState(0);
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [germanUmlauts, setGermanUmlauts] = useState(false);
  const [keepUnicode, setKeepUnicode] = useState(false);
  const [bulk, setBulk] = useState(true);
  const [replacements, setReplacements] = useState("& = and");

  const transform = useCallback(
    (input: string) => {
      const o: SlugOptions = { separator, lowercase, maxLength, removeStopWords, germanUmlauts, keepUnicode, replacements: parseReplacements(replacements) };
      const r = bulk ? slugifyLines(input, o) : slugify(input, o);
      if (!r.slug.trim()) throw new Error(msg("Nothing left to make a slug from. Add letters or numbers, or turn on Keep non-Latin letters for text in other scripts."));
      return {
        output: r.slug,
        warning: r.dropped
          ? t(r.dropped === 1 ? msg("{count} letter was dropped because it isn't in the Latin alphabet. Turn on Keep non-Latin letters to keep it (modern browsers and search engines handle Unicode URLs), or write a Latin transliteration yourself.") : msg("{count} letters were dropped because they aren't in the Latin alphabet. Turn on Keep non-Latin letters to keep them (modern browsers and search engines handle Unicode URLs), or write a Latin transliteration yourself."), { count: r.dropped })
          : undefined,
      };
    },
    [separator, lowercase, maxLength, removeStopWords, germanUmlauts, keepUnicode, bulk, replacements, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel={bulk ? msg("Titles (one per line)") : msg("Title")}
      outputLabel={bulk ? msg("Slugs") : msg("Slug")}
      inputPlaceholder={msg("Paste a title or headline, e.g. 10 Tips for Writing Great URLs")}
      outputFileName="slugs.txt"
      acceptFile=".txt,.csv,text/plain"
      stats={false}
      options={
        <>
          <SegmentedControl
            label={msg("Separator")}
            size="sm"
            value={separator}
            onChange={setSeparator}
            options={[
              { value: "-", label: msg("Hyphen -") },
              { value: "_", label: msg("Underscore _") },
              { value: ".", label: msg("Dot .") },
            ]}
          />
          <Field label={msg("Max length")} htmlFor="slug-max" hint={msg("0 = no limit")}>
            <NumberInput id="slug-max" value={maxLength} min={0} max={500} onChange={(v) => setMaxLength(Math.max(0, Math.round(v)))} />
          </Field>
          <Field label={msg("Replace")} htmlFor="slug-repl">
            <TextInput id="slug-repl" value={replacements} onChange={(e) => setReplacements(e.target.value)} placeholder={t("& = and, @ = at")} className="w-44 font-mono" />
          </Field>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
            <Checkbox id="slug-lower" label={msg("Lowercase")} checked={lowercase} onChange={setLowercase} />
            <Checkbox id="slug-stop" label={msg("Remove stop words")} checked={removeStopWords} onChange={setRemoveStopWords} />
            <Checkbox id="slug-bulk" label={msg("One per line")} checked={bulk} onChange={setBulk} />
            <Checkbox id="slug-de" label={msg("German ä → ae")} checked={germanUmlauts} onChange={setGermanUmlauts} />
            <Checkbox id="slug-uni" label={msg("Keep non-Latin letters")} checked={keepUnicode} onChange={setKeepUnicode} />
          </div>
        </>
      }
    />
  );
}
