"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { decodeCodes, encodeTextTo, RADIX_PREFIX, type CodeUnit, type Radix } from "./encoding-core";
import { asDirection, SwapButton, useSwap } from "./encoding-ui";

const NAMES: Record<Radix, { short: string; plural: string; pad: string; file: string }> = {
  2: { short: "Binary", plural: "binary values", pad: "Pad to 8 bits", file: "binary" },
  8: { short: "Octal", plural: "octal values", pad: "Pad to 3 digits", file: "octal" },
  10: { short: "ASCII codes", plural: "decimal codes", pad: "Pad to 3 digits", file: "ascii-codes" },
  16: { short: "Hex", plural: "hex values", pad: "Pad to 2 digits", file: "hex" },
};

const SEPARATORS = [
  { value: "space", label: "Space", sep: " " },
  { value: "comma", label: "Comma", sep: ", " },
  { value: "newline", label: "New line", sep: "\n" },
  { value: "none", label: "None", sep: "" },
] as const;
type Sep = (typeof SEPARATORS)[number]["value"];

const SAMPLE_TEXT = "Hello, wörld! 42";

/**
 * Text ⇄ hex / binary / decimal (ASCII) / octal. One engine; each wrapper
 * (TextToHex, TextToBinary…) presets the radix.
 */
export function TextCodec({ radix, direction }: { radix: Radix; direction?: string }) {
  const name = NAMES[radix];
  const { dir, setDir, seed, record, swap } = useSwap(asDirection(direction));
  const [unit, setUnit] = useState<CodeUnit>(radix === 10 ? "codepoint" : "utf8");
  const [sep, setSep] = useState<Sep>(radix === 10 ? "space" : "space");
  const [prefix, setPrefix] = useState(false);
  const [pad, setPad] = useState(radix !== 10);
  const [upper, setUpper] = useState(true);

  const transform = useCallback(
    (input: string) => {
      if (dir === "encode") {
        const noSep = sep === "none";
        const out = encodeTextTo(input, {
          radix,
          unit,
          separator: SEPARATORS.find((s) => s.value === sep)!.sep,
          prefix,
          pad: pad || noSep,
          upper,
        });
        const count = unit === "utf8" ? new TextEncoder().encode(input).length : Array.from(input).length;
        return {
          output: record(out),
          note: `${num(count)} ${unit === "utf8" ? "bytes" : "code points"} from ${num(Array.from(input).length)} characters.`,
          warning:
            noSep && !pad
              ? "With no separator every value is padded to a fixed width, otherwise it couldn't be decoded."
              : noSep && unit === "codepoint" && radix !== 16 && radix !== 2
                ? "Without a separator, code points can't be told apart reliably. Use a separator for round-tripping."
                : undefined,
        };
      }
      const { text, valid } = decodeCodes(input, radix, unit);
      return {
        output: record(text),
        note: `Decoded ${num(Array.from(text).length)} characters.`,
        warning: valid
          ? undefined
          : unit === "utf8"
            ? "Some bytes aren't valid UTF-8, so they show as the replacement character. If these are single-byte codes from another encoding, try Code points."
            : "Some values are lone surrogates (U+D800–U+DFFF) and can't stand alone, so they show as the replacement character.",
      };
    },
    [dir, radix, unit, sep, prefix, pad, upper, record]
  );

  const sample = dir === "encode" ? SAMPLE_TEXT : encodeTextTo(SAMPLE_TEXT, { radix, unit, separator: " ", pad: radix !== 10, upper: true });

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.input}
      transform={transform}
      sample={sample}
      inputLabel={dir === "encode" ? "Text" : name.short}
      outputLabel={dir === "encode" ? name.short : "Text"}
      inputPlaceholder={
        dir === "encode"
          ? "Type or paste text…"
          : `Paste ${name.plural}, e.g. ${encodeTextTo("Hi", { radix, unit, separator: " ", pad: radix !== 10, upper: true })}`
      }
      outputFileName={dir === "encode" ? `${name.file}.txt` : "text.txt"}
      acceptFile=".txt,text/plain"
      mono
      options={
        <>
          <SegmentedControl
            label="Direction"
            size="sm"
            value={dir}
            onChange={setDir}
            options={[
              { value: "encode", label: `Text → ${name.short}` },
              { value: "decode", label: `${name.short} → Text` },
            ]}
          />
          <SegmentedControl
            label="Values are"
            size="sm"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "utf8", label: "UTF-8 bytes" },
              { value: "codepoint", label: "Code points" },
            ]}
          />
          {dir === "encode" && (
            <>
              <Field label="Separator" htmlFor={`codec-sep-${radix}`}>
                <Select id={`codec-sep-${radix}`} value={sep} onChange={setSep} options={SEPARATORS.map((s) => ({ value: s.value, label: s.label }))} />
              </Field>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
                <Checkbox id={`codec-pad-${radix}`} label={unit === "codepoint" && radix === 16 ? "Pad to 4 digits" : name.pad} checked={pad || sep === "none"} onChange={setPad} />
                {radix !== 10 && <Checkbox id={`codec-prefix-${radix}`} label={`${RADIX_PREFIX[radix]} prefix`} checked={prefix} onChange={setPrefix} />}
                {radix === 16 && <Checkbox id="codec-upper" label="Uppercase" checked={upper} onChange={setUpper} />}
              </div>
            </>
          )}
          {dir === "decode" && (
            <p className="max-w-xs pb-1 text-[11px] text-ink-muted">Spaces, commas, colons, line breaks and prefixes like {radix === 16 ? "0x, \\x, % or U+" : radix === 2 ? "0b" : radix === 8 ? "0o or \\" : "&#"} are detected automatically.</p>
          )}
          <SwapButton onClick={swap} />
        </>
      }
    />
  );
}
