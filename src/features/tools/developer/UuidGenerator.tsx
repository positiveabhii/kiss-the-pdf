"use client";

import { useCallback, useMemo, useState } from "react";
import { Checkbox, Field, Notice, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { StatGrid } from "@/features/tools/kit/ui";
import { parseUuid, styleUuid, uuidV4, uuidV7Batch, type UuidStyle } from "./id-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Version = "v4" | "v7";

function Decoder() {
  const t = useT();
  const [value, setValue] = useState("");
  const result = useMemo(() => {
    if (!value.trim()) return null;
    try {
      return { info: parseUuid(value) };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [value, t]);

  return (
    <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <Field label={msg("Validate or decode a UUID")} htmlFor="uuid-decode" hint={msg("Accepts hyphens or not, braces, upper case and urn:uuid: prefixes.")}>
        <TextInput id="uuid-decode" value={value} onChange={(e) => setValue(e.target.value)} placeholder={t("Paste a UUID or GUID")} className="font-mono" spellCheck={false} />
      </Field>
      {result?.error && <Notice tone="error">{result.error}</Notice>}
      {result?.info && (
        <>
          <StatGrid
            columns={2}
            items={[
              { label: msg("Valid"), value: t("Yes"), copy: false },
              { label: msg("Version"), value: t(result.info.versionName), copy: false },
              { label: msg("Variant"), value: t(result.info.variant), copy: false },
              { label: msg("Canonical"), value: result.info.canonical },
              ...(result.info.timestampMs !== undefined
                ? [{ label: msg("Created (UTC)"), value: new Date(result.info.timestampMs).toISOString(), hint: t("Unix ms {value}", { value: String(result.info.timestampMs) }) }]
                : []),
              ...(result.info.clockSeq !== undefined ? [{ label: msg("Clock sequence"), value: String(result.info.clockSeq), copy: false }] : []),
              ...(result.info.node ? [{ label: msg("Node"), value: result.info.node }] : []),
            ]}
          />
          {result.info.notes.map((n) => (
            <p key={n} className="text-xs text-ink-soft">
              {t(n)}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

/** Bulk UUID v4 / v7 generator with formatting options and a decoder. */
export default function UuidGenerator({ version: initialVersion = "v4" }: { version?: string }) {
  const t = useT();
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
      actionLabel={msg("Generate new")}
      fileName={`uuids-${version}.txt`}
      options={
        <>
          <SegmentedControl
            label={msg("Version")}
            size="sm"
            value={version}
            onChange={setVersion}
            options={[
              { value: "v4", label: msg("v4 random") },
              { value: "v7", label: msg("v7 time-ordered") },
            ]}
          />
          <Field label={msg("How many")} htmlFor="uuid-count">
            <RangeInput id="uuid-count" min={1} max={500} value={count} onChange={setCount} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Checkbox id="uuid-upper" label={msg("UPPERCASE")} checked={style.upper} onChange={(v) => set("upper", v)} />
            <Checkbox id="uuid-hyphens" label={msg("Hyphens")} checked={style.hyphens} onChange={(v) => set("hyphens", v)} />
            <Checkbox id="uuid-braces" label={`{${t("Braces")}}`} checked={style.braces} onChange={(v) => set("braces", v)} />
            <Checkbox id="uuid-urn" label={msg("urn:uuid: prefix")} checked={style.urn} onChange={(v) => set("urn", v)} />
          </div>
          <p className="text-xs text-ink-soft">
            {version === "v7"
              ? t("v7 starts with the current Unix time in milliseconds, so IDs sort by creation time. A batch stays in order even within one millisecond.")
              : t("v4 is 122 random bits from your browser's secure random generator. It reveals nothing about when or where it was made.")}
          </p>
        </>
      }
      aside={() => <Decoder />}
    />
  );
}
