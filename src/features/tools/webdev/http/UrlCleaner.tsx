"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { cleanText, TRACKER_GROUPS } from "./url-core";

const SAMPLE = `https://shop.example.com/shoes?id=42&color=red&utm_source=newsletter&utm_medium=email&utm_campaign=spring&mc_eid=a1b2c3
https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=AbCdEf123&t=43
https://www.example.org/article?fbclid=IwAR0xyz&ref_src=twsrc%5Etfw#comments
Read this: https://www.amazon.com/dp/B0EXAMPLE/ref=sr_1_3?crid=2ABC&keywords=fountain+pen&qid=1712&sr=8-3.`;

/** Removes tracking parameters (utm_*, fbclid, gclid…) from one or many URLs. */
export default function UrlCleaner({ preset = "all" }: { preset?: string }) {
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
      if (!results.length) throw new Error("No links found. Paste URLs starting with http://, https:// or www., one per line or inside any text.");
      const changed = results.filter((r) => r.removed.length);
      const counts = new Map<string, number>();
      for (const r of results) for (const k of r.removed) counts.set(k, (counts.get(k) ?? 0) + 1);
      const list = [...counts].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k)).join(", ");
      return {
        output,
        note: changed.length
          ? `Cleaned ${changed.length} of ${results.length} link${results.length === 1 ? "" : "s"}. Removed: ${list}.`
          : `Checked ${results.length} link${results.length === 1 ? "" : "s"}: no tracking parameters found.`,
      };
    },
    [groups, custom, removeAll, removeHash]
  );

  const toggle = (id: string, on: boolean) => setGroups((g) => (on ? [...g, id] : g.filter((x) => x !== id)));

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="Links or text"
      outputLabel="Clean links"
      inputPlaceholder="Paste one URL per line, or any text containing links"
      outputFileName="clean-links.txt"
      acceptFile=".txt,.csv,.md,.html,text/plain"
      options={
        <div className="w-full space-y-3">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {TRACKER_GROUPS.map((g) => (
              <span key={g.id} title={g.hint}>
                <Checkbox id={`clean-${g.id}`} label={g.label} checked={groups.includes(g.id)} onChange={(v) => toggle(g.id, v)} />
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            <div className="w-full max-w-[320px]">
              <Field label="Also remove" htmlFor="clean-custom" hint="Comma-separated; aff_* removes every key starting with aff_.">
                <TextInput id="clean-custom" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="ref, tag, aff_*" spellCheck={false} className="font-mono" />
              </Field>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pb-5">
              <Checkbox id="clean-all" label="Remove all parameters" checked={removeAll} onChange={setRemoveAll} />
              <Checkbox id="clean-hash" label="Remove #fragment" checked={removeHash} onChange={setRemoveHash} />
            </div>
          </div>
        </div>
      }
    />
  );
}
