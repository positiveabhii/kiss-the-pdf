"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, Check, Lightbulb, Plus, Wand2 } from "lucide-react";
import { Checkbox, Field, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { checkResume, keywordMatch, type Issue } from "./checks";
import { EXAMPLES, type Example } from "./examples";
import { approxMetrics, BODY_FONTS, FONTS, type FaceMetrics, type FontKey } from "./fonts";
import { layoutResume } from "./layout";
import type { DateFormat, Density, Resume, Settings, SkillStyle } from "./model";
import { pageSvg, svgFonts } from "./render-svg";
import { ACCENTS, TEMPLATES, templateFor, type ResumeTemplate } from "./templates";

const label = "mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft";

// ---------------------------------------------------------------------------
// Design
// ---------------------------------------------------------------------------

export function DesignPanel({ resume, setSettings, pages, onFit, fitting, onTemplates }: { resume: Resume; setSettings: (p: Partial<Settings>) => void; pages: number; onFit: () => void; fitting: boolean; onTemplates: () => void }) {
  const st = resume.settings;
  const t = templateFor(st.template);
  return (
    <div className="space-y-5 p-4">
      <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="min-w-0 flex-1">
          <span className={label}>Template</span>
          <p className="truncate text-sm font-bold text-ink">
            {t.name} <span className="font-normal text-ink-muted">· {t.group}</span>
          </p>
          <p className="text-[11px] text-ink-muted">{t.ats ? "ATS-friendly: one column, real text, standard headings." : "Designed layout: best for email and print."}</p>
        </div>
        <button type="button" onClick={onTemplates} className="shrink-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
          Change
        </button>
      </div>

      <div>
        <span className={label}>Accent colour</span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Accent colour">
          {ACCENTS.map((c) => (
            <button key={c} type="button" onClick={() => setSettings({ accent: c })} aria-label={`Accent ${c}`} aria-pressed={st.accent.toLowerCase() === c} className={cn("h-6 w-6 rounded-full border-2 border-ink", st.accent.toLowerCase() === c && "ring-2 ring-ink ring-offset-2")} style={{ background: c }} />
          ))}
          <label className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full border-2 border-ink" style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} title="Custom colour">
            <span className="sr-only">Custom accent colour</span>
            <input type="color" value={st.accent} onChange={(e) => setSettings({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
          <span className="ml-1 font-mono text-[11px] text-ink-muted">{st.accent}</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Font" htmlFor="rd-font">
          <Select id="rd-font" value={st.font} onChange={(v) => setSettings({ font: v })} options={BODY_FONTS.map((f) => ({ value: f.slug, label: `${f.label} (${f.category})` }))} />
        </Field>
        <Field label="Heading font" htmlFor="rd-hfont">
          <Select id="rd-hfont" value={st.headingFont} onChange={(v) => setSettings({ headingFont: v })} options={[{ value: "", label: t.headingFont ? `Template (${FONTS.find((f) => f.slug === t.headingFont)?.label})` : "Same as text" }, ...FONTS.map((f) => ({ value: f.slug, label: f.label }))]} />
        </Field>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <SegmentedControl label="Page size" size="sm" value={st.pageSize} onChange={(v) => setSettings({ pageSize: v })} options={[{ value: "A4", label: "A4" }, { value: "Letter", label: "US Letter" }]} />
        <SegmentedControl<Density> label="Spacing" size="sm" value={st.density} onChange={(v) => setSettings({ density: v })} options={[{ value: "compact", label: "Compact" }, { value: "normal", label: "Normal" }, { value: "relaxed", label: "Relaxed" }]} />
      </div>

      <div>
        <label htmlFor="rd-scale" className={label}>
          Text size
        </label>
        <div className="flex items-center gap-3">
          <input id="rd-scale" type="range" min={0.85} max={1.15} step={0.01} value={st.fontScale} onChange={(e) => setSettings({ fontScale: Number(e.target.value) })} className="flex-1 accent-violet" />
          <span className="w-14 rounded-md border-2 border-ink bg-white py-0.5 text-center font-mono text-xs font-semibold text-ink">{Math.round(st.fontScale * 100)}%</span>
        </div>
      </div>

      <div className="rounded-xl border-2 border-ink bg-white p-3">
        <div className="flex flex-wrap items-end gap-3">
          <SegmentedControl<number> label="Target length" size="sm" value={st.targetPages} onChange={(v) => setSettings({ targetPages: v === 2 ? 2 : 1 })} options={[{ value: 1, label: "1 page" }, { value: 2, label: "2 pages" }]} />
          <button type="button" onClick={onFit} disabled={fitting || pages <= st.targetPages} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-1.5 text-xs font-bold text-white shadow-chunky-sm disabled:opacity-40">
            <Wand2 size={13} aria-hidden="true" /> Fit to {st.targetPages} {st.targetPages === 1 ? "page" : "pages"}
          </button>
        </div>
        <p className={cn("mt-2 text-[12px]", pages > st.targetPages ? "font-bold text-red-700" : "text-ink-muted")} role="status">
          {pages > st.targetPages ? `Now ${pages} pages: ${pages - st.targetPages} over your target. Fit tightens spacing and type size; cutting older or weaker bullets works best.` : `Fits on ${pages} ${pages === 1 ? "page" : "pages"}.`}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date format" htmlFor="rd-date">
          <Select<DateFormat>
            id="rd-date"
            value={st.dateFormat}
            onChange={(v) => setSettings({ dateFormat: v })}
            options={[
              { value: "mon-yyyy", label: "Apr 2024" },
              { value: "month-yyyy", label: "April 2024" },
              { value: "mm-yyyy", label: "04/2024" },
              { value: "yyyy", label: "2024 (years only)" },
            ]}
          />
        </Field>
        <Field label="Skills and languages" htmlFor="rd-skills">
          <Select<SkillStyle>
            id="rd-skills"
            value={st.skillStyle}
            onChange={(v) => setSettings({ skillStyle: v })}
            options={[
              { value: "auto", label: `Template default (${t.skills})` },
              { value: "inline", label: "Text list" },
              { value: "tags", label: "Tags" },
              { value: "bars", label: "Level bars (when a level is set)" },
            ]}
          />
        </Field>
      </div>
      {resume.contact.photo && (
        <div>
          <Checkbox id="rd-photo" label="Show my photo" checked={st.showPhoto} onChange={(v) => setSettings({ showPhoto: v })} />
          {t.photo === "none" && <p className="mt-1 text-[11px] text-ink-muted">This template has no photo spot. Header Band, Sidebar, Slate, Split, Monogram, First Job and Corporate (India) show one.</p>}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Templates and examples
// ---------------------------------------------------------------------------

const APPROX: Record<string, Record<FontKey, FaceMetrics>> = {};
function approxFaces(serif: boolean): Record<FontKey, FaceMetrics> {
  const k = serif ? "serif" : "sans";
  APPROX[k] ??= { r: approxMetrics(false, serif), b: approxMetrics(true, serif), h: approxMetrics(true, serif), fr: approxMetrics(false), fb: approxMetrics(true) };
  return APPROX[k];
}

function thumbnail(r: Resume, t: ResumeTemplate): string {
  const serif = FONTS.find((f) => f.slug === t.font)?.category === "serif";
  const rr: Resume = { ...r, settings: { ...r.settings, template: t.id, font: t.font, headingFont: "", accent: t.accent, density: "normal", fontScale: 1, skillStyle: "auto" } };
  const l = layoutResume(rr, approxFaces(serif));
  return pageSvg(l, 0, svgFonts(l, { serif }), { idPrefix: `th-${t.id}`, bold: true });
}

export function TemplatesPanel({ resume, onTemplate, onExample }: { resume: Resume; onTemplate: (t: ResumeTemplate) => void; onExample: (e: Example) => void }) {
  const content = useDeferredValue(resume);
  const { contact, sections } = content;
  const pageSize = content.settings.pageSize;
  const thumbs = useMemo(() => {
    const base: Resume = { ...content, contact, sections };
    const out = new Map<string, string>();
    for (const t of TEMPLATES) {
      try {
        out.set(t.id, thumbnail(base, t));
      } catch {
        out.set(t.id, "");
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- thumbnails depend on content and page size, not on the chosen template or colours
  }, [contact, sections, pageSize]);
  return (
    <div className="space-y-6 p-4">
      <TemplateGallery
        templates={TEMPLATES}
        selectedId={resume.settings.template}
        onSelect={onTemplate}
        title="Templates"
        columns="grid-cols-2 sm:grid-cols-3"
        previewClassName={pageSize === "Letter" ? "aspect-[1/1.294]" : "aspect-[1/1.414]"}
        renderPreview={(t) => (
          <div className="absolute inset-0 bg-white">
            <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: thumbs.get(t.id) ?? "" }} />
            {t.ats && <span className="absolute bottom-1 right-1 rounded-full border border-ink bg-mint px-1.5 text-[9px] font-bold uppercase tracking-wide text-ink">ATS</span>}
          </div>
        )}
      />
      <p className="-mt-3 text-[11px] text-ink-muted">Thumbnails show your own content. Choosing a template also sets its font and colour; change them afterwards in Design.</p>
      <section aria-labelledby="rm-examples">
        <h2 id="rm-examples" className="mb-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          Start from an example <span className="font-mono text-[11px] text-ink-muted">· {EXAMPLES.length}</span>
        </h2>
        <p className="mb-3 text-[11px] text-ink-muted">Complete resumes for fictional people, each in a template that suits it. Loading one opens it as a new resume; your current one stays in My resumes.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {EXAMPLES.map((ex) => (
            <li key={ex.id}>
              <button type="button" onClick={() => onExample(ex)} className={cn("w-full rounded-xl border-2 border-ink bg-white p-2.5 text-left shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter-soft", resume.origin === ex.id && "ring-2 ring-violet")}>
                <span className="block text-[13px] font-bold text-ink">{ex.role}</span>
                <span className="block truncate text-[11px] text-ink-soft">
                  {ex.name} · {ex.region}
                </span>
                <span className="mt-1 flex flex-wrap gap-1">
                  <span className="rounded-full bg-cream px-1.5 text-[10px] font-bold text-ink-soft">{ex.level}</span>
                  <span className="rounded-full bg-lilac-soft px-1.5 text-[10px] font-bold text-ink-soft">{templateFor(ex.template).name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

const ICON = { error: AlertCircle, warn: AlertTriangle, tip: Lightbulb } as const;
const TONE = { error: "bg-coral-soft", warn: "bg-butter-soft", tip: "bg-sky-soft" } as const;

export function ChecksPanel({ resume, pages, missing, onFocus, onAddSkill, onFit }: { resume: Resume; pages: number; missing: string[]; onFocus: (i: Issue) => void; onAddSkill: (s: string) => void; onFit: () => void }) {
  const r = useDeferredValue(resume);
  const report = useMemo(() => checkResume(r, { pages, missing }), [r, pages, missing]);
  const [jd, setJd] = useState("");
  const djd = useDeferredValue(jd);
  const match = useMemo(() => (djd.trim().length > 40 ? keywordMatch(r, djd) : []), [r, djd]);
  const found = match.filter((m) => m.found).length;
  const s = report.stats;
  const grade = report.score >= 85 ? "Strong" : report.score >= 65 ? "Good, with fixes to make" : "Needs work";
  return (
    <div className="space-y-5 p-4">
      <div className="flex items-center gap-4 rounded-xl border-2 border-ink bg-cream p-3">
        <div className="relative h-16 w-16 shrink-0" aria-hidden="true">
          <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="4" className="text-white" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray={`${(report.score / 100) * 97.4} 97.4`} strokeLinecap="round" className={report.score >= 85 ? "text-mint" : report.score >= 65 ? "text-butter" : "text-coral"} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold text-ink">{report.score}</span>
        </div>
        <div className="min-w-0">
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">Resume check</p>
          <p className="text-sm font-bold text-ink">
            {report.score}/100 · {grade}
          </p>
          <p className="text-[11px] text-ink-muted">Checked on this device: contact details, sections, bullet quality, dates, length and ATS safety.</p>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Words", s.words],
          ["Pages", pages],
          ["Bullets", s.bullets],
          ["With numbers", `${s.withNumbers}/${s.bullets}`],
          ["Words per bullet", s.avgBulletWords],
          ["Characters", s.characters],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border-2 border-ink bg-white px-1 py-1.5">
            <dt className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">{k}</dt>
            <dd className="font-mono text-sm font-bold text-ink">{typeof v === "number" ? v.toLocaleString() : v}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="rm-issues">
        <h3 id="rm-issues" className="mb-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          {report.issues.length ? `${report.issues.length} suggestion${report.issues.length > 1 ? "s" : ""}` : "No issues found"}
        </h3>
        {!report.issues.length && (
          <p className="flex items-center gap-2 rounded-lg border-2 border-ink bg-mint-soft p-2.5 text-xs text-ink">
            <Check size={14} aria-hidden="true" /> Contact details, sections, bullets, dates and length all look good.
          </p>
        )}
        <ul className="space-y-1.5">
          {report.issues.map((i) => {
            const Icon = ICON[i.level];
            return (
              <li key={i.id} className={cn("flex items-start gap-2 rounded-lg border-2 border-ink p-2.5 text-xs text-ink", TONE[i.level])}>
                <Icon size={14} className="mt-0.5 shrink-0" aria-label={i.level === "error" ? "Problem" : i.level === "warn" ? "Warning" : "Tip"} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{i.title}</p>
                  {i.detail && <p className="mt-0.5 leading-snug text-ink-soft">{i.detail}</p>}
                </div>
                {i.id === "over-target" ? (
                  <button type="button" onClick={onFit} className="shrink-0 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-butter-soft">
                    Fit
                  </button>
                ) : (
                  (i.sectionId || i.entryId) && (
                    <button type="button" onClick={() => onFocus(i)} className="shrink-0 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-butter-soft">
                      Show
                    </button>
                  )
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="rm-jd" className="space-y-2">
        <h3 id="rm-jd" className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          Match a job description
        </h3>
        <TextArea id="rm-jd-text" aria-labelledby="rm-jd" value={jd} onChange={(e) => setJd(e.target.value)} rows={4} placeholder="Paste a job description to see which of its key terms your resume mentions. Runs on this device." className="text-[13px]" />
        {match.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-ink" role="status">
              Your resume mentions {found} of the {match.length} most repeated terms ({Math.round((found / match.length) * 100)}%).
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {match.map((m) => (
                <li key={m.term}>
                  {m.found ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint-soft px-2 py-0.5 text-[11px] font-bold text-ink">
                      <Check size={11} aria-hidden="true" /> {m.term}
                    </span>
                  ) : (
                    <button type="button" onClick={() => onAddSkill(m.term)} title="Add to skills (only if you really have it)" className="inline-flex items-center gap-1 rounded-full border-2 border-dashed border-ink bg-white px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
                      <Plus size={11} aria-hidden="true" /> {m.term}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-ink-muted">Dashed terms are missing. Click one to add it to your skills, but only if you really have it; better still, show it in a bullet. For a smarter comparison use AI, Missing keywords.</p>
          </div>
        )}
      </section>
    </div>
  );
}
