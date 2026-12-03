"use client";

import { useMemo, useState } from "react";
import { Eraser, FileText } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Field, Select, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AiAssist } from "../ai-kit/AiAssist";
import { BIO_TARGETS, bioLength, generateBios, limitFor, type BioFields, type BioLayout } from "./bio-core";
import { LIMIT_BY_ID, type TextLimitId } from "./platforms";
import { bioAction } from "./profiles-ai";
import { HeaderButton, LimitMeter, OptionsBar, textareaClass } from "./posts-ui";
import { BIO_TEMPLATES, applyBioTemplate, previewBioTemplate } from "./bio-templates";
import { fillTemplateAction } from "./template-ai";
import { placeholdersIn } from "./template-core";
import { AppliedNote, TemplatePicker, TextCardPreview, useApplied } from "./template-ui";

const EMPTY: BioFields = { role: "", topics: "", audience: "", location: "", proof: "", cta: "" };

const SAMPLE: BioFields = {
  role: "Food photographer",
  topics: "street food, monsoon recipes",
  audience: "home cooks",
  location: "Mumbai",
  proof: "Shot for 40+ cafés",
  cta: "New recipe every Friday",
};

const FIELDS: { key: keyof BioFields; label: string; placeholder: string }[] = [
  { key: "role", label: "What you are", placeholder: "e.g. Product designer, Yoga teacher" },
  { key: "topics", label: "What you post about", placeholder: "e.g. UX tips, design systems" },
  { key: "audience", label: "Who it's for", placeholder: "e.g. early-stage founders" },
  { key: "location", label: "Where you are", placeholder: "e.g. Bengaluru" },
  { key: "proof", label: "Something that builds trust", placeholder: "e.g. 10 years at Acme, 50K readers" },
  { key: "cta", label: "Call to action", placeholder: "e.g. Free guide below, DM for collabs" },
];

/** Profile bio and headline generator with each platform's character limit. */
export default function BioGenerator({ platform }: { platform?: string }) {
  const [target, setTarget] = useState<TextLimitId>(BIO_TARGETS.includes(platform as TextLimitId) ? (platform as TextLimitId) : "instagram-bio");
  const [layout, setLayout] = useState<BioLayout>("lines");
  const [fields, setFields] = useState<BioFields>(EMPTY);
  const [bio, setBio] = useState("");

  const limit = limitFor(target);
  const label = LIMIT_BY_ID.get(target)?.label ?? "Bio";
  const ideas = useMemo(() => generateBios(fields, layout === "lines" && target === "linkedin-headline" ? "pipes" : layout), [fields, layout, target]);
  const set = (k: keyof BioFields, v: string) => setFields((p) => ({ ...p, [k]: v }));
  const filled = Object.values(fields).some((v) => v.trim());
  const { applied, setApplied, clear } = useApplied<string>();

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label="Platform" htmlFor="bio-target">
          <Select id="bio-target" value={target} onChange={setTarget} options={BIO_TARGETS.map((id) => ({ value: id, label: `${LIMIT_BY_ID.get(id)!.label} (${limitFor(id)})` }))} />
        </Field>
        <SegmentedControl
          label="Layout"
          size="sm"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "lines", label: "Lines" },
            { value: "pipes", label: "A | B" },
            { value: "dots", label: "A · B" },
            { value: "sentence", label: "Sentences" },
          ]}
        />
        <div className="ml-auto flex items-end gap-2 pb-0.5">
          <TemplatePicker
            title="Bio templates"
            templates={BIO_TEMPLATES}
            selectedId={applied?.id}
            previewClassName="aspect-[5/4]"
            renderPreview={(t) => <TextCardPreview text={previewBioTemplate(t, fields)} group={t.group} label={t.group} />}
            onSelect={(t) => {
              setApplied({ id: t.id, name: t.name, prev: bio });
              setBio(applyBioTemplate(t, fields));
            }}
          />
          <AiAssist
            title="AI bio writer"
            actions={[
              bioAction({ fields, current: bio, target: { label, limit }, apply: setBio }),
              fillTemplateAction({ text: bio, target: { label, limit, rule: "Keep it as short as the template; line breaks stay where they are." }, apply: setBio }),
            ]}
          />
        </div>
      </OptionsBar>
      {applied && <AppliedNote name={applied.name} left={placeholdersIn(bio).length} onUndo={() => (setBio(applied.prev), clear())} onDismiss={clear} />}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Panel
          title="About you"
          actions={
            <>
              <HeaderButton onClick={() => setFields(SAMPLE)}>
                <FileText size={13} aria-hidden="true" /> Sample
              </HeaderButton>
              <HeaderButton onClick={() => setFields(EMPTY)} disabled={!filled}>
                <Eraser size={13} aria-hidden="true" /> Clear
              </HeaderButton>
            </>
          }
          bodyClassName="grid content-start gap-3 sm:grid-cols-2"
        >
          {FIELDS.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`bio-${f.key}`}>
              <TextInput id={`bio-${f.key}`} value={fields[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
            </Field>
          ))}
          <p className="text-[11px] leading-snug text-ink-muted sm:col-span-2">Fill in what applies; empty fields are left out. Ideas update as you type.</p>
        </Panel>

        <div className="min-w-0 space-y-3">
          <Panel title={`Your ${label.toLowerCase()}`} actions={<CopyButton text={bio} />} bodyClassName="space-y-2 p-0">
            <label htmlFor="bio-text" className="sr-only">
              Your bio
            </label>
            <textarea id="bio-text" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Pick an idea below or write your own…" className={cn(textareaClass, "h-[132px]")} />
            <div className="border-t-2 border-ink/10 px-3 pb-3 pt-2">
              <LimitMeter count={bioLength(bio)} limit={limit} label={label} note={LIMIT_BY_ID.get(target)?.note ?? "Emoji and accented letters count as one character."} />
            </div>
          </Panel>
          <Panel title={`Ideas (${ideas.length})`} bodyClassName="p-0">
            <ul className="kp-scroll max-h-[clamp(160px,calc(100dvh-560px),420px)] divide-y-2 divide-ink/10 overflow-auto">
              {ideas.length ? (
                ideas.map((idea) => {
                  const n = bioLength(idea);
                  return (
                    <li key={idea} className="flex items-start gap-2 p-2.5">
                      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-[13px] leading-snug text-ink">{idea}</p>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <button type="button" onClick={() => setBio(idea)} className="rounded-md border-2 border-ink bg-butter px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
                          Use
                        </button>
                        <span className={cn("font-mono text-[10px]", n > limit ? "font-bold text-coral" : "text-ink-muted")}>
                          {n}/{limit}
                          {n > limit ? " over" : ""}
                        </span>
                      </div>
                    </li>
                  );
                })
              ) : (
                <li className="p-3 text-xs text-ink-muted">Fill in at least two fields, or press Sample, to see bio ideas.</li>
              )}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
