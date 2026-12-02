"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { DataTable, Panel, ResultHero } from "@/features/tools/kit/ui";
import { KeyValueList } from "./KeyValueList";
import { allFormats, detectIpv4, type IpFormat } from "./ipv4";

const FORMAT_LABEL: Record<IpFormat, string> = {
  dotted: "Dotted decimal",
  integer: "32-bit integer",
  hex: "Hexadecimal",
  "dotted-hex": "Dotted hex",
  binary: "Binary",
  "dotted-binary": "Dotted binary",
  octal: "Octal",
  "dotted-octal": "Dotted octal",
  "ipv4-mapped": "IPv4-mapped IPv6",
};

const SAMPLE = "192.168.0.1\n3232235521\n0xC0A80001\n11000000.10101000.00000000.00000001\n8.8.8.8\n010.0.0.1";

/** IPv4 address in any notation → every other notation, single or bulk. */
export default function IpAddressConverter() {
  const [input, setInput] = useState("192.168.0.1");
  const deferred = useDeferredValue(input);

  const lines = useMemo(
    () =>
      deferred
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 5000)
        .map((line) => {
          try {
            const d = detectIpv4(line);
            return { line, ...d, formats: allFormats(d.value), error: null as string | null };
          } catch (e) {
            return { line, error: e instanceof Error ? e.message : String(e) } as { line: string; error: string };
          }
        }),
    [deferred]
  );

  const single = lines.length === 1 ? lines[0] : null;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <Panel
        title="IP addresses"
        bodyClassName="p-0"
        className="h-[clamp(200px,calc(100dvh-300px),560px)]"
        actions={
          <>
            <button type="button" onClick={() => setInput(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> Sample
            </button>
            <button type="button" onClick={() => setInput("")} disabled={!input} aria-label="Clear input" className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          </>
        }
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          aria-label="IP addresses, one per line"
          placeholder={"One address per line, in any format:\n192.168.0.1\n3232235521\n0xC0A80001"}
          className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </Panel>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-230px)] lg:overflow-auto lg:pr-1">
        {lines.length === 0 && <Notice>Type an IPv4 address in any notation: dotted (192.168.0.1), integer, hex (0xC0A80001), binary, octal or ::ffff:192.168.0.1. Put several on separate lines for a table.</Notice>}
        {single && single.error && <Notice tone="error">{single.error}</Notice>}
        {single && !single.error && "formats" in single && (
          <>
            <ResultHero label={`Detected: ${FORMAT_LABEL[single.format]}`} value={single.formats.dotted} sub={single.formats.integer} tone="bg-mint-soft" />
            {single.warning && <Notice tone="warning">{single.warning}</Notice>}
            <KeyValueList
              title="All formats"
              items={[
                { label: "Dotted decimal", value: single.formats.dotted },
                { label: "32-bit integer", value: single.formats.integer },
                { label: "Hex", value: single.formats.hex },
                { label: "Dotted hex", value: single.formats.dottedHex },
                { label: "Binary", value: single.formats.binary },
                { label: "Dotted binary", value: single.formats.dottedBinary },
                { label: "Octal", value: single.formats.octal },
                { label: "Dotted octal", value: single.formats.dottedOctal },
                { label: "IPv4-mapped IPv6", value: single.formats.ipv4Mapped, hint: single.formats.ipv4MappedHex },
                { label: "Reverse DNS", value: single.formats.reverse },
              ]}
            />
          </>
        )}
        {lines.length > 1 && (
          <>
            {lines.some((l) => "warning" in l && l.warning) && <Notice tone="warning">Some addresses have leading zeros. They are read as decimal here, but some systems read them as octal.</Notice>}
            <DataTable
              caption={`${lines.length} addresses`}
              columns={["Input", "Detected", "Dotted", "Integer", "Hex", "Binary", "Note"]}
              rows={lines.map((l) =>
                "formats" in l && !l.error
                  ? [l.line, FORMAT_LABEL[l.format], l.formats.dotted, l.formats.integer, l.formats.hex, l.formats.dottedBinary, l.warning ? "Leading zero" : ""]
                  : [l.line, "Invalid", "", "", "", "", l.error ?? ""]
              )}
              csvName="ip-addresses.csv"
              maxHeight="min(60vh, 560px)"
            />
          </>
        )}
      </div>
    </div>
  );
}
