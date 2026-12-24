"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { cleanText, TRACKER_GROUPS } from "./url-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `https://shop.example.com/shoes?id=42&color=red&utm_source=newsletter&utm_medium=email&utm_campaign=spring&mc_eid=a1b2c3
https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=AbCdEf123&t=43
https://www.example.org/article?fbclid=IwAR0xyz&ref_src=twsrc%5Etfw#comments
Read this: https://www.amazon.com/dp/B0EXAMPLE/ref=sr_1_3?crid=2ABC&keywords=fountain+pen&qid=1712&sr=8-3.`;

/** Removes tracking parameters (utm_*, fbclid, gclid…) from one or many URLs. */
export default function UrlCleaner({ preset = "all" }: { preset?: string }) {
  const t = useT();
  const [groups, setGroups] = useState<string[]>(() => (preset === "utm" ? ["utm"] : TRACKER_GROUPS.map((g) => g.id)));
  const [custom, setCustom] = useState("");
  const [removeAll, setRemoveAll] = useState(false);
  const [removeHash, setRemoveHash] = useState(false);

  const transform = useCallback(
    (input: string) => {
      const { output, results } = cleanText(input, {
        groups,
        custom: custom.split(/[\s,]+/),
        removeAllParams: removeAll,
        removeHash,
      });
      if (!results.length) throw new Error(msg("No links found. Paste URLs starting with http://, https:// or www., one per line or inside any text."));
      const changed = results.filter((r) => r.removed.length);
      const counts = new Map<string, number>();
      for (const r of results) for (const k of r.removed) counts.set(k, (counts.get(k) ?? 0) + 1);
      const list = [...counts].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k)).join(", ");
      return {
        output,
        note: changed.length
          ? results.length === 1
            ? t("Cleaned 1 of 1 link. Removed: {list}.", { list })
            : t("Cleaned {changed} of {total} links. Removed: {list}.", { changed: changed.length, total: results.length, list })
          : results.length === 1
            ? t("Checked 1 link: no tracking parameters found.")
            : t("Checked {count} links: no tracking parameters found.", { count: results.length }),
      };
    },
    [groups, custom, removeAll, removeHash, t]
  );

  const toggle = (id: string, on: boolean) => setGroups((g) => (on ? [...g, id] : g.filter((x) => x !== id)));

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel={msg("Links or text")}
      outputLabel={msg("Clean links")}
      inputPlaceholder={msg("Paste one URL per line, or any text containing links")}
      outputFileName="clean-links.txt"
      acceptFile=".txt,.csv,.md,.html,text/plain"
      options={
        <>
          <fieldset className="flex min-w-0 flex-wrap gap-x-4 gap-y-1.5">
            <legend className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Remove")}</legend>
            {TRACKER_GROUPS.map((g) => (
              <span key={g.id} title={t(g.hint)}>
                <Checkbox id={`clean-${g.id}`} label={g.short} checked={groups.includes(g.id)} onChange={(v) => toggle(g.id, v)} />
              </span>
            ))}
            <Checkbox id="clean-all" label={msg("All parameters")} checked={removeAll} onChange={setRemoveAll} />
            <Checkbox id="clean-hash" label="#fragment" checked={removeHash} onChange={setRemoveHash} />
          </fieldset>
          <div className="w-full max-w-[300px]">
            <Field label={msg("Also remove (aff_* = prefix)")} htmlFor="clean-custom">
              <TextInput id="clean-custom" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="ref, tag, aff_*" spellCheck={false} className="font-mono" />
            </Field>
          </div>
        </>
      }
    />
  );
}
