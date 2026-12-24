"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { Checkbox, Field, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { DownloadButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { encodeWav, looksLikeMorse, morseToText, renderPcm, schedule, textToMorse, type MorseSymbols, type WordGap } from "./morse-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Direction = "auto" | "encode" | "decode";
const VOLUME = 0.5;

/** Text ⇄ Morse code with audio playback (WebAudio), a signal lamp and WAV download. */
export default function MorseCodeTranslator({ direction: initialDirection = "auto" }: { direction?: string }) {
  const t = useT();
  const [direction, setDirection] = useState<Direction>(
    initialDirection === "encode" || initialDirection === "decode" ? initialDirection : "auto"
  );
  const [symbols, setSymbols] = useState<MorseSymbols>("ascii");
  const [wordGap, setWordGap] = useState<WordGap>("slash");
  const [prosigns, setProsigns] = useState(false);
  const [wpm, setWpm] = useState(20);
  const [farnsworth, setFarnsworth] = useState(false);
  const [effective, setEffective] = useState(10);
  const [freq, setFreq] = useState(600);
  const [morse, setMorse] = useState("");
  const [detected, setDetected] = useState<"encode" | "decode">("encode");
  const [playing, setPlaying] = useState(false);
  const [lamp, setLamp] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);

  const transform = useCallback(
    (input: string) => {
      const decoding = direction === "decode" || (direction === "auto" && looksLikeMorse(input));
      if (decoding) {
        let r: ReturnType<typeof morseToText>;
        try {
          r = morseToText(input, prosigns);
        } catch (e) {
          throw new Error(errorText(e, t));
        }
        setMorse(input);
        setDetected("decode");
        return {
          output: r.text,
          warning: r.unknown.length ? t(r.unknown.length > 1 ? msg("Unknown codes {codes} shown as �.") : msg("Unknown code {codes} shown as �."), { codes: r.unknown.join("  ") }) : undefined,
        };
      }
      const r = textToMorse(input, { symbols, wordGap });
      setMorse(r.morse);
      setDetected("encode");
      return {
        output: r.morse,
        warning: r.unknown.length ? t("No Morse code for {characters}; skipped.", { characters: r.unknown.map((c) => `"${c}"`).join(", ") }) : undefined,
      };
    },
    [direction, symbols, wordGap, prosigns, t]
  );

  const timing = { wpm, farnsworth: farnsworth ? Math.min(effective, wpm) : undefined };

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx) void ctx.close();
    setPlaying(false);
    setLamp(false);
  }, []);

  useEffect(() => stop, [stop]);

  const play = () => {
    stop();
    const { tones, total } = schedule(morse, timing);
    if (!tones.length) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(gain).connect(ctx.destination);
    const t0 = ctx.currentTime + 0.08;
    const edge = 0.005;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    for (const tone of tones) {
      const s = t0 + tone.start;
      const e = s + tone.duration;
      gain.gain.setValueAtTime(0, s);
      gain.gain.linearRampToValueAtTime(VOLUME, s + edge);
      gain.gain.setValueAtTime(VOLUME, e - edge);
      gain.gain.linearRampToValueAtTime(0, e);
    }
    osc.start(t0);
    osc.stop(t0 + total + 0.05);
    osc.onended = () => {
      if (ctxRef.current === ctx) stop();
    };
    setPlaying(true);
    const tick = () => {
      if (ctxRef.current !== ctx) return;
      const now = ctx.currentTime - t0;
      setLamp(tones.some((tone) => now >= tone.start && now < tone.start + tone.duration));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const wav = () => {
    const sampleRate = 22050;
    const { tones, total } = schedule(morse, timing);
    return encodeWav(renderPcm(tones, total, { sampleRate, frequency: freq, volume: 0.6 }), sampleRate);
  };

  const seconds = morse ? schedule(morse, timing).total : 0;

  return (
    <TextTransformTool
      transform={transform}
      sample={direction === "decode" ? "-- --- .-. ... . / -.-. --- -.. . / .. ... / ..-. ..- -." : "SOS. Morse code is fun to learn!"}
      inputLabel={direction === "decode" ? msg("Morse code") : direction === "encode" ? msg("Text") : msg("Text or Morse code")}
      outputLabel={direction === "decode" ? msg("Text") : direction === "encode" ? msg("Morse code") : detected === "decode" ? msg("Text (decoded)") : msg("Morse code")}
      inputPlaceholder={direction === "decode" ? "... --- ... / ... --- ..." : msg("Type text, or paste dots and dashes to decode")}
      outputFileName="morse.txt"
      acceptFile=".txt,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "auto", label: msg("Auto") },
              { value: "encode", label: msg("Text → Morse") },
              { value: "decode", label: msg("Morse → Text") },
            ]}
          />
          <SegmentedControl
            label={msg("Symbols")}
            size="sm"
            value={symbols}
            onChange={setSymbols}
            options={[
              { value: "ascii", label: ". -" },
              { value: "unicode", label: "· −" },
            ]}
          />
          <Field label={msg("Word gap")} htmlFor="morse-gap">
            <Select
              id="morse-gap"
              value={wordGap}
              onChange={setWordGap}
              options={[
                { value: "slash", label: msg("Slash /") },
                { value: "pipe", label: msg("Bar |") },
                { value: "newline", label: msg("New line") },
              ]}
            />
          </Field>
          <div className="pb-1.5">
            <Checkbox id="morse-pro" label={msg("Show prosigns (<AR>, <SK>)")} checked={prosigns} onChange={setProsigns} />
          </div>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3 lg:ml-auto">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={playing ? stop : play}
                disabled={!morse}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-40"
              >
                {playing ? <Square size={15} /> : <Play size={15} />}
                {playing ? t("Stop") : t("Play")}
              </button>
              <span
                role="img"
                aria-label={lamp ? t("Signal lamp on") : t("Signal lamp off")}
                className={cn(
                  "h-8 w-8 rounded-full border-2 border-ink transition-colors duration-75",
                  lamp ? "bg-butter shadow-[0_0_14px_4px_rgba(255,214,90,0.9)]" : "bg-cream"
                )}
              />
              <DownloadButton data={wav} fileName="morse.wav" mime="audio/wav" label="WAV" />
            </div>
            <div className="w-40">
              <Field label={msg("Speed (WPM)")} htmlFor="morse-wpm">
                <RangeInput id="morse-wpm" min={5} max={40} value={wpm} onChange={setWpm} />
              </Field>
            </div>
            <details className="group pb-1.5">
              <summary className="cursor-pointer select-none text-xs font-bold text-ink hover:underline">
                {t("Sound settings")}{seconds ? ` · ${seconds.toFixed(1)} s` : ""}
              </summary>
              <div className="mt-2 flex flex-wrap items-end gap-3">
                <div className="w-40">
                  <Field label={msg("Tone (Hz)")} htmlFor="morse-hz">
                    <RangeInput id="morse-hz" min={300} max={1200} step={10} value={freq} onChange={setFreq} />
                  </Field>
                </div>
                <div className="pb-1.5">
                  <Checkbox id="morse-farns" label={msg("Farnsworth spacing")} checked={farnsworth} onChange={setFarnsworth} />
                </div>
                {farnsworth && (
                  <div className="w-40">
                    <Field label={msg("Effective WPM")} htmlFor="morse-eff">
                      <RangeInput id="morse-eff" min={5} max={wpm} value={Math.min(effective, wpm)} onChange={setEffective} />
                    </Field>
                  </div>
                )}
              </div>
            </details>
          </div>
        </>
      }
    />
  );
}
