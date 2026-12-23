"use client";

import { useState, useSyncExternalStore } from "react";
import { Pipette, Shuffle } from "lucide-react";
import { Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import {
  contrastRatio,
  formatCmyk,
  formatHsl,
  formatHsv,
  formatOklch,
  formatRgb,
  hslToRgb,
  nearestName,
  parseColor,
  readableOn,
  rgbToHex,
  rgbToHsl,
  BLACK,
  WHITE,
  type RGB,
} from "./color";
import { randomColor, tintsAndShades } from "./color-palette";
import { GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
const getEyeDropper = () => (typeof window !== "undefined" ? (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper : undefined);
const subscribeNoop = () => () => {};

/**
 * Colour picker and converter. `initial` presets the input (variant pages:
 * hex-to-rgb, rgb-to-hex, color-picker); `highlight` puts that format first.
 */
export default function ColorConverter({ initial = "#5b3df5", highlight = "" }: { initial?: string; highlight?: string }) {
  const t = useT();
  const [text, setText] = useState(initial);
  const [color, setColor] = useState<RGB>(() => parseColor(initial) ?? { r: 91, g: 61, b: 245 });
  const [pickError, setPickError] = useState<string | null>(null);
  const hasEyeDropper = useSyncExternalStore(subscribeNoop, () => !!getEyeDropper(), () => false);

  const valid = !!parseColor(text);
  const set = (c: RGB, updateText = true) => {
    setColor(c);
    if (updateText) setText(c.a !== undefined && c.a < 1 ? rgbToHex(c) : rgbToHex(c, false));
  };

  const hsl = rgbToHsl(color);
  const hex6 = rgbToHex(color, false);
  const name = nearestName(color);
  const onWhite = contrastRatio(color, WHITE);
  const onBlack = contrastRatio(color, BLACK);
  const alpha = color.a ?? 1;

  const formats = [
    { key: "hex", label: "HEX", value: alpha < 1 ? rgbToHex(color) : hex6.toUpperCase() },
    { key: "rgb", label: "RGB", value: formatRgb(color) },
    { key: "hsl", label: "HSL", value: formatHsl(color) },
    { key: "hsv", label: "HSV / HSB", value: formatHsv(color) },
    { key: "oklch", label: "OKLCH", value: formatOklch(color) },
    { key: "cmyk", label: "CMYK", value: formatCmyk(color), hint: msg("Naive conversion, not an ICC print profile.") },
    { key: "name", label: msg("CSS name"), value: name.exact ? name.name : t("{name} (nearest)", { name: name.name }), copy: name.name },
    { key: "rgb-plain", label: msg("RGB values"), value: `${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}` },
    { key: "android", label: msg("Android / Flutter"), value: `0x${Math.round(alpha * 255).toString(16).padStart(2, "0").toUpperCase()}${hex6.slice(1).toUpperCase()}` },
    { key: "swift", label: "SwiftUI", value: `Color(red: ${num(color.r / 255, 3)}, green: ${num(color.g / 255, 3)}, blue: ${num(color.b / 255, 3)}${alpha < 1 ? `, opacity: ${num(alpha, 2)}` : ""})` },
  ];
  const ordered = highlight ? [...formats.filter((f) => f.key === highlight), ...formats.filter((f) => f.key !== highlight)] : formats;
  const { tints, shades } = tintsAndShades(color, 4);

  const pick = async () => {
    const Ctor = getEyeDropper();
    if (!Ctor) return;
    setPickError(null);
    try {
      const res = await new Ctor().open();
      const c = parseColor(res.sRGBHex);
      if (c) set(c);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setPickError(msg("The eyedropper couldn't read that pixel. Try again."));
    }
  };

  return (
    <SplitTool
      title={msg("Colour")}
      controls={
        <>
          <Field label={msg("Enter any colour")} htmlFor="cc-input" hint={msg("HEX, rgb(), hsl(), hsv(), hwb(), oklch(), cmyk() or a CSS name such as tomato.")}>
            <input
              id="cc-input"
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                const c = parseColor(e.target.value);
                if (c) set(c, false);
              }}
              aria-invalid={!valid}
              className={`w-full rounded-lg border-2 border-ink px-3 py-2 font-mono text-base text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet ${valid ? "bg-white" : "bg-coral-soft"}`}
            />
          </Field>
          {!valid && text.trim() && <Notice tone="warning">{t("That isn’t a colour I can read. Try #5b3df5, rgb(91, 61, 245) or hsl(250 90% 60%).")}</Notice>}

          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1.5">
              <label htmlFor="cc-picker" className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                {t("Picker")}
              </label>
              <input
                id="cc-picker"
                type="color"
                value={hex6}
                onChange={(e) => set({ ...parseColor(e.target.value)!, a: color.a })}
                className="h-10 w-16 cursor-pointer rounded-lg border-2 border-ink bg-white p-0.5"
              />
            </div>
            {hasEyeDropper && (
              <SmallButton onClick={pick} className="h-10">
                <Pipette size={14} />{" "}{t("Pick from screen")}
              </SmallButton>
            )}
            <SmallButton onClick={() => set(randomColor("any"))} className="h-10">
              <Shuffle size={14} />{" "}{t("Random")}
            </SmallButton>
          </div>
          {!hasEyeDropper && <p className="text-[11px] text-ink-muted">{t("Picking colours from anywhere on screen needs the EyeDropper API (Chrome, Edge, Opera on desktop).")}</p>}
          {pickError && <Notice tone="error">{t(pickError)}</Notice>}

          <div className="space-y-3">
            <GroupLabel>{t("Adjust")}</GroupLabel>
            <Field label={msg("Hue")} htmlFor="cc-h">
              <RangeInput id="cc-h" min={0} max={360} value={Math.round(hsl.h)} onChange={(h) => set({ ...hslToRgb({ ...hsl, h }), a: color.a })} format={(v) => `${v}°`} />
            </Field>
            <Field label={msg("Saturation")} htmlFor="cc-s">
              <RangeInput id="cc-s" min={0} max={100} value={Math.round(hsl.s)} onChange={(s) => set({ ...hslToRgb({ ...hsl, s }), a: color.a })} format={(v) => `${v}%`} />
            </Field>
            <Field label={msg("Lightness")} htmlFor="cc-l">
              <RangeInput id="cc-l" min={0} max={100} value={Math.round(hsl.l)} onChange={(l) => set({ ...hslToRgb({ ...hsl, l }), a: color.a })} format={(v) => `${v}%`} />
            </Field>
            <Field label={msg("Opacity")} htmlFor="cc-a">
              <RangeInput id="cc-a" min={0} max={100} value={Math.round(alpha * 100)} onChange={(a) => set({ ...color, a: a >= 100 ? undefined : a / 100 })} format={(v) => `${v}%`} />
            </Field>
          </div>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="kp-checker overflow-hidden rounded-xl border-2 border-ink shadow-chunky-sm">
          <div className="flex h-full min-h-[132px] flex-col justify-end p-3" style={{ background: formatRgb(color), color: readableOn(color) }}>
            <p className="font-display text-2xl font-extrabold tracking-tight" aria-live="polite">
              {hex6.toUpperCase()}
            </p>
            <p className="text-sm font-semibold">{name.exact ? name.name : t("Close to {name}", { name: name.name })}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { bg: "#ffffff", label: msg("On white"), ratio: onWhite },
            { bg: "#000000", label: msg("On black"), ratio: onBlack },
          ].map((s) => (
            <div key={s.bg} className="flex flex-col justify-between rounded-xl border-2 border-ink p-3" style={{ background: s.bg }}>
              <span className="font-display text-xl font-extrabold" style={{ color: formatRgb(color) }}>
                Aa
              </span>
              <span className={`mt-2 inline-block rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${s.bg === "#000000" ? "bg-white text-ink" : "bg-cream text-ink"}`}>
                {t(s.label)} {num(s.ratio, 2)}:1
              </span>
            </div>
          ))}
        </div>
      </div>

      <Panel title={msg("Formats")} bodyClassName="p-0">
        <ul className="kp-scroll max-h-[min(46dvh,440px)] divide-y-2 divide-ink/10 overflow-auto">
          {ordered.map((f) => (
            <li key={f.key} className={`group flex items-center gap-3 px-3 py-2 ${f.key === highlight ? "bg-butter-soft" : ""}`}>
              <span className="w-28 shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(f.label)}</span>
              <span className="min-w-0 flex-1 select-all break-all font-mono text-[13.5px] text-ink">
                {f.value}
                {f.hint && <span className="block font-sans text-[11px] text-ink-muted">{t(f.hint)}</span>}
              </span>
              <CopyButton text={f.copy ?? f.value} size="icon" label={t("Copy {label}", { label: t(f.label) })} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={msg("Tints and shades")} bodyClassName="p-2">
        <div className="grid grid-cols-9 gap-1">
          {[...tints, color, ...shades].map((c, i) => {
            const h = rgbToHex(c, false);
            return (
              <button
                key={`${h}-${i}`}
                type="button"
                onClick={() => set(c)}
                aria-label={t("Use {value}", { value: h })}
                title={h}
                className={`h-10 rounded-md border-2 border-ink ${i === 4 ? "ring-2 ring-violet ring-offset-1" : ""}`}
                style={{ background: h }}
              />
            );
          })}
        </div>
      </Panel>
    </SplitTool>
  );
}
