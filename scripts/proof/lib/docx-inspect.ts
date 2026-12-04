/**
 * Counts what a .docx actually contains by reading word/document.xml:
 * paragraphs, built-in heading styles, list items, tables, inline images and
 * the plain text. Used to report what survived PDF to Word, measured on the
 * file rather than taken from the converter's own summary.
 */
export interface DocxInspection {
  paragraphs: number;
  headings: { 1: number; 2: number; 3: number; total: number };
  listItems: number;
  tables: number;
  images: number;
  text: string;
  words: number;
}

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");

export function inspectDocumentXml(xml: string): DocxInspection {
  const paras = xml.match(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g) ?? [];
  const headings = { 1: 0, 2: 0, 3: 0, total: 0 };
  let listItems = 0;
  const lines: string[] = [];
  for (const p of paras) {
    const style = p.match(/<w:pStyle w:val="([^"]+)"/)?.[1] ?? "";
    const h = style.match(/^Heading([123])$/i);
    if (h) {
      headings[Number(h[1]) as 1 | 2 | 3]++;
      headings.total++;
    }
    if (/<w:numPr>/.test(p)) listItems++;
    const t = (p.match(/<w:t(?: [^>]*)?>[\s\S]*?<\/w:t>/g) ?? []).map((x) => decode(x.replace(/<[^>]+>/g, ""))).join("");
    lines.push(t);
  }
  const text = lines.join("\n");
  return {
    paragraphs: paras.length,
    headings,
    listItems,
    tables: (xml.match(/<w:tbl>/g) ?? []).length,
    images: (xml.match(/<w:drawing>/g) ?? []).length,
    text,
    words: (text.match(/\S+/g) ?? []).length,
  };
}
