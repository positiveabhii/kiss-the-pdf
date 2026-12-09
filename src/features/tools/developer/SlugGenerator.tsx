"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, NumberInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { parseReplacements, slugify, slugifyLines, type SlugOptions } from "./slug-core";

const SAMPLE = `10 Tips for Writing Great URLs & Slugs
Crème Brûlée: A Beginner's Guide
Müller & Søn — Größe 42 Schuhe`;

/** Turns titles into clean, readable URL slugs, one or many at a time. */
export default function SlugGenerator() {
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
      if (!r.slug.trim()) throw new Error("Nothing left to make a slug from. Add letters or numbers, or turn on Keep non-Latin letters for text in other scripts.");
      return {
        output: r.slug,
        warning: r.dropped
          ? `${r.dropped} letter${r.dropped === 1 ? " was" : "s were"} dropped because ${r.dropped === 1 ? "it isn't" : "they aren't"} in the Latin alphabet. Turn on Keep non-Latin letters to keep them (modern browsers and search engines handle Unicode URLs), or write a Latin transliteration yourself.`
          : undefined,
      };
    },
    [separator, lowercase, maxLength, removeStopWords, germanUmlauts, keepUnicode, bulk, replacements]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel={bulk ? "Titles (one per line)" : "Title"}
      outputLabel={bulk ? "Slugs" : "Slug"}
      inputPlaceholder="Paste a title or headline, e.g. 10 Tips for Writing Great URLs"
      outputFileName="slugs.txt"
      acceptFile=".txt,.csv,text/plain"
      stats={false}
      options={
        <>
          <SegmentedControl
            label="Separator"
            size="sm"
            value={separator}
            onChange={setSeparator}
            options={[
              { value: "-", label: "Hyphen -" },
              { value: "_", label: "Underscore _" },
              { value: ".", label: "Dot ." },
            ]}
          />
          <Field label="Max length" htmlFor="slug-max" hint="0 = no limit">
            <NumberInput id="slug-max" value={maxLength} min={0} max={500} onChange={(v) => setMaxLength(Math.max(0, Math.round(v)))} />
          </Field>
          <Field label="Replace" htmlFor="slug-repl">
            <TextInput id="slug-repl" value={replacements} onChange={(e) => setReplacements(e.target.value)} placeholder="& = and, @ = at" className="w-44 font-mono" />
          </Field>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
            <Checkbox id="slug-lower" label="Lowercase" checked={lowercase} onChange={setLowercase} />
            <Checkbox id="slug-stop" label="Remove stop words" checked={removeStopWords} onChange={setRemoveStopWords} />
            <Checkbox id="slug-bulk" label="One per line" checked={bulk} onChange={setBulk} />
            <Checkbox id="slug-de" label="German ä → ae" checked={germanUmlauts} onChange={setGermanUmlauts} />
            <Checkbox id="slug-uni" label="Keep non-Latin letters" checked={keepUnicode} onChange={setKeepUnicode} />
          </div>
        </>
      }
    />
  );
}
