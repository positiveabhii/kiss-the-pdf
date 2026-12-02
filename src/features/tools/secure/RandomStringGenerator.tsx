"use client";

import { useCallback, useMemo, useState } from "react";
import { Field, NumberInput, Notice, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { CHARSETS, randomString, resolveAlphabet, type CharsetId } from "./generators";
import { entropyBits } from "./random";
import { StrengthAside } from "./StrengthAside";

const OPTIONS = (Object.keys(CHARSETS) as CharsetId[]).map((k) => ({ value: k, label: CHARSETS[k].label }));

export default function RandomStringGenerator() {
  const [charset, setCharset] = useState<CharsetId>("alphanumeric");
  const [custom, setCustom] = useState("ABCDEF0123456789");
  const [length, setLength] = useState(32);
  const [prefix, setPrefix] = useState("");
  const [count, setCount] = useState(10);

  const alphabet = useMemo(() => {
    try {
      return { chars: resolveAlphabet(charset, custom), error: null };
    } catch (e) {
      return { chars: [] as string[], error: (e as Error).message };
    }
  }, [charset, custom]);

  const generate = useCallback(() => {
    if (alphabet.error) throw new Error(alphabet.error);
    const n = Math.max(1, Math.min(4096, Math.round(length)));
    return Array.from({ length: count }, () => randomString(alphabet.chars, n, prefix));
  }, [alphabet, length, prefix, count]);

  const bits = entropyBits(alphabet.chars.length, length);

  return (
    <GeneratorTool
      generate={generate}
      title="Random strings"
      fileName="random-strings.txt"
      options={
        <>
          <Field label="Characters" htmlFor="rs-set">
            <Select id="rs-set" value={charset} onChange={setCharset} options={OPTIONS} />
          </Field>
          {charset === "custom" ? (
            <Field label="Custom characters" htmlFor="rs-custom" hint={`${alphabet.chars.length} different characters. Duplicates are ignored so none is more likely.`}>
              <TextInput id="rs-custom" value={custom} onChange={(e) => setCustom(e.target.value)} spellCheck={false} className="font-mono" />
            </Field>
          ) : (
            <p className="break-all rounded-lg border-2 border-dashed border-ink/30 bg-cream px-3 py-2 font-mono text-[11.5px] text-ink-soft" aria-label="Characters used">
              {CHARSETS[charset].chars}
            </p>
          )}
          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <Field label="Length" htmlFor="rs-len">
              <RangeInput id="rs-len" min={1} max={128} value={Math.min(length, 128)} onChange={setLength} />
            </Field>
            <Field label="Exact" htmlFor="rs-len-n">
              <NumberInput id="rs-len-n" min={1} max={4096} value={length} onChange={(v) => setLength(Math.max(1, Math.min(4096, Math.round(v))))} />
            </Field>
          </div>
          <Field label="Prefix (optional)" htmlFor="rs-prefix" hint="Added before each string, e.g. sk_ or inv-. Not counted in the entropy.">
            <TextInput id="rs-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} spellCheck={false} className="font-mono" />
          </Field>
          <Field label="How many" htmlFor="rs-count">
            <RangeInput id="rs-count" min={1} max={100} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() =>
        alphabet.error ? (
          <Notice tone="error">{alphabet.error}</Notice>
        ) : (
          <StrengthAside bits={bits} detail={<>{alphabet.chars.length} possible characters × {length} positions.</>} />
        )
      }
    />
  );
}
