import { AiInputError, asArray, asEnum, asObject, asString, asStringArray, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { dateRange, hasEntryContent, KIND_INFO, newEntry, newSection, plain, visibleSections, type Resume, type Section } from "./model";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

/**
 * AI actions for the resume maker. Each builds its prompt from the current
 * resume, validates the reply, and applies only when the person clicks.
 * `get` reads the latest resume at apply time; `set` stores a new version
 * (the editor keeps the previous one for Undo).
 */

const ENGLISH = makeTranslate(undefined);

export type Get = () => Resume;
export type Set = (next: Resume, label: string) => void;

const BULLET_KINDS: Section["kind"][] = ["experience", "projects", "volunteering", "custom"];

const RULES = [
  "Write in the resume's language and spelling (British or American) as you find it.",
  "Never invent employers, titles, dates, degrees, tools or numbers. Use only facts present in the resume or the person's instruction.",
  "Where a number would make a point stronger but isn't given, insert a short placeholder in square brackets, e.g. [X%] or [number of users], for the person to fill in.",
  "No first person (I, my), no buzzwords (synergy, go-getter, results-driven), no emoji.",
].join(" ");

/** The resume as compact text with ids, so replies can point at entries. */
export function resumeDigest(r: Resume, opts: { ids?: boolean } = {}): string {
  const out: string[] = [];
  const c = r.contact;
  if (c.name.trim()) out.push(`Name: ${c.name.trim()}`);
  if (c.title.trim()) out.push(`Headline: ${c.title.trim()}`);
  if (c.location.trim()) out.push(`Location: ${c.location.trim()}`);
  for (const s of visibleSections(r)) {
    out.push("", `## ${s.title || KIND_INFO[s.kind].title}${opts.ids ? ` [section ${s.id}]` : ""}`);
    if (KIND_INFO[s.kind].text) {
      out.push(plain(s.text).trim());
      continue;
    }
    for (const e of s.items.filter(hasEntryContent)) {
      const head = [e.title, e.subtitle, e.location, dateRange(e, "mon-yyyy"), e.meta].map((x) => plain(x).trim()).filter(Boolean).join(" | ");
      out.push(`- ${opts.ids ? `[${e.id}] ` : ""}${head}`);
      e.bullets.filter((b) => b.trim()).forEach((b, i) => out.push(`  ${opts.ids ? `${i + 1}.` : "•"} ${plain(b).trim()}`));
    }
  }
  return out.join("\n").trim();
}

function hasContent(r: Resume): boolean {
  return visibleSections(r).some((s) => s.kind !== "summary");
}

/** Returns a copy of `r` with the summary set (adds a Summary section at the top when there is none). */
export function withSummary(r: Resume, text: string): Resume {
  const idx = r.sections.findIndex((s) => s.kind === "summary");
  if (idx >= 0) return { ...r, sections: r.sections.map((s, i) => (i === idx ? { ...s, text, hidden: false } : s)) };
  return { ...r, sections: [newSection("summary", { text }), ...r.sections] };
}

export function withBullets(r: Resume, entryId: string, bullets: string[]): Resume {
  return { ...r, sections: r.sections.map((s) => ({ ...s, items: s.items.map((e) => (e.id === entryId ? { ...e, bullets } : e)) })) };
}

/** Adds skills to the first skills group (or a new "Skills" section), skipping ones already listed. */
export function withSkills(r: Resume, skills: string[]): Resume {
  const existing = new Set(
    r.sections
      .filter((s) => s.kind === "skills")
      .flatMap((s) => s.items.flatMap((e) => [e.title, ...e.subtitle.split(/\s*,\s*/)]))
      .map((x) => x.trim().toLowerCase())
  );
  const fresh = [...new Set(skills.map((x) => x.trim()).filter((x) => x && !existing.has(x.toLowerCase())))];
  if (!fresh.length) return r;
  const idx = r.sections.findIndex((s) => s.kind === "skills");
  if (idx < 0) return { ...r, sections: [...r.sections, newSection("skills", { items: [newEntry({ title: "Skills", subtitle: fresh.join(", ") })] })] };
  const s = r.sections[idx];
  const group = s.items.find((e) => e.level === 0 && e.subtitle.trim()) ?? null;
  const items = group ? s.items.map((e) => (e === group ? { ...e, subtitle: `${e.subtitle.trim().replace(/,$/, "")}, ${fresh.join(", ")}` } : e)) : [...s.items, newEntry({ title: "Additional", subtitle: fresh.join(", ") })];
  return { ...r, sections: r.sections.map((x, i) => (i === idx ? { ...x, items, hidden: false } : x)) };
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

export function summaryAction(get: Get, set: Set) {
  return defineAiAction<{ summary: string }>({
    id: "summary",
    label: msg("Write summary"),
    description: msg("Sends your resume text (not your contact details) and returns a 2–4 line professional summary."),
    input: { label: msg("Target role or focus (optional)"), placeholder: msg("e.g. Senior data analyst roles in fintech"), examples: ["Make it shorter", "Aim it at product manager roles", "Emphasise leadership"] },
    system: `You write resume summaries: 2 to 4 sentences, 40 to 75 words, starting with the role and years of experience, then the strongest skills and one or two concrete results from the resume. ${RULES}`,
    prompt: (input) => {
      const r = get();
      if (!hasContent(r)) throw new AiInputError(msg("Add some experience, education or skills first, so the summary has something to describe."));
      const current = r.sections.find((s) => s.kind === "summary")?.text.trim();
      return [current ? `Improve this summary (keep its facts):\n${dataBlock("current summary", current)}` : "Write a summary for this resume.", input.trim() ? `Instruction: ${input.trim()}` : "", dataBlock("resume", resumeDigest({ ...r, sections: r.sections.filter((s) => s.kind !== "summary") }))].filter(Boolean).join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { summary: { type: "string" } }, required: ["summary"] },
      parse: (v) => ({ summary: asString(asObject(v).summary, "the summary").replace(/\s+/g, " ").trim().slice(0, 900) }),
    },
    apply: (res) => set(withSummary(get(), res.summary), msg("AI summary")),
    applyLabel: msg("Use this summary"),
  });
}

// ---------------------------------------------------------------------------
// Bullets
// ---------------------------------------------------------------------------

export type BulletChange = { id: string; label: string; before: string[]; after: string[] };

function bulletTargets(r: Resume) {
  return visibleSections(r)
    .filter((s) => BULLET_KINDS.includes(s.kind))
    .flatMap((s) => s.items.filter((e) => hasEntryContent(e) && e.bullets.some((b) => b.trim())));
}

export function parseBulletChanges(v: unknown, r: Resume): BulletChange[] {
  const byId = new Map(bulletTargets(r).map((e) => [e.id, e]));
  const out: BulletChange[] = [];
  for (const raw of asArray(asObject(v).entries, "a list of entries")) {
    const o = asObject(raw);
    const id = optString(o.id).trim();
    const e = byId.get(id);
    if (!e) continue;
    const after = asStringArray(o.bullets ?? [], "bullets")
      .map((b) => b.replace(/^[-•*]\s*/, "").replace(/\s+/g, " ").trim().slice(0, 300))
      .filter(Boolean)
      .slice(0, 8);
    if (!after.length) continue;
    out.push({ id, label: [e.title, e.subtitle].filter((x) => x.trim()).join(", "), before: e.bullets.filter((b) => b.trim()), after });
  }
  return out;
}

export function bulletsAction(get: Get, set: Set, t: Translate = ENGLISH) {
  return defineAiAction<BulletChange[]>({
    id: "bullets",
    label: msg("Improve bullets"),
    description: msg("Rewrites your experience and project bullets to lead with a strong verb and show impact (situation, action, result). Apply each role separately."),
    input: { label: msg("Focus (optional)"), placeholder: msg("e.g. shorter, more leadership, fewer buzzwords"), examples: ["Add impact and numbers", "Make every bullet one line", "Emphasise leadership"] },
    system: `You rewrite resume bullet points. Each bullet: starts with a strong past-tense verb (present tense for a current role), shows the action and the result, ideally with a number, and fits in one or two lines (under 28 words). Keep the same number of bullets or fewer; merge duplicates. ${RULES}`,
    prompt: (input) => {
      const r = get();
      const targets = bulletTargets(r);
      if (!targets.length) throw new AiInputError(msg("Add at least one job or project with bullet points first."));
      const body = targets
        .map((e) => [`[${e.id}] ${[e.title, e.subtitle, dateRange(e, "mon-yyyy")].filter((x) => x.trim()).join(" | ")}`, ...e.bullets.filter((b) => b.trim()).map((b) => `  - ${plain(b).trim()}`)].join("\n"))
        .join("\n\n");
      return [`Rewrite the bullets of each entry. Reply with every entry id you were given.${input.trim() ? `\nInstruction: ${input.trim()}` : ""}`, dataBlock("entries", body)].join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { entries: { type: "array", items: { type: "object", properties: { id: { type: "string" }, bullets: { type: "array", items: { type: "string" } } }, required: ["id", "bullets"] } } }, required: ["entries"] },
      parse: (v) => parseBulletChanges(v, get()),
    },
    apply: (changes) => set(changes.reduce((r, c) => withBullets(r, c.id, c.after), get()), msg("AI bullets")),
    applyLabel: (changes) => t(changes.length === 1 ? msg("Apply to {count} role") : msg("Apply to all {count} roles"), { count: changes.length }),
    maxOutput: 6000,
  });
}

// ---------------------------------------------------------------------------
// Tailor to a job description
// ---------------------------------------------------------------------------

export type TailorChange = { id: string; entryId: string; index: number; label: string; before: string; after: string; reason: string };
export type Tailoring = { summary: string; changes: TailorChange[]; skills: string[]; note: string };

export function parseTailoring(v: unknown, r: Resume): Tailoring {
  const o = asObject(v);
  const byId = new Map(bulletTargets(r).map((e) => [e.id, e]));
  const changes: TailorChange[] = [];
  for (const [n, raw] of asArray(o.changes ?? [], "a list of changes").entries()) {
    const c = asObject(raw);
    const e = byId.get(optString(c.id).trim());
    const after = optString(c.text).replace(/\s+/g, " ").trim().slice(0, 300);
    if (!e || !after) continue;
    const bullets = e.bullets.filter((b) => b.trim());
    const idx = Math.round(Number(c.index));
    const index = Number.isFinite(idx) && idx >= 1 && idx <= bullets.length ? idx - 1 : -1;
    changes.push({ id: `c${n}`, entryId: e.id, index, label: [e.title, e.subtitle].filter((x) => x.trim()).join(", "), before: index >= 0 ? bullets[index] : "", after, reason: optString(c.reason).trim().slice(0, 200) });
  }
  return {
    summary: optString(o.summary).replace(/\s+/g, " ").trim().slice(0, 900),
    changes: changes.slice(0, 20),
    skills: [...new Set(asStringArray(o.skills ?? [], "skills").map((s) => s.trim()).filter((s) => s && s.length < 60))].slice(0, 15),
    note: optString(o.note).trim().slice(0, 400),
  };
}

/** Applies one tailoring change: replaces a bullet, or adds one when index is -1. */
export function applyTailorChange(r: Resume, c: TailorChange): Resume {
  return {
    ...r,
    sections: r.sections.map((s) => ({
      ...s,
      items: s.items.map((e) => {
        if (e.id !== c.entryId) return e;
        const bullets = e.bullets.filter((b) => b.trim());
        if (c.index >= 0 && c.index < bullets.length) bullets[c.index] = c.after;
        else bullets.push(c.after);
        return { ...e, bullets };
      }),
    })),
  };
}

export function tailorAction(get: Get, set: Set) {
  return defineAiAction<Tailoring>({
    id: "tailor",
    label: msg("Tailor to a job"),
    description: msg("Paste a job description. You get a matching summary, suggested bullet edits and skills to add, each with a reason. Apply the ones you agree with."),
    input: { label: msg("Job description"), placeholder: msg("Paste the full job description here"), required: true },
    system: `You tailor a resume to a job description. Suggest at most 8 bullet edits that make existing, true experience more relevant (reuse the job's wording where it honestly fits), a rewritten summary aimed at this job, and skills from the job description that the resume shows evidence of but doesn't list. Each bullet change: the entry id, the 1-based bullet number to replace (or 0 to add a new bullet), the new text and a short reason. ${RULES}`,
    prompt: (input) => {
      const r = get();
      if (!input.trim()) throw new AiInputError(msg("Paste the job description first."));
      if (!hasContent(r)) throw new AiInputError(msg("Fill in your resume first, then tailor it."));
      return [dataBlock("job description", input.trim(), 20_000), dataBlock("resume", resumeDigest(r, { ids: true }))].join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          changes: { type: "array", items: { type: "object", properties: { id: { type: "string" }, index: { type: "number" }, text: { type: "string" }, reason: { type: "string" } }, required: ["id", "index", "text"] } },
          skills: { type: "array", items: { type: "string" } },
          note: { type: "string" },
        },
        required: ["summary", "changes", "skills"],
      },
      parse: (v) => parseTailoring(v, get()),
    },
    apply: (t) => {
      let r = get();
      if (t.summary) r = withSummary(r, t.summary);
      for (const c of t.changes) r = applyTailorChange(r, c);
      if (t.skills.length) r = withSkills(r, t.skills);
      set(r, msg("Tailored to job"));
    },
    applyLabel: msg("Apply all suggestions"),
    maxOutput: 5000,
  });
}

// ---------------------------------------------------------------------------
// Missing keywords
// ---------------------------------------------------------------------------

export type Keywords = { matched: string[]; missing: { keyword: string; importance: "high" | "medium" | "low"; suggestion: string }[] };

export function keywordsAction(get: Get, set: Set, t: Translate = ENGLISH) {
  return defineAiAction<Keywords>({
    id: "keywords",
    label: msg("Missing keywords"),
    description: msg("Compares your resume with a job description and lists the skills and terms it asks for that your resume doesn't mention."),
    input: { label: msg("Job description"), placeholder: msg("Paste the job description"), required: true },
    system: "You compare a resume with a job description the way an applicant tracking system and a recruiter would. List up to 20 important hard skills, tools, certifications and domain terms from the job description. Put each in matched (the resume mentions it or a clear synonym) or missing, rate missing ones by how central they are to the job, and say in a few words where it could honestly go (only if the resume suggests the person has it; otherwise say it's a gap to learn or address).",
    prompt: (input) => {
      if (!input.trim()) throw new AiInputError(msg("Paste the job description first."));
      const r = get();
      if (!hasContent(r)) throw new AiInputError(msg("Fill in your resume first."));
      return [dataBlock("job description", input.trim(), 20_000), dataBlock("resume", resumeDigest(r))].join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          matched: { type: "array", items: { type: "string" } },
          missing: { type: "array", items: { type: "object", properties: { keyword: { type: "string" }, importance: { type: "string", enum: ["high", "medium", "low"] }, suggestion: { type: "string" } }, required: ["keyword", "importance"] } },
        },
        required: ["matched", "missing"],
      },
      parse: (v) => {
        const o = asObject(v);
        const missing = asArray(o.missing ?? [], "missing keywords")
          .map((m) => asObject(m))
          .map((m) => ({ keyword: optString(m.keyword).trim().slice(0, 60), importance: asEnum(m.importance, ["high", "medium", "low"] as const, "medium"), suggestion: optString(m.suggestion).trim().slice(0, 200) }))
          .filter((m) => m.keyword);
        const rank = { high: 0, medium: 1, low: 2 };
        missing.sort((a, b) => rank[a.importance] - rank[b.importance]);
        return { matched: asStringArray(o.matched ?? [], "matched keywords").map((s) => s.trim()).filter(Boolean).slice(0, 30), missing: missing.slice(0, 25) };
      },
    },
    apply: (k) => set(withSkills(get(), k.missing.map((m) => m.keyword)), msg("Added keywords")),
    applyLabel: (k) => t("Add all {count} to skills", { count: k.missing.length }),
  });
}

// ---------------------------------------------------------------------------
// Cover letter
// ---------------------------------------------------------------------------

export function coverLetterAction(get: Get) {
  return defineAiAction({
    id: "cover-letter",
    label: msg("Cover letter"),
    description: msg("Drafts a cover letter from your resume and, if you paste one, the job description. Copy it into your application or email."),
    input: { label: msg("Job description, or company and role"), placeholder: msg("Paste the job description, or e.g. Data analyst at a retail company"), examples: ["Keep it under 200 words", "Formal tone for a bank"] },
    system: `You write cover letters: 3 or 4 short paragraphs, 180 to 280 words. Open with the role and one specific reason for interest, show two or three relevant achievements from the resume, close with a simple call to action. Plain greeting ("Dear Hiring Manager," when no name is given) and sign-off with the person's name. ${RULES}`,
    prompt: (input) => {
      const r = get();
      if (!hasContent(r)) throw new AiInputError(msg("Fill in your resume first, so the letter has achievements to draw on."));
      return [input.trim() ? dataBlock("job or instruction", input.trim(), 20_000) : "No job description given: write a general letter for the headline role.", dataBlock("resume", resumeDigest(r))].join("\n\n");
    },
    maxOutput: 2000,
  });
}

// ---------------------------------------------------------------------------
// Translate
// ---------------------------------------------------------------------------

type TextSection = { id: string; title: string; text: string; items: { id: string; title: string; subtitle: string; location: string; meta: string; bullets: string[] }[] };

/** The translatable text of a resume (no names, emails, links or dates). */
export function translatable(r: Resume): { headline: string; sections: TextSection[] } {
  return {
    headline: r.contact.title,
    sections: r.sections.map((s) => ({ id: s.id, title: s.title, text: s.text, items: s.items.map((e) => ({ id: e.id, title: e.title, subtitle: e.subtitle, location: e.location, meta: e.meta, bullets: e.bullets })) })),
  };
}

/** Merges a translated copy back by id; anything missing keeps its original text. */
export function mergeTranslation(r: Resume, v: unknown): Resume {
  const o = asObject(v);
  const secs = new Map(asArray(o.sections ?? [], "sections").map((x) => asObject(x)).map((x) => [optString(x.id), x]));
  const pick = (x: unknown, fallback: string) => (typeof x === "string" && (x.trim() || !fallback.trim()) ? x.slice(0, 4000) : fallback);
  let changed = 0;
  const sections = r.sections.map((s) => {
    const t = secs.get(s.id);
    if (!t) return s;
    changed++;
    const items = new Map(asArray(t.items ?? [], "items").map((x) => asObject(x)).map((x) => [optString(x.id), x]));
    return {
      ...s,
      title: pick(t.title, s.title),
      text: pick(t.text, s.text),
      items: s.items.map((e) => {
        const ti = items.get(e.id);
        if (!ti) return e;
        const bullets = Array.isArray(ti.bullets) && ti.bullets.length === e.bullets.length ? ti.bullets.map((b, i) => pick(b, e.bullets[i])) : e.bullets;
        return { ...e, title: pick(ti.title, e.title), subtitle: pick(ti.subtitle, e.subtitle), location: pick(ti.location, e.location), meta: pick(ti.meta, e.meta), bullets };
      }),
    };
  });
  if (!changed) throw new Error(msg("The reply didn't contain any of the resume's sections."));
  return { ...r, contact: { ...r.contact, title: pick(o.headline, r.contact.title) }, sections };
}

export function translateAction(get: Get, set: Set) {
  return defineAiAction<Resume>({
    id: "translate",
    label: msg("Translate"),
    description: msg("Translates headings, summary, job titles and bullets; your name, contact details, links and dates stay as they are. Undo restores the original."),
    input: { label: msg("Translate into"), placeholder: msg("e.g. German"), required: true, examples: ["German", "French", "Spanish", "Portuguese", "Hindi"] },
    system: "You translate resumes professionally and naturally (not word for word), using the conventions of a resume in the target language. Keep company names, product names, tools, numbers and abbreviations as they are. Return exactly the same JSON structure with the same ids, translating only the text values. Do not add or drop items or bullets.",
    prompt: (input) => {
      const lang = input.trim();
      if (!lang) throw new AiInputError(msg("Type the language to translate into."));
      const r = get();
      if (!hasContent(r)) throw new AiInputError(msg("Fill in your resume first."));
      return [`Translate into ${lang}.`, dataBlock("resume json", JSON.stringify(translatable(r)))].join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          headline: { type: "string" },
          sections: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                text: { type: "string" },
                items: { type: "array", items: { type: "object", properties: { id: { type: "string" }, title: { type: "string" }, subtitle: { type: "string" }, location: { type: "string" }, meta: { type: "string" }, bullets: { type: "array", items: { type: "string" } } }, required: ["id"] } },
              },
              required: ["id"],
            },
          },
        },
        required: ["sections"],
      },
      parse: (v) => mergeTranslation(get(), v),
    },
    apply: (r) => set(r, msg("Translated")),
    applyLabel: msg("Replace with translation"),
    maxOutput: 9000,
  });
}
