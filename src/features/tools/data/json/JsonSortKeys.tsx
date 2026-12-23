"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { stringify, type Indent } from "@/features/tools/developer/json-core";
import { sortJsonKeys } from "./sort";
import { jsonStats, parseJsonLoc } from "./validate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `{"version":3,"name":"api","scripts":{"test":"vitest","build":"tsc","dev":"vite"},"dependencies":{"zod":"^3.23.0","axios":"^1.7.0"},"items":[{"z":1,"a":2},{"item10":true,"item2":true,"Item1":true}]}`;

/** Sort JSON object keys alphabetically at every level. */
export default function JsonSortKeys() {
  const t = useT();
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [natural, setNatural] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [indent, setIndent] = useState<Indent>("2");

  const transform = useCallback(
    (input: string) => {
      const value = parseJsonLoc(input, t);
      const output = stringify(sortJsonKeys(value, { order, natural, caseSensitive }), indent);
      const { objects } = jsonStats(value);
      return { output, note: objects === 1 ? t("Sorted the keys of 1 object. Arrays keep their original order.") : t("Sorted the keys of {count} objects. Arrays keep their original order.", { count: num(objects, 0) }) };
    },
    [order, natural, caseSensitive, indent, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={msg("Sorted JSON")}
      inputPlaceholder={msg('Paste JSON, e.g. {"b":1,"a":2}')}
      outputFileName="sorted.json"
      outputMime="application/json"
      acceptFile=".json,application/json,text/plain"
      options={
        <>
          <SegmentedControl
            label={msg("Order")}
            size="sm"
            value={order}
            onChange={setOrder}
            options={[
              { value: "asc", label: "A → Z" },
              { value: "desc", label: "Z → A" },
            ]}
          />
          <SegmentedControl
            label={msg("Indentation")}
            size="sm"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: msg("2 spaces") },
              { value: "4", label: msg("4 spaces") },
              { value: "tab", label: msg("Tabs") },
              { value: "min", label: msg("Minify") },
            ]}
          />
          <div className="flex flex-col gap-1.5 pb-1">
            <Checkbox id="jsk-natural" label={msg("Natural numbers (item2 before item10)")} checked={natural} onChange={setNatural} />
            <Checkbox id="jsk-case" label={msg("Case-sensitive (uppercase first)")} checked={caseSensitive} onChange={setCaseSensitive} />
          </div>
        </>
      }
    />
  );
}
