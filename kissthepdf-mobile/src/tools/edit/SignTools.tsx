import { PDFDocument } from "@cantoo/pdf-lib";
import { File, Paths } from "expo-file-system";
import { Image } from "expo-image";
import { useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ImagePlus, Signature, X } from "lucide-react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { pageFrame } from "@web/features/tools/forms/ops/geometry";
import { errorMessage, pickImageFiles, pickImages, UserError, type PickedFile } from "@/lib/files";
import { encodeImage } from "@/lib/images";
import { canRenderPdf, renderPdfPage } from "@/lib/pdf-render";
import { useTheme } from "@/theme/theme";
import { SPACE } from "@/theme/tokens";
import { Button, Chip, Field, IconButton, Notice, Row, Segmented, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { EditorShell, saveEdits } from "./EditTools";
import { newId, type EditObject, type Family, type RedactObj } from "./model";
import { Swatches } from "./panels";
import { PageEditor, type EditorAsset, type Stamp } from "./PageEditor";
import { decodePng, encodePng } from "./png";
import { assembleRedacted, burnBoxes, type FlatPage, type RedactColor } from "./redact-core";
import { removeLightBackground, trimImage, visibleShare } from "./signature-image";

/** Redact PDF, Upload Signature and Add Initials: presets of the page editor. */

function writeTemp(bytes: Uint8Array, ext: string): File {
  const f = new File(Paths.cache, `edit-${newId("t")}.${ext}`);
  f.create({ overwrite: true });
  f.write(bytes);
  return f;
}

const safeDelete = (uri: string) => {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Cache clean-up only.
  }
};

// ------------------------------------------------------------ Redact PDF

async function flattenPage(uri: string, index: number, size: { width: number; height: number }, boxes: RedactObj[], dpi: number, color: RedactColor): Promise<FlatPage> {
  const width = Math.max(200, Math.min(4000, Math.round((size.width * dpi) / 72)));
  const r = await renderPdfPage(uri, index, { width, format: "png" });
  try {
    const img = decodePng(await new File(r.uri).bytes());
    // The boxes are mapped by proportion; refuse rather than misplace them if the renderer drew the page another shape.
    if (Math.abs(img.width / img.height - size.width / size.height) > 0.03 * (size.width / size.height)) {
      throw new UserError(`Page ${index + 1} rendered at an unexpected shape, so it wasn't redacted (nothing was saved). Try Redact PDF on the website for this file.`);
    }
    burnBoxes(img, boxes.map((b) => ({ x: b.x, y: b.y, width: b.w, height: b.h })), size, color);
    const png = encodePng(img, { alpha: false, level: 1 });
    // Re-encode the burned pixels as JPEG for a smaller file (like the website). Only our own
    // pixels go in, so nothing from under the boxes can come back.
    const tmp = writeTemp(png, "png");
    try {
      const jpg = await encodeImage(tmp.uri, { format: "jpeg", quality: 0.92 });
      const bytes = await new File(jpg.uri).bytes();
      safeDelete(jpg.uri);
      return { bytes, kind: "jpg", width: size.width, height: size.height };
    } catch {
      return { bytes: png, kind: "png", width: size.width, height: size.height };
    } finally {
      safeDelete(tmp.uri);
    }
  } finally {
    safeDelete(r.uri);
  }
}

export function RedactPdf() {
  const [color, setColor] = useState<RedactColor>("black");
  const [dpi, setDpi] = useState(150);
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const bar = (
    <>
      <Segmented value={color} onChange={setColor} options={[{ value: "black", label: "Black" }, { value: "white", label: "White" }]} />
      <Segmented value={dpi} onChange={setDpi} options={[{ value: 150, label: "150 dpi" }, { value: 200, label: "200 dpi" }]} />
      <Chip label={removeMetadata ? "Remove metadata: on" : "Remove metadata: off"} active={removeMetadata} onPress={() => setRemoveMetadata(!removeMetadata)} />
    </>
  );
  return (
    <EditorShell
      intro={
        <>
          <T variant="small">True redaction: drag boxes over what must disappear. Every page with a box is turned into a picture with the boxes burned in, so the text, images and hidden data under them are gone, not just covered. Those pages can't have their text selected or searched afterwards; pages without boxes are kept as they are.</T>
          <T variant="small">The app can't search the text for you (the website can, with find-and-redact for emails and phone numbers). Zoom in to cover each item fully.</T>
          {!canRenderPdf ? <Notice tone="warning">Redaction needs the full KissThePDF app build (it renders pages on the phone). It isn't available in Expo Go.</Notice> : null}
        </>
      }
      render={(pdf, change) => (
        <PageEditor
          key={pdf.file.uri}
          pdf={pdf}
          mode={{ tools: ["select", "redact"], initial: "redact", suffix: "redacted" }}
          onChangeFile={change}
          saveLabel="Redact"
          extraBar={bar}
          onSave={async (objs) => {
            if (!canRenderPdf) throw new UserError("Redaction needs the full KissThePDF app build. It isn't available in Expo Go.");
            const marks = objs.filter((o): o is RedactObj => o.type === "redact");
            const doc = await PDFDocument.load(pdf.bytes, { updateMetadata: false });
            const byPage = new Map<number, RedactObj[]>();
            for (const m of marks) byPage.set(m.page, [...(byPage.get(m.page) ?? []), m]);
            const flat = new Map<number, FlatPage>();
            for (const [i, boxes] of [...byPage.entries()].sort((a, b) => a[0] - b[0])) {
              const f = pageFrame(doc.getPage(i));
              flat.set(i, await flattenPage(pdf.file.uri, i, { width: f.width, height: f.height }, boxes, dpi, color));
            }
            const r = await assembleRedacted(pdf.bytes, flat, { removeMetadata });
            const v = r.verification;
            if (!v.ok) {
              throw new UserError(`The safety check failed (text: ${v.textOperators}, fonts: ${v.fonts}, annotations: ${v.annotations}, embedded forms: ${v.formObjects} left on redacted pages), so nothing was saved. Please report this file's problem to us.`);
            }
            const n = r.redactedPages.length;
            return pdfResult(
              outputName(pdf.file.name, "redacted"),
              r.bytes,
              `Redacted ${n} page${n === 1 ? "" : "s"} (${r.redactedPages.map((p) => p + 1).join(", ")}). Checked: no text, fonts or annotations remain on ${n === 1 ? "it" : "them"}.${removeMetadata ? " Document metadata removed." : ""}`,
              "Redacted pages are now pictures: their text can't be selected, searched or read aloud. Look through the result before you share it."
            );
          }}
        />
      )}
    />
  );
}

// ------------------------------------------------------------ Upload signature

const STRENGTH = [
  { value: 225, label: "Light" },
  { value: 200, label: "Medium" },
  { value: 170, label: "Strong" },
];

async function processSignature(file: PickedFile, removeBg: boolean, threshold: number): Promise<{ asset: EditorAsset; share: number }> {
  const enc = await encodeImage(file.uri, { maxSide: 1200, format: "png" });
  let img;
  try {
    img = decodePng(await new File(enc.uri).bytes());
  } finally {
    safeDelete(enc.uri);
  }
  if (removeBg) removeLightBackground(img, threshold);
  const t = trimImage(img, 2);
  if (!t) throw new UserError("Nothing was left after removing the background. Try a lighter setting or a darker photo of the signature.");
  const png = encodePng(t);
  const f = writeTemp(png, "png");
  return { asset: { bytes: png, kind: "png", width: t.width, height: t.height, uri: f.uri }, share: visibleShare(t) };
}

function SignatureSetup({ visible, onClose, onReady }: { visible: boolean; onClose: () => void; onReady: (a: EditorAsset) => void }) {
  const c = useTheme();
  const [file, setFile] = useState<PickedFile | null>(null);
  const [removeBg, setRemoveBg] = useState(true);
  const [threshold, setThreshold] = useState(200);
  const [out, setOut] = useState<{ asset: EditorAsset; share: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function run(f: PickedFile, bg: boolean, th: number) {
    setBusy(true);
    setErr(null);
    try {
      setOut(await processSignature(f, bg, th));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const pick = async (from: "photos" | "files") => {
    try {
      const [f] = from === "photos" ? await pickImages({}) : await pickImageFiles(false);
      if (!f) return;
      setFile(f);
      await run(f, removeBg, threshold);
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Row style={{ justifyContent: "space-between", padding: SPACE.lg }}>
          <T variant="title">Your signature</T>
          <IconButton icon={X} label="Close" onPress={onClose} />
        </Row>
        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, gap: SPACE.md, paddingBottom: 40 }}>
          <T variant="small">Use a photo or scan of your signature on plain paper. The paper is made transparent so only the ink goes on the PDF.</T>
          <Row wrap>
            <Button small icon={ImagePlus} title="From photos" onPress={() => pick("photos")} />
            <Button small kind="secondary" title="From files" onPress={() => pick("files")} />
          </Row>
          <Toggle label="Remove the background" checked={removeBg} onChange={(v) => (setRemoveBg(v), file && run(file, v, threshold))} hint="Makes light paper transparent." />
          {removeBg ? <Segmented label="Strength" value={threshold} onChange={(v) => (setThreshold(v), file && run(file, removeBg, v))} options={STRENGTH} /> : null}
          {busy ? <T>Working…</T> : null}
          {out ? (
            <View style={{ borderWidth: 2, borderColor: c.border, borderRadius: 12, backgroundColor: "#eee", padding: 12, alignItems: "center" }}>
              <Image source={{ uri: out.asset.uri }} style={{ width: "100%", height: 140 }} contentFit="contain" accessibilityLabel="Your signature, prepared" />
            </View>
          ) : null}
          {out && removeBg && out.share > 0.5 ? <Notice tone="warning">Most of the picture is still visible, so the background may not have been removed. Try Strong, or a photo on plain white paper in good light.</Notice> : null}
          {err ? <Notice tone="error">{err}</Notice> : null}
          <Button title="Use this signature" disabled={!out || busy} onPress={() => out && onReady(out.asset)} />
          <T variant="small">This places a picture of your signature. It isn't a certificate-based digital signature.</T>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export function UploadSignature() {
  const [sig, setSig] = useState<{ id: string; asset: EditorAsset } | null>(null);
  const [setup, setSetup] = useState(true);
  const stamp: Stamp | null = sig
    ? {
        label: "Sign",
        make: (page, at, size) => {
          const w = Math.min(160, size.width * 0.4);
          const h = (w * sig.asset.height) / sig.asset.width;
          return { id: newId(), page, opacity: 1, type: "image", x: at.x - w / 2, y: at.y - h / 2, w, h, assetId: sig.id, lockAspect: true };
        },
      }
    : null;
  return (
    <EditorShell
      intro={<T variant="small">Put a photo of your handwritten signature on a PDF: pick the PDF, then your signature, then tap where it goes. Drag to move it and use the corners to resize; "All pages" copies it to every page.</T>}
      render={(pdf, change) => (
        <>
          <PageEditor
            key={pdf.file.uri}
            pdf={pdf}
            mode={{ tools: ["select", "stamp"], initial: "stamp", suffix: "signed" }}
            stamp={stamp}
            extraAssets={sig ? { [sig.id]: sig.asset } : undefined}
            onChangeFile={change}
            saveLabel="Save signed PDF"
            extraBar={<Button small kind="secondary" icon={Signature} title={sig ? "Change signature" : "Set up signature"} onPress={() => setSetup(true)} />}
            onSave={(objs, assets) => saveEdits(pdf, objs, assets, "signed")}
          />
          <SignatureSetup
            visible={setup}
            onClose={() => setSetup(false)}
            onReady={(asset) => {
              setSig({ id: newId("sig"), asset });
              setSetup(false);
            }}
          />
        </>
      )}
    />
  );
}

// ------------------------------------------------------------ Add initials

type InitialsStyle = { text: string; family: Family; italic: boolean; color: string; size: number };

const FACES: { value: string; label: string; family: Family; italic: boolean }[] = [
  { value: "serif", label: "Serif italic", family: "serif", italic: true },
  { value: "sans", label: "Sans", family: "sans", italic: false },
  { value: "mono", label: "Mono", family: "mono", italic: false },
];

function InitialsSetup({ visible, value, onClose, onReady }: { visible: boolean; value: InitialsStyle; onClose: () => void; onReady: (s: InitialsStyle) => void }) {
  const c = useTheme();
  const [s, set] = useState(value);
  const face = FACES.find((f) => f.family === s.family)?.value ?? "serif";
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Row style={{ justifyContent: "space-between", padding: SPACE.lg }}>
          <T variant="title">Your initials</T>
          <IconButton icon={X} label="Close" onPress={onClose} />
        </Row>
        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, gap: SPACE.md, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Field label="Initials">
            <TextField value={s.text} onChangeText={(text) => set({ ...s, text })} autoFocus autoCapitalize="characters" placeholder="e.g. A.K." maxLength={12} />
          </Field>
          <Segmented label="Style" value={face} onChange={(v) => { const f = FACES.find((x) => x.value === v)!; set({ ...s, family: f.family, italic: f.italic }); }} options={FACES.map((f) => ({ value: f.value, label: f.label }))} />
          <Segmented label="Size" value={s.size} onChange={(size) => set({ ...s, size })} options={[{ value: 12, label: "Small" }, { value: 16, label: "Medium" }, { value: 22, label: "Large" }]} />
          <Field label="Ink">
            <Swatches value={s.color} onChange={(color) => set({ ...s, color })} options={[{ value: "#111111", label: "Black" }, { value: "#1e3a8a", label: "Blue" }]} />
          </Field>
          <Button title="Use these initials" disabled={!s.text.trim()} onPress={() => onReady({ ...s, text: s.text.trim() })} />
          <T variant="small">To initial in your own handwriting, use the Pen tool in the editor instead. Initials are written as real text with a font bundled in the app.</T>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export function AddInitials() {
  const [ini, setIni] = useState<InitialsStyle>({ text: "", family: "serif", italic: true, color: "#111111", size: 16 });
  const [setup, setSetup] = useState(true);
  const stamp: Stamp | null = ini.text
    ? {
        label: "Initial",
        make: (page, at): EditObject => ({ id: newId(), page, opacity: 1, type: "text", x: at.x, y: at.y, w: 0, h: 0, text: ini.text, family: ini.family, bold: true, italic: ini.italic, size: ini.size, color: ini.color, align: "center" }),
      }
    : null;
  return (
    <EditorShell
      intro={<T variant="small">Initial the pages of a PDF: type your initials once, tap where they go, then use "All pages" to put them in the same place on every page. You can also draw them with the Pen.</T>}
      render={(pdf, change) => (
        <>
          <PageEditor
            key={pdf.file.uri}
            pdf={pdf}
            mode={{ tools: ["select", "stamp", "pen"], initial: "stamp", suffix: "initialed" }}
            stamp={stamp}
            onChangeFile={change}
            saveLabel="Save PDF"
            extraBar={<Button small kind="secondary" title={ini.text ? "Change initials" : "Set initials"} onPress={() => setSetup(true)} />}
            onSave={(objs, assets) => saveEdits(pdf, objs, assets, "initialed")}
          />
          <InitialsSetup
            visible={setup}
            value={ini}
            onClose={() => setSetup(false)}
            onReady={(s) => {
              setIni(s);
              setSetup(false);
            }}
          />
        </>
      )}
    />
  );
}
