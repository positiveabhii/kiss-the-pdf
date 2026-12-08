/**
 * Development-only on-device self-test. It runs the same functions the tool
 * screens call (pdf-lib on Hermes, expo-image-manipulator, the native PDF
 * renderer, bundled fonts, AES encryption) on files placed in
 * Documents/selftest/in, writes the outputs to Documents/selftest/out and a
 * report.json, and mounts every tool screen once to catch render crashes.
 *
 * It only runs in development builds, and only when Documents/selftest/run
 * exists (a developer creates it, e.g. with `xcrun simctl get_app_container`).
 * Nothing here is reachable in a release build.
 */
import { PDFDocument, degrees } from "@cantoo/pdf-lib";
import { Directory, File, Paths } from "expo-file-system";
import { Component, createElement, useEffect, useState, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { computeTotals, createDoc } from "@web/features/tools/business/doc/model";
import { renderDocument } from "@web/features/tools/business/doc/pdf";
import { sampleDoc } from "@web/features/tools/business/doc/samples";
import { mergePdfs } from "@web/features/tools/organization/ops/merge";
import { addPageNumbers } from "@web/features/tools/enhancement/ops/stamp-text";
import { EXAMPLES } from "@web/features/tools/resume/examples";
import { layoutResume, planFor } from "@web/features/tools/resume/layout";
import { renderPdf } from "@web/features/tools/resume/pdf";
import { compressPdf, type Recompress } from "@/lib/pdf-compress";
import { canRenderPdf, pdfInfo, renderPdfPage } from "@/lib/pdf-render";
import { decryptPdf, encryptPdf } from "@/lib/pdf-security";
import { kbToBytes } from "@/lib/target-size";
import { compressToTarget, encodeImage } from "@/lib/images";
import { SCREENS } from "@/tools/screens";
import { stampSignature } from "@/tools/pdf/signature-core";
import { loadBundledFont } from "@/tools/business/font-assets";
import { loadResumeFonts } from "@/tools/business/resume-fonts";

const root = () => new Directory(Paths.document, "selftest");

export function selfTestRequested(): boolean {
  try {
    return new File(root(), "run").exists;
  } catch {
    return false;
  }
}

/** A route to open on launch (development only), from Documents/selftest/goto. */
export function selfTestGoto(): string | null {
  try {
    const f = new File(root(), "goto");
    if (!f.exists) return null;
    const path = f.textSync().trim();
    f.delete();
    return path.startsWith("/") ? path : null;
  } catch {
    return null;
  }
}

type Row = { name: string; ok: boolean; ms: number; detail: string };

function outDir() {
  const d = new Directory(root(), "out");
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}
const input = (name: string) => new File(root(), "in", name);
const save = (name: string, data: Uint8Array | string) => {
  const f = new File(outDir(), name);
  if (f.exists) f.delete();
  f.create();
  f.writeSync(data);
  return f.size ?? 0;
};

const recompress: Recompress = async (jpeg, o) => {
  const tmp = new File(Paths.cache, `st-${Date.now()}.jpg`);
  tmp.create();
  tmp.writeSync(jpeg);
  const r = await encodeImage(tmp.uri, { maxSide: o.maxSide, format: "jpeg", quality: o.quality });
  const bytes = await new File(r.uri).bytes();
  tmp.delete();
  return { bytes, width: r.width, height: r.height };
};

async function runChecks(log: (r: Row) => void) {
  const step = async (name: string, fn: () => Promise<string>) => {
    const t = Date.now();
    try {
      const detail = await fn();
      log({ name, ok: true, ms: Date.now() - t, detail });
    } catch (e) {
      log({ name, ok: false, ms: Date.now() - t, detail: e instanceof Error ? `${e.name}: ${e.message}` : String(e) });
    }
  };

  await step("environment", async () => {
    const g = globalThis as unknown as Record<string, unknown>;
    let lookbehind = false;
    let unicodeProps = false;
    try {
      lookbehind = new RegExp("(?<=a)b").test("ab");
    } catch {}
    try {
      unicodeProps = new RegExp("\\p{L}", "u").test("é");
    } catch {}
    const intl = Intl as unknown as Record<string, unknown>;
    return JSON.stringify({
      TextDecoder: typeof g.TextDecoder,
      TextDecoderNative: typeof g.TextDecoder === "function" && !/decodeUtf8/.test(String(g.TextDecoder)),
      getRandomValues: typeof (g.crypto as { getRandomValues?: unknown } | undefined)?.getRandomValues,
      BigInt: typeof g.BigInt,
      Segmenter: typeof intl.Segmenter,
      RelativeTimeFormat: typeof intl.RelativeTimeFormat,
      supportedValuesOf: typeof intl.supportedValuesOf,
      lookbehind,
      unicodeProps,
      canRenderPdf,
    });
  });

  await step("merge two PDFs", async () => {
    const a = await input("a.pdf").bytes();
    const b = await input("b.pdf").bytes();
    const r = await mergePdfs([{ bytes: a, name: "a.pdf" }, { bytes: b, name: "b.pdf" }]);
    save("merged.pdf", r.data);
    return `${r.pageCount} pages, ${r.data.length} bytes`;
  });

  for (const kb of [50, 20]) {
    await step(`compress photo to ${kb} KB`, async () => {
      const src = input("photo.jpg");
      const r = await compressToTarget(src.uri, kbToBytes(kb));
      const bytes = await new File(r.uri).bytes();
      save(`photo-${kb}kb.jpg`, bytes);
      if (bytes.length > kbToBytes(kb)) throw new Error(`over target: ${bytes.length}`);
      return `${src.size} -> ${bytes.length} bytes, ${r.width}x${r.height}, q=${r.quality.toFixed(2)}, scale=${r.scale}`;
    });
  }

  await step("compress photo to 3 KB must refuse or fit", async () => {
    try {
      const r = await compressToTarget(input("photo.jpg").uri, kbToBytes(3));
      const n = (await new File(r.uri).bytes()).length;
      if (n > kbToBytes(3)) throw new Error(`returned oversized file ${n}`);
      return `fit: ${n} bytes ${r.width}x${r.height}`;
    } catch (e) {
      if (e instanceof Error && /over target|oversized/.test(e.message)) throw e;
      return `refused honestly: ${e instanceof Error ? e.message : e}`;
    }
  });

  await step("invoice PDF (sample data, bundled fonts)", async () => {
    const d = sampleDoc(createDoc("invoice", { currency: "INR", today: "2026-12-08" }));
    const r = await renderDocument(d, computeTotals(d), loadBundledFont);
    save("invoice.pdf", r.bytes);
    return `${r.pages} page(s), ${r.bytes.length} bytes, missing chars: ${r.missing.join("") || "none"}, total ${computeTotals(d).total}`;
  });

  await step("resume PDF (example, bundled fonts)", async () => {
    const r = EXAMPLES[0].build();
    const f = await loadResumeFonts(planFor(r));
    const l = layoutResume(r, f.faces);
    const bytes = await renderPdf(l, r, f.bytes);
    save("resume.pdf", bytes);
    return `${l.pages.length} page(s), ${bytes.length} bytes, missing: ${l.missing.join("") || "none"}`;
  });

  await step("compress PDF with photos", async () => {
    const src = await input("photo-pdf.pdf").bytes();
    const r = await compressPdf(src, "balanced", recompress);
    save("photo-pdf-compressed.pdf", r.data);
    return `${r.before} -> ${r.after} bytes, images ${JSON.stringify(r.images)}`;
  });

  await step("protect + unlock (AES-256)", async () => {
    const src = await input("a.pdf").bytes();
    const enc = await encryptPdf(src, { userPassword: "kiss123", ownerPassword: "", allowPrinting: true, allowCopying: false, allowEditing: false });
    save("protected-kiss123.pdf", enc);
    const dec = await decryptPdf(enc, "kiss123");
    save("unlocked.pdf", dec);
    let wrong = "";
    try {
      await decryptPdf(enc, "nope");
    } catch (e) {
      wrong = e instanceof Error ? e.message : String(e);
    }
    return `enc ${enc.length} bytes, dec ${dec.length} bytes, wrong password -> "${wrong}"`;
  });

  await step("signature on rotated page", async () => {
    const src = await input("rotated.pdf").bytes();
    const r = await stampSignature(src, { strokes: [[0, 40, 30, 0, 60, 40, 90, 0, 120, 40]], penWidth: 3, color: { r: 0.1, g: 0.2, b: 0.6 }, pages: [0, 1], corner: "bottom-right", widthPt: 160, marginPt: 40 });
    save("signed.pdf", r.data);
    return `${r.pages} pages signed`;
  });

  await step("page numbers", async () => {
    const src = await input("b.pdf").bytes();
    const r = await addPageNumbers(src, { template: "Page {page} of {total}", valign: "bottom", halign: "center", size: 11, font: "Helvetica", color: "#111111", startNumber: 1, skipFirst: 0, pages: [], margin: 28 });
    save("numbered.pdf", r.bytes);
    return `${r.stamped} pages`;
  });

  await step("native render (rotated page) + PDF to JPG", async () => {
    if (!canRenderPdf) throw new Error("native module missing");
    const f = input("rotated.pdf");
    const info = await pdfInfo(f.uri);
    const out: string[] = [JSON.stringify(info)];
    for (let i = 0; i < info.pageCount; i++) {
      const r = await renderPdfPage(f.uri, i, { width: 600, format: "png" });
      const bytes = await new File(r.uri).bytes();
      save(`rotated-page-${i + 1}.png`, bytes);
      out.push(`${r.width}x${r.height}`);
    }
    return out.join(" | ");
  });

  await step("build sample rotated PDF in Hermes", async () => {
    const d = await PDFDocument.create();
    d.addPage([300, 200]).setRotation(degrees(90));
    const bytes = await d.save();
    return `${bytes.length} bytes`;
  });
}

class Catch extends Component<{ children: ReactNode; onError: (e: Error) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: Error) {
    this.props.onError(e);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Mounts each screen for a moment so render-time errors on Hermes surface. */
function ScreenSweep({ onDone }: { onDone: (rows: Row[]) => void }) {
  const ids = Object.keys(SCREENS) as (keyof typeof SCREENS)[];
  const [i, setI] = useState(0);
  const [rows] = useState<Row[]>([]);
  const id = ids[i];
  useEffect(() => {
    if (!id) {
      onDone(rows);
      return;
    }
    const t = setTimeout(() => {
      if (!rows.some((r) => r.name === id)) rows.push({ name: id, ok: true, ms: 0, detail: "rendered" });
      setI((x) => x + 1);
    }, 250);
    return () => clearTimeout(t);
  }, [id, onDone, rows]);
  if (!id) return null;
  let Comp: React.ComponentType | null = null;
  try {
    Comp = SCREENS[id].load();
  } catch (e) {
    if (!rows.some((r) => r.name === id)) rows.push({ name: id, ok: false, ms: 0, detail: `load: ${e instanceof Error ? e.message : e}` });
  }
  return (
    <View style={{ height: 1, overflow: "hidden" }}>
      {Comp ? (
        <Catch key={id} onError={(e) => rows.push({ name: id, ok: false, ms: 0, detail: `render: ${e.message}` })}>
          {createElement(Comp)}
        </Catch>
      ) : null}
    </View>
  );
}

export function SelfTest() {
  const [rows, setRows] = useState<Row[]>([]);
  const [phase, setPhase] = useState<"checks" | "screens" | "done">("checks");
  useEffect(() => {
    const acc: Row[] = [];
    runChecks((r) => {
      acc.push(r);
      setRows([...acc]);
      save("report.json", JSON.stringify({ phase: "checks", rows: acc }, null, 1));
    }).then(() => setPhase("screens"));
  }, []);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 6 }}>
      <Text style={{ fontWeight: "700" }}>Self-test: {phase}</Text>
      {rows.map((r, k) => (
        <Text key={k} style={{ color: r.ok ? "#166534" : "#b91c1c", fontSize: 12 }}>
          {r.ok ? "PASS" : "FAIL"} {r.name} ({r.ms} ms): {r.detail}
        </Text>
      ))}
      {phase === "screens" ? (
        <ScreenSweep
          onDone={(screenRows) => {
            save("report.json", JSON.stringify({ phase: "done", rows, screens: screenRows }, null, 1));
            setPhase("done");
          }}
        />
      ) : null}
    </ScrollView>
  );
}
