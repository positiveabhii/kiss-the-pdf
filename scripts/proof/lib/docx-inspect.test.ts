import { describe, expect, it } from "vitest";
import { inspectDocumentXml } from "./docx-inspect";

const xml = `<w:document><w:body>
<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Article 1</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t xml:space="preserve">Section </w:t></w:r><w:r><w:t>1</w:t></w:r></w:p>
<w:p><w:r><w:t>Body &amp; text &lt;ok&gt;</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/></w:numPr></w:pPr><w:r><w:t>item</w:t></w:r></w:p>
<w:p><w:r><w:drawing>x</w:drawing></w:r></w:p>
<w:tbl><w:tr><w:tc><w:p><w:r><w:t>cell</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
<w:p/>
</w:body></w:document>`;

describe("inspectDocumentXml", () => {
  it("counts headings by level, list items, tables, images and text", () => {
    const r = inspectDocumentXml(xml);
    expect(r.headings).toEqual({ 1: 1, 2: 1, 3: 0, total: 2 });
    expect(r.listItems).toBe(1);
    expect(r.tables).toBe(1);
    expect(r.images).toBe(1);
    expect(r.paragraphs).toBe(7);
    expect(r.text).toContain("Section 1");
    expect(r.text).toContain("Body & text <ok>");
  });
});
