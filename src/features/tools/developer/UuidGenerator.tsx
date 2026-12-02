"use client";

import { useCallback, useMemo, useState } from "react";
import { Checkbox, Field, Notice, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { StatGrid } from "@/features/tools/kit/ui";
import { parseUuid, styleUuid, uuidV4, uuidV7Batch, type UuidStyle } from "./id-core";

type Version = "v4" | "v7";

function Decoder() {
  const [value, setValue] = useState("");
  const result = useMemo(() => {
    if (!value.trim()) return null;
    try {
      return { info: parseUuid(value) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [value]);

  return (
    <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <Field label="Validate or decode a UUID" htmlFor="uuid-decode" hint="Accepts hyphens or not, braces, upper case and urn:uuid: prefixes.">
        <TextInput id="uuid-decode" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Paste a UUID or GUID" className="font-mono" spellCheck={false} />
      </Field>
      {result?.error && <Notice tone="error">{result.error}</Notice>}
      {result?.info && (
        <>
          <StatGrid
            columns={2}
            items={[
              { label: "Valid", value: "Yes", copy: false },
              { label: "Version", value: result.info.versionName, copy: false },
              { label: "Variant", value: result.info.variant, copy: false },
              { label: "Canonical", value: result.info.canonical },
              ...(result.info.timestampMs !== undefined
                ? [{ label: "Created (UTC)", value: new Date(result.info.timestampMs).toISOString(), hint: `Unix ms ${result.info.timestampMs}` }]
                : []),
              ...(result.info.clockSeq !== undefined ? [{ label: "Clock sequence", value: String(result.info.clockSeq), copy: false }] : []),
              ...(result.info.node ? [{ label: "Node", value: result.info.node }] : []),
            ]}
          />
          {result.info.notes.map((n) => (
            <p key={n} className="text-xs text-ink-soft">
              {n}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

/** Bulk UUID v4 / v7 generator with formatting options and a decoder. */
export default function UuidGenerator({ version: initialVersion = "v4" }: { version?: string }) {
  const [version, setVersion] = useState<Version>(initialVersion === "v7" ? "v7" : "v4");
  const [count, setCount] = useState(5);
  const [style, setStyle] = useState<UuidStyle>({ upper: false, braces: false, hyphens: true, urn: false });
  const set = <K extends keyof UuidStyle>(k: K, v: UuidStyle[K]) => setStyle((p) => ({ ...p, [k]: v }));

  const generate = useCallback(() => {
    const raw = version === "v7" ? uuidV7Batch(count) : Array.from({ length: count }, () => uuidV4());
    return raw.map((u) => styleUuid(u, style));
  }, [version, count, style]);

  return (
    <GeneratorTool
      generate={generate}
      title={version === "v7" ? "UUID v7" : "UUID v4"}
      actionLabel="Generate new"
      fileName={`uuids-${version}.txt`}
      options={
        <>
          <SegmentedControl
            label="Version"
            size="sm"
            value={version}
            onChange={setVersion}
            options={[
              { value: "v4", label: "v4 random" },
              { value: "v7", label: "v7 time-ordered" },
            ]}
          />
          <Field label="How many" htmlFor="uuid-count">
            <RangeInput id="uuid-count" min={1} max={500} value={count} onChange={setCount} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Checkbox id="uuid-upper" label="UPPERCASE" checked={style.upper} onChange={(v) => set("upper", v)} />
            <Checkbox id="uuid-hyphens" label="Hyphens" checked={style.hyphens} onChange={(v) => set("hyphens", v)} />
            <Checkbox id="uuid-braces" label="{Braces}" checked={style.braces} onChange={(v) => set("braces", v)} />
            <Checkbox id="uuid-urn" label="urn:uuid: prefix" checked={style.urn} onChange={(v) => set("urn", v)} />
          </div>
          <p className="text-xs text-ink-soft">
            {version === "v7"
              ? "v7 starts with the current Unix time in milliseconds, so IDs sort by creation time. A batch stays in order even within one millisecond."
              : "v4 is 122 random bits from your browser's secure random generator. It reveals nothing about when or where it was made."}
          </p>
        </>
      }
      aside={() => <Decoder />}
    />
  );
}
