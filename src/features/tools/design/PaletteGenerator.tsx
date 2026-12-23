"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { parseColor, readableOn, rgbToHex, type RGB } from "./color";
import {
  HARMONIES,
  SCALE_STEPS,
  colorScale,
  harmony,
  randomColor,
  scaleSwatches,
  scaleToTailwindV3,
  tintsAndShades,
  toCssVars,
  toJson,
  toScss,
  toTailwindV4,
  type Harmony,
  type NamedSwatch,
} from "./color-palette";
import { canvasToBlob, makeCanvas, slugName } from "./canvas";
import { ColorField, SplitTool } from "./design-ui";
import { AiSwatches, DesignAiRow } from "./ai-preview";
import { paletteAction } from "./design-ai";
import { PALETTE_ROLES, PALETTE_TEMPLATES, type PaletteTemplate } from "./templates/palettes";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Exported = "css" | "tailwind4" | "tailwind3" | "scss" | "json";

function Swatch({ color, label, big, onPick }: { color: RGB; label?: string; big?: boolean; onPick?: () => void }) {
  const t = useT();
  const hex = rgbToHex(color, false);
  return (
    <div className="group relative min-w-0 flex-1">
      <button
        type="button"
        onClick={onPick}
        aria-label={onPick ? t("Use {value} as base", { value: hex }) : hex}
        className={`flex w-full flex-col justify-end rounded-lg border-2 border-ink p-1.5 text-left ${big ? "h-24" : "h-14"}`}
        style={{ background: hex, color: readableOn(color) }}
      >
        {label && <span className="font-mono text-[10px] font-bold opacity-80">{label}</span>}
        <span className={`truncate font-mono font-bold uppercase ${big ? "text-[11px]" : "text-[9.5px] tracking-tight"}`}>{big ? hex : hex.slice(1)}</span>
      </button>
      <CopyButton text={hex} size="icon" label={t("Copy {value}", { value: hex })} className="absolute right-0.5 top-0.5 bg-white/80 opacity-0 group-hover:opacity-100 focus:opacity-100" />
    </div>
  );
}

/** Draws labelled swatches into a PNG. */
async function swatchPng(rows: { title: string; colors: { hex: string; label: string }[] }[]): Promise<Blob> {
  const cell = 140;
  const head = 34;
  const cols = Math.max(...rows.map((r) => r.colors.length));
  const { canvas, ctx } = makeCanvas(cols * cell + 32, rows.length * (cell + head) + 16);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  rows.forEach((row, ri) => {
    const y0 = 16 + ri * (cell + head);
    ctx.fillStyle = "#1a1a1a";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(row.title, 16, y0 + 18);
    row.colors.forEach((c, ci) => {
      const x = 16 + ci * cell;
      const y = y0 + head - 6;
      ctx.fillStyle = c.hex;
      ctx.fillRect(x, y, cell - 8, cell - 16);
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 9, cell - 17);
      ctx.fillStyle = readableOn(parseColor(c.hex)!);
      ctx.font = "bold 13px ui-monospace, monospace";
      ctx.fillText(c.hex.toUpperCase(), x + 8, y + cell - 30);
      if (c.label) {
        ctx.font = "12px ui-monospace, monospace";
        ctx.fillText(c.label, x + 8, y + 18);
      }
    });
  });
  return canvasToBlob(canvas);
}

export default function PaletteGenerator({ initial = "#5b3df5", mode = "complementary" }: { initial?: string; mode?: string }) {
  const t = useT();
  const [base, setBase] = useState(parseColor(initial) ? rgbToHex(parseColor(initial)!, false) : "#5b3df5");
  const [kind, setKind] = useState<Harmony>(HARMONIES.some((h) => h.value === mode) ? (mode as Harmony) : "complementary");
  const [name, setName] = useState("brand");
  const [anchor, setAnchor] = useState(true);
  const [anchorStep, setAnchorStep] = useState("auto");
  const [fmt, setFmt] = useState<Exported>("css");
  const [scope, setScope] = useState<"scale" | "harmony" | "all">("all");
  const [template, setTemplate] = useState<PaletteTemplate | null>(null);
  /** A manual base change leaves the template's fixed roles behind. */
  const changeBase = (hex: string) => {
    setBase(hex);
    setTemplate(null);
  };
  const applyTemplate = (t: PaletteTemplate) => {
    setTemplate(t);
    setBase(t.roles.primary);
    setKind(t.harmony);
    setName(slugName(t.name, "brand"));
  };

  const baseRgb = useMemo(() => parseColor(base)!, [base]);
  const harmonyColors = useMemo(() => harmony(baseRgb, kind), [baseRgb, kind]);
  const { tints, shades } = useMemo(() => tintsAndShades(baseRgb, 5), [baseRgb]);
  const scale = useMemo(() => colorScale(baseRgb, anchor, anchorStep === "auto" ? undefined : Number(anchorStep)), [baseRgb, anchor, anchorStep]);
  const hint = HARMONIES.find((h) => h.value === kind)!.hint;
  const stem = slugName(name, "brand");

  const harmonySw: NamedSwatch[] = harmonyColors.map((c, i) => ({ name: `${stem}-${kind}-${i + 1}`, hex: rgbToHex(c, false) }));
  const scaleSw = scaleSwatches(stem, scale);
  const roleSw: NamedSwatch[] = template ? PALETTE_ROLES.map((role) => ({ name: `${stem}-${role}`, hex: template.roles[role] })) : [];
  const chosen = scope === "scale" ? [...roleSw, ...scaleSw] : scope === "harmony" ? [...roleSw, ...harmonySw] : [...roleSw, ...scaleSw, ...harmonySw];

  const code =
    fmt === "css"
      ? toCssVars(chosen)
      : fmt === "tailwind4"
        ? toTailwindV4(chosen)
        : fmt === "tailwind3"
          ? scope === "harmony"
            ? `// tailwind.config.js → theme.extend.colors\n${toJson(harmonySw)}`
            : scaleToTailwindV3(stem, scale)
          : fmt === "scss"
            ? toScss(chosen)
            : toJson(chosen);
  const ext = fmt === "json" ? "json" : fmt === "scss" ? "scss" : fmt === "tailwind3" ? "js" : "css";

  return (
    <SplitTool
      wide
      title={msg("Base colour")}
      controls={
        <>
          <TemplatePicker
            title={msg("Brand palettes")}
            templates={PALETTE_TEMPLATES}
            selectedId={template?.id}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/9]"
            renderPreview={(t) => (
              <div className="flex h-full w-full" style={{ background: t.roles.surface }}>
                <div className="flex w-[58%] flex-col justify-between p-1.5">
                  <span className="text-[13px] font-extrabold leading-none" style={{ color: t.roles.ink }}>Aa</span>
                  <span className="h-2.5 w-[70%] rounded-full" style={{ background: t.roles.primary }} />
                </div>
                <div className="grid flex-1 grid-rows-3">
                  <span style={{ background: t.roles.primary }} />
                  <span style={{ background: t.roles.secondary }} />
                  <span style={{ background: t.roles.accent }} />
                </div>
              </div>
            )}
          />
          <DesignAiRow
            title={msg("AI palette")}
            hint={msg("Describe a brand or mood to pick the base colour and harmony.")}
            actions={[
              {
                ...paletteAction({ base, harmony: kind, name }, (r) => {
                  changeBase(r.base);
                  setKind(r.harmony);
                  setName(r.name);
                }),
                render: (r) => (
                  <AiSwatches
                    colors={[{ hex: r.base, name: "base" }, ...r.swatches]}
                    caption={
                      <>
                        <strong className="text-ink">{r.name}</strong> · {t("{harmony} harmony.", { harmony: t(HARMONIES.find((h) => h.value === r.harmony)?.label ?? "") })} {r.notes}
                      </>
                    }
                  />
                ),
              },
            ]}
          />
          <ColorField id="pal-base" label={msg("Base colour")} value={base} onChange={changeBase} />
          <button
            type="button"
            onClick={() => changeBase(rgbToHex(randomColor("vibrant"), false))}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold hover:bg-butter-soft"
          >
            <Shuffle size={13} />{" "}{t("Random base")}
          </button>
          <Field label={msg("Harmony")} htmlFor="pal-harmony" hint={hint}>
            <Select id="pal-harmony" value={kind} onChange={setKind} options={HARMONIES.map((h) => ({ value: h.value, label: h.label }))} />
          </Field>
          <Field label={msg("Palette name")} htmlFor="pal-name" hint={msg("Used for variable names, e.g. --brand-500.")}>
            <TextInput id="pal-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
          </Field>
          <Checkbox id="pal-anchor" label={msg("Keep my exact colour in the 50–950 scale")} checked={anchor} onChange={setAnchor} />
          {anchor && (
            <Field label={msg("Put my colour at step")} htmlFor="pal-step" hint={msg("Auto picks the step with the closest lightness.")}>
              <Select
                id="pal-step"
                value={anchorStep}
                onChange={setAnchorStep}
                options={[{ value: "auto", label: msg("Auto") }, ...SCALE_STEPS.map((s) => ({ value: String(s), label: String(s) }))]}
              />
            </Field>
          )}
          <p className="text-[11px] leading-relaxed text-ink-muted">{t("Click any swatch to make it the base colour. Hover a swatch to copy its HEX.")}</p>
        </>
      }
    >
      <Panel
        title={template ? t("{name} · roles + {harmony} harmony", { name: template.name, harmony: t(HARMONIES.find((h) => h.value === kind)!.label).toLowerCase() }) : t("{harmony} harmony", { harmony: t(HARMONIES.find((h) => h.value === kind)!.label) })}
        bodyClassName="p-2"
      >
        {template && (
          <div className="mb-1.5 flex gap-1.5" title={`${template.description} ${t("Ink on surface passes WCAG AA; the roles are included in every export.")}`}>
            {PALETTE_ROLES.map((role) => (
              <Swatch key={role} color={parseColor(template.roles[role])!} label={role} big />
            ))}
          </div>
        )}
        <div className="flex gap-1.5">
          {harmonyColors.map((c, i) => (
            <Swatch key={i} color={c} big={!template} onPick={() => changeBase(rgbToHex(c, false))} />
          ))}
        </div>
      </Panel>

      <Panel title={msg("50–950 scale")} bodyClassName="p-2">
        <div className="grid grid-cols-6 gap-1 sm:grid-cols-11">
          {scale.map((s) => (
            <Swatch key={s.step} color={s.color} label={`${s.step}${s.isBase ? " •" : ""}`} onPick={() => changeBase(s.hex)} />
          ))}
        </div>
      </Panel>

      <Panel title={msg("Tints and shades")} bodyClassName="p-2">
        <div className="grid grid-cols-6 gap-1 sm:grid-cols-11">
          {[...tints, baseRgb, ...shades].map((c, i) => (
            <Swatch key={i} color={c} label={i === 5 ? t("base") : undefined} onPick={() => changeBase(rgbToHex(c, false))} />
          ))}
        </div>
      </Panel>

      <Panel
        title={
          <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
            {(
              [
                ["css", "CSS"],
                ["tailwind4", "Tailwind v4"],
                ["tailwind3", "Tailwind v3"],
                ["scss", "SCSS"],
                ["json", "JSON"],
              ] as const
            ).map(([v, l]) => (
              <Chip key={v} active={fmt === v} onClick={() => setFmt(v)}>
                {l}
              </Chip>
            ))}
          </span>
        }
        bodyClassName="p-0"
        actions={
          <>
            <DownloadButton data={code} fileName={`${stem}-palette.${ext}`} />
            <CopyButton text={code} />
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3 border-b-2 border-ink/10 px-3 py-2">
          <SegmentedControl
            size="sm"
            value={scope}
            onChange={setScope}
            options={[
              { value: "all", label: msg("Scale + harmony") },
              { value: "scale", label: msg("Scale") },
              { value: "harmony", label: msg("Harmony") },
            ]}
          />
          <DownloadButton
            label={msg("PNG swatches")}
            fileName={`${stem}-palette.png`}
            data={() =>
              swatchPng([
                ...(template ? [{ title: `${template.name} roles`, colors: PALETTE_ROLES.map((role) => ({ hex: template.roles[role], label: role })) }] : []),
                { title: `${HARMONIES.find((h) => h.value === kind)!.label} harmony`, colors: harmonySw.map((s) => ({ hex: s.hex, label: "" })) },
                { title: `${stem} 50–950`, colors: scale.slice(0, 6).map((s) => ({ hex: s.hex, label: String(s.step) })) },
                { title: "", colors: scale.slice(6).map((s) => ({ hex: s.hex, label: String(s.step) })) },
              ])
            }
          />
        </div>
        <pre className={`kp-scroll ${template ? "max-h-[14dvh]" : "max-h-[24dvh]"} overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink`}>{code}</pre>
      </Panel>
    </SplitTool>
  );
}
