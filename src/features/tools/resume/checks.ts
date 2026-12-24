import { contactItems, dateValue, hasEntryContent, plain, resumeWords, visibleSections, type Entry, type Resume, type Section } from "./model";
import { templateFor } from "./templates";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

/**
 * Resume checks that run locally: ATS readiness, writing quality, dates and
 * length. Each issue says what to fix and points at where it is.
 */

export type IssueLevel = "error" | "warn" | "tip";
export type Issue = { id: string; level: IssueLevel; title: string; detail?: string; sectionId?: string; entryId?: string };
export type Stats = { words: number; characters: number; bullets: number; avgBulletWords: number; summaryWords: number; withNumbers: number };
export type Report = { score: number; issues: Issue[]; stats: Stats };

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const WEAK = /^(responsible for|worked on|helped( to)?|assisted( with| in)?|duties included|tasked with|involved in|participated in|handled)\b/i;
const PRONOUN = /\b(I|my|me|myself)\b/;
const PLACEHOLDER = /\[[^\]]{0,40}\]|\bX{2,}\b|\bTBD\b/;
const STANDARD = {
  experience: /experience|employment|work history|career|internship|professional|positions/i,
  education: /education|academic|qualification/i,
  skills: /skill|competenc|expertise|technolog|tools/i,
};

function monthNow(today?: string): number {
  const d = today ? new Date(`${today}T00:00:00`) : new Date();
  return d.getFullYear() * 12 + d.getMonth();
}

export function checkResume(r: Resume, opts: { pages: number; missing?: string[]; today?: string; t?: Translate } = { pages: 1 }): Report {
  const t = opts.t ?? makeTranslate(undefined);
  const issues: Issue[] = [];
  const add = (i: Issue) => issues.push(i);
  const c = r.contact;
  const secs = visibleSections(r);
  const has = (k: Section["kind"]) => secs.some((s) => s.kind === k);
  const tpl = templateFor(r.settings.template);

  // --- Contact --------------------------------------------------------------
  if (!c.name.trim()) add({ id: "name", level: "error", title: t("Add your name"), detail: t("Your name is the first thing a recruiter and an ATS look for.") });
  if (!c.email.trim()) add({ id: "email", level: "error", title: t("Add an email address"), detail: t("Recruiters reply by email; most ATS forms are pre-filled from it.") });
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(c.email.trim())) add({ id: "email-format", level: "error", title: t("Check your email address"), detail: t('"{email}" doesn\'t look like a valid address.', { email: c.email.trim() }) });
  if (!c.phone.trim()) add({ id: "phone", level: "warn", title: t("Add a phone number"), detail: t("Include the country code if you apply abroad, e.g. +91 98450 12345.") });
  if (!c.location.trim()) add({ id: "location", level: "tip", title: t("Add your city"), detail: t("City and country (no full address) helps recruiters filter by location.") });
  if (!c.linkedin.trim()) add({ id: "linkedin", level: "tip", title: t("Add your LinkedIn profile"), detail: t("Most recruiters check it; use the short form linkedin.com/in/your-name.") });
  const longLinks = contactItems(c).filter((i) => i.text.length > 45);
  if (longLinks.length) add({ id: "long-link", level: "tip", title: t("Shorten long links"), detail: t("{link}… Use a short custom URL so it fits on one line.", { link: longLinks[0].text.slice(0, 40) }) });

  // --- Sections -------------------------------------------------------------
  if (!has("experience")) {
    const student = has("education") && (has("projects") || secs.some((s) => s.kind === "custom"));
    add({ id: "no-experience", level: student ? "tip" : "warn", title: student ? t("No work experience yet? That's fine") : t("Add your work experience"), detail: student ? t("Lead with education and projects, and add internships, part-time work or positions of responsibility as Experience.") : t("Experience is the section recruiters read first. Add your jobs with dates and achievements.") });
  }
  if (!has("education")) add({ id: "no-education", level: "warn", title: t("Add your education"), detail: t("Most ATS filters check for a degree or qualification.") });
  if (!has("skills")) add({ id: "no-skills", level: "warn", title: t("Add a skills section"), detail: t("List the tools and skills from the job description that you really have; ATS keyword matching relies on it.") });
  const summary = secs.find((s) => s.kind === "summary");
  if (!summary) add({ id: "no-summary", level: "tip", title: t("Consider a short summary"), detail: t("Two to four lines at the top with your role, years of experience and strongest skills.") });
  else if (words(summary.text) > 90) add({ id: "long-summary", level: "tip", title: t("Shorten your summary"), detail: t("{count} words. Aim for 40 to 80: recruiters skim it in seconds.", { count: words(summary.text) }), sectionId: summary.id });

  for (const s of secs) {
    const re = STANDARD[s.kind as keyof typeof STANDARD];
    if (re && !re.test(s.title)) add({ id: `heading-${s.id}`, level: "tip", title: t('Use a standard heading for "{title}"', { title: s.title }), detail: t('ATS parsers look for common headings such as "{heading}".', { heading: s.kind === "experience" ? "Experience" : s.kind === "education" ? "Education" : "Skills" }), sectionId: s.id });
  }

  // --- Bullets ----------------------------------------------------------------
  const work = secs.filter((s) => s.kind === "experience" || s.kind === "projects" || s.kind === "volunteering" || s.kind === "custom");
  const bullets: { text: string; s: Section; e: Entry }[] = [];
  for (const s of work) for (const e of s.items) for (const b of e.bullets) if (b.trim()) bullets.push({ text: plain(b).trim(), s, e });
  const long = bullets.filter((b) => words(b.text) > 35 || b.text.length > 240);
  if (long.length) add({ id: "long-bullets", level: "warn", title: t(long.length > 1 ? msg("{count} bullets are too long") : msg("{count} bullet is too long"), { count: long.length }), detail: t('Keep each to one or two lines (under about 30 words). First: "{text}…"', { text: long[0].text.slice(0, 70) }), sectionId: long[0].s.id, entryId: long[0].e.id });
  const exp = bullets.filter((b) => b.s.kind === "experience");
  const numbered = exp.filter((b) => /\d/.test(b.text));
  if (exp.length >= 4 && numbered.length / exp.length < 0.4) add({ id: "numbers", level: "warn", title: t("Add numbers to your achievements"), detail: t("Only {count} of {total} experience bullets include a number. Show scale and results: %, ₹/$, time saved, users, team size.", { count: numbered.length, total: exp.length }) });
  const weak = bullets.filter((b) => WEAK.test(b.text));
  if (weak.length) add({ id: "weak-verbs", level: "tip", title: t(weak.length > 1 ? msg("Start {count} bullets with a stronger verb") : msg("Start {count} bullet with a stronger verb"), { count: weak.length }), detail: t('"{text}…" Try Led, Built, Cut, Grew, Launched, Designed, Negotiated.', { text: weak[0].text.slice(0, 50) }), sectionId: weak[0].s.id, entryId: weak[0].e.id });
  const firstPerson = bullets.filter((b) => PRONOUN.test(b.text));
  if (firstPerson.length) add({ id: "pronouns", level: "tip", title: t("Drop I and my from bullets"), detail: t('Resume bullets usually start with the verb: "Built…", not "I built…". Found in {count}.', { count: firstPerson.length }), sectionId: firstPerson[0].s.id, entryId: firstPerson[0].e.id });
  const starts = new Map<string, number>();
  for (const b of bullets) {
    const v = b.text.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z-]/g, "");
    if (v && v.length > 2) starts.set(v, (starts.get(v) ?? 0) + 1);
  }
  const repeated = [...starts.entries()].filter(([, n]) => n > 3).sort((a, b) => b[1] - a[1]);
  if (repeated.length) add({ id: "repeat-verbs", level: "tip", title: t('"{verb}" starts {count} bullets', { verb: repeated[0][0], count: repeated[0][1] }), detail: t("Vary your verbs so each achievement stands out.") });
  const all = resumeWords(r);
  if (PLACEHOLDER.test(all) || PLACEHOLDER.test(secs.map((s) => s.text).join(" "))) add({ id: "placeholders", level: "error", title: t("Fill in the placeholders"), detail: t("Some text still contains [brackets], XX or TBD. Replace them with real details before you send it.") });

  // --- Dates ----------------------------------------------------------------
  const now = monthNow(opts.today);
  for (const s of secs.filter((s) => ["experience", "education", "volunteering", "projects", "custom"].includes(s.kind))) {
    for (const e of s.items.filter(hasEntryContent)) {
      const a = dateValue(e.start);
      const b = e.current ? now : dateValue(e.end);
      const label = e.title || e.subtitle || s.title;
      if (a !== null && b !== null && b < a) add({ id: `order-${e.id}`, level: "error", title: t("End date is before the start date"), detail: t('"{label}" ends before it starts.', { label }), sectionId: s.id, entryId: e.id });
      if (a !== null && a > now + 1) add({ id: `future-${e.id}`, level: "warn", title: t("Start date is in the future"), detail: t('"{label}" starts after this month. Check the year.', { label }), sectionId: s.id, entryId: e.id });
      if (s.kind === "experience" && a === null) add({ id: `nodate-${e.id}`, level: "warn", title: t("Add dates to every job"), detail: t('"{label}" has no start date. Recruiters and ATS expect month and year.', { label }), sectionId: s.id, entryId: e.id });
      if (s.kind === "experience" && a !== null && !e.current && !e.end) add({ id: `noend-${e.id}`, level: "tip", title: t("Add an end date or mark it Present"), detail: t('"{label}" has a start date only.', { label }), sectionId: s.id, entryId: e.id });
    }
    if (s.kind === "experience") {
      const dated = s.items.filter((e) => dateValue(e.start) !== null);
      const sorted = [...dated].sort((x, y) => dateValue(y.start)! - dateValue(x.start)!);
      if (dated.some((e, i) => e !== sorted[i])) add({ id: `chrono-${s.id}`, level: "tip", title: t("List jobs newest first"), detail: t("Reverse-chronological order is what recruiters and ATS expect."), sectionId: s.id });
      for (let i = 0; i + 1 < sorted.length; i++) {
        const later = dateValue(sorted[i].start)!;
        const prevEnd = sorted[i + 1].current ? now : dateValue(sorted[i + 1].end);
        if (prevEnd !== null && later - prevEnd > 6) {
          add({ id: `gap-${sorted[i].id}`, level: "tip", title: t('{months}-month gap before "{label}"', { months: later - prevEnd, label: sorted[i].title || sorted[i].subtitle }), detail: t("Gaps are normal. If asked, a short line (study, caregiving, relocation) in your summary or cover letter helps."), sectionId: s.id, entryId: sorted[i].id });
          break;
        }
      }
    }
  }

  // --- Length, layout and ATS -------------------------------------------------
  if (opts.pages > 2) add({ id: "too-long", level: "warn", title: t("{count} pages is long", { count: opts.pages }), detail: t("Most recruiters expect one page (under ~8 years of experience) or two. Academic CVs are the exception.") });
  else if (opts.pages > r.settings.targetPages) add({ id: "over-target", level: "warn", title: t("Runs to {pages} pages; your target is {target}", { pages: opts.pages, target: r.settings.targetPages }), detail: t("Use Fit to page, tighten the longest bullets or hide an older role.") });
  if (c.photo && r.settings.showPhoto && tpl.photo !== "none") add({ id: "photo", level: "tip", title: t("Photo included"), detail: t("Common in India, the Gulf and parts of Europe, but leave it out for the US, UK, Canada and Australia. ATS ignore photos.") });
  if (!tpl.ats) add({ id: "ats-template", level: "tip", title: t('"{name}" is a designed layout', { name: tpl.name }), detail: t("Columns, bands and graphics can confuse older applicant tracking systems. For online applications choose an ATS-friendly template; keep this one to email or print.") });
  if (secs.some((s) => s.kind === "details" && s.items.some((e) => /birth|age|marital|religion|father|gender|nationality/i.test(e.title)))) add({ id: "personal", level: "tip", title: t("Personal details included"), detail: t("Expected by many Indian and Gulf employers, but leave out date of birth, marital status and similar for US, UK, Canadian and Australian roles.") });
  if (opts.missing?.length) add({ id: "glyphs", level: "warn", title: t("Some characters can't be drawn in the PDF"), detail: t('{characters} show as "?". The PDF fonts cover Latin, Greek and Cyrillic letters and symbols such as ₹ € £; Hindi and other Indian scripts, Arabic, Chinese and emoji are not supported. Word export keeps them.', { characters: opts.missing.slice(0, 10).join(" ") }) });

  const bulletWords = bullets.reduce((a, b) => a + words(b.text), 0);
  const stats: Stats = {
    words: words(all),
    characters: all.replace(/\s/g, "").length,
    bullets: bullets.length,
    avgBulletWords: bullets.length ? Math.round(bulletWords / bullets.length) : 0,
    summaryWords: summary ? words(summary.text) : 0,
    withNumbers: bullets.filter((b) => /\d/.test(b.text)).length,
  };
  if (stats.words > 0 && stats.words < 150 && has("experience")) add({ id: "thin", level: "tip", title: t("Your resume is quite short"), detail: t("{count} words. Add two to four achievement bullets per recent role.", { count: stats.words }) });

  const weight = { error: 15, warn: 7, tip: 2 } as const;
  const score = Math.max(0, Math.min(100, 100 - issues.reduce((a, i) => a + weight[i.level], 0)));
  const order = { error: 0, warn: 1, tip: 2 } as const;
  issues.sort((a, b) => order[a.level] - order[b.level]);
  return { score, issues, stats };
}

// ---------------------------------------------------------------------------
// Job description keyword match (offline)
// ---------------------------------------------------------------------------

const STOP = new Set(
  "a an and are as at be been being but by can could do does for from had has have having he her his how i if in into is it its just may me more most must my no not of on or our ours out over own per please should so some such than that the their them then there these they this those through to too under up us very was we were what when where which while who whom why will with within without would you your yours about above after again against all am any because before below between both during each few further here itself once only other same she themselves until able across also among etc via using use used work working job role team teams candidate candidates looking strong good excellent ability experience years year plus preferred required requirements responsibilities responsible including include includes new well like make makes across day days within key help join company opportunity skills knowledge understanding environment"
    .split(" ")
);

/** Important terms from a job description and whether the resume mentions them. */
export function keywordMatch(r: Resume, jd: string, limit = 30): { term: string; count: number; found: boolean }[] {
  const text = jd.replace(/[‘’]/g, "'");
  const tokens = text.match(/[A-Za-z][A-Za-z0-9+#./-]*[A-Za-z0-9+#]|[A-Za-z]{2,}/g) ?? [];
  const counts = new Map<string, { term: string; count: number }>();
  const bump = (term: string, w = 1) => {
    const k = term.toLowerCase();
    const cur = counts.get(k);
    if (cur) cur.count += w;
    else counts.set(k, { term, count: w });
  };
  const clean = tokens.map((t) => t.replace(/[./-]+$/, ""));
  for (let i = 0; i < clean.length; i++) {
    const t = clean[i];
    const lower = t.toLowerCase();
    if (STOP.has(lower) || lower.length < 2 || /^\d/.test(t)) continue;
    // Tools and acronyms (SQL, Node.js, C++) count double; ordinary words need repetition.
    const techy = /[+#.]|[A-Z]{2,}|[a-z][A-Z]/.test(t);
    bump(t, techy ? 2 : 1);
    const next = clean[i + 1];
    if (next && !STOP.has(next.toLowerCase()) && next.length >= 2 && !/^\d/.test(next)) bump(`${t} ${next}`, 0.75);
  }
  // A phrase whose words always appear together ("Power BI") outranks its parts.
  const occ = new Map<string, number>();
  for (let i = 0; i < clean.length; i++) {
    const a = clean[i].toLowerCase();
    occ.set(a, (occ.get(a) ?? 0) + 1);
    if (clean[i + 1]) {
      const b = `${a} ${clean[i + 1].toLowerCase()}`;
      occ.set(b, (occ.get(b) ?? 0) + 1);
    }
  }
  for (const [k, v] of counts) {
    const parts = k.split(" ");
    if (parts.length !== 2 || (occ.get(k) ?? 0) < 2) continue;
    if (parts.every((p) => occ.get(p) === occ.get(k))) v.count = Math.max(...parts.map((p) => counts.get(p)?.count ?? 0)) + 0.5;
  }
  const resume = ` ${resumeWords(r).toLowerCase()} `;
  const has = (term: string) => new RegExp(`(^|[^a-z0-9+#])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9+#]|$)`).test(resume);
  const ranked = [...counts.values()].filter((v) => v.count >= 1.5).sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));
  const out: { term: string; count: number; found: boolean }[] = [];
  for (const v of ranked) {
    // Skip a single word already covered by a stronger phrase, and vice versa.
    if (out.some((o) => o.term.toLowerCase().includes(v.term.toLowerCase()) || v.term.toLowerCase().includes(o.term.toLowerCase()))) continue;
    out.push({ term: v.term, count: Math.round(v.count), found: has(v.term) });
    if (out.length >= limit) break;
  }
  return out;
}
