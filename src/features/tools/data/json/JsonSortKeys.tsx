"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { stringify, type Indent } from "@/features/tools/developer/json-core";
import { sortJsonKeys } from "./sort";
import { jsonStats, parseJsonLoc } from "./validate";

const SAMPLE = `{"version":3,"name":"api","scripts":{"test":"vitest","build":"tsc","dev":"vite"},"dependencies":{"zod":"^3.23.0","axios":"^1.7.0"},"items":[{"z":1,"a":2},{"item10":true,"item2":true,"Item1":true}]}`;

/** Sort JSON object keys alphabetically at every level. */
export default function JsonSortKeys() {
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [natural, setNatural] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [indent, setIndent] = useState<Indent>("2");

  const transform = useCallback(
    (input: string) => {
      const value = parseJsonLoc(input);
      const output = stringify(sortJsonKeys(value, { order, natural, caseSensitive }), indent);
      const { objects } = jsonStats(value);
      return { output, note: `Sorted the keys of ${num(objects, 0)} object${objects === 1 ? "" : "s"}. Arrays keep their original order.` };
    },
    [order, natural, caseSensitive, indent]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel="Sorted JSON"
      inputPlaceholder='Paste JSON, e.g. {"b":1,"a":2}'
      outputFileName="sorted.json"
      outputMime="application/json"
      acceptFile=".json,application/json,text/plain"
      options={
        <>
          <SegmentedControl
            label="Order"
            size="sm"
            value={order}
            onChange={setOrder}
            options={[
              { value: "asc", label: "A → Z" },
              { value: "desc", label: "Z → A" },
            ]}
          />
          <SegmentedControl
            label="Indentation"
            size="sm"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4 spaces" },
              { value: "tab", label: "Tabs" },
              { value: "min", label: "Minify" },
            ]}
          />
          <div className="flex flex-col gap-1.5 pb-1">
            <Checkbox id="jsk-natural" label="Natural numbers (item2 before item10)" checked={natural} onChange={setNatural} />
            <Checkbox id="jsk-case" label="Case-sensitive (uppercase first)" checked={caseSensitive} onChange={setCaseSensitive} />
          </div>
        </>
      }
    />
  );
}
