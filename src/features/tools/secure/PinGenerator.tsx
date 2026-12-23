"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { makePin, pinSpace } from "./generators";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

export default function PinGenerator({ length: initialLength }: { length?: number } = {}) {
  const t = useT();
  const [length, setLength] = useState(initialLength && initialLength >= 3 && initialLength <= 12 ? initialLength : 4);
  const [avoidWeak, setAvoidWeak] = useState(true);
  const [count, setCount] = useState(10);

  const generate = useCallback(() => Array.from({ length: count }, () => makePin(length, avoidWeak)), [length, avoidWeak, count]);
  const space = pinSpace(length, avoidWeak);
  const exact = !avoidWeak || length <= 5;

  return (
    <GeneratorTool
      generate={generate}
      title={msg("PINs")}
      fileName="pins.txt"
      options={
        <>
          <Field label={msg("Digits")} htmlFor="pin-len">
            <RangeInput id="pin-len" min={3} max={12} value={length} onChange={setLength} />
          </Field>
          <Checkbox id="pin-weak" label={msg("Avoid easy-to-guess PINs")} checked={avoidWeak} onChange={setAvoidWeak} />
          <p className="text-[11px] text-ink-muted">
            {t("Skips repeated digits (1111), sequences (1234, 9876), keyboard and keypad lines (2580), repeating pairs (1212), years (1990), dates (0412), mirrored PINs (1221) and the most common PINs.")}
          </p>
          <Field label={msg("How many")} htmlFor="pin-count">
            <RangeInput id="pin-count" min={1} max={100} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("How guessable")}</p>
          <p className="text-sm text-ink">
            {rich(
              exact
                ? t("<b>{space}</b> possible {length}-digit PINs with these settings ({bits} bits). With 3 tries before a lock-out, a stranger guessing at random has about a <b>1 in {odds}</b> chance.", { space: num(space, 0), length, bits: num(Math.log2(space), 1), odds: num(Math.round(space / 3), 0) })
                : t("Up to <b>{space}</b> possible {length}-digit PINs with these settings ({bits} bits). With 3 tries before a lock-out, a stranger guessing at random has about a <b>1 in {odds}</b> chance.", { space: num(space, 0), length, bits: num(Math.log2(space), 1), odds: num(Math.round(space / 3), 0) }),
              { b: (c) => <strong>{c}</strong> }
            )}
          </p>
          <Notice>
            {t("A PIN is only safe because the card, phone or lock limits the number of tries. Never use a PIN where unlimited guesses are possible, and don't reuse it across cards. Generated with Web Crypto; nothing is sent or saved.")}
          </Notice>
        </div>
      )}
    />
  );
}
