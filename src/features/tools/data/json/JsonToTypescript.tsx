"use client";

import { useCallback, useState } from "react";
import { AiAssist } from "../../ai-kit/AiAssist";
import { refineTypesAction } from "./json-ai";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { parseSamples } from "./path";
import { jsonToTypeScript, jsonToZod } from "./to-typescript";
import { parseJsonLoc } from "./validate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `{
  "id": 1042,
  "status": "shipped",
  "customer": { "name": "Ada Lovelace", "email": "ada@example.com", "phone": null },
  "items": [
    { "sku": "BK-001", "title": "Notebook", "qty": 2, "price": 4.5 },
    { "sku": "PN-210", "title": "Fountain pen", "qty": 1, "price": 24, "giftWrap": true }
  ],
  "tags": ["priority"],
  "createdAt": "2026-11-30T10:15:00Z"
}`;

/** Generate TypeScript interfaces (or a Zod schema) from JSON. */
export default function JsonToTypescript({ output: initialOutput = "ts" }: { output?: string }) {
  const t = useT();
  const [output, setOutput] = useState<"ts" | "zod">(initialOutput === "zod" ? "zod" : "ts");
  const [rootName, setRootName] = useState("Root");
  const [style, setStyle] = useState<"interface" | "type">("interface");
  const [readonly, setReadonly] = useState(false);
  const [exported, setExported] = useState(true);
  const [optional, setOptional] = useState(true);

  // Latest input and generated code, for the AI refine action.
  const [last, setLast] = useState({ input: "", output: "", zod: false });

  const transform = useCallback(
    (input: string) => {
      setLast({ input, output: "", zod: output === "zod" });
      const samples = parseSamples(input, (text) => parseJsonLoc(text, t));
      const opts = { rootName: rootName.trim() || "Root", style, readonly, exported, optional };
      const code = output === "zod" ? jsonToZod(samples, opts) : jsonToTypeScript(samples, opts);
      setLast({ input, output: code, zod: output === "zod" });
      const count = (code.match(output === "zod" ? /z\.object\(/g : /\b(interface|type) \w+/g) ?? []).length;
      const vars = { count: num(count, 0) };
      const made =
        output === "zod"
          ? count === 1 ? t("1 schema generated") : t("{count} schemas generated", vars)
          : count === 1 ? t("1 type generated") : t("{count} types generated", vars);
      const merged =
        samples.length > 1
          ? t("{summary} from {count} samples", { summary: made, count: num(samples.length, 0) })
          : Array.isArray(samples[0])
            ? t("{summary} (array items merged into one type)", { summary: made })
            : made;
      return { output: code, note: `${merged}. ${t("Keys missing from some objects are optional.")}` };
    },
    [output, rootName, style, readonly, exported, optional, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={output === "zod" ? msg("Zod schema") : "TypeScript"}
      inputPlaceholder={msg("Paste a JSON object, an array of objects, or one JSON document per line.")}
      outputFileName={output === "zod" ? "schema.ts" : "types.ts"}
      outputMime="text/typescript"
      acceptFile=".json,.jsonl,.ndjson,application/json,text/plain"
      options={
        <>
          <div className="pb-1">
            <AiAssist title={msg("AI: refine the types")} actions={[refineTypesAction(() => last)]} />
          </div>
          <SegmentedControl
            label={msg("Output")}
            size="sm"
            value={output}
            onChange={setOutput}
            options={[
              { value: "ts", label: "TypeScript" },
              { value: "zod", label: "Zod" },
            ]}
          />
          <Field label={msg("Root name")} htmlFor="jts-root">
            <TextInput id="jts-root" value={rootName} onChange={(e) => setRootName(e.target.value)} className="w-32 font-mono" />
          </Field>
          {output === "ts" && (
            <SegmentedControl
              label={msg("Declare as")}
              size="sm"
              value={style}
              onChange={setStyle}
              options={[
                { value: "interface", label: "interface" },
                { value: "type", label: "type" },
              ]}
            />
          )}
          {output === "ts" && (
            <div className="flex flex-col gap-1.5 pb-1">
              <Checkbox id="jts-export" label={msg("Export")} checked={exported} onChange={setExported} />
              <Checkbox id="jts-readonly" label={msg("Readonly fields")} checked={readonly} onChange={setReadonly} />
              <Checkbox id="jts-optional" label={msg("Optional (?) for missing keys")} checked={optional} onChange={setOptional} />
            </div>
          )}
        </>
      }
    />
  );
}
