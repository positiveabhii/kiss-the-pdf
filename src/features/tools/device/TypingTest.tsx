"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PASSAGES = [
  "Fast browsers process documents, images, and code snippets locally without uploading personal files to remote servers. Clean typography and steady rhythm keep error rates low while typing technical notes.",
  "Precision instruments measure time in milliseconds, screen coordinates in pixels, and color channels in crisp RGB values. Accurate feedback helps keyboard switches, sensors, and software interfaces stay reliable.",
];

export default function TypingTest() {
  const t = useT();
  const [duration, setDuration] = useState<"15" | "30" | "60">("30");
  const [passageIdx, setPassageIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(30);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const target = PASSAGES[passageIdx];

  useEffect(() => {
    if (!startedAt || finished) return;
    const limit = Number(duration);
    const id = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const left = Math.max(0, limit - elapsed);
      setElapsedSec(Math.min(limit, elapsed));
      setRemaining(Math.ceil(left));
      if (left <= 0) {
        setFinished(true);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAt, finished, duration]);

  const reset = (nextDur?: "15" | "30" | "60", nextIdx?: number) => {
    const d = nextDur ?? duration;
    setDuration(d);
    if (nextIdx !== undefined) setPassageIdx(nextIdx);
    setTyped("");
    setStartedAt(null);
    setRemaining(Number(d));
    setElapsedSec(0);
    setFinished(false);
  };

  let correctChars = 0;
  for (let i = 0; i < typed.length && i < target.length; i++) {
    if (typed[i] === target[i]) correctChars++;
  }
  const elapsedMinutes = startedAt ? Math.max(1 / 60, (finished ? Number(duration) : elapsedSec) / 60) : 0;
  const wpm = startedAt ? Math.round(correctChars / 5 / elapsedMinutes) : 0;
  const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Timer")}
          value={duration}
          onChange={(d) => reset(d)}
          options={[
            { value: "15", label: msg("15 sec") },
            { value: "30", label: msg("30 sec") },
            { value: "60", label: msg("60 sec") },
          ]}
        />
        <div className="flex gap-2">
          <SecondaryButton onClick={() => reset(duration, (passageIdx + 1) % PASSAGES.length)}>{t("Next text")}</SecondaryButton>
          <SecondaryButton onClick={() => reset()}>
            <RotateCcw size={14} /> {t("Restart")}
          </SecondaryButton>
        </div>
      </div>

      <StatGrid
        columns={4}
        items={[
          { label: msg("Net WPM"), value: String(wpm) },
          { label: msg("Accuracy"), value: `${accuracy}%` },
          { label: msg("Time left"), value: t("{seconds}s", { seconds: String(remaining) }) },
          { label: msg("Characters"), value: `${correctChars} / ${typed.length}` },
        ]}
      />

      {finished && <ResultHero label={msg("Typing test finished")} value={`${wpm} WPM`} sub={t("{accuracy}% accuracy over {seconds} seconds", { accuracy: String(accuracy), seconds: duration })} />}

      <Panel title={msg("Type the passage below")}>
        <p className="mb-4 select-none rounded-lg border-2 border-ink/15 bg-cream p-4 font-mono text-sm leading-relaxed">
          {Array.from(target).map((ch, idx) => {
            const cls =
              idx >= typed.length
                ? "text-ink-muted"
                : typed[idx] === ch
                  ? "bg-mint/40 text-ink"
                  : "bg-coral/60 text-ink underline";
            return (
              <span key={idx} className={cls}>
                {ch}
              </span>
            );
          })}
        </p>

        <TextArea
          rows={4}
          value={typed}
          disabled={finished}
          placeholder={t("Click here and start typing — the countdown begins on your first keystroke…")}
          className="font-mono text-sm"
          onChange={(e) => {
            const val = e.target.value;
            if (!startedAt && val.length > 0) setStartedAt(Date.now());
            setTyped(val);
            if (val.length >= target.length) setFinished(true);
          }}
        />
      </Panel>
    </div>
  );
}
