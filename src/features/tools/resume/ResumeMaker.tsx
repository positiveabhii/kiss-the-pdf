"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Check, ChevronDown, CopyPlus, Download, FilePlus2, FileText, FolderOpen, Loader2, Printer, RotateCcw, Trash2, Undo2, Upload, X } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { Chip, downloadFile } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { cn } from "@/lib/utils";
import { Editor } from "./Editor";
import { EXAMPLE_BY_ID, EXAMPLES, type Example } from "./examples";
import { resumeToDocxBlob, resumeToText } from "./export-docs";
import { faceFamily, fontUrl, type FontKey } from "./fonts";
import { loadFonts, planKey, type LoadedFonts } from "./font-load";
import { fitSettings, layoutResume, planFor, type Layout } from "./layout";
import { blankResume, cloneResume, normalizeResume, resumeToJson, uid, type Resume, type Settings } from "./model";
import { ChecksPanel, DesignPanel, TemplatesPanel } from "./panels";
import { pdfFileName, renderPdf } from "./pdf";
import { pageSvg, svgFonts } from "./render-svg";
import { applyTailorChange, bulletsAction, coverLetterAction, keywordsAction, summaryAction, tailorAction, translateAction, withBullets, withSkills, withSummary, type BulletChange, type Keywords, type Tailoring } from "./resume-ai";
import { loadStore, remove, upsert, writeStore, type Store } from "./storage";
import { templateFor, type ResumeTemplate } from "./templates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Panel = "content" | "design" | "templates" | "check";
const PANELS: { id: Panel; label: string }[] = [
  { id: "content", label: msg("Content") },
  { id: "design", label: msg("Design") },
  { id: "templates", label: msg("Templates") },
  { id: "check", label: msg("Check") },
];

const btn =
  "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0";

function fromExample(id: string, template?: string): Resume {
  const ex = EXAMPLE_BY_ID.get(id) ?? EXAMPLES[0];
  const r = ex.build();
  const t = template ? templateFor(template) : null;
  return t && t.id === template ? { ...r, settings: { ...r.settings, template: t.id, font: t.font, headingFont: "", accent: t.accent } } : r;
}

type Init = { store: Store; id: string; resume: Resume; welcome: boolean };

function initial(example?: string, template?: string): Init {
  const store = loadStore();
  if (example && EXAMPLE_BY_ID.has(example)) {
    const existing = store.items.find((i) => i.data.origin === example);
    if (existing) return { store, id: existing.id, resume: existing.data, welcome: true };
    return { store, id: uid("r"), resume: fromExample(example, template), welcome: true };
  }
  const cur = store.items.find((i) => i.id === store.current);
  if (cur) return { store, id: cur.id, resume: cur.data, welcome: false };
  return { store, id: uid("r"), resume: fromExample(template?.startsWith("fresher") || template?.startsWith("india") ? "fresher" : "software-engineer", template), welcome: true };
}

const IMPORTANCE = { high: msg("high"), medium: msg("medium"), low: msg("low") };

/** Small "Apply" button for one suggestion inside the AI panel. */
function ApplyOne({ onApply, label = msg("Apply") }: { onApply: () => void; label?: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={done}
      onClick={() => {
        onApply();
        setDone(true);
      }}
      className="inline-flex shrink-0 items-center gap-1 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft disabled:bg-mint-soft"
    >
      {done ? (
        <>
          <Check size={11} aria-hidden="true" /> {t("Applied")}
        </>
      ) : (
        t(label)
      )}
    </button>
  );
}

function MenuItem({ label, hint, onClick, disabled }: { label: string; hint: string; onClick: () => void; disabled?: boolean }) {
  const t = useT();
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex w-full flex-col rounded-lg px-2 py-1.5 text-left hover:bg-butter-soft disabled:opacity-50">
      <span className="text-[13px] font-bold text-ink">{t(label)}</span>
      <span className="text-[11px] text-ink-muted">{t(hint)}</span>
    </button>
  );
}

function PageView({ svg, index, total, over, label }: { svg: string; index: number; total: number; over: boolean; label: string }) {
  const t = useT();
  return (
    <figure className="relative">
      <div className={cn("overflow-hidden border-2 bg-white shadow-chunky-sm", over ? "border-coral" : "border-ink")} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[10.5px] font-bold text-ink-soft">
        <span>
          {t("{name} · page {page} of {total}", { name: label, page: index + 1, total })}
        </span>
        {over && <span className="rounded-full border-2 border-ink bg-coral-soft px-2 py-px text-ink">{t("Past your page target")}</span>}
      </figcaption>
    </figure>
  );
}

type State = { resume: Resume; history: { r: Resume; label: string }[] };
type Action = { type: "update"; fn: (r: Resume) => Resume } | { type: "commit"; fn: (r: Resume) => Resume; label: string } | { type: "undo" } | { type: "load"; resume: Resume };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "update":
      return { ...s, resume: a.fn(s.resume) };
    case "commit": {
      const next = a.fn(s.resume);
      return next === s.resume ? s : { resume: next, history: [...s.history.slice(-29), { r: s.resume, label: a.label }] };
    }
    case "undo": {
      const last = s.history[s.history.length - 1];
      return last ? { resume: last.r, history: s.history.slice(0, -1) } : s;
    }
    case "load":
      return { resume: a.resume, history: [] };
  }
}

export default function ResumeMaker({ example, template, panel }: { example?: string; template?: string; panel?: string }) {
  const t = useT();
  const [init] = useState<Init>(() => initial(example, template));
  const [{ resume, history }, dispatch] = useReducer(reducer, { resume: init.resume, history: [] });
  const [docId, setDocId] = useState(init.id);
  const [store, setStore] = useState<Store>(init.store);
  const [welcome, setWelcome] = useState(init.welcome);
  const [tab, setTab] = useState<Panel>(PANELS.some((p) => p.id === panel) ? (panel as Panel) : "content");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [status, setStatus] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"" | "pdf" | "docx" | "print" | "fit">("");
  const [menu, setMenu] = useState<"" | "resumes" | "export">("");
  const [fonts, setFonts] = useState<LoadedFonts | null>(null);
  const [fontError, setFontError] = useState("");
  const [focus, setFocus] = useState<{ sectionId?: string; entryId?: string; nonce: number } | undefined>();
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const storeRef = useRef(store);
  const importRef = useRef<HTMLInputElement>(null);

  const say = useCallback((m: string) => {
    setStatus(m);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(""), 3500);
  }, []);
  useEffect(() => () => clearTimeout(statusTimer.current), []);

  /** Typing: no undo step (the browser's own undo works inside fields). */
  const update = useCallback((fn: (r: Resume) => Resume) => dispatch({ type: "update", fn }), []);
  /** Structural and AI changes: undoable. */
  const commit = useCallback((fn: (r: Resume) => Resume, label: string) => dispatch({ type: "commit", fn, label }), []);
  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    dispatch({ type: "undo" });
    say(t("Undid: {label}.", { label: t(last.label) }));
  };
  const setSettings = useCallback((p: Partial<Settings>) => dispatch({ type: "update", fn: (r) => ({ ...r, settings: { ...r.settings, ...p } }) }), []);

  // Autosave (this browser only).
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = upsert(storeRef.current, docId, resume);
      storeRef.current = next;
      setSaveError(writeStore(next));
      setStore(next);
    }, 450);
    return () => clearTimeout(timer);
  }, [resume, docId]);

  // Fonts for the current settings (kept from the previous choice until the new ones arrive).
  const plan = planFor(resume);
  const pk = planKey(plan);
  useEffect(() => {
    let alive = true;
    loadFonts(plan).then(
      (f) => {
        if (!alive) return;
        setFonts(f);
        setFontError("");
      },
      (e) => alive && setFontError(e instanceof Error ? e.message : msg("Couldn't load the fonts."))
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the set of font files changes (pk), not on every edit
  }, [pk]);

  const deferred = useDeferredValue(resume);
  const layout: Layout | null = useMemo(() => {
    if (!fonts) return null;
    const r = fonts.key === planKey(planFor(deferred)) ? deferred : { ...deferred, settings: { ...deferred.settings, font: fonts.plan.r.slug, headingFont: fonts.plan.h.slug } };
    return layoutResume(r, fonts.faces);
  }, [deferred, fonts]);
  const pages = layout?.pages.length ?? 1;
  const svgs = useMemo(() => (layout ? layout.pages.map((_, i) => pageSvg(layout, i, svgFonts(layout), { idPrefix: `pv${i}`, label: t("Resume preview, page {page}", { page: i + 1 }) })) : []), [layout, t]);
  const missing = useMemo(() => layout?.missing ?? [], [layout]);

  // --- Documents ------------------------------------------------------------
  function openDoc(id: string, r: Resume, note?: string) {
    // Save the one we're leaving right away.
    const saved = upsert(storeRef.current, docId, resume);
    const next = { ...saved, current: id };
    storeRef.current = next;
    setSaveError(writeStore(next));
    setStore(next);
    setDocId(id);
    dispatch({ type: "load", resume: r });
    setMenu("");
    if (note) say(note);
  }
  const newBlank = () => {
    openDoc(uid("r"), blankResume({ ...resume.settings }), t("Started a blank resume. Your previous one is in My resumes."));
    setWelcome(false);
    setTab("content");
  };
  const loadExample = (ex: Example) => {
    openDoc(uid("r"), ex.build(), t("Loaded the {role} example as a new resume.", { role: ex.role }));
    setWelcome(true);
  };
  const duplicate = () => openDoc(uid("r"), { ...cloneResume(resume), origin: undefined }, t("Made a copy. You're now editing the copy."));
  const deleteDoc = (id: string) => {
    const next = remove(storeRef.current, id);
    storeRef.current = next;
    setSaveError(writeStore(next));
    setStore(next);
    if (id === docId) {
      const other = next.items[0];
      if (other) {
        setDocId(other.id);
        dispatch({ type: "load", resume: other.data });
      } else {
        const fresh = blankResume();
        const nid = uid("r");
        setDocId(nid);
        dispatch({ type: "load", resume: fresh });
      }
    }
    say(t("Deleted from this browser."));
  };
  const applyTemplate = (tpl: ResumeTemplate) => {
    commit((r) => ({ ...r, settings: { ...r.settings, template: tpl.id, font: tpl.font, headingFont: "", accent: tpl.accent } }), t("Template {name}", { name: tpl.name }));
    say(t("{name} template applied.", { name: tpl.name }));
  };

  // --- Export -----------------------------------------------------------------
  async function exactLayout(r: Resume) {
    const f = await loadFonts(planFor(r));
    return { f, l: layoutResume(r, f.faces) };
  }
  async function downloadPdf() {
    setBusy("pdf");
    try {
      const r = resume;
      const { f, l } = await exactLayout(r);
      const bytes = await renderPdf(l, r, f.bytes);
      downloadFile(bytes, pdfFileName(r), "application/pdf");
      say(t(l.pages.length === 1 ? msg("PDF saved: {count} page, real selectable text.") : msg("PDF saved: {count} pages, real selectable text."), { count: l.pages.length }));
    } catch (e) {
      say(t(e instanceof Error ? e.message : msg("Couldn't make the PDF.")));
    } finally {
      setBusy("");
    }
  }
  async function downloadDocx() {
    setBusy("docx");
    setMenu("");
    try {
      const r = resume;
      downloadFile(await resumeToDocxBlob(r), pdfFileName(r, "docx"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      say(t("Word file saved. It uses a single-column layout that every ATS reads."));
    } catch (e) {
      say(t(e instanceof Error ? e.message : msg("Couldn't make the Word file.")));
    } finally {
      setBusy("");
    }
  }
  function downloadTxt() {
    downloadFile(resumeToText(resume), pdfFileName(resume, "txt"));
    setMenu("");
  }
  function downloadJson() {
    downloadFile(resumeToJson(resume), pdfFileName(resume, "json"), "application/json");
    setMenu("");
  }
  async function copyText() {
    setMenu("");
    try {
      await navigator.clipboard.writeText(resumeToText(resume));
      say(t("Plain text copied. Paste it into job-portal forms."));
    } catch {
      say(t("Your browser blocked the clipboard. Use Download text instead."));
    }
  }
  async function print() {
    setBusy("print");
    setMenu("");
    try {
      const r = resume;
      const { l } = await exactLayout(r);
      const css = (Object.keys(l.plan) as FontKey[]).map((k) => `@font-face{font-family:'${faceFamily(l.plan[k].slug, l.plan[k].weight)}';src:url('${new URL(fontUrl(l.plan[k].slug, l.plan[k].weight), location.href).href}')}`).join("");
      const frame = document.createElement("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
      document.body.appendChild(frame);
      const fd = frame.contentDocument!;
      const size = r.settings.pageSize === "Letter" ? "letter" : "A4";
      const [w, h] = r.settings.pageSize === "Letter" ? ["8.5in", "11in"] : ["210mm", "297mm"];
      fd.open();
      fd.write(
        `<!doctype html><html><head><title>${pdfFileName(r).replace(/[<&]/g, "")}</title><style>${css}@page{size:${size};margin:0}html,body{margin:0;padding:0}.p{width:${w};height:${h};overflow:hidden;break-after:page;page-break-after:always}.p:last-child{break-after:auto;page-break-after:auto}.p svg{width:100%;height:100%}</style></head><body>${l.pages.map((_, i) => `<div class="p">${pageSvg(l, i, svgFonts(l), { idPrefix: `pr${i}` })}</div>`).join("")}</body></html>`
      );
      fd.close();
      await fd.fonts.ready;
      await Promise.all([...fd.fonts].map((f) => f.load().catch(() => undefined)));
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
      setTimeout(() => frame.remove(), 60_000);
    } catch (e) {
      say(t(e instanceof Error ? e.message : msg("Couldn't prepare the print view.")));
    } finally {
      setBusy("");
    }
  }
  async function importJson(file: File) {
    try {
      const r = normalizeResume(JSON.parse(await file.text()));
      openDoc(uid("r"), r, t("Opened {name} as a new resume.", { name: file.name }));
      setWelcome(false);
    } catch (e) {
      say(t(e instanceof SyntaxError ? msg("That file isn't valid JSON.") : e instanceof Error ? e.message : msg("Couldn't open that file.")));
    }
  }
  async function fit() {
    if (!fonts) return;
    setBusy("fit");
    try {
      const f = await loadFonts(planFor(resume));
      const target = resume.settings.targetPages;
      const patch = fitSettings(resume, f.faces, target);
      if (patch) {
        commit((r) => ({ ...r, settings: { ...r.settings, ...patch } }), msg("Fit to page"));
        say(t(target === 1 ? msg("Fitted to {count} page: {density} spacing, {scale}% text.") : msg("Fitted to {count} pages: {density} spacing, {scale}% text."), { count: target, density: String(patch.density), scale: Math.round((patch.fontScale ?? 1) * 100) }));
      } else say(t(target === 1 ? msg("Still over 1 page at the smallest readable size. Shorten or hide some content, or allow 2 pages.") : msg("Still over {count} pages at the smallest readable size. Shorten or hide some content, or allow more pages."), { count: target }));
    } finally {
      setBusy("");
    }
  }

  // --- AI ---------------------------------------------------------------------
  const aiActions = useMemo(() => {
    const get = () => resume;
    const set = (next: Resume, label: string) => commit(() => next, label);
    const bulletList = (bs: string[]) => (
      <ul className="ml-4 list-disc space-y-0.5 text-[12.5px] text-ink">
        {bs.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    );
    return [
      { ...summaryAction(get, set), render: (r: { summary: string }) => <p className="text-[13px] leading-relaxed text-ink">{r.summary}</p> },
      {
        ...bulletsAction(get, set, t),
        render: (changes: BulletChange[]) =>
          changes.length ? (
            <div className="space-y-3">
              {changes.map((c) => (
                <div key={c.id} className="rounded-lg border-2 border-ink/20 p-2">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-[12px] font-bold text-ink">{c.label}</p>
                    <ApplyOne onApply={() => commit((r) => withBullets(r, c.id, c.after), msg("AI bullets"))} />
                  </div>
                  {bulletList(c.after)}
                </div>
              ))}
              <p className="text-[11px] text-ink-muted">{t("Text in [brackets] marks a number for you to fill in. Undo restores your original bullets.")}</p>
            </div>
          ) : (
            <p className="text-sm text-ink-soft">{t("No changes came back. Try again with a focus such as “add numbers”.")}</p>
          ),
      },
      {
        ...tailorAction(get, set),
        render: (tl: Tailoring) => (
          <div className="space-y-3 text-[12.5px] text-ink">
            {tl.summary && (
              <div className="rounded-lg border-2 border-ink/20 p-2">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="font-bold">{t("Summary")}</p>
                  <ApplyOne onApply={() => commit((r) => withSummary(r, tl.summary), msg("Tailored summary"))} />
                </div>
                <p className="leading-relaxed">{tl.summary}</p>
              </div>
            )}
            {tl.changes.map((c) => (
              <div key={c.id} className="rounded-lg border-2 border-ink/20 p-2">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate font-bold">{c.label}</p>
                  <ApplyOne label={c.index >= 0 ? msg("Replace") : msg("Add")} onApply={() => commit((r) => applyTailorChange(r, c), msg("Tailored bullet"))} />
                </div>
                {c.before && <p className="text-ink-muted line-through decoration-ink/30">{c.before}</p>}
                <p>{c.after}</p>
                {c.reason && <p className="mt-0.5 text-[11px] text-ink-muted">{t("Why: {reason}", { reason: c.reason })}</p>}
              </div>
            ))}
            {tl.skills.length > 0 && (
              <div className="rounded-lg border-2 border-ink/20 p-2">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="font-bold">{t("Skills to add")}</p>
                  <ApplyOne label={msg("Add all")} onApply={() => commit((r) => withSkills(r, tl.skills), msg("Added skills"))} />
                </div>
                <p>{tl.skills.join(", ")}</p>
              </div>
            )}
            {tl.note && <p className="text-[11px] text-ink-muted">{tl.note}</p>}
          </div>
        ),
      },
      {
        ...keywordsAction(get, set, t),
        render: (k: Keywords) => (
          <div className="space-y-3 text-[12.5px] text-ink">
            {k.missing.length ? (
              <ul className="space-y-1.5">
                {k.missing.map((m) => (
                  <li key={m.keyword} className="flex items-start gap-2">
                    <span className={cn("mt-0.5 shrink-0 rounded-full border border-ink px-1.5 text-[10px] font-bold uppercase", m.importance === "high" ? "bg-coral-soft" : m.importance === "medium" ? "bg-butter-soft" : "bg-white")}>{t(IMPORTANCE[m.importance])}</span>
                    <span className="min-w-0 flex-1">
                      <span className="font-bold">{m.keyword}</span>
                      {m.suggestion && <span className="block text-[11px] text-ink-muted">{m.suggestion}</span>}
                    </span>
                    <ApplyOne label={msg("Add")} onApply={() => commit((r) => withSkills(r, [m.keyword]), msg("Added keyword"))} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("Nothing important is missing.")}</p>
            )}
            {k.matched.length > 0 && <p className="text-[11px] text-ink-muted">{t("Already covered: {terms}", { terms: k.matched.join(", ") })}</p>}
            <p className="text-[11px] text-ink-muted">{t("Add only skills you really have; interviewers will ask about them.")}</p>
          </div>
        ),
      },
      coverLetterAction(get),
      {
        ...translateAction(get, set),
        render: (r: Resume) => (
          <div className="space-y-1 text-[12.5px] text-ink">
            <p className="font-bold">{r.contact.title}</p>
            <p className="text-ink-soft">{r.sections.map((s) => s.title).join(" · ")}</p>
            <p className="text-[11px] text-ink-muted">{t("The PDF fonts cover Latin, Greek and Cyrillic. For Hindi and other Indian scripts, Arabic or Chinese, use Word export.")}</p>
          </div>
        ),
      },
    ];
  }, [commit, resume, t]);

  // --- Render -----------------------------------------------------------------
  const current = templateFor(resume.settings.template);
  const overTarget = pages > resume.settings.targetPages;
  const sorted = [...store.items].sort((a, b) => b.updatedAt - a.updatedAt);

  const previewPane = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b-2 border-ink bg-cream px-3 py-2">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Preview")}</h2>
        <span className="truncate text-[11px] font-semibold text-ink-soft">
          {current.name} · {resume.settings.pageSize} · {t(pages === 1 ? msg("{count} page") : msg("{count} pages"), { count: pages })}
        </span>
        {overTarget && (
          <button type="button" onClick={fit} disabled={busy !== ""} className="ml-auto inline-flex items-center gap-1 rounded-full border-2 border-ink bg-coral-soft px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
            {busy === "fit" ? <Loader2 size={11} className="animate-spin" aria-hidden="true" /> : null}
            {t(resume.settings.targetPages === 1 ? msg("Over {count} page: fit") : msg("Over {count} pages: fit"), { count: resume.settings.targetPages })}
          </button>
        )}
      </div>
      <div role="region" aria-label={t("Resume preview")} tabIndex={0} className="kp-scroll min-h-0 flex-1 overflow-auto bg-stone-soft/60 p-3 sm:p-4">
        {fontError && <Notice tone="error">{t(fontError)}</Notice>}
        {!layout && !fontError && (
          <div className="mx-auto flex aspect-[1/1.414] w-full max-w-[680px] items-center justify-center border-2 border-ink/20 bg-white">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-ink-soft">
              <Loader2 size={14} className="animate-spin" aria-hidden="true" /> {t("Loading fonts")}
            </span>
          </div>
        )}
        {layout && (
          <div className="mx-auto w-full max-w-[680px] space-y-2">
            {svgs.map((svg, i) => (
              <div key={i}>
                {i > 0 && (
                  <div className="my-3 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted" aria-hidden="true">
                    <span className="h-0 flex-1 border-t-2 border-dashed border-ink/40" /> {t("Page break")} <span className="h-0 flex-1 border-t-2 border-dashed border-ink/40" />
                  </div>
                )}
                <PageView svg={svg} index={i} total={svgs.length} over={i >= resume.settings.targetPages} label={current.name} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full space-y-3 text-left">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button type="button" className={btn} aria-expanded={menu === "resumes"} onClick={() => setMenu(menu === "resumes" ? "" : "resumes")}>
            <FolderOpen size={14} aria-hidden="true" /> {t("My resumes")} <ChevronDown size={12} aria-hidden="true" />
          </button>
          {menu === "resumes" && (
            <div className="absolute left-0 top-full z-30 mt-2 w-[min(23rem,calc(100vw-2rem))] rounded-xl border-2 border-ink bg-white p-2 shadow-chunky">
              <div className="flex items-center justify-between px-1 pb-1">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{t("Saved in this browser only")}</p>
                <button type="button" aria-label={t("Close")} onClick={() => setMenu("")} className="rounded-md p-1 hover:bg-butter-soft">
                  <X size={14} />
                </button>
              </div>
              <ul className="kp-scroll max-h-64 space-y-0.5 overflow-auto">
                {sorted.map((it) => (
                  <li key={it.id} className={cn("flex items-center gap-1 rounded-lg px-1.5 py-1", it.id === docId ? "bg-lilac-soft" : "hover:bg-cream")}>
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => it.id !== docId && openDoc(it.id, it.data, t("Opened {name}.", { name: t(it.name) }))} aria-current={it.id === docId}>
                      <span className="block truncate text-sm font-bold text-ink">{t(it.name)}</span>
                      <span className="block font-mono text-[10.5px] text-ink-muted">
                        {templateFor(it.data.settings.template).name} · {t("saved {date}", { date: new Date(it.updatedAt).toLocaleString() })}
                      </span>
                    </button>
                    <button type="button" aria-label={t("Delete {name}", { name: t(it.name) })} onClick={() => deleteDoc(it.id)} className="rounded-md p-1.5 hover:bg-coral-soft">
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
                {!sorted.length && <li className="px-1 py-2 text-xs text-ink-muted">{t("Nothing saved yet.")}</li>}
              </ul>
              <div className="mt-2 flex flex-wrap gap-1.5 border-t-2 border-ink/10 pt-2">
                <button type="button" className={btn} onClick={newBlank}>
                  <FilePlus2 size={13} aria-hidden="true" /> {t("New blank")}
                </button>
                <button type="button" className={btn} onClick={duplicate}>
                  <CopyPlus size={13} aria-hidden="true" /> {t("Duplicate")}
                </button>
                <button type="button" className={btn} onClick={() => importRef.current?.click()}>
                  <Upload size={13} aria-hidden="true" /> {t("Open JSON")}
                </button>
              </div>
              <p className="mt-2 px-1 text-[10.5px] leading-snug text-ink-muted">{t("Resumes autosave to this browser's local storage and never leave your device. Clearing site data deletes them, so keep a JSON copy (Download, JSON) as a backup.")}</p>
            </div>
          )}
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label={t("Open a resume JSON file")}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void importJson(f);
            }}
          />
        </div>
        <button type="button" className={btn} onClick={undo} disabled={!history.length} title={history.length ? t("Undo: {label}", { label: t(history[history.length - 1].label) }) : t("Nothing to undo")}>
          <Undo2 size={14} aria-hidden="true" /> {t("Undo")}
        </button>
        <button type="button" className={btn} onClick={() => commit((r) => blankResume(r.settings), msg("Cleared resume"))}>
          <RotateCcw size={14} aria-hidden="true" /> {t("Clear")}
        </button>
        <AiAssist actions={aiActions} title={msg("AI for your resume")} label="AI" className="!py-1.5 !text-xs" />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink-soft" role="status" aria-live="polite">
          {status || (saveError ? "" : t("Autosaved in this browser"))}
        </span>
        <div className="relative">
          <button type="button" className={btn} aria-expanded={menu === "export"} onClick={() => setMenu(menu === "export" ? "" : "export")}>
            <FileText size={14} aria-hidden="true" /> {t("More formats")} <ChevronDown size={12} aria-hidden="true" />
          </button>
          {menu === "export" && (
            <div className="absolute right-0 top-full z-30 mt-2 w-60 rounded-xl border-2 border-ink bg-white p-1.5 shadow-chunky">
              <MenuItem label={busy === "docx" ? msg("Making Word file…") : msg("Word (.docx)")} hint={msg("Editable, single column")} disabled={busy !== ""} onClick={downloadDocx} />
              <MenuItem label={msg("Plain text (.txt)")} hint={msg("For job-portal forms")} disabled={busy !== ""} onClick={downloadTxt} />
              <MenuItem label={msg("Copy as text")} hint={msg("Paste into an application")} disabled={busy !== ""} onClick={copyText} />
              <MenuItem label={msg("Resume data (.json)")} hint={msg("Backup, open it here later")} disabled={busy !== ""} onClick={downloadJson} />
              <MenuItem label={busy === "print" ? msg("Preparing…") : msg("Print")} hint={msg("Uses the same pages as the PDF")} disabled={busy !== ""} onClick={print} />
            </div>
          )}
        </div>
        <button type="button" className={btn} onClick={print} disabled={busy !== ""} aria-label={t("Print")}>
          {busy === "print" ? <Loader2 size={14} className="animate-spin" /> : <Printer size={14} />}
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          disabled={busy !== ""}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-1.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
        >
          {busy === "pdf" ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {t("Download PDF")}
        </button>
      </div>

      {saveError && <Notice tone="warning">{t(saveError)}</Notice>}
      {welcome && resume.origin && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-ink bg-sky-soft px-3 py-2 text-xs text-ink">
          <span className="min-w-0 flex-1">
            {t("This is an example resume for a fictional person ({role}). Replace it with your details, pick another example in Templates, or start from scratch.", { role: EXAMPLE_BY_ID.get(resume.origin)?.role ?? "" })}
          </span>
          <button type="button" onClick={newBlank} className="rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-butter-soft">
            {t("Start blank")}
          </button>
          <button type="button" aria-label={t("Dismiss")} onClick={() => setWelcome(false)} className="rounded-md p-1 hover:bg-white">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Mobile view switch */}
      <div className="flex gap-1.5 lg:hidden" role="group" aria-label={t("View")}>
        <Chip active={view === "edit"} onClick={() => setView("edit")}>
          {t("Edit")}
        </Chip>
        <Chip active={view === "preview"} onClick={() => setView("preview")}>
          {t("Preview")} · {t(pages === 1 ? msg("{count} page") : msg("{count} pages"), { count: pages })}
        </Chip>
      </div>

      <div className="grid gap-4 lg:h-[calc(100vh-232px)] lg:min-h-[560px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={cn("min-h-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm lg:flex", view === "edit" ? "flex" : "hidden")}>
          <div className="flex gap-1 overflow-x-auto border-b-2 border-ink bg-cream px-2 py-1.5" role="tablist" aria-label={t("Editor panels")}>
            {PANELS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                id={`rm-tab-${p.id}`}
                aria-selected={tab === p.id}
                aria-controls="rm-panel"
                onClick={() => setTab(p.id)}
                className={cn("shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold", tab === p.id ? "bg-ink text-white" : "text-ink hover:bg-butter-soft")}
              >
                {t(p.label)}
              </button>
            ))}
          </div>
          <div id="rm-panel" role="tabpanel" aria-labelledby={`rm-tab-${tab}`} className="kp-scroll min-h-0 flex-1 overflow-auto bg-paper">
            {tab === "content" && <Editor resume={resume} update={update} commit={commit} focus={focus} onError={say} />}
            {tab === "design" && <DesignPanel resume={resume} setSettings={setSettings} pages={pages} onFit={fit} fitting={busy === "fit"} onTemplates={() => setTab("templates")} />}
            {tab === "templates" && <TemplatesPanel resume={resume} onTemplate={applyTemplate} onExample={loadExample} />}
            {tab === "check" && (
              <ChecksPanel
                resume={resume}
                pages={pages}
                missing={missing}
                onFit={fit}
                onAddSkill={(s) => {
                  commit((r) => withSkills(r, [s]), t("Added {name}", { name: s }));
                  say(t("Added “{skill}” to your skills.", { skill: s }));
                }}
                onFocus={(i) => {
                  setTab("content");
                  setFocus({ sectionId: i.sectionId, entryId: i.entryId, nonce: Date.now() });
                }}
              />
            )}
          </div>
        </div>
        <div className={cn("h-[78vh] min-h-0 overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm lg:block lg:h-auto", view === "preview" ? "block" : "hidden")}>{previewPane}</div>
      </div>
    </div>
  );
}
