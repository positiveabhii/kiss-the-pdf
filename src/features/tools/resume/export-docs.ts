import { fontChoice } from "./fonts";
import { contactItems, dateRange, displayUrl, formatDate, hasEntryContent, hrefFor, KIND_INFO, plain, visibleSections, type Entry, type Resume, type Section } from "./model";
import { templateFor } from "./templates";

/**
 * Word (.docx) and plain-text versions of a resume. Both are single-column
 * and use real headings, so they paste cleanly into job portals and parse
 * well in applicant tracking systems, whatever template the PDF uses.
 */

const isDated = (s: Section) => s.kind === "certifications" || s.kind === "awards" || s.kind === "publications";

function entryDate(r: Resume, s: Section, e: Entry): string {
  return isDated(s) ? formatDate(e.end || e.start, r.settings.dateFormat) : dateRange(e, r.settings.dateFormat);
}

// ---------------------------------------------------------------------------
// Plain text
// ---------------------------------------------------------------------------

export function resumeToText(r: Resume): string {
  const out: string[] = [];
  const c = r.contact;
  if (c.name.trim()) out.push(c.name.trim().toUpperCase());
  if (c.title.trim()) out.push(c.title.trim());
  const contact = contactItems(c).map((i) => i.text);
  if (contact.length) out.push(contact.join(" | "));
  for (const s of visibleSections(r)) {
    out.push("", (s.title || KIND_INFO[s.kind].title).toUpperCase());
    if (KIND_INFO[s.kind].text) {
      out.push(...plain(s.text).split(/\n+/).map((l) => l.replace(/\t+| {3,}/g, "    ").trim()).filter(Boolean));
      continue;
    }
    const items = s.items.filter(hasEntryContent);
    if (s.kind === "skills") {
      for (const e of items) out.push(e.title && e.subtitle ? `${plain(e.title)}: ${plain(e.subtitle)}` : plain(e.subtitle || e.title));
      continue;
    }
    if (s.kind === "languages") {
      out.push(items.map((e) => (e.subtitle ? `${e.title} (${e.subtitle})` : e.title)).join(", "));
      continue;
    }
    if (s.kind === "details") {
      for (const e of items) out.push(`${e.title}: ${e.subtitle}`);
      continue;
    }
    if (s.kind === "list") {
      out.push(items.map((e) => e.title).join(", "));
      continue;
    }
    for (const e of items) {
      const head = [plain(e.title), [e.subtitle, e.location].filter((x) => x.trim()).join(", ")].filter((x) => x.trim()).join(" — ");
      const date = entryDate(r, s, e);
      out.push(date ? `${head} (${date})` : head);
      if (e.meta.trim()) out.push(plain(e.meta));
      if (e.link.trim()) out.push(displayUrl(e.link));
      for (const b of e.bullets.filter((x) => x.trim())) out.push(`- ${plain(b).trim()}`);
    }
  }
  return out.join("\n").trim() + "\n";
}

// ---------------------------------------------------------------------------
// Word
// ---------------------------------------------------------------------------

type Docx = typeof import("docx");

function runsFromRich(d: Docx, text: string, base: { font: string; size: number; color?: string }) {
  const parts = text.split("**");
  const balanced = parts.length % 2 === 1;
  return parts
    .map((t, i) => ({ t, bold: i % 2 === 1 && (balanced || i < parts.length - 1) }))
    .filter((p) => p.t)
    .map((p) => new d.TextRun({ text: p.t, bold: p.bold, font: base.font, size: base.size, color: base.color }));
}

/** Builds the Word document (exported for tests). */
export async function buildDocx(r: Resume) {
  const d: Docx = await import("docx");
  const t = templateFor(r.settings.template);
  const font = fontChoice(r.settings.font).label;
  const accent = (/^#[0-9a-f]{6}$/i.test(r.settings.accent) ? r.settings.accent : t.accent).slice(1).toUpperCase();
  const size = Math.round(t.bodySize * r.settings.fontScale * 2 + 1); // half-points, a touch larger: Word renders smaller than PDF
  const letter = r.settings.pageSize === "Letter";
  const pageW = letter ? 12240 : 11906;
  const margin = 850;
  const right = pageW - margin * 2;
  const muted = "5F636D";
  const text = { font, size };
  const children: InstanceType<Docx["Paragraph"]>[] = [];
  const P = (o: ConstructorParameters<Docx["Paragraph"]>[0]) => children.push(new d.Paragraph(o));

  const c = r.contact;
  P({ children: [new d.TextRun({ text: c.name.trim() || "Your Name", bold: true, font, size: Math.round(t.nameSize * 2), color: "16181D" })], spacing: { after: 40 } });
  if (c.title.trim()) P({ children: [new d.TextRun({ text: c.title.trim(), font, size: size + 4, color: accent })], spacing: { after: 60 } });
  const items = contactItems(c);
  if (items.length) {
    const kids: (InstanceType<Docx["TextRun"]> | InstanceType<Docx["ExternalHyperlink"]>)[] = [];
    items.forEach((it, i) => {
      if (i) kids.push(new d.TextRun({ text: "  |  ", font, size: size - 1, color: "B0B3BA" }));
      const run = new d.TextRun({ text: it.text, font, size: size - 1, color: it.href ? accent : muted });
      kids.push(it.href ? new d.ExternalHyperlink({ link: it.href, children: [run] }) : run);
    });
    P({ children: kids, spacing: { after: 120 } });
  }

  for (const s of visibleSections(r)) {
    P({
      children: [new d.TextRun({ text: (s.title || KIND_INFO[s.kind].title).toUpperCase(), bold: true, font, size: size + 2, color: accent })],
      heading: d.HeadingLevel.HEADING_2,
      border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: accent, space: 2 } },
      spacing: { before: 220, after: 100 },
      keepNext: true,
    });
    if (KIND_INFO[s.kind].text) {
      for (const para of s.text.split(/\n+/).map((x) => x.trim()).filter(Boolean)) {
        const split = /^(.*?\S)(?:\t+| {3,})(\S.*)$/.exec(para);
        if (split) P({ children: [...runsFromRich(d, split[1], text), new d.TextRun({ text: `\t${plain(split[2])}`, bold: true, font, size })], tabStops: [{ type: d.TabStopType.RIGHT, position: right }], spacing: { after: 60 } });
        else P({ children: runsFromRich(d, para, text), spacing: { after: 80 } });
      }
      continue;
    }
    const list = s.items.filter(hasEntryContent);
    if (s.kind === "skills") {
      for (const e of list) {
        const kids = e.title.trim() && e.subtitle.trim() ? [new d.TextRun({ text: `${plain(e.title).replace(/:$/, "")}: `, bold: true, font, size }), ...runsFromRich(d, e.subtitle, text)] : runsFromRich(d, e.subtitle || e.title, text);
        P({ children: kids, spacing: { after: 40 } });
      }
      continue;
    }
    if (s.kind === "languages" || s.kind === "list") {
      const line = list.map((e) => (s.kind === "languages" && e.subtitle ? `${e.title} (${e.subtitle})` : e.title)).join(s.kind === "list" ? "  ·  " : ", ");
      P({ children: [new d.TextRun({ text: line, font, size })] });
      continue;
    }
    if (s.kind === "details") {
      for (const e of list) P({ children: [new d.TextRun({ text: `${e.title}:`, bold: true, font, size }), new d.TextRun({ text: `\t${e.subtitle}`, font, size })], tabStops: [{ type: d.TabStopType.LEFT, position: 2300 }], spacing: { after: 30 } });
      continue;
    }
    list.forEach((e, i) => {
      const date = entryDate(r, s, e);
      const titleKids: (InstanceType<Docx["TextRun"]> | InstanceType<Docx["ExternalHyperlink"]>)[] = [new d.TextRun({ text: plain(e.title || e.subtitle), bold: true, font, size: size + 1 })];
      if (e.link.trim()) {
        const href = hrefFor("url", e.link);
        const run = new d.TextRun({ text: `  ${displayUrl(e.link)}`, font, size: size - 1, color: accent });
        titleKids.push(href ? new d.ExternalHyperlink({ link: href, children: [run] }) : run);
      }
      if (date) titleKids.push(new d.TextRun({ text: `\t${date}`, font, size: size - 1, color: muted }));
      P({ children: titleKids, tabStops: [{ type: d.TabStopType.RIGHT, position: right }], spacing: { before: i ? 140 : 0, after: 20 }, keepNext: true });
      const sub = e.title ? e.subtitle.trim() : "";
      if (sub || e.location.trim()) {
        const kids = [new d.TextRun({ text: sub || e.location.trim(), font, size, color: t.subtitleAccent ? accent : "30333A" })];
        if (sub && e.location.trim()) kids.push(new d.TextRun({ text: `\t${e.location.trim()}`, font, size: size - 1, color: muted }));
        P({ children: kids, tabStops: [{ type: d.TabStopType.RIGHT, position: right }], spacing: { after: 20 }, keepNext: true });
      }
      if (e.meta.trim()) P({ children: [new d.TextRun({ text: plain(e.meta), font, size: size - 1, color: muted })], spacing: { after: 20 } });
      for (const b of e.bullets.filter((x) => x.trim())) P({ children: runsFromRich(d, b.trim(), text), numbering: { reference: "resume-bullets", level: 0 }, spacing: { after: 30 } });
    });
  }

  const name = c.name.trim();
  return new d.Document({
    creator: "KissThePDF Resume Maker",
    title: name ? `${name} – Resume` : "Resume",
    description: c.title.trim() || "Resume",
    styles: { default: { document: { run: { font, size } } } },
    numbering: {
      config: [
        {
          reference: "resume-bullets",
          levels: [{ level: 0, format: d.LevelFormat.BULLET, text: "•", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 220 } } } }],
        },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: pageW, height: letter ? 15840 : 16838 }, margin: { top: margin, bottom: margin, left: margin, right: margin } } },
        children,
      },
    ],
  });
}

export async function resumeToDocxBlob(r: Resume): Promise<Blob> {
  const d = await import("docx");
  return d.Packer.toBlob(await buildDocx(r));
}
