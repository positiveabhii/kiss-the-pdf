import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import {
  bodyFontSize,
  buildDocModel,
  cleanText,
  DOCX_MIME,
  fontStyle,
  listMarker,
  modelStats,
  richPieces,
  writeDocx,
  type Block,
  type PageInput,
  type RichPiece,
} from "./pdf-docx";

/** A positioned fragment: `size`-point text at (x, y), about half the font size per character wide. */
function piece(str: string, x: number, y: number, size = 10, style: { bold?: boolean; italic?: boolean } = {}): RichPiece {
  return { str, x, y, width: str.length * size * 0.5, size, eol: false, bold: Boolean(style.bold), italic: Boolean(style.italic) };
}

function page(pieces: RichPiece[], extra: Partial<PageInput> = {}): PageInput {
  return { number: 1, width: 612, height: 792, pieces, ...extra };
}

const FULL = "word ".repeat(18).trim(); // 89 characters, 445pt wide at 10pt: a full line from x = 72
const text = (b: Block) => ("runs" in b ? b.runs.map((r) => r.text).join("") : "");

/** 1x1 transparent PNG. */
const PNG = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (c) => c.charCodeAt(0)
);

describe("fontStyle", () => {
  it("reads bold and italic from common PDF font names", () => {
    expect(fontStyle("Helvetica")).toEqual({ bold: false, italic: false });
    expect(fontStyle("ABCDEF+Calibri-Bold")).toEqual({ bold: true, italic: false });
    expect(fontStyle("Arial,BoldItalic")).toEqual({ bold: true, italic: true });
    expect(fontStyle("TimesNewRomanPS-ItalicMT")).toEqual({ bold: false, italic: true });
    expect(fontStyle("Helvetica-BoldOblique")).toEqual({ bold: true, italic: true });
    expect(fontStyle("OpenSans-Semibold")).toEqual({ bold: true, italic: false });
    expect(fontStyle("MyriadPro-It")).toEqual({ bold: false, italic: true });
    expect(fontStyle("NimbusRomNo9L-MediItal")).toEqual({ bold: true, italic: true });
    expect(fontStyle("CMBX10")).toEqual({ bold: true, italic: false });
    expect(fontStyle("CMTI10")).toEqual({ bold: false, italic: true });
  });

  it("does not see styles inside ordinary names", () => {
    expect(fontStyle("Digital-Regular")).toEqual({ bold: false, italic: false });
    expect(fontStyle("Roboto-Medium")).toEqual({ bold: false, italic: false });
    expect(fontStyle("Roboto-Light")).toEqual({ bold: false, italic: false });
    expect(fontStyle(undefined)).toEqual({ bold: false, italic: false });
  });

  it("honours pdf.js's own flags", () => {
    expect(fontStyle("g_d0_f1", { bold: true })).toEqual({ bold: true, italic: false });
    expect(fontStyle("", { black: true, italic: true })).toEqual({ bold: true, italic: true });
  });
});

describe("cleanText", () => {
  it("removes characters XML cannot carry and keeps real text", () => {
    expect(cleanText("a\u0000b\u0008c\u000Bd")).toBe("abcd");
    expect(cleanText("tab\there")).toBe("tab\there");
    expect(cleanText("line\nbreak")).toBe("line break");
    expect(cleanText("ok 😀 fine")).toBe("ok 😀 fine");
    expect(cleanText("lone \uD83D surrogate \uDE00")).toBe("lone  surrogate ");
    expect(cleanText("x￿y")).toBe("xy");
  });
});

describe("richPieces", () => {
  const item = (str: string, transform: number[], fontName = "f1") => ({ str, transform, width: str.length * 5, height: 10, fontName });

  it("takes position, size and style from pdf.js items", () => {
    const { pieces, rotated } = richPieces([item("Hello", [12, 0, 0, 12, 72, 700], "bold")], {
      style: (f) => ({ bold: f === "bold", italic: false }),
    });
    expect(rotated).toBe(0);
    expect(pieces).toEqual([{ str: "Hello", x: 72, y: 700, width: 25, size: 12, eol: false, bold: true, italic: false }]);
  });

  it("skips empty items and non-text markers", () => {
    expect(richPieces([item("", [10, 0, 0, 10, 0, 0]), { type: "beginMarkedContent" }, null]).pieces).toEqual([]);
  });

  it("leaves out sideways and upside-down text and counts it", () => {
    const { pieces, rotated } = richPieces([
      item("upright", [10, 0, 0, 10, 72, 700]),
      item("sideways", [0, 10, -10, 0, 30, 100]),
      item("flipped", [-10, 0, 0, -10, 300, 300]),
    ]);
    expect(pieces.map((p) => p.str)).toEqual(["upright"]);
    expect(rotated).toBe(2);
  });

  it("maps items through the viewport transform (page space, y up)", () => {
    // Unrotated 612x792 page: viewport = flip y.
    const upright = richPieces([item("A", [10, 0, 0, 10, 72, 700])], { viewport: { transform: [1, 0, 0, -1, 0, 792], height: 792 } });
    expect(upright.pieces[0]).toMatchObject({ x: 72, y: 700, size: 10 });
    // /Rotate 90 page (792 wide once upright): text drawn "sideways" in user space reads horizontally.
    const turned = richPieces([item("B", [0, 10, -10, 0, 100, 72])], { viewport: { transform: [0, 1, 1, 0, 0, 0], height: 612 } });
    expect(turned.rotated).toBe(0);
    expect(turned.pieces[0]).toMatchObject({ x: 72, y: 512, size: 10 });
  });
});

describe("listMarker", () => {
  it("recognises bullets and numbers", () => {
    expect(listMarker("• one")).toEqual({ ordered: false, length: 2 });
    expect(listMarker("•one")).toEqual({ ordered: false, length: 1 });
    expect(listMarker("- one")).toEqual({ ordered: false, length: 2 });
    expect(listMarker("* one")).toEqual({ ordered: false, length: 2 });
    expect(listMarker("3. three")).toEqual({ ordered: true, length: 3, number: 3, format: "%1." });
    expect(listMarker("12) twelve")).toEqual({ ordered: true, length: 4, number: 12, format: "%1)" });
    expect(listMarker("(2) two")).toEqual({ ordered: true, length: 4, number: 2, format: "(%1)" });
  });

  it("ignores things that only look like markers", () => {
    expect(listMarker("-5 degrees")).toBeNull();
    expect(listMarker("1.5 million")).toBeNull();
    expect(listMarker("2024. A year")).toBeNull();
    expect(listMarker("(2. odd")).toBeNull();
    expect(listMarker("well-known")).toBeNull();
    expect(listMarker("•")).toBeNull();
  });
});

describe("buildDocModel: paragraphs", () => {
  it("joins wrapped lines into one paragraph and splits on a larger gap", () => {
    const model = buildDocModel([
      page([
        piece(FULL, 72, 700),
        piece(FULL, 72, 688),
        piece("end of the first paragraph.", 72, 676),
        piece(FULL, 72, 640),
        piece("second ends.", 72, 628),
      ]),
    ]);
    expect(model.blocks.map((b) => b.kind)).toEqual(["paragraph", "paragraph"]);
    expect(text(model.blocks[0])).toBe(`${FULL} ${FULL} end of the first paragraph.`);
    expect(text(model.blocks[1])).toBe(`${FULL} second ends.`);
    expect(model.bodySize).toBe(10);
  });

  it("starts a new paragraph after a line that ends early, even without extra spacing", () => {
    const model = buildDocModel([page([piece(FULL, 72, 700), piece("Short last line.", 72, 688), piece(FULL, 72, 676), piece(FULL, 72, 664)])]);
    expect(model.blocks.map(text)).toEqual([`${FULL} Short last line.`, `${FULL} ${FULL}`]);
  });

  it("starts a new paragraph at a first-line indent", () => {
    const model = buildDocModel([page([piece(FULL, 72, 700), piece(FULL, 72, 688), piece("y".repeat(86), 92, 676), piece(FULL, 72, 664)])]);
    expect(model.blocks).toHaveLength(2);
    expect(text(model.blocks[1]).startsWith("yyy")).toBe(true);
  });

  it("keeps the lines of a narrow column together", () => {
    const col = "c".repeat(40); // 200pt
    const model = buildDocModel([page([piece(col, 72, 700), piece(col, 72, 688), piece(col, 72, 676)])]);
    expect(model.blocks).toHaveLength(1);
  });

  it("rejoins a word hyphenated across lines", () => {
    const model = buildDocModel([page([piece(`${"x".repeat(80)} docu-`, 72, 700), piece("ment continues here", 72, 688)])]);
    expect(text(model.blocks[0])).toBe(`${"x".repeat(80)} document continues here`);
  });

  it("inserts spaces between fragments by their gap, as PDF to TXT does", () => {
    const model = buildDocModel([page([piece("Hel", 72, 700), piece("lo", 87, 700), piece("world", 102, 700)])]);
    expect(text(model.blocks[0])).toBe("Hello world");
  });

  it("marks centred paragraphs", () => {
    const model = buildDocModel([page([piece("Centred title", 273.5, 700), piece(FULL, 72, 660), piece(FULL, 72, 648)])]);
    expect(model.blocks[0]).toMatchObject({ kind: "paragraph", align: "center" });
    expect(model.blocks[1]).not.toHaveProperty("align");
  });

  it("records a different font size on non-heading paragraphs", () => {
    const model = buildDocModel([page([piece(FULL, 72, 700), piece(FULL, 72, 688), piece("small print footnote", 72, 600, 7)])]);
    expect(model.blocks[0]).not.toHaveProperty("size");
    expect(model.blocks[1]).toMatchObject({ kind: "paragraph", size: 7 });
  });
});

describe("buildDocModel: headings", () => {
  const body = [piece(FULL, 72, 600), piece(FULL, 72, 588), piece(FULL, 72, 576)];

  it("uses the most common font size as the body size", () => {
    expect(bodyFontSize([page([piece("Big", 72, 700, 24), ...body])])).toBe(10);
    expect(bodyFontSize([page([])])).toBe(11);
  });

  it("turns larger text into headings, levelled by size relative to the body", () => {
    const model = buildDocModel([
      page([piece("Document Title", 72, 740, 20), piece("A Section", 72, 700, 14), piece("A subsection", 72, 670, 12), ...body]),
    ]);
    expect(model.blocks.slice(0, 3)).toMatchObject([
      { kind: "heading", level: 1, runs: [{ text: "Document Title" }] },
      { kind: "heading", level: 2, runs: [{ text: "A Section" }] },
      { kind: "heading", level: 3, runs: [{ text: "A subsection" }] },
    ]);
    expect(model.blocks[3].kind).toBe("paragraph");
  });

  it("keeps a numbered heading as a heading, number included", () => {
    const model = buildDocModel([page([piece("1. Introduction", 72, 700, 16), ...body])]);
    expect(model.blocks[0]).toMatchObject({ kind: "heading", runs: [{ text: "1. Introduction" }] });
    expect(model.lists).toEqual([]);
  });

  it("does not call slightly larger or long large text a heading", () => {
    const slightly = buildDocModel([page([piece("Barely bigger", 72, 700, 11), ...body])]);
    expect(slightly.blocks[0].kind).toBe("paragraph");
    // More large text than fits a heading: a paragraph with its size kept.
    const long = [0, 1, 2, 3].map((i) => piece("L".repeat(60), 72, 760 - i * 17, 14));
    const model = buildDocModel([page([...long, ...body, ...body.map((p) => ({ ...p, y: p.y - 60 }))])]);
    expect(model.blocks[0]).toMatchObject({ kind: "paragraph", size: 14 });
  });

  it("drops bold on headings but keeps italics", () => {
    const model = buildDocModel([page([piece("Bold Title", 72, 700, 18, { bold: true, italic: true }), ...body])]);
    expect(model.blocks[0]).toMatchObject({ kind: "heading", runs: [{ text: "Bold Title", italic: true }] });
    expect((model.blocks[0] as { runs: object[] }).runs[0]).not.toHaveProperty("bold");
  });
});

describe("buildDocModel: bold and italic runs", () => {
  it("splits a line into runs where the style changes", () => {
    const model = buildDocModel([
      page([piece("Plain", 72, 700), piece("bold", 102, 700, 10, { bold: true }), piece("slanted", 127, 700, 10, { italic: true }), piece("plain", 167, 700)]),
    ]);
    expect((model.blocks[0] as { runs: object[] }).runs).toEqual([
      { text: "Plain " },
      { text: "bold ", bold: true },
      { text: "slanted ", italic: true },
      { text: "plain" },
    ]);
  });

  it("merges neighbouring fragments of the same style", () => {
    const model = buildDocModel([page([piece("All", 72, 700, 10, { bold: true }), piece("bold", 92, 700, 10, { bold: true })])]);
    expect((model.blocks[0] as { runs: object[] }).runs).toEqual([{ text: "All bold", bold: true }]);
  });

  it("separates a fully bold line from the normal text under it", () => {
    const model = buildDocModel([page([piece("Run-in heading at body size", 72, 700, 10, { bold: true }), piece(FULL, 72, 688), piece(FULL, 72, 676)])]);
    expect(model.blocks).toHaveLength(2);
    expect(model.blocks[0]).toMatchObject({ kind: "paragraph", runs: [{ text: "Run-in heading at body size", bold: true }] });
  });
});

describe("buildDocModel: lists", () => {
  it("detects bullet items, strips the marker and keeps wrapped lines with their item", () => {
    const model = buildDocModel([
      page([
        piece(FULL, 72, 700),
        piece("•", 72, 680),
        piece("first item that is long enough to wrap onto", 90, 680),
        piece("a second line", 90, 668),
        piece("• second item", 72, 656),
        piece("- third item", 72, 644),
        piece(FULL, 72, 620),
      ]),
    ]);
    expect(model.blocks.map((b) => b.kind)).toEqual(["paragraph", "listItem", "listItem", "listItem", "paragraph"]);
    expect(model.blocks.slice(1, 4)).toMatchObject([
      { ordered: false, runs: [{ text: "first item that is long enough to wrap onto a second line" }] },
      { ordered: false, runs: [{ text: "second item" }] },
      { ordered: false, runs: [{ text: "third item" }] },
    ]);
  });

  it("detects numbered items and keeps the PDF's own numbers", () => {
    const model = buildDocModel([
      page([piece("3. third", 72, 700), piece("4. fourth", 72, 688), piece("5. fifth", 72, 676), piece("1) restart", 72, 640), piece("2) again", 72, 628)]),
    ]);
    expect(model.blocks).toMatchObject([
      { kind: "listItem", ordered: true, listId: 0, number: 3, runs: [{ text: "third" }] },
      { listId: 0, number: 4 },
      { listId: 0, number: 5 },
      { listId: 1, number: 1, runs: [{ text: "restart" }] },
      { listId: 1, number: 2 },
    ]);
    expect(model.lists).toEqual([
      { start: 3, format: "%1." },
      { start: 1, format: "%1)" },
    ]);
  });

  it("starts a new list when numbering is interrupted or jumps", () => {
    const model = buildDocModel([
      page([piece("1. one", 72, 700), piece(FULL, 72, 670), piece("2. two", 72, 640), piece("7. seven", 72, 628)]),
    ]);
    expect(model.lists).toEqual([
      { start: 1, format: "%1." },
      { start: 2, format: "%1." },
      { start: 7, format: "%1." },
    ]);
  });

  it("ends a list item when text returns to the margin", () => {
    const model = buildDocModel([page([piece("• item text here", 90, 700), piece(FULL, 72, 688), piece(FULL, 72, 676)])]);
    expect(model.blocks.map((b) => b.kind)).toEqual(["listItem", "paragraph"]);
  });

  it("keeps bold inside a list item after the marker is removed", () => {
    const model = buildDocModel([page([piece("1.", 72, 700), piece("Term", 90, 700, 10, { bold: true }), piece("and its meaning", 115, 700)])]);
    expect(model.blocks[0]).toMatchObject({ kind: "listItem", number: 1, runs: [{ text: "Term ", bold: true }, { text: "and its meaning" }] });
  });
});

describe("buildDocModel: pages", () => {
  it("puts a page break before the first block of every later page", () => {
    const model = buildDocModel([
      page([piece("Page one", 72, 700), piece("more on one", 72, 600)], { number: 1 }),
      page([piece("Page two", 72, 700)], { number: 2 }),
      page([piece("Page three", 72, 700)], { number: 3 }),
    ]);
    expect(model.blocks.map((b) => [text(b), b.page, Boolean(b.pageBreakBefore)])).toEqual([
      ["Page one", 1, false],
      ["more on one", 1, false],
      ["Page two", 2, true],
      ["Page three", 3, true],
    ]);
    expect(model.pageCount).toBe(3);
    expect(model.emptyPages).toEqual([]);
  });

  it("reports pages with no text and keeps their place with a blank page", () => {
    const model = buildDocModel([
      page([piece("Text", 72, 700)], { number: 4 }),
      page([], { number: 5 }),
      page([piece("   ", 72, 700)], { number: 6 }),
      page([piece("More", 72, 700)], { number: 7 }),
    ]);
    expect(model.emptyPages).toEqual([5, 6]);
    expect(model.blocks.map((b) => [b.kind, Boolean(b.pageBreakBefore)])).toEqual([
      ["paragraph", false],
      ["blank", true],
      ["blank", true],
      ["paragraph", true],
    ]);
  });

  it("flags a fully scanned document: every page empty, no text blocks", () => {
    const model = buildDocModel([page([], { number: 1 }), page([], { number: 2 })]);
    expect(model.emptyPages).toEqual([1, 2]);
    expect(model.emptyPages.length).toBe(model.pageCount);
    expect(modelStats(model)).toEqual({ headings: 0, paragraphs: 0, listItems: 0, images: 0, words: 0 });
  });

  it("does not continue a numbered list across a page break", () => {
    const model = buildDocModel([page([piece("1. one", 72, 700)], { number: 1 }), page([piece("2. two", 72, 700)], { number: 2 })]);
    expect(model.lists).toEqual([
      { start: 1, format: "%1." },
      { start: 2, format: "%1." },
    ]);
  });

  it("uses the first page's size", () => {
    expect(buildDocModel([page([], { width: 842, height: 595 })]).pageSize).toEqual({ width: 842, height: 595 });
    expect(buildDocModel([]).pageSize).toEqual({ width: 612, height: 792 });
  });
});

describe("buildDocModel: images", () => {
  it("places images in the flow by their top edge", () => {
    const model = buildDocModel([
      page([piece("Above the picture", 72, 700), piece("Below the picture", 72, 400), piece("Last words", 72, 200)], {
        images: [
          { id: "low", x: 72, top: 380, width: 100, height: 80 },
          { id: "high", x: 72, top: 680, width: 200, height: 150 },
          { id: "end", x: 72, top: 150, width: 50, height: 50 },
        ],
      }),
    ]);
    expect(model.blocks.map((b) => (b.kind === "image" ? `[${b.id}]` : text(b)))).toEqual([
      "Above the picture",
      "[high]",
      "Below the picture",
      "[low]",
      "Last words",
      "[end]",
    ]);
    expect(model.blocks[1]).toMatchObject({ kind: "image", width: 200, height: 150 });
  });

  it("keeps the images of a page that has no text, with the page break on the first one", () => {
    const model = buildDocModel([
      page([piece("Text", 72, 700)]),
      page([], { number: 2, images: [{ id: "scan", x: 0, top: 792, width: 612, height: 792 }] }),
    ]);
    expect(model.emptyPages).toEqual([2]);
    expect(model.blocks[1]).toMatchObject({ kind: "image", id: "scan", pageBreakBefore: true });
  });

  it("counts what the model contains", () => {
    const model = buildDocModel([
      page([piece("Title", 72, 740, 20), piece(FULL, 72, 700), piece("• a b c", 72, 660)], {
        images: [{ id: "i", x: 72, top: 600, width: 10, height: 10 }],
      }),
    ]);
    expect(modelStats(model)).toEqual({ headings: 1, paragraphs: 1, listItems: 1, images: 1, words: 22 });
  });
});

describe("writeDocx", () => {
  const pages: PageInput[] = [
    page(
      [
        piece("Quarterly Report", 72, 740, 20),
        piece("Plain", 72, 700),
        piece("strong", 102, 700, 10, { bold: true }),
        piece("slanted & <tagged>", 137, 700, 10, { italic: true }),
        piece("• bullet entry", 72, 660),
        piece("3. numbered entry", 72, 620),
        piece("4. next entry", 72, 608),
      ],
      { images: [{ id: "pic", x: 72, top: 560, width: 2000, height: 1000 }] }
    ),
    page([], { number: 2 }),
    page([piece("Closing words éè 中文", 72, 700)], { number: 3 }),
  ];

  async function unzip(bytes: Uint8Array) {
    const zip = await JSZip.loadAsync(bytes);
    const read = (name: string) => zip.file(name)!.async("string");
    return { zip, read };
  }

  it("produces a well-formed .docx package with the expected content", async () => {
    const model = buildDocModel(pages);
    const bytes = await writeDocx(model, new Map([["pic", { data: PNG, type: "png" as const }]]), { title: "Quarterly Report" });

    // A zip (PK\x03\x04) with the parts Word, LibreOffice and Google Docs require.
    expect([...bytes.subarray(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const { zip, read } = await unzip(bytes);
    for (const part of ["[Content_Types].xml", "_rels/.rels", "word/document.xml", "word/styles.xml", "word/numbering.xml", "word/_rels/document.xml.rels"]) {
      expect(zip.file(part), part).not.toBeNull();
    }
    expect(await read("[Content_Types].xml")).toContain(`${DOCX_MIME}.main+xml`);

    const xml = await read("word/document.xml");
    const paragraphs = xml.match(/<w:p>[\s\S]*?<\/w:p>|<w:p\/>/g) ?? [];
    const para = (needle: string) => paragraphs.find((p) => p.includes(needle)) ?? "";

    // Heading and text, XML-escaped.
    expect(para("Quarterly Report")).toContain('<w:pStyle w:val="Heading1"/>');
    expect(xml).toContain("slanted &amp; &lt;tagged&gt;");
    expect(xml).toContain("Closing words éè 中文");
    // Bold and italic runs.
    expect(xml).toMatch(/<w:r><w:rPr><w:b\/>(?:<w:bCs\/>)?<\/w:rPr><w:t[^>]*>strong <\/w:t><\/w:r>/);
    expect(xml).toMatch(/<w:r><w:rPr><w:i\/>(?:<w:iCs\/>)?<\/w:rPr><w:t[^>]*>slanted/);
    expect(xml).toMatch(/<w:r><w:t[^>]*>Plain <\/w:t><\/w:r>/);
    // Lists are real Word lists, markers removed from the text.
    expect(para("bullet entry")).toContain("<w:numPr>");
    expect(xml).not.toContain("• bullet entry");
    expect(para("numbered entry")).toContain("<w:numPr>");
    expect(xml).not.toContain("3. numbered entry");
    // Page breaks: page 2 (blank) and page 3.
    expect(xml.match(/<w:pageBreakBefore\/>/g)).toHaveLength(2);
    expect(para("Closing words")).toContain("<w:pageBreakBefore/>");
    // The image is embedded and scaled down to the 468pt text width, keeping 2:1.
    expect(Object.keys(zip.files).filter((f) => /^word\/media\/.+\.png$/.test(f))).toHaveLength(1);
    expect(xml).toContain(`<wp:extent cx="${624 * 9525}" cy="${312 * 9525}"/>`);
    // US Letter portrait.
    expect(xml).toMatch(/<w:pgSz w:w="12240" w:h="15840" w:orient="portrait"\/>/);

    // The numbered list starts at 3, as in the PDF.
    const numbering = await read("word/numbering.xml");
    expect(numbering).toContain('<w:start w:val="3"/>');
    expect(numbering).toContain('<w:lvlText w:val="%1."/>');
    expect(numbering).toMatch(/<w:startOverride w:val="3"\/>/);
    expect(await read("word/styles.xml")).toContain('<w:sz w:val="20"/>');
  });

  it("writes landscape pages the right way round", async () => {
    const bytes = await writeDocx(buildDocModel([page([piece("Wide", 72, 500)], { width: 842, height: 595 })]));
    const xml = await (await unzip(bytes)).read("word/document.xml");
    expect(xml).toMatch(/<w:pgSz w:w="16840" w:h="11900" w:orient="landscape"\/>/);
  });

  it("still writes a valid file when an image is missing", async () => {
    const model = buildDocModel([page([piece("Text", 72, 700)], { images: [{ id: "gone", x: 72, top: 600, width: 100, height: 100 }] })]);
    const bytes = await writeDocx(model, new Map());
    const { zip, read } = await unzip(bytes);
    expect(Object.keys(zip.files).filter((f) => f.startsWith("word/media/") && !zip.files[f].dir)).toEqual([]);
    expect(await read("word/document.xml")).toContain("Text");
  });

  it("never lets control characters into the XML", async () => {
    const model = buildDocModel([page([piece("ok", 72, 700)])]);
    (model.blocks[0] as { runs: { text: string }[] }).runs[0].text = "bad\u0001\u000Bchars";
    const xml = await (await unzip(await writeDocx(model))).read("word/document.xml");
    expect(xml).toContain("badchars");
    // eslint-disable-next-line no-control-regex
    expect(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(xml)).toBe(false);
  });
});
