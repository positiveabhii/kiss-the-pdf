"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { decodeCodes, encodeTextTo, RADIX_PREFIX, type CodeUnit, type Radix } from "./encoding-core";
import { asDirection, SwapButton, useSwap } from "./encoding-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const NAMES: Record<Radix, { short: string; plural: string; pad: string; file: string }> = {
  2: { short: msg("Binary"), plural: msg("binary values"), pad: msg("Pad to 8 bits"), file: "binary" },
  8: { short: msg("Octal"), plural: msg("octal values"), pad: msg("Pad to 3 digits"), file: "octal" },
  10: { short: msg("ASCII codes"), plural: msg("decimal codes"), pad: msg("Pad to 3 digits"), file: "ascii-codes" },
  16: { short: msg("Hex"), plural: msg("hex values"), pad: msg("Pad to 2 digits"), file: "hex" },
};

const SEPARATORS = [
  { value: "space", label: msg("Space"), sep: " " },
  { value: "comma", label: msg("Comma"), sep: ", " },
  { value: "newline", label: msg("New line"), sep: "\n" },
  { value: "none", label: msg("None"), sep: "" },
] as const;
type Sep = (typeof SEPARATORS)[number]["value"];

const SAMPLE_TEXT = "Hello, wörld! 42";

/**
 * Text ⇄ hex / binary / decimal (ASCII) / octal. One engine; each wrapper
 * (TextToHex, TextToBinary…) presets the radix.
 */
export function TextCodec({ radix, direction }: { radix: Radix; direction?: string }) {
  const t = useT();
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
          note: t(unit === "utf8" ? msg("{count} bytes from {chars} characters.") : msg("{count} code points from {chars} characters."), { count: num(count), chars: num(Array.from(input).length) }),
          warning:
            noSep && !pad
              ? t("With no separator every value is padded to a fixed width, otherwise it couldn't be decoded.")
              : noSep && unit === "codepoint" && radix !== 16 && radix !== 2
                ? t("Without a separator, code points can't be told apart reliably. Use a separator for round-tripping.")
                : undefined,
        };
      }
      let decoded: ReturnType<typeof decodeCodes>;
      try {
        decoded = decodeCodes(input, radix, unit);
      } catch (e) {
        throw new Error(errorText(e, t));
      }
      const { text, valid } = decoded;
      return {
        output: record(text),
        note: t("Decoded {count} characters.", { count: num(Array.from(text).length) }),
        warning: valid
          ? undefined
          : unit === "utf8"
            ? t("Some bytes aren't valid UTF-8, so they show as the replacement character. If these are single-byte codes from another encoding, try Code points.")
            : t("Some values are lone surrogates (U+D800–U+DFFF) and can't stand alone, so they show as the replacement character."),
      };
    },
    [dir, radix, unit, sep, prefix, pad, upper, record, t]
  );

  const sample = dir === "encode" ? SAMPLE_TEXT : encodeTextTo(SAMPLE_TEXT, { radix, unit, separator: " ", pad: radix !== 10, upper: true });

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.input}
      transform={transform}
      sample={sample}
      inputLabel={dir === "encode" ? msg("Text") : name.short}
      outputLabel={dir === "encode" ? name.short : msg("Text")}
      inputPlaceholder={
        dir === "encode"
          ? msg("Type or paste text…")
          : t("Paste {values}, e.g. {example}", { values: t(name.plural), example: encodeTextTo("Hi", { radix, unit, separator: " ", pad: radix !== 10, upper: true }) })
      }
      outputFileName={dir === "encode" ? `${name.file}.txt` : "text.txt"}
      acceptFile=".txt,text/plain"
      mono
      options={
        <>
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={dir}
            onChange={setDir}
            options={[
              { value: "encode", label: t("Text → {format}", { format: t(name.short) }) },
              { value: "decode", label: t("{format} → Text", { format: t(name.short) }) },
            ]}
          />
          <SegmentedControl
            label={msg("Values are")}
            size="sm"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "utf8", label: msg("UTF-8 bytes") },
              { value: "codepoint", label: msg("Code points") },
            ]}
          />
          {dir === "encode" && (
            <>
              <Field label={msg("Separator")} htmlFor={`codec-sep-${radix}`}>
                <Select id={`codec-sep-${radix}`} value={sep} onChange={setSep} options={SEPARATORS.map((s) => ({ value: s.value, label: s.label }))} />
              </Field>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
                <Checkbox id={`codec-pad-${radix}`} label={unit === "codepoint" && radix === 16 ? msg("Pad to 4 digits") : name.pad} checked={pad || sep === "none"} onChange={setPad} />
                {radix !== 10 && <Checkbox id={`codec-prefix-${radix}`} label={t("{prefix} prefix", { prefix: RADIX_PREFIX[radix] })} checked={prefix} onChange={setPrefix} />}
                {radix === 16 && <Checkbox id="codec-upper" label={msg("Uppercase")} checked={upper} onChange={setUpper} />}
              </div>
            </>
          )}
          {dir === "decode" && (
            <p className="max-w-xs pb-1 text-[11px] text-ink-muted">{t("Spaces, commas, colons, line breaks and prefixes like {prefixes} are detected automatically.", { prefixes: radix === 16 ? t("0x, \\x, % or U+") : radix === 2 ? "0b" : radix === 8 ? t("0o or \\") : "&#" })}</p>
          )}
          <SwapButton onClick={swap} />
        </>
      }
    />
  );
}
