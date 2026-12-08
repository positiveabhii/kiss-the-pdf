import { View } from "react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { Notice, Screen, T } from "@/ui/primitives";
import { pdfResult, type ToolOutput } from "../shared/output";
import { PickPdfButton, usePdfPicker, type PdfCtx } from "../shared/pdf-input";
import { exportEdits } from "./export";
import { fontBytes } from "./fonts";
import type { EditObject, FieldSpec } from "./model";
import { EDIT_MODES, type EditModeId, type EditorMode } from "./modes";
import { PageEditor, type EditorAssets, type PageEditorProps } from "./PageEditor";

/**
 * The Edit & annotate tools (one editor, a different tool set per id, as on
 * the website) and the form-field tools built on the same editor.
 */

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export async function saveEdits(pdf: PdfCtx, objects: EditObject[], assets: EditorAssets, suffix: string): Promise<ToolOutput> {
  const r = await exportEdits(pdf.bytes, objects, { images: assets, fonts: fontBytes });
  const parts = [r.drawn ? plural(r.drawn, "item") + " drawn into the pages" : "", r.annotations ? plural(r.annotations, "note") + " added as PDF comments" : "", r.fields ? plural(r.fields, "form field") + " added" : ""].filter(Boolean);
  return pdfResult(outputName(pdf.file.name, suffix), r.bytes, `${parts.join(", ")}. Open it to check.`, r.warnings.join(" ") || undefined);
}

/** Pick a PDF, then the editor. */
export function EditorShell({ intro, render }: { intro: React.ReactNode; render: (pdf: PdfCtx, change: () => void) => React.ReactNode }) {
  const p = usePdfPicker();
  if (!p.pdf) {
    return (
      <Screen>
        {intro}
        <PickPdfButton onPress={p.pick} loading={p.loading} />
        {p.error ? <Notice tone="error">{p.error}</Notice> : null}
      </Screen>
    );
  }
  return <View style={{ flex: 1 }}>{render(p.pdf, p.pick)}</View>;
}

function EditorTool({ mode, intro, extra }: { mode: EditorMode; intro: string; extra?: Partial<PageEditorProps> }) {
  return (
    <EditorShell
      intro={
        <>
          <T variant="small">{intro}</T>
          <T variant="small">Pinch with two fingers to zoom and move around the page. Everything stays on your phone.</T>
        </>
      }
      render={(pdf, change) => <PageEditor key={pdf.file.uri} pdf={pdf} mode={mode} onChangeFile={change} onSave={(objs, assets) => saveEdits(pdf, objs, assets, mode.suffix)} {...extra} />}
    />
  );
}

const ON_TOP = "What you add is drawn into the pages (text with an embedded font, shapes as sharp vectors), so it shows and prints in every viewer. It can't change words already in the PDF: cover them with Whiteout and type new text over them.";

const INTRO: Record<EditModeId, string> = {
  "edit-pdf": `Add text, images, shapes, drawings, highlights, whiteout, sticky notes and comments. ${ON_TOP}`,
  "add-text": `Tap the page to type text, then drag, resize or turn it. ${ON_TOP}`,
  "add-image": "Place photos, logos or stamps on any page, then drag, resize or turn them. Images are embedded at up to 2000 px.",
  "add-shape": "Draw rectangles, circles, lines, arrows and polygons. They're saved as sharp vector shapes.",
  "draw-on-pdf": "Draw freehand with your finger. Strokes are saved as vector lines.",
  "pen-tool": "Write or sketch with a smoothed pen. Strokes are saved as vector curves.",
  eraser: "The eraser removes what you add in this editor (pens, shapes, text). It can't erase what's already printed in the PDF: use Whiteout PDF to cover that.",
  "highlight-pdf": "Drag across text to highlight it. The app doesn't detect text lines, so place it by eye; zoom in for precision.",
  "underline-pdf": "Drag along text to underline it. Lines snap straight. The app doesn't detect text lines, so zoom in to place them precisely.",
  "strikethrough-pdf": "Drag through text to strike it out. Lines snap straight. The app doesn't detect text lines, so zoom in to place them precisely.",
  "add-arrow": "Drag to draw arrows that point where you lift your finger.",
  "add-line": "Drag to draw straight lines; adjust either end afterwards.",
  "add-rectangle": "Drag to draw rectangles, outlined or filled.",
  "add-circle": "Drag to draw circles and ovals, outlined or filled.",
  "add-polygon": "Tap each corner to draw a polygon, then tap Done.",
  "sticky-notes": "Add sticky notes that open when tapped in Acrobat, Preview, Chrome and most phone viewers. They're real PDF notes, not drawings.",
  "pdf-comments": "Read the comments already in the PDF and add your own. They're saved as real PDF comments with your name.",
  "whiteout-pdf": "Cover parts of a page with white boxes, then type over them if you like. The covered content is still inside the file: to remove it for real, use Redact PDF.",
};

const mk = (id: EditModeId) =>
  function EditToolScreen() {
    return <EditorTool mode={EDIT_MODES[id]} intro={INTRO[id]} />;
  };

export const EditPdf = mk("edit-pdf");
export const AddText = mk("add-text");
export const AddImage = mk("add-image");
export const AddShape = mk("add-shape");
export const DrawOnPdf = mk("draw-on-pdf");
export const PenTool = mk("pen-tool");
export const EraserTool = mk("eraser");
export const HighlightPdf = mk("highlight-pdf");
export const UnderlinePdf = mk("underline-pdf");
export const StrikethroughPdf = mk("strikethrough-pdf");
export const AddArrow = mk("add-arrow");
export const AddLine = mk("add-line");
export const AddRectangle = mk("add-rectangle");
export const AddCircle = mk("add-circle");
export const AddPolygon = mk("add-polygon");
export const StickyNotes = mk("sticky-notes");
export const PdfComments = mk("pdf-comments");
export const WhiteoutPdf = mk("whiteout-pdf");

// ------------------------------------------------------------ form fields

const FIELD_INTRO: Record<FieldSpec["type"], string> = {
  text: "Draw boxes people can type into. Each becomes a real PDF form field that Acrobat, Preview, Chrome and phone PDF apps can fill.",
  checkbox: "Place tick boxes people can check in any PDF app that fills forms.",
  radio: "Place radio buttons: buttons in the same group are one question, and only one can be chosen. New buttons join the last group; rename the group to start another.",
  dropdown: "Place drop-down lists with your own options.",
  signature: "Place empty signature boxes for Acrobat and other full PDF apps to sign in. It's a place to sign, not a signature.",
  date: "Place date boxes that check the date format in Acrobat (other apps treat them as text).",
};

function FieldTool({ type }: { type: FieldSpec["type"] }) {
  return (
    <EditorShell
      intro={
        <>
          <T variant="small">{FIELD_INTRO[type]}</T>
          <T variant="small">Drag on the page to draw a field or tap to drop one, then name it. Pinch to zoom.</T>
        </>
      }
      render={(pdf, change) => (
        <PageEditor
          key={pdf.file.uri}
          pdf={pdf}
          mode={{ tools: ["select", "field"], initial: "field", suffix: "form" }}
          fieldType={type}
          onChangeFile={change}
          saveLabel="Save form"
          onSave={(objs, assets) => saveEdits(pdf, objs, assets, "form")}
        />
      )}
    />
  );
}

export const AddTextField = () => <FieldTool type="text" />;
export const AddCheckbox = () => <FieldTool type="checkbox" />;
export const AddRadioButton = () => <FieldTool type="radio" />;
export const AddDropdown = () => <FieldTool type="dropdown" />;
export const AddSignatureField = () => <FieldTool type="signature" />;
export const AddDateField = () => <FieldTool type="date" />;

