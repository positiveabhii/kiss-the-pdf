import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { ArrowDown, ArrowUp, Eye, EyeOff, FileText, FolderOpen, Plus, Share2, Trash2 } from "lucide-react-native";
import { checkResume, type Report } from "@web/features/tools/resume/checks";
import { EXAMPLES, EXAMPLE_BY_ID } from "@web/features/tools/resume/examples";
import { BODY_FONTS, FONTS } from "@web/features/tools/resume/fonts";
import { fitSettings, layoutResume, planFor } from "@web/features/tools/resume/layout";
import {
  ADDABLE_KINDS,
  blankResume,
  cloneResume,
  KIND_INFO,
  newEntry,
  newSection,
  normalizeResume,
  resumeToJson,
  type Contact,
  type Entry,
  type Resume,
  type Section as RSection,
  type SectionKind,
  type Settings,
} from "@web/features/tools/resume/model";
import { pdfFileName, renderPdf } from "@web/features/tools/resume/pdf";
import { ACCENTS, TEMPLATES, templateFor } from "@web/features/tools/resume/templates";
import { isoDate } from "@/kit/format";
import { errorMessage, pickDocuments, readText, shareFile, writeResult } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { Button, Card, Divider, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { isBundledResumeFont } from "./font-paths";
import { loadResumeFonts } from "./resume-fonts";
import { AccentPicker, Half, ImagePick, MonthInput, Pair, Section, store, useAutosave, useStatus } from "./ui";

/**
 * Resume Maker on the phone: the website's resume model, templates, layout
 * engine, checks and PDF writer (copied from kissthepdf-web), with a
 * phone-sized editor. Fonts come from the app bundle; only the fonts the
 * templates use are bundled, so the font list is shorter than the website's.
 */

const KEY = "kissthepdf.resume.current.v1";

const FONT_OPTIONS = BODY_FONTS.filter((f) => isBundledResumeFont(f.slug));
const HEADING_OPTIONS = FONTS.filter((f) => isBundledResumeFont(f.slug));
const HIDDEN_FONTS = FONTS.length - HEADING_OPTIONS.length;

/** A resume whose fonts are all in the app: unbundled choices fall back to the template's own font. */
function withBundledFonts(r: Resume): { resume: Resume; note: string | null } {
  const t = templateFor(r.settings.template);
  let font = r.settings.font;
  let heading = r.settings.headingFont;
  const changed: string[] = [];
  if (!isBundledResumeFont(font)) {
    changed.push(font);
    font = t.font;
  }
  if (heading && !isBundledResumeFont(heading)) {
    changed.push(heading);
    heading = "";
  }
  if (!changed.length) return { resume: r, note: null };
  const label = (slug: string) => FONTS.find((f) => f.slug === slug)?.label ?? slug;
  return {
    resume: { ...r, settings: { ...r.settings, font, headingFont: heading } },
    note: `${changed.map(label).join(" and ")} ${changed.length === 1 ? "isn't" : "aren't"} included in the app, so the template's ${label(t.font)} is used. The website has every font.`,
  };
}

function cleanBullets(r: Resume): Resume {
  return { ...r, sections: r.sections.map((s) => ({ ...s, items: s.items.map((e) => ({ ...e, bullets: e.bullets.map((b) => b.trim()).filter(Boolean) })) })) };
}

/* ------------------------------------------------------------ editors */

function ContactFields({ c, set, onError }: { c: Contact; set: (patch: Partial<Contact>) => void; onError: (m: string) => void }) {
  const field = (k: Exclude<keyof Contact, "photo">, label: string, opts: { placeholder?: string; keyboard?: "email-address" | "phone-pad" | "url"; noCaps?: boolean } = {}) => (
    <Field label={label}>
      <TextField value={c[k]} onChangeText={(v) => set({ [k]: v })} placeholder={opts.placeholder} keyboardType={opts.keyboard} autoCapitalize={opts.noCaps ? "none" : undefined} autoCorrect={opts.noCaps ? false : undefined} />
    </Field>
  );
  return (
    <View style={{ gap: 12 }}>
      {field("name", "Full name", { placeholder: "Ananya Iyer" })}
      {field("title", "Headline", { placeholder: "Data Analyst · SQL, Python, Power BI" })}
      <Pair>
        <Half>{field("email", "Email", { keyboard: "email-address", noCaps: true })}</Half>
        <Half>{field("phone", "Phone", { keyboard: "phone-pad" })}</Half>
      </Pair>
      {field("location", "Location", { placeholder: "City, Country" })}
      {field("linkedin", "LinkedIn", { keyboard: "url", noCaps: true, placeholder: "linkedin.com/in/you" })}
      {field("github", "GitHub", { keyboard: "url", noCaps: true })}
      {field("website", "Website / portfolio", { keyboard: "url", noCaps: true })}
      {field("other", "Other link", { noCaps: true })}
      <Field label="Photo (optional)" hint="Only some templates show a photo. Leave it out for US, UK, Canadian and Australian applications.">
        <ImagePick label="Photo" value={c.photo} onChange={(v) => set({ photo: v })} onError={onError} png={false} maxSide={600} />
      </Field>
    </View>
  );
}

function EntryFields({ s, e, setEntry }: { s: RSection; e: Entry; setEntry: (patch: Partial<Entry>) => void }) {
  const info = KIND_INFO[s.kind];
  const f = info.fields;
  const ph = info.placeholders ?? {};
  const [bulletText, setBulletText] = useState(e.bullets.join("\n"));
  const text = (k: "title" | "subtitle" | "location" | "meta" | "link", label: string | undefined) =>
    label ? (
      <Field key={k} label={label}>
        <TextField value={e[k]} placeholder={ph[k]} onChangeText={(v) => setEntry({ [k]: v })} autoCapitalize={k === "link" ? "none" : undefined} autoCorrect={k === "link" ? false : undefined} />
      </Field>
    ) : null;
  const lines = bulletText.split("\n").filter((b) => b.trim());
  return (
    <View style={{ gap: 10 }}>
      {text("title", f.title)}
      {text("subtitle", f.subtitle)}
      {text("location", f.location)}
      {text("meta", f.meta)}
      {text("link", f.link)}
      {f.dates ? (
        <>
          <Pair>
            <Half>
              <Field label="Start">
                <MonthInput value={e.start} onChange={(v) => setEntry({ start: v })} />
              </Field>
            </Half>
            <Half>
              <Field label="End">{e.current ? <T variant="small">Present</T> : <MonthInput value={e.end} onChange={(v) => setEntry({ end: v })} />}</Field>
            </Half>
          </Pair>
          <Toggle label={s.kind === "education" ? "Currently studying" : "Present"} checked={e.current} onChange={(v) => setEntry({ current: v })} />
          <T variant="small">Dates as YYYY-MM (2021-04) or just a year.</T>
        </>
      ) : null}
      {f.date ? (
        <Field label={f.date} hint="YYYY-MM or a year">
          <MonthInput value={e.end} onChange={(v) => setEntry({ end: v })} />
        </Field>
      ) : null}
      {f.level ? (
        <Segmented label={f.level} value={e.level} onChange={(v) => setEntry({ level: v })} options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: n === 0 ? "None" : String(n) }))} />
      ) : null}
      {f.bullets ? (
        <Field label={f.bullets} hint={`${lines.length} ${lines.length === 1 ? "point" : "points"}. Start with a verb and add a number. Wrap words in **double asterisks** for bold.`}>
          <TextField
            value={bulletText}
            multiline
            placeholder={ph.bullets}
            style={{ minHeight: 96 }}
            onChangeText={(v) => {
              setBulletText(v);
              setEntry({ bullets: v.split("\n").map((b) => b.replace(/^\s*[-•*·▪]\s+/, "").trimEnd()) });
            }}
          />
        </Field>
      ) : null}
    </View>
  );
}

/* --------------------------------------------------------------- main */

type Tab = "content" | "design" | "check";

export function ResumeMaker() {
  const c = useTheme();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("content");
  const [open, setOpen] = useState<Set<string>>(() => new Set(["contact"]));
  const [addKind, setAddKind] = useState<SectionKind>("projects");
  const [example, setExample] = useState(EXAMPLES[0].id);
  const [busy, setBusy] = useState<"" | "pdf" | "fit" | "check">("");
  const [err, setErr] = useState<string | null>(null);
  const [checked, setChecked] = useState<(Report & { pages: number; missing: string[]; of: Resume }) | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const status = useStatus();

  useEffect(() => {
    let live = true;
    store.get<unknown>(KEY).then((raw) => {
      if (!live) return;
      if (raw) {
        try {
          setResume(normalizeResume(raw));
        } catch {
          /* a damaged save just means starting fresh */
        }
      }
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, []);
  useAutosave(KEY, resume, resume !== null);

  const effective = useMemo(() => (resume ? withBundledFonts(cleanBullets(resume)) : null), [resume]);
  // Any edit makes the last check stale.
  const report = checked && checked.of === resume ? checked : null;

  if (!loaded) return <T variant="small">Loading…</T>;
  if (out)
    return (
      <View style={{ gap: 12 }}>
        <ResultPanel output={out} />
        <Button kind="secondary" title="Back to the resume" onPress={() => setOut(null)} />
      </View>
    );

  const importJson = async () => {
    setErr(null);
    try {
      const [f] = await pickDocuments({ types: ["application/json", "public.json", "text/plain"], multiple: false });
      if (!f) return;
      const next = normalizeResume(JSON.parse(await readText(f.uri)));
      setResume(next);
      status.say("Resume opened from the file.");
    } catch (e) {
      setErr(e instanceof SyntaxError ? "That file isn't valid JSON." : errorMessage(e));
    }
  };

  if (!resume || !effective)
    return (
      <View style={{ gap: 14 }}>
        <Card>
          <T variant="heading">Start a resume</T>
          <T variant="small">Everything stays on this phone. The PDF has real, selectable text that applicant tracking systems can read.</T>
          <Button icon={Plus} title="Start blank" onPress={() => setResume(blankResume())} />
        </Card>
        <Card>
          <Field label="Or start from an example" hint="Replace the example's details with your own.">
            <Select title="Examples" value={example} onChange={setExample} options={EXAMPLES.map((e) => ({ value: e.id, label: `${e.role} · ${e.level}` }))} />
          </Field>
          <Button kind="secondary" title="Use this example" onPress={() => setResume(cloneResume(EXAMPLE_BY_ID.get(example)!.build()))} />
        </Card>
        <Button kind="secondary" icon={FolderOpen} title="Open a resume file (.json)" onPress={importJson} />
        {err ? <Notice tone="error">{err}</Notice> : null}
      </View>
    );

  const r = effective.resume;
  const st = resume.settings;
  const tpl = templateFor(st.template);
  const toggle = (id: string) => setOpen((o) => (o.has(id) ? new Set([...o].filter((x) => x !== id)) : new Set([...o, id])));
  const update = (fn: (x: Resume) => Resume) => setResume((x) => (x ? fn(x) : x));
  const setSettings = (patch: Partial<Settings>) => update((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const setSection = (id: string, patch: Partial<RSection>) => update((x) => ({ ...x, sections: x.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const setEntry = (sid: string, eid: string, patch: Partial<Entry>) =>
    update((x) => ({ ...x, sections: x.sections.map((s) => (s.id === sid ? { ...s, items: s.items.map((e) => (e.id === eid ? { ...e, ...patch } : e)) } : s)) }));
  const moveSection = (i: number, d: number) =>
    update((x) => {
      const j = i + d;
      if (j < 0 || j >= x.sections.length) return x;
      const s = [...x.sections];
      [s[i], s[j]] = [s[j], s[i]];
      return { ...x, sections: s };
    });
  const moveEntry = (sid: string, i: number, d: number) =>
    update((x) => ({
      ...x,
      sections: x.sections.map((s) => {
        if (s.id !== sid) return s;
        const j = i + d;
        if (j < 0 || j >= s.items.length) return s;
        const items = [...s.items];
        [items[i], items[j]] = [items[j], items[i]];
        return { ...s, items };
      }),
    }));

  const runCheck = async () => {
    setBusy("check");
    setErr(null);
    try {
      const f = await loadResumeFonts(planFor(r));
      const l = layoutResume(r, f.faces);
      const rep = checkResume(r, { pages: l.pages.length, missing: l.missing, today: isoDate() });
      setChecked({ ...rep, pages: l.pages.length, missing: l.missing, of: resume });
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const fit = async () => {
    setBusy("fit");
    setErr(null);
    try {
      const f = await loadResumeFonts(planFor(r));
      const target = st.targetPages;
      const patch = fitSettings(r, f.faces, target);
      if (patch) {
        setSettings(patch);
        status.say(`Fitted to ${target} ${target === 1 ? "page" : "pages"}: ${patch.density} spacing, ${Math.round((patch.fontScale ?? 1) * 100)}% text.`);
      } else setErr(`Still over ${target} ${target === 1 ? "page" : "pages"} at the smallest readable size. Shorten or hide some content, or allow ${target === 1 ? "2 pages" : "more pages"}.`);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const makePdf = async () => {
    setBusy("pdf");
    setErr(null);
    try {
      const f = await loadResumeFonts(planFor(r));
      const l = layoutResume(r, f.faces);
      const bytes = await renderPdf(l, r, f.bytes);
      const over = l.pages.length > st.targetPages;
      const warn = [
        l.missing.length ? `Some characters aren't in the bundled fonts and show as "?": ${l.missing.slice(0, 12).join(" ")}.` : "",
        over ? `It runs to ${l.pages.length} pages, over your ${st.targetPages}-page target. Try "Fit to pages" on the Design tab.` : "",
        effective.note ?? "",
      ]
        .filter(Boolean)
        .join(" ");
      setOut(pdfResult(pdfFileName(r), bytes, `${tpl.name} template, ${l.pages.length} page${l.pages.length === 1 ? "" : "s"}.`, warn || undefined));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <Segmented value={tab} onChange={setTab} options={[{ value: "content", label: "Content" }, { value: "design", label: "Design" }, { value: "check", label: "Check" }]} />
      {status.msg ? <Notice tone="success">{status.msg}</Notice> : null}
      {effective.note ? <Notice tone="info">{effective.note}</Notice> : null}

      {tab === "content" ? (
        <>
          <Section title="Contact" open={open.has("contact")} onToggle={() => toggle("contact")}>
            <ContactFields c={resume.contact} set={(patch) => update((x) => ({ ...x, contact: { ...x.contact, ...patch } }))} onError={setErr} />
          </Section>
          {resume.sections.map((s, i) => {
            const info = KIND_INFO[s.kind];
            return (
              <Section
                key={s.id}
                title={`${s.title || info.label}${s.hidden ? " (hidden)" : ""}`}
                open={open.has(s.id)}
                onToggle={() => toggle(s.id)}
                aside={
                  <Row gap={0}>
                    <IconButton icon={ArrowUp} label={`Move ${s.title} up`} size={18} onPress={() => moveSection(i, -1)} />
                    <IconButton icon={ArrowDown} label={`Move ${s.title} down`} size={18} onPress={() => moveSection(i, 1)} />
                  </Row>
                }
              >
                <Field label="Section heading">
                  <TextField value={s.title} onChangeText={(v) => setSection(s.id, { title: v })} />
                </Field>
                {info.hint ? <T variant="small">{info.hint}</T> : null}
                {info.text ? (
                  <TextField value={s.text} onChangeText={(v) => setSection(s.id, { text: v })} multiline style={{ minHeight: 110 }} placeholder={info.hint} />
                ) : (
                  <>
                    {s.items.map((e, k) => (
                      <View key={e.id} style={{ gap: 10 }}>
                        <Divider />
                        <Row style={{ justifyContent: "space-between" }}>
                          <T variant="bodyBold" numberOfLines={1} style={{ flex: 1 }}>
                            {e.title || `${info.fields.title ?? "Entry"} ${k + 1}`}
                          </T>
                          <IconButton icon={ArrowUp} label="Move entry up" size={18} onPress={() => moveEntry(s.id, k, -1)} />
                          <IconButton icon={ArrowDown} label="Move entry down" size={18} onPress={() => moveEntry(s.id, k, 1)} />
                          <IconButton icon={Trash2} label="Remove entry" size={18} color={c.danger} onPress={() => setSection(s.id, { items: s.items.filter((x) => x.id !== e.id) })} />
                        </Row>
                        <EntryFields s={s} e={e} setEntry={(patch) => setEntry(s.id, e.id, patch)} />
                      </View>
                    ))}
                    <Button small kind="secondary" icon={Plus} title={info.addLabel ?? "Add entry"} onPress={() => setSection(s.id, { items: [...s.items, newEntry()] })} />
                  </>
                )}
                <Row wrap>
                  <Button small kind="ghost" icon={s.hidden ? Eye : EyeOff} title={s.hidden ? "Show on resume" : "Hide from resume"} onPress={() => setSection(s.id, { hidden: !s.hidden })} />
                  <Button small kind="ghost" icon={Trash2} title="Delete section" onPress={() => update((x) => ({ ...x, sections: x.sections.filter((y) => y.id !== s.id) }))} />
                </Row>
              </Section>
            );
          })}
          <Card>
            <Field label="Add a section">
              <Select title="Section type" value={addKind} onChange={setAddKind} options={ADDABLE_KINDS.map((k) => ({ value: k, label: KIND_INFO[k].label }))} />
            </Field>
            <Button
              small
              kind="secondary"
              icon={Plus}
              title="Add section"
              onPress={() => {
                const s = newSection(addKind, KIND_INFO[addKind].text ? {} : { items: [newEntry()] });
                update((x) => ({ ...x, sections: [...x.sections, s] }));
                setOpen((o) => new Set([...o, s.id]));
              }}
            />
          </Card>
        </>
      ) : null}

      {tab === "design" ? (
        <Card>
          <Field label="Template" hint={tpl.description}>
            <Select
              title="Resume templates"
              value={tpl.id}
              onChange={(id) => {
                const t = templateFor(id);
                setSettings({ template: t.id, font: t.font, headingFont: "", accent: t.accent });
                status.say(`${t.name} template applied.${t.ats ? " It is safe for applicant tracking systems." : ""}`);
              }}
              options={TEMPLATES.map((t) => ({ value: t.id, label: `${t.name} · ${t.group}${t.ats ? " · ATS" : ""}` }))}
            />
          </Field>
          <Field label="Accent colour">
            <AccentPicker colors={[...new Set([tpl.accent, ...ACCENTS])]} value={st.accent} onChange={(v) => setSettings({ accent: v })} />
          </Field>
          <Field label="Body font" hint={HIDDEN_FONTS ? `${HIDDEN_FONTS} more fonts are on the website; the app includes the ones its templates use.` : undefined}>
            <Select title="Body font" value={r.settings.font} onChange={(v) => setSettings({ font: v })} options={FONT_OPTIONS.map((f) => ({ value: f.slug, label: `${f.label} (${f.category})` }))} />
          </Field>
          <Field label="Heading font">
            <Select title="Heading font" value={r.settings.headingFont} onChange={(v) => setSettings({ headingFont: v })} options={[{ value: "", label: "Template's choice" }, ...HEADING_OPTIONS.map((f) => ({ value: f.slug, label: f.label }))]} />
          </Field>
          <Segmented label="Paper" value={st.pageSize} onChange={(v) => setSettings({ pageSize: v })} options={[{ value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }]} />
          <Segmented label="Spacing" value={st.density} onChange={(v) => setSettings({ density: v })} options={[{ value: "compact", label: "Compact" }, { value: "normal", label: "Normal" }, { value: "relaxed", label: "Relaxed" }]} />
          <Segmented
            label="Text size"
            value={Math.round(st.fontScale * 100)}
            onChange={(v) => setSettings({ fontScale: v / 100 })}
            options={[...new Set([85, 91, 100, 106, 115, Math.round(st.fontScale * 100)])].sort((a, b) => a - b).map((v) => ({ value: v, label: `${v}%` }))}
          />
          <Segmented label="Page target" value={st.targetPages} onChange={(v) => setSettings({ targetPages: v })} options={[{ value: 1, label: "1 page" }, { value: 2, label: "2 pages" }]} />
          <Button small kind="secondary" busy={busy === "fit"} title={`Fit to ${st.targetPages} ${st.targetPages === 1 ? "page" : "pages"}`} onPress={fit} />
          <Field label="Date format">
            <Select
              title="Date format"
              value={st.dateFormat}
              onChange={(v) => setSettings({ dateFormat: v })}
              options={[
                { value: "mon-yyyy", label: "Apr 2021" },
                { value: "month-yyyy", label: "April 2021" },
                { value: "mm-yyyy", label: "04/2021" },
                { value: "yyyy", label: "2021" },
              ]}
            />
          </Field>
          <Field label="Skills">
            <Select
              title="Skills style"
              value={st.skillStyle}
              onChange={(v) => setSettings({ skillStyle: v })}
              options={[
                { value: "auto", label: "Template's choice" },
                { value: "inline", label: "Inline list" },
                { value: "tags", label: "Tags" },
                { value: "bars", label: "Level bars" },
              ]}
            />
          </Field>
          {tpl.photo !== "none" ? <Toggle label="Show photo" checked={st.showPhoto} onChange={(v) => setSettings({ showPhoto: v })} /> : <T variant="small">This template doesn&apos;t show a photo.</T>}
        </Card>
      ) : null}

      {tab === "check" ? (
        <Card>
          <T variant="small">Checks the resume offline for missing contact details, weak or long bullets, missing numbers, date mistakes and length.</T>
          <Button small kind="secondary" busy={busy === "check"} title={report ? "Check again" : "Check my resume"} onPress={runCheck} />
          {report ? (
            <View style={{ gap: 10 }}>
              <T variant="heading">
                Score {report.score}/100 · {report.pages} page{report.pages === 1 ? "" : "s"}
              </T>
              <T variant="small">
                {report.stats.words} words, {report.stats.bullets} bullet points, {report.stats.withNumbers} with numbers.
              </T>
              {report.issues.length === 0 ? <Notice tone="success">No problems found.</Notice> : null}
              {report.issues.map((iss) => (
                <Notice key={iss.id} tone={iss.level === "error" ? "error" : iss.level === "warn" ? "warning" : "info"} title={iss.title}>
                  {iss.detail ?? ""}
                </Notice>
              ))}
            </View>
          ) : null}
        </Card>
      ) : null}

      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button icon={FileText} title="Make PDF" busy={busy === "pdf"} disabled={!!busy} onPress={makePdf} />
      <Row wrap>
        <Button
          small
          kind="secondary"
          icon={Share2}
          title="Export data (.json)"
          onPress={async () => {
            try {
              await shareFile(writeResult(pdfFileName(r, "json"), resumeToJson(resume), "application/json"));
            } catch (e) {
              setErr(errorMessage(e));
            }
          }}
        />
        <Button small kind="secondary" icon={FolderOpen} title="Open .json" onPress={importJson} />
        <Button
          small
          kind="ghost"
          title="Start over"
          onPress={() => {
            setResume(null);
            void store.remove(KEY);
          }}
        />
      </Row>
      <T variant="small">Your resume is saved on this phone as you type. The .json file opens in the website&apos;s Resume Maker too.</T>
    </View>
  );
}
