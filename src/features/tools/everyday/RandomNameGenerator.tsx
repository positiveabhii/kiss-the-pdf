"use client";

import { useCallback, useState } from "react";
import type { Faker } from "@faker-js/faker";
import { Checkbox, Field, Notice, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Bundled name lists by region; each loads its own small chunk on demand. */
const REGIONS: Record<string, { label: string; load: () => Promise<{ faker: Faker }> }> = {
  en_US: { label: msg("United States"), load: () => import("@faker-js/faker/locale/en_US") },
  en_GB: { label: msg("United Kingdom"), load: () => import("@faker-js/faker/locale/en_GB") },
  en_IN: { label: msg("India"), load: () => import("@faker-js/faker/locale/en_IN") },
  en_AU: { label: msg("Australia"), load: () => import("@faker-js/faker/locale/en_AU") },
  en_NG: { label: msg("Nigeria"), load: () => import("@faker-js/faker/locale/en_NG") },
  de: { label: msg("Germany"), load: () => import("@faker-js/faker/locale/de") },
  fr: { label: msg("France"), load: () => import("@faker-js/faker/locale/fr") },
  es: { label: msg("Spain"), load: () => import("@faker-js/faker/locale/es") },
  es_MX: { label: msg("Mexico"), load: () => import("@faker-js/faker/locale/es_MX") },
  pt_BR: { label: msg("Brazil"), load: () => import("@faker-js/faker/locale/pt_BR") },
  it: { label: msg("Italy"), load: () => import("@faker-js/faker/locale/it") },
  nl: { label: msg("Netherlands"), load: () => import("@faker-js/faker/locale/nl") },
  pl: { label: msg("Poland"), load: () => import("@faker-js/faker/locale/pl") },
  sv: { label: msg("Sweden"), load: () => import("@faker-js/faker/locale/sv") },
  tr: { label: msg("Türkiye"), load: () => import("@faker-js/faker/locale/tr") },
  id_ID: { label: msg("Indonesia"), load: () => import("@faker-js/faker/locale/id_ID") },
  vi: { label: msg("Vietnam"), load: () => import("@faker-js/faker/locale/vi") },
  ru: { label: msg("Russia (Cyrillic)"), load: () => import("@faker-js/faker/locale/ru") },
  ja: { label: msg("Japan (Japanese script)"), load: () => import("@faker-js/faker/locale/ja") },
  ko: { label: msg("Korea (Hangul)"), load: () => import("@faker-js/faker/locale/ko") },
  zh_CN: { label: msg("China (Chinese script)"), load: () => import("@faker-js/faker/locale/zh_CN") },
  ar: { label: msg("Arabic"), load: () => import("@faker-js/faker/locale/ar") },
};

type Format = "full" | "first" | "last" | "lastFirst" | "initials";
type Sex = "any" | "female" | "male";
const EAST_ASIAN = new Set(["ja", "ko", "zh_CN"]);

/** Random first and last names by region and gender, from bundled name lists. */
export default function RandomNameGenerator() {
  const t = useT();
  const [region, setRegion] = useState(() => {
    const lang = typeof navigator !== "undefined" ? navigator.language : "en-US";
    return lang.endsWith("-IN") ? "en_IN" : lang.endsWith("-GB") ? "en_GB" : "en_US";
  });
  const [sex, setSex] = useState<Sex>("any");
  const [format, setFormat] = useState<Format>("full");
  const [count, setCount] = useState(10);
  const [unique, setUnique] = useState(true);

  const generate = useCallback(async () => {
    const { faker } = await REGIONS[region].load();
    const out: string[] = [];
    const seen = new Set<string>();
    let guard = 0;
    while (out.length < count && guard++ < count * 30) {
      const s = sex === "any" ? (faker.number.int(1) ? "female" : "male") : sex;
      const first = faker.person.firstName(s);
      const last = faker.person.lastName(s);
      const name =
        format === "first" ? first : format === "last" ? last : format === "lastFirst" ? `${last}, ${first}` : format === "initials" ? `${first[0]}. ${last}` : EAST_ASIAN.has(region) ? `${last}${first}` : `${first} ${last}`;
      if (unique && seen.has(name)) continue;
      seen.add(name);
      out.push(name);
    }
    return out;
  }, [region, sex, format, count, unique]);

  return (
    <GeneratorTool
      generate={generate}
      title={msg("Names")}
      actionLabel={msg("Generate names")}
      fileName="random-names.txt"
      mono={false}
      options={
        <>
          <Field label={msg("Region")} htmlFor="rng-region">
            <Select id="rng-region" value={region} onChange={setRegion} options={Object.entries(REGIONS).map(([value, r]) => ({ value, label: r.label }))} />
          </Field>
          <SegmentedControl
            size="sm"
            label={msg("Gender")}
            value={sex}
            onChange={setSex}
            options={[
              { value: "any", label: msg("Any") },
              { value: "female", label: msg("Female") },
              { value: "male", label: msg("Male") },
            ]}
          />
          <Field label={msg("Format")} htmlFor="rng-format">
            <Select
              id="rng-format"
              value={format}
              onChange={setFormat}
              options={[
                { value: "full", label: msg("First Last") },
                { value: "first", label: msg("First name only") },
                { value: "last", label: msg("Last name only") },
                { value: "lastFirst", label: msg("Last, First") },
                { value: "initials", label: msg("F. Last") },
              ]}
            />
          </Field>
          <Field label={msg("How many")} htmlFor="rng-count">
            <RangeInput id="rng-count" min={1} max={200} value={count} onChange={setCount} />
          </Field>
          <Checkbox id="rng-unique" label={msg("No duplicate names")} checked={unique} onChange={setUnique} />
        </>
      }
      aside={() => <Notice>{t("Names are picked at random from name lists bundled with the page, so they are made-up combinations, not real people. Use them for test data, characters, games and placeholders.")}</Notice>}
    />
  );
}
