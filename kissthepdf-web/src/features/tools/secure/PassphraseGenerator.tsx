"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { makePassphrase, passphraseEntropy, type Capitalisation, type PassphraseOptions } from "./generators";
import { StrengthAside } from "./StrengthAside";

const LIST_SIZE = 7776;

const SEPARATORS = [
  { value: "-", label: "Hyphen ( - )" },
  { value: " ", label: "Space" },
  { value: ".", label: "Full stop ( . )" },
  { value: "_", label: "Underscore ( _ )" },
  { value: ",", label: "Comma ( , )" },
  { value: "", label: "None" },
  { value: "custom", label: "Custom…" },
];

const CAPS: { value: Capitalisation; label: string }[] = [
  { value: "lower", label: "lower" },
  { value: "title", label: "Title" },
  { value: "upper", label: "UPPER" },
  { value: "random", label: "Random" },
];

let listPromise: Promise<readonly string[]> | null = null;
const loadList = () => (listPromise ??= import("./eff-wordlist").then((m) => m.EFF_LARGE_WORDLIST));

export default function PassphraseGenerator() {
  const [o, setO] = useState<PassphraseOptions>({ words: 6, separator: "-", capitalisation: "lower", addNumber: false, addSymbol: false });
  const [sepChoice, setSepChoice] = useState("-");
  const [customSep, setCustomSep] = useState("+");
  const [count, setCount] = useState(5);
  const set = <K extends keyof PassphraseOptions>(k: K, v: PassphraseOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const separator = sepChoice === "custom" ? customSep : sepChoice;

  const generate = useCallback(async () => {
    const list = await loadList();
    return Array.from({ length: count }, () => makePassphrase(list, { ...o, separator }));
  }, [o, count, separator]);

  const bits = passphraseEntropy(LIST_SIZE, o);

  return (
    <GeneratorTool
      generate={generate}
      title="Passphrases"
      fileName="passphrases.txt"
      options={
        <>
          <Field label="Words" htmlFor="pp-words" hint="6 words ≈ 77 bits. 5 is the minimum we'd use for an important account.">
            <RangeInput id="pp-words" min={3} max={12} value={o.words} onChange={(v) => set("words", v)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Separator" htmlFor="pp-sep">
              <Select id="pp-sep" value={sepChoice} onChange={setSepChoice} options={SEPARATORS} />
            </Field>
            {sepChoice === "custom" && (
              <Field label="Custom separator" htmlFor="pp-sep-custom">
                <TextInput id="pp-sep-custom" value={customSep} maxLength={5} onChange={(e) => setCustomSep(e.target.value)} />
              </Field>
            )}
          </div>
          <SegmentedControl label="Capitalisation" options={CAPS} value={o.capitalisation} onChange={(v) => set("capitalisation", v)} size="sm" />
          <div className="flex flex-col gap-2">
            <Checkbox id="pp-num" label="Add a number to one word" checked={o.addNumber} onChange={(v) => set("addNumber", v)} />
            <Checkbox id="pp-sym" label="Add a symbol to one word" checked={o.addSymbol} onChange={(v) => set("addSymbol", v)} />
          </div>
          <Field label="How many" htmlFor="pp-count">
            <RangeInput id="pp-count" min={1} max={30} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <StrengthAside
          bits={bits}
          detail={
            <>
              Each word is one of {LIST_SIZE.toLocaleString("en")} ({Math.log2(LIST_SIZE).toFixed(1)} bits), and the figure assumes an attacker knows the list and your settings.
            </>
          }
        >
          <p className="text-[11px] text-ink-muted">
            Words from the{" "}
            <a className="font-semibold underline" href="https://www.eff.org/dice" target="_blank" rel="noopener noreferrer">
              EFF Large Wordlist
            </a>{" "}
            by the Electronic Frontier Foundation, used under{" "}
            <a className="font-semibold underline" href="https://creativecommons.org/licenses/by/3.0/us/" target="_blank" rel="noopener noreferrer">
              CC BY 3.0 US
            </a>
            . The list is bundled with this page; nothing is downloaded when you generate.
          </p>
        </StrengthAside>
      )}
    />
  );
}
