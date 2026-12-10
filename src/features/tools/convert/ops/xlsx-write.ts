import { numericValue } from "./pdf-table";

/**
 * A minimal, standards-conforming .xlsx writer (Office Open XML
 * SpreadsheetML) on top of JSZip, which the site already ships. It writes
 * text as inline strings and numbers as real numbers, with an optional bold
 * first row and column widths sized to the content. The files open in
 * Excel, LibreOffice Calc, Google Sheets and Numbers.
 */

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export interface SheetInput {
  name: string;
  rows: string[][];
}

export interface XlsxOptions {
  /** Store cells that look like numbers as numbers (so they sum and sort). Default true. */
  numbers?: boolean;
  /** Bold the first row of every sheet. */
  boldFirstRow?: boolean;
}

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/** Escape text for XML and drop the control characters XML 1.0 forbids. */
export function xmlText(s: string): string {
  return s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 0 → A, 25 → Z, 26 → AA. */
export function columnName(index: number): string {
  let n = index + 1;
  let s = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** Excel sheet names: 1–31 characters, none of []:*?/\ , unique (case-insensitive). */
export function sheetNames(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((raw, i) => {
    const base = (raw.replace(/[[\]:*?/\\]/g, " ").replace(/^'+|'+$/g, "").trim() || `Sheet${i + 1}`).slice(0, 31);
    let name = base;
    for (let n = 2; used.has(name.toLowerCase()); n++) {
      const suffix = ` (${n})`;
      name = base.slice(0, 31 - suffix.length) + suffix;
    }
    used.add(name.toLowerCase());
    return name;
  });
}

// Cell styles (indices into cellXfs): 0 normal, 1 bold, 2 percent, 3 bold percent.
const STYLES = `${XML_HEAD}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function sheetXml(rows: string[][], opts: XlsxOptions): string {
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  // Column widths in characters, from the longest value (capped so one long cell can't make a huge column).
  const widths = Array.from({ length: width }, (_, c) => {
    let w = 6;
    for (let r = 0; r < Math.min(rows.length, 2000); r++) w = Math.max(w, Math.min(60, (rows[r][c] ?? "").length + 2));
    return w;
  });
  const parts: string[] = [];
  parts.push(`${XML_HEAD}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`);
  if (width && rows.length) parts.push(`<dimension ref="A1:${columnName(width - 1)}${rows.length}"/>`);
  if (width) parts.push(`<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`);
  parts.push("<sheetData>");
  rows.forEach((row, r) => {
    const bold = opts.boldFirstRow && r === 0;
    const cells: string[] = [];
    row.forEach((text, c) => {
      if (text === "" || text == null) return;
      const ref = `${columnName(c)}${r + 1}`;
      const num = opts.numbers !== false && !bold ? numericValue(text) : null;
      if (num) {
        const s = num.percent ? 2 : 0;
        cells.push(`<c r="${ref}"${s ? ` s="${s}"` : ""}><v>${num.value}</v></c>`);
      } else {
        const keepSpace = /^\s|\s$/.test(text) ? ' xml:space="preserve"' : "";
        cells.push(`<c r="${ref}" t="inlineStr"${bold ? ' s="1"' : ""}><is><t${keepSpace}>${xmlText(text)}</t></is></c>`);
      }
    });
    parts.push(`<row r="${r + 1}">${cells.join("")}</row>`);
  });
  parts.push("</sheetData></worksheet>");
  return parts.join("");
}

/** Build the .xlsx bytes for one or more sheets. */
export async function writeXlsx(sheets: SheetInput[], opts: XlsxOptions = {}): Promise<Uint8Array> {
  if (!sheets.length) throw new Error("A workbook needs at least one sheet.");
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const names = sheetNames(sheets.map((s) => s.name));
  zip.file(
    "[Content_Types].xml",
    `${XML_HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${names
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
      .join("")}<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`
  );
  zip.file(
    "_rels/.rels",
    `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`
  );
  zip.file(
    "docProps/app.xml",
    `${XML_HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>KissThePDF</Application></Properties>`
  );
  zip.file(
    "xl/workbook.xml",
    `${XML_HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names
      .map((n, i) => `<sheet name="${xmlText(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join("")}</sheets></workbook>`
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${names
      .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
      .join("")}<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
  );
  zip.file("xl/styles.xml", STYLES);
  sheets.forEach((s, i) => zip.file(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.rows, opts)));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE", mimeType: XLSX_MIME });
}
