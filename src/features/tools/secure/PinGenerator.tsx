"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { makePin, pinSpace } from "./generators";

export default function PinGenerator({ length: initialLength }: { length?: number } = {}) {
  const [length, setLength] = useState(initialLength && initialLength >= 3 && initialLength <= 12 ? initialLength : 4);
  const [avoidWeak, setAvoidWeak] = useState(true);
  const [count, setCount] = useState(10);

  const generate = useCallback(() => Array.from({ length: count }, () => makePin(length, avoidWeak)), [length, avoidWeak, count]);
  const space = pinSpace(length, avoidWeak);
  const exact = !avoidWeak || length <= 5;

  return (
    <GeneratorTool
      generate={generate}
      title="PINs"
      fileName="pins.txt"
      options={
        <>
          <Field label="Digits" htmlFor="pin-len">
            <RangeInput id="pin-len" min={3} max={12} value={length} onChange={setLength} />
          </Field>
          <Checkbox id="pin-weak" label="Avoid easy-to-guess PINs" checked={avoidWeak} onChange={setAvoidWeak} />
          <p className="text-[11px] text-ink-muted">
            Skips repeated digits (1111), sequences (1234, 9876), keyboard and keypad lines (2580), repeating pairs (1212), years (1990), dates (0412),
            mirrored PINs (1221) and the most common PINs.
          </p>
          <Field label="How many" htmlFor="pin-count">
            <RangeInput id="pin-count" min={1} max={100} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">How guessable</p>
          <p className="text-sm text-ink">
            {exact ? "" : "Up to "}
            <strong>{num(space, 0)}</strong> possible {length}-digit PINs with these settings ({num(Math.log2(space), 1)} bits). With 3 tries before a lock-out, a stranger
            guessing at random has about a <strong>1 in {num(Math.round(space / 3), 0)}</strong> chance.
          </p>
          <Notice>
            A PIN is only safe because the card, phone or lock limits the number of tries. Never use a PIN where unlimited guesses are possible, and don&apos;t reuse it
            across cards. Generated with Web Crypto; nothing is sent or saved.
          </Notice>
        </div>
      )}
    />
  );
}
