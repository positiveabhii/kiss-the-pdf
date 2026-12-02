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
      const samples = parseSamples(input, parseJsonLoc);
      const opts = { rootName: rootName.trim() || "Root", style, readonly, exported, optional };
      const code = output === "zod" ? jsonToZod(samples, opts) : jsonToTypeScript(samples, opts);
      setLast({ input, output: code, zod: output === "zod" });
      const count = (code.match(output === "zod" ? /z\.object\(/g : /\b(interface|type) \w+/g) ?? []).length;
      const merged = samples.length > 1 ? ` from ${num(samples.length, 0)} samples` : Array.isArray(samples[0]) ? " (array items merged into one type)" : "";
      return { output: code, note: `${num(count, 0)} ${output === "zod" ? "schema" : "type"}${count === 1 ? "" : "s"} generated${merged}. Keys missing from some objects are optional.` };
    },
    [output, rootName, style, readonly, exported, optional]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={output === "zod" ? "Zod schema" : "TypeScript"}
      inputPlaceholder="Paste a JSON object, an array of objects, or one JSON document per line."
      outputFileName={output === "zod" ? "schema.ts" : "types.ts"}
      outputMime="text/typescript"
      acceptFile=".json,.jsonl,.ndjson,application/json,text/plain"
      options={
        <>
          <div className="pb-1">
            <AiAssist title="AI: refine the types" actions={[refineTypesAction(() => last)]} />
          </div>
          <SegmentedControl
            label="Output"
            size="sm"
            value={output}
            onChange={setOutput}
            options={[
              { value: "ts", label: "TypeScript" },
              { value: "zod", label: "Zod" },
            ]}
          />
          <Field label="Root name" htmlFor="jts-root">
            <TextInput id="jts-root" value={rootName} onChange={(e) => setRootName(e.target.value)} className="w-32 font-mono" />
          </Field>
          {output === "ts" && (
            <SegmentedControl
              label="Declare as"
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
              <Checkbox id="jts-export" label="Export" checked={exported} onChange={setExported} />
              <Checkbox id="jts-readonly" label="Readonly fields" checked={readonly} onChange={setReadonly} />
              <Checkbox id="jts-optional" label="Optional (?) for missing keys" checked={optional} onChange={setOptional} />
            </div>
          )}
        </>
      }
    />
  );
}
