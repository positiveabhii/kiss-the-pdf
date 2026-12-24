"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, EyeOff, GripVertical, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { Checkbox, Field, TextArea, TextInput } from "@/features/tools/core/ui";
import { cn } from "@/lib/utils";
import { ADDABLE_KINDS, dateRange, KIND_INFO, MONTH_NAMES, newEntry, newSection, uid, type Contact, type Entry, type Resume, type Section, type SectionKind } from "./model";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export type Updater = (fn: (r: Resume) => Resume) => void;
export type Committer = (fn: (r: Resume) => Resume, label: string) => void;

const iconBtn = "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink hover:bg-butter-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-30 disabled:hover:bg-transparent";
const inputSm = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

function move<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

/** Month + year picker that stores "YYYY-MM", "YYYY" or "". */
function DateInput({ id, label, value, onChange, disabled }: { id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const t = useT();
  const [y, m] = value ? value.split("-") : ["", ""];
  const [year, setYear] = useState(y ?? "");
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    setPrev(value);
    setYear(y ?? "");
  }
  const emit = (yy: string, mm: string) => onChange(/^\d{4}$/.test(yy) ? (mm ? `${yy}-${mm}` : yy) : "");
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t(label)}</legend>
      <div className="flex gap-1.5">
        <select aria-label={t("{label}: month", { label: t(label) })} id={`${id}-m`} value={m ?? ""} onChange={(e) => emit(year, e.target.value)} className={cn(inputSm, "w-[5.5rem] cursor-pointer px-1.5 disabled:opacity-40")}>
          <option value="">{t("Month")}</option>
          {MONTH_NAMES.map((name, i) => (
            <option key={name} value={String(i + 1).padStart(2, "0")}>
              {t(name).slice(0, 3)}
            </option>
          ))}
        </select>
        <input
          id={id}
          aria-label={t("{label}: year", { label: t(label) })}
          inputMode="numeric"
          placeholder={t("Year")}
          maxLength={4}
          value={year}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 4);
            setYear(v);
            if (v.length === 4 || v === "") emit(v, m ?? "");
          }}
          className={cn(inputSm, "w-[4.5rem] font-mono disabled:opacity-40")}
        />
      </div>
    </fieldset>
  );
}

async function photoToDataUrl(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif|bmp)$/.test(file.type)) throw new Error(msg("Choose a JPG, PNG or WebP photo."));
  if (file.size > 15 * 1024 * 1024) throw new Error(msg("That photo is over 15 MB. Choose a smaller one."));
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error(msg("Couldn't read that image.")));
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const out = Math.min(420, side);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = out;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out, out);
    // Centre crop, biased a little upward so faces stay in frame.
    const sx = (img.naturalWidth - side) / 2;
    const sy = Math.max(0, (img.naturalHeight - side) * 0.3);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
    return canvas.toDataURL("image/jpeg", 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ContactFields({ c, set, onError }: { c: Contact; set: (patch: Partial<Contact>) => void; onError: (m: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const t = useT();
  const field = (key: keyof Contact, label: string, placeholder: string, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}) => (
    <Field label={label} htmlFor={`rc-${key}`}>
      <TextInput id={`rc-${key}`} value={c[key]} placeholder={placeholder} onChange={(e) => set({ [key]: e.target.value })} {...extra} />
    </Field>
  );
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {field("name", msg("Full name"), "Ananya Rao", { autoComplete: "name" })}
        {field("title", msg("Headline"), "Data Analyst · SQL and Power BI", { autoComplete: "organization-title" })}
        {field("email", msg("Email"), "you@example.com", { type: "email", autoComplete: "email" })}
        {field("phone", msg("Phone"), "+91 98765 43210", { type: "tel", autoComplete: "tel" })}
        {field("location", msg("City, country"), "Pune, India", { autoComplete: "address-level2" })}
        {field("linkedin", "LinkedIn", "linkedin.com/in/your-name")}
        {field("github", "GitHub", "github.com/your-name")}
        {field("website", msg("Portfolio or website"), "yourname.com")}
        {field("other", msg("Other link"), "behance.net/your-name")}
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-dashed border-ink/30 p-2.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-cream">
          {c.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.photo} alt={t("Your photo")} className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={18} className="text-ink-muted" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              id="rc-photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  set({ photo: await photoToDataUrl(f) });
                } catch (err) {
                  onError(t(err instanceof Error ? err.message : msg("Couldn't use that photo.")));
                }
              }}
            />
            <label htmlFor="rc-photo" className="cursor-pointer rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft focus-within:ring-2 focus-within:ring-violet">
              {c.photo ? t("Change photo") : t("Add photo (optional)")}
            </label>
            {c.photo && (
              <button type="button" onClick={() => set({ photo: "" })} className="rounded-lg px-2 py-1 text-xs font-bold text-ink hover:bg-coral-soft">
                {t("Remove")}
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-ink-muted">{t("Shown only by templates with a photo spot. Usual in India, the Gulf and parts of Europe; leave it out for the US, UK, Canada and Australia.")}</p>
        </div>
      </div>
    </div>
  );
}

function EntryFields({ s, e, setEntry }: { s: Section; e: Entry; setEntry: (patch: Partial<Entry>) => void }) {
  const t = useT();
  const info = KIND_INFO[s.kind];
  const f = info.fields;
  const ph = info.placeholders ?? {};
  const id = (k: string) => `${e.id}-${k}`;
  const [bulletText, setBulletText] = useState(e.bullets.join("\n"));
  const [prevBullets, setPrevBullets] = useState(e.bullets);
  if (prevBullets !== e.bullets) {
    setPrevBullets(e.bullets);
    if (bulletText.split("\n").map((b) => b.trim()).filter(Boolean).join("\n") !== e.bullets.join("\n")) setBulletText(e.bullets.join("\n"));
  }
  const text = (k: "title" | "subtitle" | "location" | "meta" | "link", label: string | undefined, wide = false) =>
    label ? (
      <div className={cn(wide && "sm:col-span-2")}>
        <Field label={label} htmlFor={id(k)}>
          <TextInput id={id(k)} value={e[k]} placeholder={ph[k as keyof typeof ph] && t(ph[k as keyof typeof ph]!)} onChange={(ev) => setEntry({ [k]: ev.target.value })} className="!py-1.5" />
        </Field>
      </div>
    ) : null;
  const lines = bulletText.split("\n").filter((b) => b.trim());
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {text("title", f.title, s.kind === "list" || s.kind === "skills")}
        {text("subtitle", f.subtitle, s.kind === "skills")}
        {text("location", f.location)}
        {text("meta", f.meta)}
        {text("link", f.link)}
      </div>
      {f.dates && (
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <DateInput id={id("start")} label={msg("Start")} value={e.start} onChange={(v) => setEntry({ start: v })} />
          <DateInput id={id("end")} label={msg("End")} value={e.end} onChange={(v) => setEntry({ end: v })} disabled={e.current} />
          <div className="pb-1.5">
            <Checkbox id={id("current")} label={s.kind === "education" ? msg("Currently studying") : msg("Present")} checked={e.current} onChange={(v) => setEntry({ current: v })} />
          </div>
        </div>
      )}
      {f.date && <DateInput id={id("end")} label={f.date} value={e.end} onChange={(v) => setEntry({ end: v })} />}
      {f.level && (
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t(f.level)}</span>
          <div className="inline-flex gap-1 rounded-lg border-2 border-ink bg-white p-0.5" role="group" aria-label={t(f.level)}>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-pressed={e.level === n} onClick={() => setEntry({ level: n })} className={cn("rounded-md px-2 py-0.5 text-xs font-bold", e.level === n ? "bg-ink text-white" : "text-ink hover:bg-butter-soft")}>
                {n === 0 ? t("None") : n}
              </button>
            ))}
          </div>
        </div>
      )}
      {f.bullets && (
        <Field label={f.bullets} htmlFor={id("bullets")} hint={t(lines.length === 1 ? msg("{count} point. Start with a verb and add a number. Wrap words in **double asterisks** for bold.") : msg("{count} points. Start with a verb and add a number. Wrap words in **double asterisks** for bold."), { count: lines.length })}>
          <TextArea
            id={id("bullets")}
            value={bulletText}
            rows={Math.min(8, Math.max(3, lines.length + 1))}
            placeholder={ph.bullets && t(ph.bullets)}
            onChange={(ev) => {
              setBulletText(ev.target.value);
              setEntry({ bullets: ev.target.value.split("\n").map((b) => b.replace(/^\s*[-•*·▪]\s+/, "").trimEnd()).filter((b) => b.trim()) });
            }}
            className="!min-h-[72px] !py-1.5 text-[13px] leading-relaxed"
          />
        </Field>
      )}
    </div>
  );
}

type Drag = { type: "section"; id: string } | { type: "entry"; sid: string; id: string } | null;

export function Editor({ resume, update, commit, focus, onError }: { resume: Resume; update: Updater; commit: Committer; focus?: { sectionId?: string; entryId?: string; nonce: number }; onError: (m: string) => void }) {
  const t = useT();
  const [open, setOpen] = useState<Set<string>>(() => new Set(["contact"]));
  const [drag, setDrag] = useState<Drag>(null);
  const [over, setOver] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const toggle = (id: string) => setOpen((o) => (o.has(id) ? new Set([...o].filter((x) => x !== id)) : new Set([...o, id])));

  // Jump to a section / entry from the checks panel.
  const [lastFocus, setLastFocus] = useState(0);
  if (focus && focus.nonce !== lastFocus) {
    setLastFocus(focus.nonce);
    setOpen((o) => new Set([...o, ...(focus.sectionId ? [focus.sectionId] : []), ...(focus.entryId ? [focus.entryId] : [])]));
  }
  useEffect(() => {
    if (!focus) return;
    const el = document.getElementById(focus.entryId ? `rm-entry-${focus.entryId}` : focus.sectionId ? `rm-sec-${focus.sectionId}` : "");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus]);

  const setContact = (patch: Partial<Contact>) => update((r) => ({ ...r, contact: { ...r.contact, ...patch } }));
  const setSection = (sid: string, patch: Partial<Section>) => update((r) => ({ ...r, sections: r.sections.map((s) => (s.id === sid ? { ...s, ...patch } : s)) }));
  const setEntry = (sid: string, eid: string, patch: Partial<Entry>) =>
    update((r) => ({ ...r, sections: r.sections.map((s) => (s.id === sid ? { ...s, items: s.items.map((e) => (e.id === eid ? { ...e, ...patch } : e)) } : s)) }));
  const moveSection = (sid: string, to: number, label: string = msg("Moved section")) =>
    commit((r) => {
      const from = r.sections.findIndex((s) => s.id === sid);
      return { ...r, sections: move(r.sections, from, Math.max(0, Math.min(r.sections.length - 1, to))) };
    }, label);
  const moveEntry = (sid: string, eid: string, to: number) =>
    commit(
      (r) => ({
        ...r,
        sections: r.sections.map((s) => {
          if (s.id !== sid) return s;
          const from = s.items.findIndex((e) => e.id === eid);
          return { ...s, items: move(s.items, from, Math.max(0, Math.min(s.items.length - 1, to))) };
        }),
      }),
      msg("Moved entry")
    );
  const addEntry = (sid: string) => {
    const e = newEntry();
    commit((r) => ({ ...r, sections: r.sections.map((s) => (s.id === sid ? { ...s, items: [...s.items, e], hidden: false } : s)) }), msg("Added entry"));
    setOpen((o) => new Set([...o, sid, e.id]));
  };
  const dupEntry = (sid: string, eid: string) =>
    commit(
      (r) => ({
        ...r,
        sections: r.sections.map((s) => {
          if (s.id !== sid) return s;
          const i = s.items.findIndex((e) => e.id === eid);
          const copy = { ...s.items[i], id: uid("e"), bullets: [...s.items[i].bullets] };
          return { ...s, items: [...s.items.slice(0, i + 1), copy, ...s.items.slice(i + 1)] };
        }),
      }),
      msg("Duplicated entry")
    );
  const delEntry = (sid: string, eid: string) => commit((r) => ({ ...r, sections: r.sections.map((s) => (s.id === sid ? { ...s, items: s.items.filter((e) => e.id !== eid) } : s)) }), msg("Deleted entry"));
  const addSection = (kind: SectionKind) => {
    const s = newSection(kind, KIND_INFO[kind].text ? {} : { items: [newEntry()] });
    commit((r) => ({ ...r, sections: [...r.sections, s] }), t("Added {name}", { name: t(KIND_INFO[kind].label) }));
    setOpen((o) => new Set([...o, s.id, ...s.items.map((e) => e.id)]));
    setAdding(false);
    requestAnimationFrame(() => document.getElementById(`rm-sec-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const dropOn = (targetType: "section" | "entry", targetId: string, sid?: string) => {
    if (!drag) return;
    if (drag.type === "section" && targetType === "section") moveSection(drag.id, resume.sections.findIndex((s) => s.id === targetId));
    if (drag.type === "entry" && targetType === "entry" && drag.sid === sid) {
      const s = resume.sections.find((x) => x.id === sid);
      if (s) moveEntry(sid, drag.id, s.items.findIndex((e) => e.id === targetId));
    }
    setDrag(null);
    setOver(null);
  };

  return (
    <div className="space-y-2.5 p-3">
      {/* Contact */}
      <section className="rounded-xl border-2 border-ink bg-white">
        <h2>
          <button type="button" onClick={() => toggle("contact")} aria-expanded={open.has("contact")} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
            <ChevronDown size={15} className={cn("shrink-0 transition-transform", !open.has("contact") && "-rotate-90")} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Contact details")}</span>
            <span className="truncate text-[11px] text-ink-muted">{resume.contact.name || t("Name, email, phone, links")}</span>
          </button>
        </h2>
        {open.has("contact") && (
          <div className="border-t-2 border-ink/10 p-3">
            <ContactFields c={resume.contact} set={setContact} onError={onError} />
          </div>
        )}
      </section>

      {/* Sections */}
      {resume.sections.map((s, si) => {
        const info = KIND_INFO[s.kind];
        const isOpen = open.has(s.id);
        const filled = info.text
          ? s.text.trim()
            ? t("{count} words", { count: s.text.trim().split(/\s+/).length })
            : t("Empty")
          : t(s.items.length === 1 ? msg("{count} entry") : msg("{count} entries"), { count: s.items.length });
        return (
          <section
            key={s.id}
            id={`rm-sec-${s.id}`}
            className={cn("scroll-mt-2 rounded-xl border-2 border-ink bg-white transition-shadow", s.hidden && "border-dashed bg-cream/60", over === s.id && drag?.type === "section" && "ring-2 ring-violet ring-offset-2")}
            onDragOver={(ev) => {
              if (drag?.type !== "section") return;
              ev.preventDefault();
              setOver(s.id);
            }}
            onDragLeave={() => setOver((o) => (o === s.id ? null : o))}
            onDrop={(ev) => {
              ev.preventDefault();
              dropOn("section", s.id);
            }}
          >
            <div className="flex items-center gap-1 py-1.5 pl-1 pr-1.5">
              <span
                draggable
                onDragStart={(ev) => {
                  ev.dataTransfer.effectAllowed = "move";
                  ev.dataTransfer.setData("text/plain", s.title);
                  setDrag({ type: "section", id: s.id });
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOver(null);
                }}
                className="cursor-grab rounded p-1 text-ink-muted hover:text-ink active:cursor-grabbing"
                title={t("Drag to reorder")}
                aria-hidden="true"
              >
                <GripVertical size={15} />
              </span>
              <h2 className="min-w-0 flex-1">
                <button type="button" onClick={() => toggle(s.id)} aria-expanded={isOpen} className="flex w-full min-w-0 items-center gap-2 py-1 text-left">
                  <ChevronDown size={15} className={cn("shrink-0 transition-transform", !isOpen && "-rotate-90")} aria-hidden="true" />
                  <span className={cn("truncate font-display text-[12px] font-bold uppercase tracking-[0.1em]", s.hidden ? "text-ink-muted line-through" : "text-ink")}>{s.title || t(info.title)}</span>
                  <span className="hidden shrink-0 text-[11px] text-ink-muted sm:inline">{filled}</span>
                </button>
              </h2>
              <button type="button" className={iconBtn} aria-label={s.hidden ? t("Show {title} on the resume", { title: s.title }) : t("Hide {title} from the resume", { title: s.title })} aria-pressed={s.hidden} title={s.hidden ? t("Hidden: click to show") : t("Hide section")} onClick={() => commit((r) => ({ ...r, sections: r.sections.map((x) => (x.id === s.id ? { ...x, hidden: !x.hidden } : x)) }), s.hidden ? msg("Showed section") : msg("Hid section"))}>
                {s.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button type="button" className={iconBtn} aria-label={t("Move {name} up", { name: s.title })} disabled={si === 0} onClick={() => moveSection(s.id, si - 1)}>
                <ArrowUp size={14} />
              </button>
              <button type="button" className={iconBtn} aria-label={t("Move {name} down", { name: s.title })} disabled={si === resume.sections.length - 1} onClick={() => moveSection(s.id, si + 1)}>
                <ArrowDown size={14} />
              </button>
              <button type="button" className={cn(iconBtn, "hover:!bg-coral-soft")} aria-label={t("Delete {title} section", { title: s.title })} onClick={() => commit((r) => ({ ...r, sections: r.sections.filter((x) => x.id !== s.id) }), t("Deleted {name}", { name: s.title }))}>
                <Trash2 size={14} />
              </button>
            </div>
            {isOpen && (
              <div className="space-y-3 border-t-2 border-ink/10 p-3">
                <Field label={msg("Section heading")} htmlFor={`${s.id}-title`}>
                  <TextInput id={`${s.id}-title`} value={s.title} onChange={(ev) => setSection(s.id, { title: ev.target.value })} className="!py-1.5" />
                </Field>
                {info.hint && <p className="-mt-1 text-[11px] leading-snug text-ink-muted">{t(info.hint)}</p>}
                {info.text ? (
                  <Field label={s.kind === "summary" ? msg("Summary") : msg("Text")} htmlFor={`${s.id}-text`} hint={s.kind === "text" ? msg("To put something on the right (a name after Place), separate it with three spaces or a tab.") : undefined}>
                    <TextArea id={`${s.id}-text`} value={s.text} rows={4} onChange={(ev) => setSection(s.id, { text: ev.target.value })} className="text-[13px] leading-relaxed" />
                  </Field>
                ) : (
                  <ul className="space-y-2">
                    {s.items.map((e, ei) => {
                      const eOpen = open.has(e.id);
                      const label = [e.title, e.subtitle].filter((x) => x.trim()).join(" · ") || t("New entry");
                      const sub = info.fields.dates ? dateRange(e, "mon-yyyy") : "";
                      return (
                        <li
                          key={e.id}
                          id={`rm-entry-${e.id}`}
                          className={cn("scroll-mt-2 rounded-lg border-2 border-ink/25 bg-white", eOpen && "border-ink", over === e.id && drag?.type === "entry" && "ring-2 ring-violet ring-offset-1")}
                          onDragOver={(ev) => {
                            if (drag?.type !== "entry" || drag.sid !== s.id) return;
                            ev.preventDefault();
                            ev.stopPropagation();
                            setOver(e.id);
                          }}
                          onDrop={(ev) => {
                            if (drag?.type !== "entry") return;
                            ev.preventDefault();
                            ev.stopPropagation();
                            dropOn("entry", e.id, s.id);
                          }}
                        >
                          <div className="flex items-center gap-0.5 py-1 pl-0.5 pr-1">
                            <span
                              draggable
                              onDragStart={(ev) => {
                                ev.stopPropagation();
                                ev.dataTransfer.effectAllowed = "move";
                                ev.dataTransfer.setData("text/plain", label);
                                setDrag({ type: "entry", sid: s.id, id: e.id });
                              }}
                              onDragEnd={() => {
                                setDrag(null);
                                setOver(null);
                              }}
                              className="cursor-grab rounded p-1 text-ink-muted hover:text-ink active:cursor-grabbing"
                              title={t("Drag to reorder")}
                              aria-hidden="true"
                            >
                              <GripVertical size={14} />
                            </span>
                            <button type="button" onClick={() => toggle(e.id)} aria-expanded={eOpen} className="flex min-w-0 flex-1 flex-col py-0.5 text-left">
                              <span className={cn("truncate text-[13px] font-bold", label === t("New entry") ? "text-ink-muted" : "text-ink")}>{label}</span>
                              {sub && <span className="truncate font-mono text-[10.5px] text-ink-muted">{sub}</span>}
                            </button>
                            <button type="button" className={iconBtn} aria-label={t("Move {name} up", { name: label })} disabled={ei === 0} onClick={() => moveEntry(s.id, e.id, ei - 1)}>
                              <ArrowUp size={13} />
                            </button>
                            <button type="button" className={iconBtn} aria-label={t("Move {name} down", { name: label })} disabled={ei === s.items.length - 1} onClick={() => moveEntry(s.id, e.id, ei + 1)}>
                              <ArrowDown size={13} />
                            </button>
                            <button type="button" className={iconBtn} aria-label={t("Duplicate {name}", { name: label })} onClick={() => dupEntry(s.id, e.id)}>
                              <Copy size={13} />
                            </button>
                            <button type="button" className={cn(iconBtn, "hover:!bg-coral-soft")} aria-label={t("Delete {name}", { name: label })} onClick={() => delEntry(s.id, e.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                          {eOpen && (
                            <div className="border-t-2 border-ink/10 p-2.5">
                              <EntryFields s={s} e={e} setEntry={(patch) => setEntry(s.id, e.id, patch)} />
                            </div>
                          )}
                        </li>
                      );
                    })}
                    <li>
                      <button type="button" onClick={() => addEntry(s.id)} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-butter-soft">
                        <Plus size={14} aria-hidden="true" /> {t(info.addLabel ?? msg("Add entry"))}
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            )}
          </section>
        );
      })}

      {/* Add section */}
      <div className="rounded-xl border-2 border-dashed border-ink bg-white p-2.5">
        {!adding ? (
          <button type="button" onClick={() => setAdding(true)} className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-sm font-bold text-ink">
            <Plus size={15} aria-hidden="true" /> {t("Add section")}
          </button>
        ) : (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{t("Add a section")}</span>
              <button type="button" className={iconBtn} aria-label={t("Close")} onClick={() => setAdding(false)}>
                <X size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ADDABLE_KINDS.map((k) => (
                <button key={k} type="button" onClick={() => addSection(k)} className="rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-left text-xs font-bold text-ink hover:bg-butter-soft">
                  {t(KIND_INFO[k].label)}
                  {resume.sections.some((s) => s.kind === k) && k !== "custom" && k !== "text" && k !== "list" && <span className="block text-[10px] font-normal text-ink-muted">{t("Already added")}</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="px-1 text-[11px] leading-snug text-ink-muted">{t("Drag the handles or use the arrows to reorder sections and entries. The eye hides a section without deleting it.")}</p>
    </div>
  );
}
