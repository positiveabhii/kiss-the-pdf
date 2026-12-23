"use client";

import Link from "@/i18n/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Field, Notice, TextArea } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { FANCY_PRESETS, FANCY_STYLES, unchangedLetters, type FancyGroup, type FancyStyle } from "./fancy-text";
import { FANCY_TEMPLATES, buildFancy } from "./fancy-templates";
import { TemplatePicker } from "../design/templates/ui";

const GROUPS: ("All" | FancyGroup)[] = ["All", "Bold & italic", "Script & gothic", "Sans & mono", "Enclosed", "Small & raised", "Lines", "Wide & flipped"];
const SAMPLE = "Your Name Here";

/** Unicode "font" styles for bios and posts, with an honest accessibility note. */
export default function FancyTextGenerator({ preset }: { preset?: string }) {
  const p = preset ? FANCY_PRESETS[preset] : undefined;
  const [text, setText] = useState(SAMPLE);
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All");
  const input = useDeferredValue(text);
  const source = input || SAMPLE;
  const [templateId, setTemplateId] = useState(FANCY_TEMPLATES[4].id);
  const tpl = FANCY_TEMPLATES.find((t) => t.id === templateId) ?? FANCY_TEMPLATES[0];
  const tplOut = buildFancy(tpl, source);

  const featured = useMemo(() => (p ? p.styles.map((id) => FANCY_STYLES.find((s) => s.id === id)!).filter(Boolean) : []), [p]);
  const rest = useMemo(
    () => FANCY_STYLES.filter((s) => !featured.includes(s) && (group === "All" || s.group === group)),
    [featured, group]
  );

  return (
    <Workbench className="grid gap-4 space-y-0 lg:h-[calc(100vh-190px)] lg:min-h-[520px] lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Panel title="Your text" actions={<CopyButton text={text} label="Copy plain" />}>
          <Field label="Text to convert" htmlFor="ft-text" hint={`${Array.from(text).length} characters`}>
            <TextArea id="ft-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={500} placeholder={SAMPLE} />
          </Field>
        </Panel>
        <Panel title={`Template · ${tpl.name}`} actions={<CopyButton text={tplOut} label="Copy" />}>
          <p className="break-words text-[22px] leading-snug text-ink" lang="und">
            {tplOut}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {tpl.description}
            {tpl.support !== "good" && " Some phones may not show every character."}
          </p>
        </Panel>
        <Notice tone="warning">
          These are Unicode look-alike characters, not real fonts. Screen readers may read them letter by letter or skip them, search (on Instagram, X, LinkedIn and Google) may not match them, and some devices show boxes. Keep them to a name or a short accent.
        </Notice>
        <p className="text-[11px] text-ink-muted">
          Need a real font for a logo, document or website? Browse the <Link className="font-bold text-violet underline" href="/free-fonts">free font library</Link>.
        </p>
      </div>

      <div className="kp-scroll flex min-h-0 flex-col gap-3 overflow-y-auto pr-1 max-lg:max-h-[80vh]">
        <div className="shrink-0 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <TemplatePicker
            title="Name & bio templates"
            templates={FANCY_TEMPLATES}
            selectedId={templateId}
            onSelect={(t) => setTemplateId(t.id)}
            previewClassName="h-14"
            maxHeight="min(300px, 36dvh)"
            columns="grid-cols-2 sm:grid-cols-3"
            renderPreview={(t) => (
              <span className="flex h-full w-full items-center justify-center overflow-hidden bg-cream px-2 text-center text-[15px] leading-tight text-ink" lang="und">
                <span className="line-clamp-2 break-words">{buildFancy(t, source)}</span>
              </span>
            )}
          />
        </div>
        {featured.length > 0 && (
          <section className="shrink-0 space-y-2">
            <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{p!.title}</h2>
            <ul className="space-y-2">
              {featured.map((s) => (
                <StyleRow key={s.id} s={s} source={source} highlight />
              ))}
            </ul>
          </section>
        )}
        <div className="flex shrink-0 flex-wrap gap-1.5" role="group" aria-label="Style group">
          {GROUPS.map((g) => (
            <Chip key={g} active={group === g} onClick={() => setGroup(g)}>
              {g}
            </Chip>
          ))}
        </div>
        <ul className="space-y-2" aria-label={featured.length ? "More styles" : "Styles"}>
          {rest.map((s) => (
            <StyleRow key={s.id} s={s} source={source} />
          ))}
        </ul>
      </div>
    </Workbench>
  );
}

function StyleRow({ s, source, highlight }: { s: FancyStyle; source: string; highlight?: boolean }) {
  const out = s.convert(source);
  const missing = unchangedLetters(s.id, source);
  return (
    <li className={cn("flex items-center gap-3 rounded-xl border-2 border-ink px-3 py-2 shadow-chunky-sm", highlight ? "bg-butter-soft" : "bg-white")}>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">
          {s.name}
          {s.support === "patchy" && <span className="rounded border border-ink/30 px-1 normal-case tracking-normal">may not show everywhere</span>}
        </p>
        <p className="mt-0.5 break-words text-[19px] leading-snug text-ink" lang="und">
          {out}
        </p>
        {missing.length > 0 && missing.length < 20 && (
          <p className="text-[10.5px] text-ink-muted">No {s.name.toLowerCase()} form for: {missing.join(" ")}</p>
        )}
      </div>
      <CopyButton text={out} label="Copy" />
    </li>
  );
}
