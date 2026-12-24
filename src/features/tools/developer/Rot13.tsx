"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { cn } from "@/lib/utils";
import { bruteForce, rotate, type RotMode } from "./cipher-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const MODES: RotMode[] = ["rot13", "caesar", "rot18", "rot47", "rot5"];
const LINE = /^Shift (\d+)\s+(.*)$/;

/** ROT13, Caesar (any shift, with brute force), ROT5, ROT18 and ROT47. */
export default function Rot13({ mode: initialMode = "rot13", shift: initialShift = 3 }: { mode?: string; shift?: number }) {
  const t = useT();
  const [mode, setMode] = useState<RotMode>(MODES.includes(initialMode as RotMode) ? (initialMode as RotMode) : "rot13");
  const [shift, setShift] = useState(Math.min(25, Math.max(1, Math.round(initialShift))));
  const [decode, setDecode] = useState(false);
  const [digits, setDigits] = useState(false);
  const [crack, setCrack] = useState(false);
  const [bestShift, setBestShift] = useState(0);
  const caesar = mode === "caesar";
  const bruting = caesar && crack;

  const transform = useCallback(
    (input: string) => {
      if (bruting) {
        const rows = bruteForce(input);
        const best = rows.find((r) => r.best);
        setBestShift(best?.shift ?? 0);
        return {
          output: rows.map((r) => `Shift ${String(r.shift).padEnd(2)}  ${r.text.replace(/\n/g, " ")}`).join("\n"),
          note: best ? t("Shift {shift} reads most like English (letter-frequency test). Check the others if the text is short or not English.", { shift: best.shift }) : t("No letters to analyse."),
        };
      }
      const output = rotate(input, mode, shift, decode, digits);
      const what =
        mode === "rot13"
          ? t("ROT13 is its own inverse: run the result through again to get the original.")
          : mode === "rot47"
            ? t("ROT47 rotates every printable ASCII character and is its own inverse.")
            : mode === "rot18"
              ? t("ROT18 = ROT13 on letters + ROT5 on digits. It is its own inverse.")
              : mode === "rot5"
                ? t("ROT5 rotates digits only and is its own inverse.")
                : [
                    decode
                      ? t("Each letter moved back by {shift}.", { shift })
                      : t("Each letter moved forward by {shift}.", { shift }),
                    digits ? t("Digits moved too.") : "",
                    t("To decode, switch to Decode with the same shift."),
                  ]
                    .filter(Boolean)
                    .join(" ");
      return { output, note: what };
    },
    [mode, shift, decode, digits, bruting, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={caesar ? "Wkh glh lv fdvw. Phhw ph dw wkh ruxqg eulgjh dw vhyhq." : "Why did the chicken cross the road? Gb trg gb gur bgure fvqr!"}
      inputLabel={msg("Text")}
      outputLabel={bruting ? msg("All 25 shifts") : mode === "caesar" ? (decode ? msg("Decoded") : msg("Encoded")) : mode.toUpperCase()}
      inputPlaceholder={msg("Type or paste text")}
      outputFileName={bruting ? "caesar-shifts.txt" : `${mode}.txt`}
      acceptFile=".txt,text/plain"
      swappable={!bruting}
      mono={false}
      renderOutput={
        bruting
          ? (output) => (
              <ol className="space-y-0.5">
                {output.split("\n").map((line) => {
                  const m = line.match(LINE);
                  const n = m ? Number(m[1]) : 0;
                  const best = n === bestShift;
                  return (
                    <li key={n} className={cn("flex gap-3 rounded-md px-2 py-1 font-mono text-[12.5px] text-ink", best && "border-2 border-ink bg-mint-soft font-bold")}>
                      <span className="w-16 shrink-0 text-ink-muted">{t("Shift {shift}", { shift: n })}</span>
                      <span className="min-w-0 break-words">{m?.[2]}</span>
                    </li>
                  );
                })}
              </ol>
            )
          : undefined
      }
      options={
        <>
          <SegmentedControl
            label={msg("Cipher")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "rot13", label: "ROT13" },
              { value: "caesar", label: msg("Caesar") },
              { value: "rot18", label: "ROT18" },
              { value: "rot47", label: "ROT47" },
              { value: "rot5", label: "ROT5" },
            ]}
          />
          {caesar && (
            <>
              <div className="w-48">
                <Field label={msg("Shift")} htmlFor="rot-shift">
                  <RangeInput id="rot-shift" min={1} max={25} value={shift} onChange={setShift} />
                </Field>
              </div>
              <SegmentedControl
                label={msg("Direction")}
                size="sm"
                value={decode ? "decode" : "encode"}
                onChange={(v) => setDecode(v === "decode")}
                options={[
                  { value: "encode", label: msg("Encode") },
                  { value: "decode", label: msg("Decode") },
                ]}
              />
              <div className="flex flex-col gap-1.5 pb-1">
                <Checkbox id="rot-digits" label={msg("Shift digits too")} checked={digits} onChange={setDigits} />
                <Checkbox id="rot-crack" label={msg("Try all 25 shifts")} checked={crack} onChange={setCrack} />
              </div>
            </>
          )}
        </>
      }
    />
  );
}
