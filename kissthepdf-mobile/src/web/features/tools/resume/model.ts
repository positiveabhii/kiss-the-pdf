// Copied from kissthepdf-web/src/features/tools/resume/model.ts by scripts/sync-from-web.mjs (source sha256 c681b32ee6d0).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * The resume data model: what the editor edits, what is saved in the browser,
 * exported as JSON and laid out into pages. Pure and DOM-free (unit-tested).
 */

export type SectionKind =
  | "summary"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "certifications"
  | "awards"
  | "languages"
  | "volunteering"
  | "publications"
  | "list"
  | "details"
  | "text"
  | "custom";

/** One entry of a section. Which fields are used depends on the section kind (see KIND_INFO). */
export type Entry = {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  /** "YYYY-MM", "YYYY" or "". */
  start: string;
  end: string;
  /** "Present" instead of an end date. */
  current: boolean;
  /** Extra line: CGPA / percentage, tech stack, credential ID, authors… */
  meta: string;
  link: string;
  bullets: string[];
  /** 0 = no level, 1–5. Skills and languages. */
  level: number;
};

export type Section = {
  id: string;
  kind: SectionKind;
  title: string;
  hidden: boolean;
  /** Summary and free-text sections. */
  text: string;
  items: Entry[];
};

export type Contact = {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  /** Any other link or handle (Behance, Dribbble, X…). */
  other: string;
  /** Square JPEG data URL, or "". */
  photo: string;
};

export type Density = "compact" | "normal" | "relaxed";
export type DateFormat = "mon-yyyy" | "month-yyyy" | "mm-yyyy" | "yyyy";
export type SkillStyle = "auto" | "inline" | "tags" | "bars";

export type Settings = {
  template: string;
  /** Body font slug (see fonts.ts). */
  font: string;
  /** Heading font slug; "" uses the template's choice. */
  headingFont: string;
  accent: string;
  pageSize: "A4" | "Letter";
  density: Density;
  /** Multiplies every font size: 0.85–1.15. */
  fontScale: number;
  targetPages: 1 | 2;
  dateFormat: DateFormat;
  showPhoto: boolean;
  skillStyle: SkillStyle;
};

export type Resume = {
  version: 1;
  contact: Contact;
  sections: Section[];
  settings: Settings;
  /** Example this resume was started from (for the role pages). */
  origin?: string;
};

export type KindInfo = {
  label: string;
  /** Default section heading. */
  title: string;
  /** Field labels; a missing label hides the field in the editor. */
  fields: Partial<Record<"title" | "subtitle" | "location" | "dates" | "date" | "meta" | "link" | "bullets" | "level", string>>;
  placeholders?: Partial<Record<"title" | "subtitle" | "location" | "meta" | "link" | "bullets", string>>;
  /** Free-text section (summary, declaration) rather than entries. */
  text?: boolean;
  addLabel?: string;
  hint?: string;
};

export const KIND_INFO: Record<SectionKind, KindInfo> = {
  summary: { label: "Summary", title: "Summary", fields: {}, text: true, hint: "Two to four lines: who you are, your strongest skills and what you want next." },
  experience: {
    label: "Experience",
    title: "Experience",
    fields: { title: "Job title", subtitle: "Company", location: "Location", dates: "Dates", bullets: "Achievements (one per line)" },
    placeholders: { title: "Senior Software Engineer", subtitle: "Company name", location: "City, Country", bullets: "Cut checkout latency by 38% by moving pricing to a cached service\nLed a team of 4 engineers…" },
    addLabel: "Add job",
  },
  education: {
    label: "Education",
    title: "Education",
    fields: { title: "Degree or course", subtitle: "School or university", location: "Location", dates: "Dates", meta: "Score (CGPA, %, GPA)", bullets: "Highlights (optional, one per line)" },
    placeholders: { title: "B.Tech, Computer Science", subtitle: "University name", meta: "CGPA 8.7/10", bullets: "Relevant coursework: Data Structures, DBMS, Operating Systems" },
    addLabel: "Add education",
  },
  projects: {
    label: "Projects",
    title: "Projects",
    fields: { title: "Project", subtitle: "Role or context", meta: "Tools and tech", link: "Link", dates: "Dates", bullets: "What you built and the result (one per line)" },
    placeholders: { title: "Expense splitter app", subtitle: "Personal project", meta: "React, Node.js, PostgreSQL", link: "github.com/you/project" },
    addLabel: "Add project",
  },
  skills: {
    label: "Skills",
    title: "Skills",
    fields: { title: "Group", subtitle: "Skills (comma separated)", level: "Level (optional)" },
    placeholders: { title: "Languages", subtitle: "Python, SQL, TypeScript" },
    addLabel: "Add skill group",
    hint: "Group related skills (Languages, Tools, Cloud). A level is optional and only drawn by templates that show bars.",
  },
  certifications: {
    label: "Certifications",
    title: "Certifications",
    fields: { title: "Certification", subtitle: "Issued by", date: "Date", meta: "Credential ID (optional)", link: "Link" },
    placeholders: { title: "AWS Certified Solutions Architect – Associate", subtitle: "Amazon Web Services" },
    addLabel: "Add certification",
  },
  awards: {
    label: "Awards",
    title: "Awards & Achievements",
    fields: { title: "Award or achievement", subtitle: "Awarded by", date: "Date", meta: "Detail (optional)" },
    placeholders: { title: "Employee of the Quarter", subtitle: "Company or organisation", meta: "Top 1% of 2,400 engineers" },
    addLabel: "Add award",
  },
  languages: {
    label: "Languages",
    title: "Languages",
    fields: { title: "Language", subtitle: "Proficiency", level: "Level (optional)" },
    placeholders: { title: "Hindi", subtitle: "Native / Fluent / Professional / B2" },
    addLabel: "Add language",
  },
  volunteering: {
    label: "Volunteering",
    title: "Volunteering",
    fields: { title: "Role", subtitle: "Organisation", location: "Location", dates: "Dates", bullets: "What you did (one per line)" },
    placeholders: { title: "Volunteer mentor", subtitle: "Organisation name" },
    addLabel: "Add volunteering",
  },
  publications: {
    label: "Publications",
    title: "Publications",
    fields: { title: "Title", subtitle: "Journal, conference or publisher", meta: "Authors", date: "Date", link: "Link (DOI or URL)" },
    placeholders: { title: "Paper or article title", meta: "Rao N., Iyer K.", link: "doi.org/10.xxxx/xxxxx" },
    addLabel: "Add publication",
  },
  list: {
    label: "Simple list",
    title: "Interests",
    fields: { title: "Item" },
    placeholders: { title: "Trail running" },
    addLabel: "Add item",
    hint: "Short items shown on one line, e.g. interests, coursework or tools.",
  },
  details: {
    label: "Personal details",
    title: "Personal Details",
    fields: { title: "Label", subtitle: "Value" },
    placeholders: { title: "Date of birth", subtitle: "14 March 1996" },
    addLabel: "Add detail",
    hint: "Common in Indian and some Gulf and European CVs. Leave this out for US, UK, Canadian and Australian applications.",
  },
  text: { label: "Free text", title: "Declaration", fields: {}, text: true, hint: "A paragraph such as an objective, declaration or cover note." },
  custom: {
    label: "Custom section",
    title: "Leadership",
    fields: { title: "Title", subtitle: "Organisation", location: "Location", dates: "Dates", meta: "Detail", link: "Link", bullets: "Points (one per line)" },
    addLabel: "Add entry",
  },
};

/** Kinds offered in "Add section", in a sensible order. */
export const ADDABLE_KINDS: SectionKind[] = ["summary", "experience", "education", "projects", "skills", "certifications", "awards", "languages", "volunteering", "publications", "list", "details", "text", "custom"];

let counter = 0;
/** Short unique id (good enough for keys in one browser). */
export function uid(prefix = "x"): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}${counter.toString(36)}`;
}

export function newEntry(patch: Partial<Entry> = {}): Entry {
  return { id: uid("e"), title: "", subtitle: "", location: "", start: "", end: "", current: false, meta: "", link: "", bullets: [], level: 0, ...patch };
}

export function newSection(kind: SectionKind, patch: Partial<Section> = {}): Section {
  return { id: uid("s"), kind, title: KIND_INFO[kind].title, hidden: false, text: "", items: [], ...patch };
}

export const DEFAULT_SETTINGS: Settings = {
  template: "ats-clean",
  font: "source-sans-3",
  headingFont: "",
  accent: "#1f4e79",
  pageSize: "A4",
  density: "normal",
  fontScale: 1,
  targetPages: 1,
  dateFormat: "mon-yyyy",
  showPhoto: true,
  skillStyle: "auto",
};

export const EMPTY_CONTACT: Contact = { name: "", title: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "", other: "", photo: "" };

/** A blank resume with the usual sections, ready to fill in. */
export function blankResume(settings: Partial<Settings> = {}): Resume {
  return {
    version: 1,
    contact: { ...EMPTY_CONTACT },
    sections: [
      newSection("summary"),
      newSection("experience", { items: [newEntry()] }),
      newSection("education", { items: [newEntry()] }),
      newSection("skills", { items: [newEntry()] }),
    ],
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

/** Deep copy with fresh ids (duplicate a resume, load an example twice). */
export function cloneResume(r: Resume): Resume {
  return {
    ...r,
    contact: { ...r.contact },
    settings: { ...r.settings },
    sections: r.sections.map((s) => ({ ...s, id: uid("s"), items: s.items.map((e) => ({ ...e, id: uid("e"), bullets: [...e.bullets] })) })),
  };
}

// ---------------------------------------------------------------------------
// Validation of saved / imported data
// ---------------------------------------------------------------------------

const str = (v: unknown, max = 4000): string => (typeof v === "string" ? v.slice(0, max) : typeof v === "number" ? String(v) : "");
const KINDS = Object.keys(KIND_INFO) as SectionKind[];
const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;

function normDate(v: unknown): string {
  const s = str(v, 20).trim();
  return DATE_RE.test(s) ? s : "";
}

function normEntry(v: unknown): Entry {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const bullets = Array.isArray(o.bullets) ? o.bullets.map((b) => str(b, 1000)).filter((b) => b.trim()) : typeof o.bullets === "string" ? o.bullets.split("\n").filter((b) => b.trim()) : [];
  const level = Number(o.level);
  return {
    id: str(o.id, 60) || uid("e"),
    title: str(o.title, 300),
    subtitle: str(o.subtitle, 600),
    location: str(o.location, 200),
    start: normDate(o.start),
    end: normDate(o.end),
    current: o.current === true,
    meta: str(o.meta, 600),
    link: str(o.link, 500),
    bullets: bullets.slice(0, 40),
    level: Number.isFinite(level) ? Math.max(0, Math.min(5, Math.round(level))) : 0,
  };
}

/**
 * Turns anything (saved data, an imported JSON file) into a valid Resume.
 * Throws an Error with a helpful message when it clearly isn't a resume.
 */
export function normalizeResume(input: unknown): Resume {
  let v = input;
  if (v && typeof v === "object" && "resume" in v && (v as { format?: unknown }).format === RESUME_FILE_FORMAT) v = (v as { resume: unknown }).resume;
  if (!v || typeof v !== "object") throw new Error("This file isn't a resume saved by KissThePDF Resume Maker.");
  const o = v as Record<string, unknown>;
  if (!o.contact && !Array.isArray(o.sections)) throw new Error("This JSON has no contact details or sections, so it isn't a saved resume.");
  const c = (o.contact && typeof o.contact === "object" ? o.contact : {}) as Record<string, unknown>;
  const photo = str(c.photo, 2_000_000);
  const contact: Contact = {
    name: str(c.name, 120),
    title: str(c.title, 160),
    email: str(c.email, 160),
    phone: str(c.phone, 60),
    location: str(c.location, 160),
    linkedin: str(c.linkedin, 300),
    github: str(c.github, 300),
    website: str(c.website, 300),
    other: str(c.other, 300),
    photo: /^data:image\/(png|jpe?g);base64,/.test(photo) ? photo : "",
  };
  const sections: Section[] = (Array.isArray(o.sections) ? o.sections : []).slice(0, 40).flatMap((s): Section[] => {
    if (!s || typeof s !== "object") return [];
    const so = s as Record<string, unknown>;
    const kind = KINDS.includes(so.kind as SectionKind) ? (so.kind as SectionKind) : "custom";
    return [
      {
        id: str(so.id, 60) || uid("s"),
        kind,
        title: str(so.title, 120) || KIND_INFO[kind].title,
        hidden: so.hidden === true,
        text: str(so.text, 6000),
        items: (Array.isArray(so.items) ? so.items : []).slice(0, 60).map(normEntry),
      },
    ];
  });
  // Ids must be unique for React keys and AI targeting.
  const seen = new Set<string>();
  for (const s of sections) {
    if (seen.has(s.id)) s.id = uid("s");
    seen.add(s.id);
    for (const e of s.items) {
      if (seen.has(e.id)) e.id = uid("e");
      seen.add(e.id);
    }
  }
  const st = (o.settings && typeof o.settings === "object" ? o.settings : {}) as Record<string, unknown>;
  const scale = Number(st.fontScale);
  const settings: Settings = {
    template: str(st.template, 60) || DEFAULT_SETTINGS.template,
    font: str(st.font, 60) || DEFAULT_SETTINGS.font,
    headingFont: str(st.headingFont, 60),
    accent: HEX_RE.test(str(st.accent)) ? str(st.accent) : DEFAULT_SETTINGS.accent,
    pageSize: st.pageSize === "Letter" ? "Letter" : "A4",
    density: st.density === "compact" || st.density === "relaxed" ? st.density : "normal",
    fontScale: Number.isFinite(scale) ? Math.max(0.85, Math.min(1.15, scale)) : 1,
    targetPages: st.targetPages === 2 ? 2 : 1,
    dateFormat: (["mon-yyyy", "month-yyyy", "mm-yyyy", "yyyy"] as const).includes(st.dateFormat as DateFormat) ? (st.dateFormat as DateFormat) : "mon-yyyy",
    showPhoto: st.showPhoto !== false,
    skillStyle: (["auto", "inline", "tags", "bars"] as const).includes(st.skillStyle as SkillStyle) ? (st.skillStyle as SkillStyle) : "auto",
  };
  return { version: 1, contact, sections, settings, ...(typeof o.origin === "string" ? { origin: o.origin.slice(0, 60) } : {}) };
}

export const RESUME_FILE_FORMAT = "kissthepdf-resume";

/** JSON file contents for "Save JSON". */
export function resumeToJson(r: Resume): string {
  return JSON.stringify({ format: RESUME_FILE_FORMAT, version: 1, savedAt: new Date().toISOString(), resume: r }, null, 2);
}

// ---------------------------------------------------------------------------
// Dates and text helpers
// ---------------------------------------------------------------------------

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_NAMES = MONTH;

/** "2021-04" → "Apr 2021" (or another format); "2021" stays "2021". */
export function formatDate(d: string, fmt: DateFormat): string {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(d);
  if (!m) return "";
  const [, y, mm] = m;
  if (!mm || fmt === "yyyy") return y;
  const i = Number(mm) - 1;
  if (fmt === "month-yyyy") return `${MONTH[i]} ${y}`;
  if (fmt === "mm-yyyy") return `${mm}/${y}`;
  return `${MON[i]} ${y}`;
}

/** "Apr 2021 – Present", "2019 – 2023", "Mar 2024". */
export function dateRange(e: Pick<Entry, "start" | "end" | "current">, fmt: DateFormat): string {
  const a = formatDate(e.start, fmt);
  const b = e.current ? "Present" : formatDate(e.end, fmt);
  if (a && b) return a === b ? a : `${a} – ${b}`;
  return a || b;
}

/** Month index (year*12+month) for comparisons; "YYYY" counts as January. */
export function dateValue(d: string): number | null {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(d);
  if (!m) return null;
  return Number(m[1]) * 12 + (m[2] ? Number(m[2]) - 1 : 0);
}

/** "https://www.linkedin.com/in/ana/" → "linkedin.com/in/ana". */
export function displayUrl(u: string): string {
  return u.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
}

/** A clickable URL for a link field, or "" when it doesn't look like one. */
export function hrefFor(kind: "email" | "phone" | "url", v: string): string {
  const s = v.trim();
  if (!s) return "";
  if (kind === "email") return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) ? `mailto:${s}` : "";
  if (kind === "phone") {
    const digits = s.replace(/[^\d+]/g, "");
    return digits.replace(/\D/g, "").length >= 6 ? `tel:${digits}` : "";
  }
  if (/^https?:\/\//i.test(s)) return s;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? `https://${s}` : "";
}

/** Strips the **bold** markers used in bullets. */
export function plain(s: string): string {
  return s.replace(/\*\*/g, "");
}

/** Initials for monogram templates: "Ananya R. Iyer" → "AI". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((p) => /^\p{L}/u.test(p));
  if (!parts.length) return "";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Visible sections that have something to show. */
export function visibleSections(r: Resume): Section[] {
  return r.sections.filter((s) => !s.hidden && (KIND_INFO[s.kind].text ? s.text.trim() : s.items.some(hasEntryContent)));
}

export function hasEntryContent(e: Entry): boolean {
  return !!(e.title.trim() || e.subtitle.trim() || e.bullets.some((b) => b.trim()) || e.meta.trim());
}

/** Contact items in display order with their link targets. */
export function contactItems(c: Contact): { key: keyof Contact; text: string; href: string }[] {
  const out: { key: keyof Contact; text: string; href: string }[] = [];
  const add = (key: keyof Contact, kind: "email" | "phone" | "url" | "none") => {
    const v = c[key].trim();
    if (!v) return;
    out.push({ key, text: kind === "url" ? displayUrl(v) : v, href: kind === "none" ? "" : hrefFor(kind, v) });
  };
  add("email", "email");
  add("phone", "phone");
  add("location", "none");
  add("linkedin", "url");
  add("github", "url");
  add("website", "url");
  add("other", "url");
  return out;
}

/** All the words of a resume as plain text (counts, keyword matching, AI). */
export function resumeWords(r: Resume): string {
  const parts: string[] = [r.contact.name, r.contact.title];
  for (const s of visibleSections(r)) {
    parts.push(s.title, s.text);
    for (const e of s.items) parts.push(e.title, e.subtitle, e.location, e.meta, ...e.bullets);
  }
  return plain(parts.filter(Boolean).join("\n"));
}
