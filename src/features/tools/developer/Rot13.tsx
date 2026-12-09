"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { cn } from "@/lib/utils";
import { bruteForce, rotate, type RotMode } from "./cipher-core";

const MODES: RotMode[] = ["rot13", "caesar", "rot18", "rot47", "rot5"];
const LINE = /^Shift (\d+)\s+(.*)$/;

/** ROT13, Caesar (any shift, with brute force), ROT5, ROT18 and ROT47. */
export default function Rot13({ mode: initialMode = "rot13", shift: initialShift = 3 }: { mode?: string; shift?: number }) {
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
          note: best ? `Shift ${best.shift} reads most like English (letter-frequency test). Check the others if the text is short or not English.` : "No letters to analyse.",
        };
      }
      const output = rotate(input, mode, shift, decode, digits);
      const what =
        mode === "rot13"
          ? "ROT13 is its own inverse: run the result through again to get the original."
          : mode === "rot47"
            ? "ROT47 rotates every printable ASCII character and is its own inverse."
            : mode === "rot18"
              ? "ROT18 = ROT13 on letters + ROT5 on digits. It is its own inverse."
              : mode === "rot5"
                ? "ROT5 rotates digits only and is its own inverse."
                : `Each letter moved ${decode ? "back" : "forward"} ${shift} place${shift > 1 ? "s" : ""}${digits ? " (digits too)" : ""}. To decode, switch to Decode with the same shift.`;
      return { output, note: what };
    },
    [mode, shift, decode, digits, bruting]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={caesar ? "Wkh glh lv fdvw. Phhw ph dw wkh ruxqg eulgjh dw vhyhq." : "Why did the chicken cross the road? Gb trg gb gur bgure fvqr!"}
      inputLabel="Text"
      outputLabel={bruting ? "All 25 shifts" : mode === "caesar" ? (decode ? "Decoded" : "Encoded") : mode.toUpperCase()}
      inputPlaceholder="Type or paste text"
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
                      <span className="w-16 shrink-0 text-ink-muted">Shift {n}</span>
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
            label="Cipher"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "rot13", label: "ROT13" },
              { value: "caesar", label: "Caesar" },
              { value: "rot18", label: "ROT18" },
              { value: "rot47", label: "ROT47" },
              { value: "rot5", label: "ROT5" },
            ]}
          />
          {caesar && (
            <>
              <div className="w-48">
                <Field label="Shift" htmlFor="rot-shift">
                  <RangeInput id="rot-shift" min={1} max={25} value={shift} onChange={setShift} />
                </Field>
              </div>
              <SegmentedControl
                label="Direction"
                size="sm"
                value={decode ? "decode" : "encode"}
                onChange={(v) => setDecode(v === "decode")}
                options={[
                  { value: "encode", label: "Encode" },
                  { value: "decode", label: "Decode" },
                ]}
              />
              <div className="flex flex-col gap-1.5 pb-1">
                <Checkbox id="rot-digits" label="Shift digits too" checked={digits} onChange={setDigits} />
                <Checkbox id="rot-crack" label="Try all 25 shifts" checked={crack} onChange={setCrack} />
              </div>
            </>
          )}
        </>
      }
    />
  );
}
