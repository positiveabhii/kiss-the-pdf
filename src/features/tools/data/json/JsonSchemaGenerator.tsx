"use client";

import { useCallback, useState } from "react";
import { AiAssist } from "../../ai-kit/AiAssist";
import { refineSchemaAction } from "./json-ai";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { parseSamples } from "./path";
import { generateSchema } from "./schema";
import { parseJsonLoc } from "./validate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `[
  { "id": "6f1c2a7e-3b9d-4c55-9a51-0e2f7d8b1a11", "email": "ada@example.com", "age": 36, "joined": "2024-03-01T09:30:00Z", "plan": "pro", "tags": ["beta"] },
  { "id": "a7c0e1b4-2d6f-4e8a-b3c1-5f9d2e7a6b22", "email": "alan@example.com", "age": null, "joined": "2024-05-12T14:05:00Z", "plan": "free", "tags": [], "website": "https://alan.dev" }
]`;

/** Generate a JSON Schema (draft 2020-12) from one or more JSON samples. */
export default function JsonSchemaGenerator() {
  const t = useT();
  const [title, setTitle] = useState("");
  const [asSamples, setAsSamples] = useState(true);
  const [formats, setFormats] = useState(true);
  const [strict, setStrict] = useState(false);
  const [allRequired, setAllRequired] = useState(false);
  const [enums, setEnums] = useState(false);

  // Latest input and generated schema, for the AI refine action.
  const [last, setLast] = useState({ input: "", output: "" });

  const transform = useCallback(
    (input: string) => {
      setLast({ input, output: "" });
      let samples = parseSamples(input, (text) => parseJsonLoc(text, t));
      let note: string;
      if (samples.length > 1) note = t("Merged {count} samples (one JSON document per line).", { count: num(samples.length, 0) });
      else if (asSamples && Array.isArray(samples[0]) && (samples[0] as unknown[]).length) {
        samples = samples[0] as unknown[];
        note = t("The top-level array was read as {count} samples of one record type.", { count: num(samples.length, 0) });
      } else note = msg("Schema for one sample. Paste an array or one document per line to merge several.");
      const schema = generateSchema(samples, { title: title.trim() || undefined, formats, strict, allRequired, enums });
      const output = JSON.stringify(schema, null, 2);
      setLast({ input, output });
      return { output, note };
    },
    [title, asSamples, formats, strict, allRequired, enums, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel={msg("JSON sample(s)")}
      outputLabel="JSON Schema"
      inputPlaceholder={msg("Paste a JSON document, an array of records, or one JSON document per line.")}
      outputFileName="schema.json"
      outputMime="application/schema+json"
      acceptFile=".json,.jsonl,.ndjson,application/json,text/plain"
      options={
        <>
          <div className="pb-1">
            <AiAssist title={msg("AI: refine the schema")} actions={[refineSchemaAction(() => last)]} />
          </div>
          <Field label={msg("Title")} htmlFor="jsg-title">
            <TextInput id="jsg-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. User")} className="w-40" />
          </Field>
          <div className="grid gap-x-4 gap-y-1.5 pb-1 sm:grid-cols-2">
            <Checkbox id="jsg-samples" label={msg("Top-level array = list of samples")} checked={asSamples} onChange={setAsSamples} />
            <Checkbox id="jsg-formats" label={msg("Detect formats (email, date-time, uri…)")} checked={formats} onChange={setFormats} />
            <Checkbox id="jsg-strict" label={msg("No additional properties")} checked={strict} onChange={setStrict} />
            <Checkbox id="jsg-required" label={msg("Make every field required")} checked={allRequired} onChange={setAllRequired} />
            <Checkbox id="jsg-enums" label={msg("Enums for repeated short values")} checked={enums} onChange={setEnums} />
          </div>
        </>
      }
    />
  );
}
