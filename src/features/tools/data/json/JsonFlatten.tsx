"use client";

import { useCallback, useState } from "react";
import { Field, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { flattenJson, unflattenJson, type ArrayStyle } from "./flatten";
import { parseJsonLoc } from "./validate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const NESTED = `{
  "id": 7,
  "user": { "name": "Ada Lovelace", "address": { "city": "London", "zip": "N1 9GU" } },
  "roles": ["admin", "editor"],
  "settings": { "theme": "dark", "alerts": { "email": true, "sms": false } }
}`;
const FLAT = `{
  "id": 7,
  "user.name": "Ada Lovelace",
  "user.address.city": "London",
  "roles.0": "admin",
  "roles.1": "editor",
  "settings.alerts.email": true
}`;

/** Flatten nested JSON to path keys, or unflatten path keys back to nested JSON. */
export default function JsonFlatten({ mode: initialMode = "flatten" }: { mode?: string }) {
  const [mode, setMode] = useState<"flatten" | "unflatten">(initialMode === "unflatten" ? "unflatten" : "flatten");
  const [sep, setSep] = useState(".");
  const [arrays, setArrays] = useState<ArrayStyle>("dot");
  const [compact, setCompact] = useState(false);
  const t = useT();

  const transform = useCallback(
    (input: string) => {
      const value = parseJsonLoc(input, t);
      if (mode === "flatten") {
        const flat = flattenJson(value, { separator: sep, arrays });
        const n = Object.keys(flat).length;
        return { output: JSON.stringify(flat, null, compact ? undefined : 2), note: n === 1 ? t("1 flat key.") : t("{count} flat keys.", { count: num(n, 0) }) };
      }
      const nested = unflattenJson(value, { separator: sep });
      return { output: JSON.stringify(nested, null, compact ? undefined : 2), note: msg("Numeric path segments (0, 1, [2]) became array positions.") };
    },
    [mode, sep, arrays, compact, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={mode === "flatten" ? NESTED : FLAT}
      inputLabel={mode === "flatten" ? msg("Nested JSON") : msg("Flat JSON")}
      outputLabel={mode === "flatten" ? msg("Flat JSON") : msg("Nested JSON")}
      inputPlaceholder={mode === "flatten" ? msg('Paste nested JSON, e.g. {"a":{"b":1}}') : msg('Paste flat JSON, e.g. {"a.b":1}')}
      outputFileName={mode === "flatten" ? "flat.json" : "nested.json"}
      outputMime="application/json"
      acceptFile=".json,application/json,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label={msg("Mode")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "flatten", label: msg("Flatten") },
              { value: "unflatten", label: msg("Unflatten") },
            ]}
          />
          <Field label={msg("Separator")} htmlFor="jf-sep">
            <TextInput id="jf-sep" value={sep} onChange={(e) => setSep(e.target.value)} className="w-20 font-mono" maxLength={4} />
          </Field>
          {mode === "flatten" && (
            <SegmentedControl
              label={msg("Array keys")}
              size="sm"
              value={arrays}
              onChange={setArrays}
              options={[
                { value: "dot", label: `tags${sep || "."}0` },
                { value: "brackets", label: "tags[0]" },
              ]}
            />
          )}
          <SegmentedControl
            label={msg("Output")}
            size="sm"
            value={compact ? "min" : "pretty"}
            onChange={(v) => setCompact(v === "min")}
            options={[
              { value: "pretty", label: msg("Pretty") },
              { value: "min", label: msg("One line") },
            ]}
          />
        </>
      }
    />
  );
}
