"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Save, ZoomIn, ZoomOut } from "lucide-react";

import { PdfDocumentHeader } from "@/features/pdf/components/shared/PdfDocumentHeader";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { UPLOAD_LIMITS } from "@/features/pdf/utils/upload-limits";

import { LiveRegion, ShortcutsHelp, useAnnouncer } from "../../core/a11y";
import { FileDropZone } from "../../core/FileDropZone";
import { isEditableTarget, msgAdded, msgDeleted, pageLabel } from "../../core/keyboard";
import { PageViewer } from "../../core/PageViewer";
import { loadPdf, outputName, readFileBytes, UserFacingError } from "../../core/pdf-io";
import { usePdfJsDocument } from "../../core/pdfjs";
import { ToolResultView, type ToolOutput } from "../../core/ToolResult";
import { Notice, OptionsPanel, PrimaryButton } from "../../core/ui";
import { describeObject, typeName } from "../a11y";
import { exportEdits } from "../export";
import { loadFontKit, type FontKit } from "../fonts";
import {
  frameFor,
  newId,
  objectLabel,
  offset,
  roughMeasure,
  translateObject,
  type EditObject,
  type ImageAsset,
  type NoteObj,
  type Pt,
  type StampObj,
} from "../model";
import { lookFromTemplate, type StampTemplate } from "../stamps";
import { StampGallery } from "./StampGallery";
import { EDITOR_MODES, type EditorModeId, type ToolId } from "../modes";
import { itemsToBoxes, type TextBox } from "../text-snap";
import { CommentsPanel, type ExistingAnnot } from "./CommentsPanel";
import { EditorCanvas, type ExistingMarker } from "./EditorCanvas";
import { readImageFile } from "./images";
import { PropertiesPanel, WhiteoutNotice } from "./PropertiesPanel";
import { DEFAULT_PROTOS, protoFor, protoKindOf, STYLE_KEYS, type ProtoKind, type Protos } from "./protos";
import { TOOL_KEYS, TOOL_META, Toolbar } from "./Toolbar";
import { useHistory } from "./useHistory";
import { AiAssist } from "../../ai-kit/AiAssist";
import { rewriteTextAction, writeTextAction } from "../text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
const MARKUP_TOOLS: ToolId[] = ["highlight", "underline", "strikeout"];

interface PageInfo {
  width: number;
  rotation: number;
  /** PDF point at the visual centre of the page (for placing stamps). */
  center: Pt;
}

/** Editor pages that offer the stamp gallery. */
const STAMP_MODES: EditorModeId[] = ["edit-pdf", "add-text"];

/** Shown by the "Keyboard shortcuts" button. Bindings live in core/keyboard.ts. */
const SHORTCUTS: [string, string][] = [
  ["Tab", msg("With focus on the page: go to the next object (Shift+Tab: previous). Focusing an object selects it.")],
  ["Enter", msg("On the page: add the current tool's object in the middle of the page. On a text box or note: edit its text.")],
  ["Arrow keys", msg("Move the selected object by 1 point (Shift: 10 points)")],
  ["Alt + Arrow keys", msg("Resize the selected object by 1 point (Shift: 10 points). Option on a Mac.")],
  ["Delete / Backspace", msg("Remove the selected object")],
  ["Escape", msg("Deselect, or finish typing")],
  ["Ctrl/⌘ + Enter", msg("Finish typing in a text box")],
  ["Ctrl/⌘ + Z", msg("Undo (add Shift, or Ctrl + Y, to redo)")],
  ["← → Home End", msg("In the toolbar: move between tools")],
];

/**
 * The in-browser PDF annotation editor. Every Edit tool page opens it with
 * its own tool set (see modes.ts). Nothing leaves the browser.
 */
export function PdfEditor({ mode }: { mode: EditorModeId }) {
  const cfg = EDITOR_MODES[mode];
  const t = useT();

  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { doc, error: docError } = usePdfJsDocument(bytes);

  const history = useHistory<EditObject[]>([]);
  const objects = history.value;
  const [images, setImages] = useState<Record<string, ImageAsset & { url: string }>>({});
  const urlsRef = useRef<string[]>([]);
  const [tool, setTool] = useState<ToolId>(cfg.initial);
  const [protos, setProtos] = useState<Protos>(DEFAULT_PROTOS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusNoteId, setFocusNoteId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageInput, setPageInput] = useState("1");
  const [zoom, setZoom] = useState<"fit" | number>("fit");
  const [pageInfo, setPageInfo] = useState<Record<number, PageInfo>>({});
  const [kit, setKit] = useState<FontKit | null>(null);
  const [textBoxes, setTextBoxes] = useState<Record<number, TextBox[]>>({});
  const textRequested = useRef(new Set<number>());
  const [existing, setExisting] = useState<ExistingAnnot[] | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const pendingImage = useRef<{ at: Pt; page: number; pageW: number; centred: boolean } | null>(null);
  /** An object placed from the keyboard that the page should move focus to. */
  const [focusObjectId, setFocusObjectId] = useState<string | null>(null);
  const { message, announce } = useAnnouncer();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pageAreaRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<"edit" | "saving" | "done">("edit");
  const [output, setOutput] = useState<ToolOutput | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);

  const pageCount = doc?.numPages ?? 0;
  const measure = kit?.measure ?? roughMeasure;
  const selected = objects.find((o) => o.id === selectedId) ?? null;

  // ------------------------------------------------------------ loading

  useEffect(() => {
    let cancelled = false;
    void loadFontKit().then((k) => {
      if (!cancelled) setKit(k);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const resetEditor = useCallback(() => {
    history.reset([]);
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current.length = 0;
    setImages({});
    setSelectedId(null);
    setFocusNoteId(null);
    setFocusObjectId(null);
    setPageIndex(0);
    setPageInput("1");
    setPageInfo({});
    setTextBoxes({});
    textRequested.current = new Set();
    setExisting(null);
    setTool(cfg.initial);
    setPhase("edit");
    setOutput(null);
    setWarnings([]);
    setSaveError(null);
    setImageError(null);
  }, [history, cfg.initial]);

  const loadFile = async (f: File) => {
    setLoadError(null);
    if (f.size > UPLOAD_LIMITS.maxPdfSizeBytes) {
      setLoadError(
        t("\"{name}\" is {size}. The limit is {limit} so your browser doesn't run out of memory.", { name: f.name, size: formatFileSize(f.size), limit: formatFileSize(UPLOAD_LIMITS.maxPdfSizeBytes) })
      );
      return;
    }
    setLoading(true);
    try {
      const b = await readFileBytes(f);
      await loadPdf(b); // refuses encrypted / damaged files with a clear message
      resetEditor();
      setFile(f);
      setBytes(b);
    } catch (err) {
      setLoadError(err instanceof UserFacingError ? t(err.message) : t("Could not open this file."));
    } finally {
      setLoading(false);
    }
  };

  const startOver = () => {
    resetEditor();
    setFile(null);
    setBytes(null);
    setLoadError(null);
  };

  // Page size / rotation of the current page (for zoom and duplicates).
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    void doc.getPage(pageIndex + 1).then((p) => {
      if (cancelled) return;
      const vp = p.getViewport({ scale: 1 });
      const [cx, cy] = vp.convertToPdfPoint(vp.width / 2, vp.height / 2) as [number, number];
      setPageInfo((m) => ({ ...m, [pageIndex]: { width: vp.width, rotation: p.rotate, center: { x: cx, y: cy } } }));
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageIndex]);

  // Text positions for snapping highlight / underline / strikethrough.
  const needText = MARKUP_TOOLS.includes(tool);
  useEffect(() => {
    if (!doc || !needText || textRequested.current.has(pageIndex)) return;
    textRequested.current.add(pageIndex);
    const pi = pageIndex;
    void (async () => {
      try {
        const p = await doc.getPage(pi + 1);
        const tc = await p.getTextContent();
        const boxes = itemsToBoxes(tc.items as { str?: string; transform?: number[]; width?: number }[], p.getViewport({ scale: 1 }).transform);
        setTextBoxes((m) => ({ ...m, [pi]: boxes }));
      } catch {
        setTextBoxes((m) => ({ ...m, [pi]: [] }));
      }
    })();
  }, [doc, needText, pageIndex]);

  // Comments already in the PDF.
  useEffect(() => {
    if (!doc || !cfg.comments) return;
    let cancelled = false;
    void (async () => {
      const list: ExistingAnnot[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        if (cancelled) return;
        try {
          const p = await doc.getPage(i);
          const anns = (await p.getAnnotations()) as Record<string, unknown>[];
          for (const a of anns) {
            const subtype = String(a.subtype ?? "");
            if (!subtype || subtype === "Link" || subtype === "Widget" || subtype === "Popup") continue;
            const text = (k: string) => {
              const v = a[k] as { str?: string } | undefined;
              return typeof v?.str === "string" ? v.str : "";
            };
            list.push({
              page: i - 1,
              subtype,
              contents: text("contentsObj"),
              author: text("titleObj"),
              modified: typeof a.modificationDate === "string" ? a.modificationDate : "",
              rect: Array.isArray(a.rect) ? (a.rect as number[]) : [0, 0, 0, 0],
            });
          }
        } catch {
          // An unreadable page's annotations are skipped; the rest still list.
        }
      }
      if (!cancelled) setExisting(list);
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, cfg.comments]);

  // ------------------------------------------------------------ editing helpers

  const commit = history.commit;

  const updateObject = (id: string, patch: Record<string, unknown>) => {
    const o = objects.find((x) => x.id === id);
    if (!o) return;
    const next = { ...o, ...patch } as EditObject;
    commit(
      objects.map((x) => (x.id === id ? next : x)),
      `${id}:${Object.keys(patch).sort().join(",")}`
    );
    const style = Object.fromEntries(Object.entries(patch).filter(([k]) => STYLE_KEYS.has(k)));
    if (Object.keys(style).length) {
      const kind = protoKindOf(o);
      setProtos((p) => ({ ...p, [kind]: { ...p[kind], ...style } }));
    }
  };

  const deleteObject = (id: string) => {
    const o = objects.find((x) => x.id === id);
    if (!o) return;
    commit(objects.filter((x) => x.id !== id));
    if (selectedId === id) setSelectedId(null);
    announce(msgDeleted(describeObject(o, t), t));
  };

  /**
   * Deleting from a side panel removes the button that was pressed; put
   * keyboard focus on the page instead of letting it fall back to the top.
   */
  const deleteFromPanel = (id: string) => {
    deleteObject(id);
    pageAreaRef.current?.querySelector<HTMLElement>("[data-editor-page]")?.focus({ preventScroll: true });
  };

  const duplicate = (o: EditObject) => {
    const rot = pageInfo[o.page]?.rotation ?? 0;
    const { right, down } = frameFor(rot);
    const d = { x: (right.x + down.x) * 12, y: (right.y + down.y) * 12 };
    const copy = { ...translateObject(o, d.x, d.y), id: newId() } as EditObject;
    if (copy.type === "note") copy.createdAt = new Date().toISOString();
    commit([...objects, copy]);
    setSelectedId(copy.id);
    announce(t("{name} duplicated", { name: typeName(o, t) }));
  };

  const reorder = (o: EditObject, front: boolean) => {
    const rest = objects.filter((x) => x.id !== o.id);
    commit(front ? [...rest, o] : [o, ...rest]);
  };

  const gotoPage = (i: number) => {
    const n = Math.max(0, Math.min(pageCount - 1, i));
    if (n !== pageIndex) {
      setSelectedId(null);
      setFocusObjectId(null);
      announce(pageLabel(n + 1, pageCount, t));
    }
    setPageIndex(n);
    setPageInput(String(n + 1));
  };

  const chooseTool = (next: ToolId) => {
    setTool(next);
    if (next !== "select") setSelectedId(null);
  };

  // ------------------------------------------------------------ images

  const onPlaceImage = (at: Pt, pageW: number, centred = false) => {
    pendingImage.current = { at, page: pageIndex, pageW, centred };
    imageInputRef.current?.click();
  };

  const undo = () => {
    if (!history.canUndo) return;
    history.undo();
    announce(t("Undone"));
  };
  const redo = () => {
    if (!history.canRedo) return;
    history.redo();
    announce(t("Redone"));
  };

  const onImageFile = async (f: File) => {
    setImageError(null);
    const place = pendingImage.current;
    pendingImage.current = null;
    if (!place) return;
    try {
      const asset = await readImageFile(f, t);
      const url = URL.createObjectURL(new Blob([asset.bytes as unknown as BlobPart], { type: asset.kind === "png" ? "image/png" : "image/jpeg" }));
      urlsRef.current.push(url);
      const imageId = newId("img");
      setImages((m) => ({ ...m, [imageId]: { ...asset, url } }));
      // 96 dpi pixels → points, at most 60% of the page width.
      let w = asset.width * 0.75;
      let h = asset.height * 0.75;
      const maxW = place.pageW * 0.6;
      if (w > maxW) {
        h *= maxW / w;
        w = maxW;
      }
      const obj = {
        ...protoFor(protos, "image"),
        id: newId(),
        page: place.page,
        type: "image",
        imageId,
        // Keyboard placement names the image's centre; a click names its top-left.
        at: place.centred ? offset(place.at, -w / 2, -h / 2, pageInfo[place.page]?.rotation ?? 0) : place.at,
        w,
        h,
      } as EditObject;
      commit([...objects, obj]);
      setSelectedId(obj.id);
      setTool("select");
      announce(msgAdded(t("Image"), place.page + 1, t));
      if (place.centred) setFocusObjectId(obj.id);
    } catch (err) {
      setImageError(err instanceof UserFacingError ? err.message : t("Couldn't add \"{name}\".", { name: f.name }));
    }
  };

  // ------------------------------------------------------------ stamps

  const placeStamp = (template: StampTemplate) => {
    const info = pageInfo[pageIndex];
    if (!info) return;
    // Scale the template's natural size to the page (it is designed for A4/Letter widths).
    const k = Math.max(0.6, Math.min(2, info.width / 595));
    const w = template.w * k;
    const h = template.h * k;
    // Step each further stamp on this page down-right so they don't stack exactly.
    const n = objects.filter((o) => o.page === pageIndex && o.type === "stamp").length % 6;
    const at = offset(info.center, -w / 2 + n * 28, -h / 2 + n * 28, info.rotation);
    const obj: StampObj = {
      ...lookFromTemplate(template, new Date()),
      id: newId(),
      type: "stamp",
      page: pageIndex,
      templateId: template.id,
      opacity: typeof protos.stamp.opacity === "number" ? protos.stamp.opacity : 0.9,
      at,
      w,
      h,
    };
    commit([...objects, obj]);
    if (cfg.tools.includes("select")) setTool("select");
    setSelectedId(obj.id);
    announce(msgAdded(t("{name} stamp", { name: template.name }), pageIndex + 1, t));
  };

  // ------------------------------------------------------------ keyboard

  // Move / resize / Tab / Enter on the page are handled in EditorCanvas (which
  // also takes Delete when an object has keyboard focus, before this runs).
  const keyState = useRef({ selectedId, cfg, undo, redo, deleteObject, chooseTool });
  useEffect(() => {
    keyState.current = { selectedId, cfg, undo, redo, deleteObject, chooseTool };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      const k = keyState.current;
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === "z") {
        e.preventDefault();
        if (e.shiftKey) k.redo();
        else k.undo();
        return;
      }
      if (mod && key === "y") {
        e.preventDefault();
        k.redo();
        return;
      }
      if (e.defaultPrevented || mod || e.altKey) return;
      // Not on auto-repeat: a held key must not delete one object after another.
      if ((e.key === "Delete" || e.key === "Backspace") && k.selectedId && !e.repeat) {
        e.preventDefault();
        k.deleteObject(k.selectedId);
        return;
      }
      if (e.key === "Escape") {
        setSelectedId(null);
        return;
      }
      const id = TOOL_KEYS[key];
      if (id && k.cfg.tools.includes(id) && !(e.target instanceof HTMLButtonElement && e.key === " ")) {
        k.chooseTool(id);
        announce(t("{name} tool", { name: t(TOOL_META[id].label) }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [announce, t]);

  // ------------------------------------------------------------ save

  const save = async () => {
    if (!bytes || !file || !objects.length) return;
    setPhase("saving");
    setSaveError(null);
    try {
      const assets: Record<string, ImageAsset> = {};
      for (const [id, a] of Object.entries(images)) assets[id] = a;
      const res = await exportEdits(bytes, objects, assets, {}, t);
      const parts: string[] = [];
      if (res.drawn) parts.push(res.drawn === 1 ? t("1 edit drawn onto the pages") : t("{count} edits drawn onto the pages", { count: res.drawn }));
      if (res.annotations) parts.push(res.annotations === 1 ? t("1 comment added") : t("{count} comments added", { count: res.annotations }));
      setOutput({
        kind: "file",
        data: res.bytes,
        fileName: outputName(file, cfg.suffix),
        title: msg("Your PDF is ready"),
        summary: `${parts.join(", ") || t("No visible changes")} · ${formatFileSize(res.bytes.byteLength)}`,
      });
      setWarnings(res.warnings);
      setPhase("done");
    } catch (err) {
      console.error(err);
      setSaveError(
        err instanceof UserFacingError ? t(err.message) : t("Saving failed: {error}", { error: err instanceof Error ? err.message : String(err) })
      );
      setPhase("edit");
    }
  };

  // ------------------------------------------------------------ derived

  const imageUrls = useMemo(() => Object.fromEntries(Object.entries(images).map(([k, v]) => [k, v.url])), [images]);
  const notes = objects.filter((o): o is NoteObj => o.type === "note");
  const markers: ExistingMarker[] | undefined = cfg.comments && existing
    ? existing
        .map((a, i) => ({ a, i }))
        .filter(({ a }) => a.page === pageIndex)
        .map(({ a, i }) => ({ rect: a.rect, label: `#${i + 1}` }))
    : undefined;
  const pagesTouched = new Set(objects.map((o) => o.page)).size;
  const onPage = (i: number) => objects.filter((o) => o.page === i).length;

  const panelKind: string = selected
    ? selected.type === "note"
      ? selected.kind
      : selected.type
    : tool === "draw" || tool === "pen"
      ? "ink"
      : tool;
  const panelValue = selected
    ? (selected as unknown as Record<string, unknown>)
    : tool === "select" || tool === "eraser"
      ? {}
      : protoFor(protos, tool);
  const onPanelChange = (patch: Record<string, unknown>) => {
    if (selected) updateObject(selected.id, patch);
    else if (panelKind in protos) {
      const kind = panelKind as ProtoKind;
      setProtos((p) => ({ ...p, [kind]: { ...p[kind], ...patch } }));
    }
  };
  const unsupported =
    selected?.type === "text" && kit
      ? kit.unsupported(selected.text)
      : selected?.type === "stamp" && kit
        ? kit.unsupported(`${selected.label}${selected.sub}`)
        : [];

  // ------------------------------------------------------------ render

  if (!bytes || !file) {
    return (
      <div className="w-full min-w-0 max-w-3xl mx-auto space-y-4">
        <FileDropZone
          accept="application/pdf,.pdf"
          title={loading ? msg("Opening…") : msg("Select a PDF to edit")}
          formatsLabel={msg("PDF · Edited locally in your browser")}
          disabled={loading}
          onFiles={([f]) => void loadFile(f)}
          onRejected={([f]) => setLoadError(t("\"{name}\" isn't a PDF.", { name: f.name }))}
        />
        {loadError && <Notice tone="error">{loadError}</Notice>}
        {mode === "whiteout-pdf" && <WhiteoutNotice />}
        {mode === "eraser" && (
          <Notice>
            {t("The eraser removes things you add in this editor (drawings, shapes, text, notes). It can't erase content that was already in the PDF.")}
          </Notice>
        )}
      </div>
    );
  }

  if (phase === "done" && output) {
    return (
      <div className="w-full min-w-0 max-w-3xl mx-auto space-y-4">
        {warnings.map((w, i) => (
          <Notice key={i} tone="warning">
            {w}
          </Notice>
        ))}
        <ToolResultView output={output} onStartOver={() => setPhase("edit")} startOverLabel={msg("Edit again")} />
        <div className="text-center">
          <button type="button" onClick={startOver} className="text-xs font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline">
            {t("Open a different PDF")}
          </button>
        </div>
      </div>
    );
  }

  const info = pageInfo[pageIndex];
  const zoomIdx = zoom === "fit" ? -1 : ZOOMS.indexOf(zoom);
  const stepZoom = (dir: 1 | -1) => {
    if (zoom === "fit") {
      setZoom(dir === 1 ? 1.25 : 0.75);
      return;
    }
    const next = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, zoomIdx + dir))];
    setZoom(next);
  };
  const navBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-md border-2 border-ink bg-white text-ink-soft hover:bg-cream disabled:opacity-35 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

  return (
    <div className="w-full min-w-0 space-y-3">
      <PdfDocumentHeader filename={file.name} fileSize={file.size} pageCount={pageCount} onReplace={(f) => void loadFile(f)} onRemove={startOver} />
      {loadError && <Notice tone="error">{loadError}</Notice>}
      {docError && <Notice tone="error">{t("This PDF couldn't be displayed: {error}", { error: docError })}</Notice>}

      <Toolbar
        tools={cfg.tools}
        tool={tool}
        onTool={chooseTool}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={undo}
        onRedo={redo}
      />
      <ShortcutsHelp
        items={SHORTCUTS}
        note={msg("Single letters switch tools (shown in each tool's tooltip). Positions are announced in points from the top-left corner of the page. Freehand drawing and placing a polygon's corners one by one need a mouse, finger or pen.")}
      />
      <LiveRegion message={message} />

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="group" aria-label={t("Pages")}>
              <button type="button" className={navBtn} aria-label={t("Previous page")} title={t("Previous page")} disabled={pageIndex <= 0} onClick={() => gotoPage(pageIndex - 1)}>
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                <span className="sr-only">{t("Page number")}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => {
                    const n = parseInt(pageInput, 10);
                    if (Number.isFinite(n)) gotoPage(n - 1);
                    else setPageInput(String(pageIndex + 1));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  }}
                  className="h-8 w-12 rounded-md border-2 border-ink bg-white text-center font-mono text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                />
                <span>{t("of {total}", { total: pageCount || "…" })}</span>
              </label>
              <button type="button" className={navBtn} aria-label={t("Next page")} title={t("Next page")} disabled={pageIndex >= pageCount - 1} onClick={() => gotoPage(pageIndex + 1)}>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
              {onPage(pageIndex) > 0 && (
                <span className="ml-1 text-[11px] text-ink-muted">
                  {onPage(pageIndex) === 1 ? t("1 edit on this page") : t("{count} edits on this page", { count: onPage(pageIndex) })}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5" role="group" aria-label={t("Zoom")}>
              <button type="button" className={navBtn} aria-label={t("Zoom out")} title={t("Zoom out")} disabled={zoom !== "fit" && zoomIdx === 0} onClick={() => stepZoom(-1)}>
                <ZoomOut size={15} aria-hidden="true" />
              </button>
              <select
                aria-label={t("Zoom level")}
                value={zoom === "fit" ? "fit" : String(zoom)}
                onChange={(e) => setZoom(e.target.value === "fit" ? "fit" : parseFloat(e.target.value))}
                className="h-8 rounded-md border-2 border-ink bg-white px-2 text-xs text-ink-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              >
                <option value="fit">{t("Fit width")}</option>
                {ZOOMS.map((z) => (
                  <option key={z} value={String(z)}>
                    {Math.round(z * 100)}%
                  </option>
                ))}
              </select>
              <button type="button" className={navBtn} aria-label={t("Zoom in")} title={t("Zoom in")} disabled={zoom !== "fit" && zoomIdx === ZOOMS.length - 1} onClick={() => stepZoom(1)}>
                <ZoomIn size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={pageAreaRef} data-page-scroller="" className="max-h-[80vh] overflow-auto rounded-md border-2 border-ink bg-paper p-3">
            {doc ? (
              <div className="mx-auto" style={{ width: zoom === "fit" || !info ? "100%" : Math.round(info.width * zoom) }}>
                <PageViewer doc={doc} pageNumber={pageIndex + 1}>
                  {(g) => (
                    <EditorCanvas
                      key={pageIndex}
                      g={g}
                      page={pageIndex}
                      pageCount={pageCount}
                      objects={objects}
                      tool={tool}
                      protos={protos}
                      measure={measure}
                      imageUrls={imageUrls}
                      textBoxes={textBoxes[pageIndex] ?? null}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      history={history}
                      onPlaceImage={onPlaceImage}
                      onDelete={deleteObject}
                      announce={announce}
                      focusObjectId={focusObjectId}
                      focusNoteId={focusNoteId}
                      onNoteCreated={setFocusNoteId}
                      onNoteChange={(id, patch) => updateObject(id, patch)}
                      markers={markers}
                    />
                  )}
                </PageViewer>
              </div>
            ) : (
              <div role="status" className="flex items-center justify-center py-24 text-ink-muted">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span className="sr-only">{t("Loading PDF")}</span>
              </div>
            )}
          </div>
          {needText && textBoxes[pageIndex] && textBoxes[pageIndex].length === 0 && (
            <Notice>{t("No selectable text on this page (it may be scanned). Drag a box and it will be marked as drawn.")}</Notice>
          )}
        </div>

        <aside className="w-full lg:w-72 shrink-0 space-y-3">
          <OptionsPanel title={selected ? objectLabel(selected) : TOOL_META[tool].label}>
            <PropertiesPanel
              kind={panelKind}
              value={panelValue}
              onChange={onPanelChange}
              selected={!!selected}
              onDelete={selected ? () => deleteFromPanel(selected.id) : undefined}
              onDuplicate={selected ? () => duplicate(selected) : undefined}
              onFront={selected ? () => reorder(selected, true) : undefined}
              onBack={selected ? () => reorder(selected, false) : undefined}
              unsupportedChars={unsupported}
            />
          </OptionsPanel>
          {STAMP_MODES.includes(mode) && <StampGallery measure={measure} onPick={placeStamp} />}
          {(mode === "edit-pdf" || mode === "add-text") &&
            (selected?.type === "text" ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 shadow-chunky-sm">
                <span className="text-xs text-ink-soft">{t("Rewrite or write this text box")}</span>
                <AiAssist
                  key={selected.id}
                  title={msg("AI for this text box")}
                  initialAction={selected.text.trim() ? "rewrite" : "write"}
                  actions={[
                    rewriteTextAction(selected.text, (text) => updateObject(selected.id, { text })),
                    writeTextAction(selected.text, (text) => updateObject(selected.id, { text })),
                  ]}
                />
              </div>
            ) : (
              <p className="px-1 text-[11px] text-ink-muted">{t("Select a text box to rewrite it or write new text with AI (optional, uses your own AI key).")}</p>
            ))}
          {imageError && <Notice tone="error">{imageError}</Notice>}
          {cfg.comments && (
            <CommentsPanel
              existing={existing}
              notes={notes}
              selectedId={selectedId}
              onSelectNote={(n) => {
                gotoPage(n.page);
                setSelectedId(n.id);
              }}
              onDeleteNote={deleteFromPanel}
              onGoto={gotoPage}
            />
          )}
          <div className="space-y-2">
            <PrimaryButton onClick={() => void save()} disabled={!objects.length || phase === "saving"}>
              {phase === "saving" ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
              {phase === "saving" ? t("Saving…") : t("Save PDF")}
            </PrimaryButton>
            <p className="text-center text-[11px] text-ink-muted">
              {objects.length
                ? objects.length === 1
                  ? t("1 change on 1 page")
                  : pagesTouched === 1
                    ? t("{count} changes on 1 page", { count: objects.length })
                    : t("{count} changes on {pages} pages", { count: objects.length, pages: pagesTouched })
                : t("Add something to the page to save.")}
            </p>
            {saveError && <Notice tone="error">{saveError}</Notice>}
          </div>
        </aside>
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void onImageFile(f);
        }}
      />
    </div>
  );
}
