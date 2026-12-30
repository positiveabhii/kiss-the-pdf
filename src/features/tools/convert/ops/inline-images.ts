import { decodePDFRawStream, PDFArray, PDFDict, PDFName, PDFRawStream, PDFString, type PDFDocument, type PDFObject } from "pdf-lib";

import { parseContent, type CVal } from "../../enhancement/ops/content-parser";

const keys = new Map([
  ["W", "Width"], ["H", "Height"], ["BPC", "BitsPerComponent"], ["CS", "ColorSpace"],
  ["D", "Decode"], ["DP", "DecodeParms"], ["F", "Filter"], ["IM", "ImageMask"],
]);

// ASCII85 often wraps another filter (e.g. /F [/A85 /DCT]). Remove
// only the wrapper so the normal image decoder still sees the original JPEG.
function unwrap(doc: PDFDocument, dict: PDFDict, bytes: Uint8Array): PDFRawStream {
  const filter = PDFName.of("Filter");
  const filters = dict.get(filter);
  const [first, ...rest] = filters instanceof PDFArray ? filters.asArray() : [filters];
  if (first instanceof PDFName) {
    const name = first.decodeText();
    const hex = name === "AHx" || name === "ASCIIHexDecode";
    if (hex || name === "A85" || name === "ASCII85Decode") {
      const wrapper = doc.context.stream(bytes, { Filter: hex ? "ASCIIHexDecode" : "ASCII85Decode" });
      bytes = decodePDFRawStream(wrapper).decode();
      if (rest.length) dict.set(filter, doc.context.obj(rest));
      else dict.delete(filter);
    }
  }
  return PDFRawStream.of(dict, bytes);
}

/** Adapt BI dictionaries to the same raw streams as image XObjects. */
export function inlineImages(doc: PDFDocument, stream: PDFRawStream, res?: PDFDict): PDFRawStream[] {
  const ctx = doc.context;
  const convert = (value: CVal): PDFObject => {
    switch (value.t) {
      case "num": return ctx.obj(value.v);
      case "kw": return value.v === "null" ? ctx.obj(null) : ctx.obj(value.v === "true");
      case "name": return PDFName.of(value.v);
      case "str": return PDFString.of(value.v);
      case "arr": return ctx.obj(value.v.map(convert));
      case "dict": return ctx.obj(Object.fromEntries([...value.v].map(([k, v]) => [k, convert(v)])));
    }
  };

  const images: PDFRawStream[] = [];
  try {
    const data = decodePDFRawStream(stream).decode();
    if (!data.some((b, i) => b === 66 && data[i + 1] === 73)) return images;
    for (const { inlineData, operands } of parseContent(data)) {
      const params = operands[0];
      if (!inlineData || params?.t !== "dict") continue;
      const dict = ctx.obj({});
      for (const [k, v] of params.v) dict.set(PDFName.of(keys.get(k) ?? k), convert(v));
      const cs = dict.get(PDFName.of("ColorSpace"));
      const spaces = res?.lookup(PDFName.of("ColorSpace"));
      if (cs instanceof PDFName && spaces instanceof PDFDict && spaces.has(cs)) {
        dict.set(PDFName.of("ColorSpace"), spaces.get(cs)!);
      }
      images.push(unwrap(doc, dict, inlineData));
    }
  } catch {
    // A malformed or unsupported content stream must not hide the ordinary images.
  }
  return images;
}
