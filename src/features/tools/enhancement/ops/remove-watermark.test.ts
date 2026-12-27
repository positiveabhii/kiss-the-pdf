import { PDFDict, PDFDocument, PDFName, PDFStream, decodePDFRawStream, type PDFRef } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { removeWatermarks, scanWatermarks } from "./remove-watermark";

/** A form XObject holding `content`, with its own (optional) resources. */
function addForm(doc: PDFDocument, content: string, resources?: PDFDict): PDFRef {
  const ref = doc.context.register(doc.context.flateStream(content));
  const stream = doc.context.lookup(ref) as PDFStream;
  stream.dict.set(PDFName.of("Type"), PDFName.of("XObject"));
  stream.dict.set(PDFName.of("Subtype"), PDFName.of("Form"));
  stream.dict.set(PDFName.of("FormType"), doc.context.obj(1));
  stream.dict.set(PDFName.of("BBox"), doc.context.obj([0, 0, 300, 300]));
  stream.dict.set(PDFName.of("Resources"), resources ?? doc.context.obj({}));
  return ref;
}

/** A page that draws the given XObjects, keyed by resource name. */
function addPage(doc: PDFDocument, xobjects: Record<string, PDFRef>): void {
  const page = doc.addPage([300, 300]);
  page.node.set(PDFName.of("Resources"), doc.context.obj({ XObject: xobjects }));
  const draws = Object.keys(xobjects)
    .map((name) => `q 300 0 0 300 0 0 cm /${name} Do Q`)
    .join("\n");
  page.node.set(PDFName.of("Contents"), doc.context.register(doc.context.flateStream(draws)));
}

/** Decoded contents of a form XObject on page 1, following a path of resource names. */
async function formContents(bytes: Uint8Array, ...path: string[]): Promise<string> {
  const doc = await PDFDocument.load(bytes);
  let resources = doc.getPages()[0].node.Resources()!;
  let stream: PDFStream | undefined;
  for (const name of path) {
    const xobjects = resources.lookup(PDFName.of("XObject")) as PDFDict;
    stream = doc.context.lookup(xobjects.get(PDFName.of(name))) as PDFStream;
    resources = stream.dict.lookup(PDFName.of("Resources")) as PDFDict;
  }
  return Buffer.from(decodePDFRawStream(stream as never).decode()).toString("latin1");
}

const WATERMARK = "/Artifact <</Subtype /Watermark>> BDC q 1 0 0 1 40 40 cm 0 0 100 100 re f Q EMC";
const ORDINARY = "q 1 0 0 1 10 10 cm 0 0 50 50 re f Q";

describe("watermarks inside form XObjects", () => {
  it("finds a watermark marked inside a form XObject", async () => {
    const doc = await PDFDocument.create();
    addPage(doc, { Fm1: addForm(doc, `${WATERMARK}\n${ORDINARY}`) });

    const scan = await scanWatermarks(await doc.save());

    expect(scan.findings).toHaveLength(1);
    expect(scan.findings[0].page).toBe(1);
    expect(scan.findings[0].detail).toContain("Fm1");
  });

  it("removes it from the object and leaves the rest of the object alone", async () => {
    const doc = await PDFDocument.create();
    addPage(doc, { Fm1: addForm(doc, `${WATERMARK}\n${ORDINARY}`) });

    const result = await removeWatermarks(await doc.save());
    const contents = await formContents(result.bytes, "Fm1");

    expect(contents).not.toContain("/Subtype /Watermark");
    expect(contents).toContain("0 0 50 50 re");
  });

  it("finds a watermark nested one object deeper", async () => {
    const doc = await PDFDocument.create();
    const inner = addForm(doc, WATERMARK);
    const outer = addForm(doc, "q 1 0 0 1 0 0 cm /FmInner Do Q", doc.context.obj({ XObject: { FmInner: inner } }));
    addPage(doc, { Fm1: outer });

    const result = await removeWatermarks(await doc.save());

    expect(result.findings).toHaveLength(1);
    expect(await formContents(result.bytes, "Fm1", "FmInner")).not.toContain("/Subtype /Watermark");
  });

  it("leaves a shared object with no watermark byte-identical", async () => {
    const doc = await PDFDocument.create();
    const shared = addForm(doc, ORDINARY);
    addPage(doc, { Fm1: shared });
    addPage(doc, { Fm1: shared });

    const before = await doc.save();
    const result = await removeWatermarks(before);

    expect(result.findings).toHaveLength(0);
    expect(await formContents(result.bytes, "Fm1")).toBe(ORDINARY);
  });

  it("survives objects that reference each other", async () => {
    const doc = await PDFDocument.create();
    const a = addForm(doc, `${WATERMARK}\nq /FmB Do Q`);
    const b = addForm(doc, "q /FmA Do Q", doc.context.obj({ XObject: { FmA: a } }));
    (doc.context.lookup(a) as PDFStream).dict.set(PDFName.of("Resources"), doc.context.obj({ XObject: { FmB: b } }));
    addPage(doc, { Fm1: a });

    const scan = await scanWatermarks(await doc.save());

    expect(scan.findings.length).toBeGreaterThan(0);
  });

  it("reports the page that draws the object", async () => {
    const doc = await PDFDocument.create();
    const form = addForm(doc, WATERMARK);
    addPage(doc, { Fm1: form });
    addPage(doc, { Fm1: form });

    const scan = await scanWatermarks(await doc.save());

    expect(scan.findings.map((f) => f.page)).toEqual([1, 2]);
  });

  it("reports the same pages whether it scans or removes a shared object", async () => {
    const doc = await PDFDocument.create();
    const form = addForm(doc, WATERMARK);
    addPage(doc, { Fm1: form });
    addPage(doc, { Fm1: form });

    const bytes = await doc.save();
    const scan = await scanWatermarks(bytes);
    const result = await removeWatermarks(bytes);

    expect(scan.findings.map((f) => f.page)).toEqual([1, 2]);
    expect(result.findings.map((f) => f.page)).toEqual(scan.findings.map((f) => f.page));
  });

  it("reports an unbalanced object on every page that draws it", async () => {
    // No EMC: the section inside the object is never closed, so the object is
    // left in place and the warning belongs to every page that draws it - a
    // later page replays the object from memory instead of parsing it again.
    const unbalanced = "/Artifact <</Subtype /Watermark>> BDC q 0 0 10 10 re f Q";
    const doc = await PDFDocument.create();
    const form = addForm(doc, unbalanced);
    addPage(doc, { Fm1: form });
    addPage(doc, { Fm1: form });

    const scan = await scanWatermarks(await doc.save());

    const pages = scan.issues.filter((i) => i.message.includes("isn't properly closed")).map((i) => i.page);
    expect(pages).toEqual([1, 2]);
  });

  it("writes a cleaned object back compressed", async () => {
    const doc = await PDFDocument.create();
    const bulk = Array.from({ length: 4000 }, (_, i) => `q 1 0 0 1 ${i % 100} 0 cm 0 0 1 1 re f Q`).join("\n");
    const form = addForm(doc, `${WATERMARK}\n${bulk}`);
    addPage(doc, { Fm1: form });
    addPage(doc, { Fm1: form });

    const before = await doc.save();
    const result = await removeWatermarks(before);

    const cleaned = await PDFDocument.load(result.bytes);
    const xobjects = cleaned.getPages()[0].node.Resources()!.lookup(PDFName.of("XObject")) as PDFDict;
    const stream = cleaned.context.lookup(xobjects.get(PDFName.of("Fm1"))) as PDFStream;

    expect(stream.dict.get(PDFName.of("Filter"))?.toString()).toBe("/FlateDecode");
    expect(result.bytes.length).toBeLessThan(20_000);
  });
});
