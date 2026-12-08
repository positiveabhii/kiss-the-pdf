import { PDFDocument } from "@cantoo/pdf-lib";
import { Image } from "expo-image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FlatList, Modal, PixelRatio, Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Rect } from "react-native-svg";
import {
  Check,
  Circle,
  Copy,
  EyeOff,
  Files,
  Hexagon,
  Highlighter,
  ImagePlus,
  List,
  Maximize2,
  MessageSquare,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  PenLine,
  Redo2,
  Square,
  Stamp as StampIcon,
  StickyNote,
  Strikethrough,
  TextCursorInput,
  Trash2,
  Type,
  Underline,
  Undo2,
  X,
  Eraser,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react-native";
import { pageFrame, type PageFrame } from "@web/features/tools/forms/ops/geometry";
import { errorMessage, pickImages } from "@/lib/files";
import { prepareForPdf } from "@/lib/images";
import { canRenderPdf, renderPdfPage } from "@/lib/pdf-render";
import { useTheme } from "@/theme/theme";
import { SPACE } from "@/theme/tokens";
import { Button, Chip, IconButton, Notice, Row, T } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";
import { PageThumb } from "../shared/PageThumb";
import type { PdfCtx } from "../shared/pdf-input";
import { DEFAULT_STYLE, defaultObject, dragObject, newNote, newText, type ToolStyle } from "./create";
import { readExistingNotes, type ExistingNote, type ImageAsset } from "./export";
import { faceKey, loadFaces, type FaceSet } from "./fonts";
import {
  angleFromCenter,
  boundsOf,
  center,
  clampView,
  fitView,
  pinchView,
  ptPerPx,
  resizeBox,
  simplifyPoints,
  snapStraight,
  viewToPage,
  type Pt,
  type Size,
  type View as PageView,
} from "./geometry";
import { canRedo, canUndo, commit, initHistory, redo, undo, type History } from "./history";
import {
  canRotate,
  copyToPages,
  erasedBy,
  FIELD_LABEL,
  fieldSpec,
  handleAt,
  isBoxObject,
  isLineObject,
  keepOnPage,
  newId,
  nextFieldName,
  objectLabel,
  remapPoints,
  rotatePoints,
  topHit,
  translateObject,
  type EditObject,
  type FieldObj,
  type FieldSpec,
  type Handle,
  type NoteObj,
  type TextObj,
} from "./model";
import { DRAG_TOOLS, INK_TOOLS, TAP_TOOLS, TOOL_HINT, TOOL_LABEL, type EditorMode, type ToolId } from "./modes";
import { ObjectShape, PolygonDraft, Selection } from "./ObjectsSvg";
import { COLORS, FieldSheet, HIGHLIGHTS, NoteSheet, Swatches, TextSheet } from "./panels";
import { sizedText, textGeometry, type FaceLookup } from "./text-object";

/**
 * The touch page editor shared by every Edit & annotate tool, Redact PDF,
 * the signature/initials tools and the form-field tools.
 *
 * One page at a time, rendered by the app's native renderer; objects are drawn
 * on top with react-native-svg in page points. Two fingers zoom and pan
 * (handled on the JS thread, applied to an Animated.View so it stays smooth),
 * one finger uses the current tool. Edits go through an undo/redo history;
 * a gesture shows a live preview and commits once when the finger lifts.
 */

export type EditorAsset = ImageAsset & { uri: string };
export type EditorAssets = Record<string, EditorAsset>;

/** What tapping with the "Place" tool puts down (signatures, initials). */
export type Stamp = { label: string; make: (page: number, at: Pt, pageSize: Size) => EditObject };

export type PageEditorProps = {
  pdf: PdfCtx;
  mode: EditorMode;
  onSave: (objects: EditObject[], assets: EditorAssets) => Promise<ToolOutput>;
  saveLabel?: string;
  /** Form tools: the kind of field the Field tool makes. */
  fieldType?: FieldSpec["type"];
  stamp?: Stamp | null;
  /** Images supplied by the tool (e.g. the prepared signature), merged with the ones picked here. */
  extraAssets?: EditorAssets;
  /** Shown in the bar when nothing is selected (e.g. Redact's options). */
  extraBar?: React.ReactNode;
  /** Lets the person pick another PDF (from the result screen). */
  onChangeFile: () => void;
  validate?: (objects: EditObject[]) => string | null;
};

const TOOL_ICON: Record<ToolId, LucideIcon> = {
  select: MousePointer2,
  text: Type,
  image: ImagePlus,
  rect: Square,
  ellipse: Circle,
  line: Minus,
  arrow: MoveUpRight,
  polygon: Hexagon,
  draw: Pencil,
  pen: PenLine,
  eraser: Eraser,
  highlight: Highlighter,
  underline: Underline,
  strikeout: Strikethrough,
  whiteout: RectangleHorizontal,
  sticky: StickyNote,
  comment: MessageSquare,
  redact: EyeOff,
  field: TextCursorInput,
  stamp: StampIcon,
};

/** Finger tolerance and handle sizes in screen pixels. */
const TOUCH_PX = 16;
const HANDLE_PX = 22;
const KNOB_PX = 28;

type Action =
  | { kind: "move"; id: string; p0: Pt; orig: EditObject }
  | { kind: "handle"; id: string; handle: Handle; p0: Pt; orig: EditObject }
  | { kind: "create"; p0: Pt; tool: ToolId }
  | { kind: "ink"; points: Pt[]; smooth: boolean }
  | { kind: "erase"; path: Pt[] }
  | { kind: "pan"; s0: Pt; v0: PageView };

type GestureState = {
  start: Pt | null;
  action: Action | null;
  base: EditObject[];
  pinch: { v0: PageView; f0: Pt } | null;
  pan2: { v0: PageView } | null;
  liveView: PageView | null;
  /** Latest live preview (the state may lag a frame behind when the finger lifts). */
  liveObjs: EditObject[] | null;
};

type SheetState = { kind: "text"; draft: TextObj; isNew: boolean } | { kind: "note"; draft: NoteObj; isNew: boolean } | { kind: "field"; draft: FieldObj; isNew: boolean } | null;

export function PageEditor(props: PageEditorProps) {
  const { pdf, mode } = props;
  const c = useTheme();
  const [hist, setHist] = useState<History<EditObject[]>>(() => initHistory<EditObject[]>([]));
  const [live, setLive] = useState<EditObject[] | null>(null);
  const objects = live ?? hist.present;
  const [page, setPage] = useState(0);
  const [tool, setToolState] = useState<ToolId>(mode.initial);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [style, setStyle] = useState<ToolStyle>(DEFAULT_STYLE);
  const [pickedAssets, setAssets] = useState<EditorAssets>({});
  const assets = useMemo(() => ({ ...pickedAssets, ...props.extraAssets }), [pickedAssets, props.extraAssets]);
  const [pendingAsset, setPendingAsset] = useState<string | null>(null);
  const [frames, setFrames] = useState<PageFrame[] | null>(null);
  const [existingFields, setExistingFields] = useState<string[]>([]);
  const [existingNotes, setExistingNotes] = useState<ExistingNote[] | null>(null);
  const [faces, setFaces] = useState<FaceSet | null>(null);
  const [fontError, setFontError] = useState<string | null>(null);
  const [container, setContainer] = useState<Size | null>(null);
  const [viewState, setViewState] = useState<{ page: number; v: PageView } | null>(null);
  const [rendered, setRendered] = useState<Record<string, { uri: string; width: number }>>({});
  const [sheet, setSheet] = useState<SheetState>(null);
  const [polyDraft, setPolyDraft] = useState<Pt[]>([]);
  const [author, setAuthor] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<ToolOutput | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const g = useRef<GestureState>({ start: null, action: null, base: [], pinch: null, pan2: null, liveView: null, liveObjs: null });

  // ------------------------------------------------------------ loading

  useEffect(() => {
    let alive = true;
    PDFDocument.load(pdf.bytes, { ignoreEncryption: true, updateMetadata: false })
      .then((doc) => {
        if (!alive) return;
        setFrames(doc.getPages().map(pageFrame));
        try {
          setExistingFields(doc.getForm().getFields().map((f) => f.getName()));
        } catch {
          setExistingFields([]);
        }
      })
      .catch((e) => alive && setError(errorMessage(e)));
    if (mode.comments) {
      readExistingNotes(pdf.bytes)
        .then((n) => alive && setExistingNotes(n))
        .catch(() => alive && setExistingNotes([]));
    }
    return () => {
      alive = false;
    };
  }, [pdf.bytes, mode.comments]);

  useEffect(() => {
    let alive = true;
    loadFaces()
      .then((f) => alive && setFaces(f))
      .catch(() => alive && setFontError("The text fonts couldn't be loaded, so text can't be added right now."));
    return () => {
      alive = false;
    };
  }, []);

  const lookup: FaceLookup = useMemo(() => (family, bold) => faces?.[faceKey(family, bold)] ?? null, [faces]);

  const frame = frames?.[page] ?? null;
  const pageSize: Size | null = frame ? { width: frame.width, height: frame.height } : null;
  const sizes = useMemo(() => (frames ?? []).map((f) => ({ width: f.width, height: f.height })), [frames]);
  const view: PageView | null = viewState && viewState.page === page ? viewState.v : container && pageSize ? fitView(container, pageSize) : null;

  // Render the page big enough for the current zoom (re-rendered sharper when zoomed in).
  const wantWidth = view && pageSize ? Math.min(view.s > 1.8 ? 3000 : 2000, Math.ceil(pageSize.width * view.fit * PixelRatio.get() * (view.s > 1.8 ? 2.5 : 1.25))) : 0;
  const bucket = wantWidth > 2000 ? "hi" : "lo";
  const renderKey = `${page}:${bucket}`;
  const pageImage = rendered[renderKey] ?? rendered[`${page}:lo`] ?? null;
  useEffect(() => {
    if (!canRenderPdf || !wantWidth || rendered[renderKey]) return;
    let alive = true;
    renderPdfPage(pdf.file.uri, page, { width: wantWidth, quality: 0.9 })
      .then((r) => alive && setRendered((m) => ({ ...m, [renderKey]: { uri: r.uri, width: r.width } })))
      .catch((e) => alive && setNotice(errorMessage(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderKey, pdf.file.uri, wantWidth > 0]);

  // ------------------------------------------------------------ view (zoom/pan)

  const k = useSharedValue(1);
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: dx.value }, { translateY: dy.value }, { scale: k.value }] }));

  /** Show `v` during a gesture without re-rendering: a transform relative to the committed view. */
  function preview(v: PageView, base: PageView) {
    const r = v.s / base.s;
    k.set(r);
    dx.set(v.tx - r * base.tx);
    dy.set(v.ty - r * base.ty);
  }
  function commitView(v: PageView) {
    if (!container || !pageSize) return;
    setViewState({ page, v: clampView(v, container, pageSize) });
  }
  useLayoutEffect(() => {
    k.set(1);
    dx.set(0);
    dy.set(0);
  }, [viewState, k, dx, dy]);

  // ------------------------------------------------------------ history helpers

  const selected = selectedId ? (objects.find((o) => o.id === selectedId && o.page === page) ?? null) : null;

  function apply(next: EditObject[]) {
    setHist((h) => commit(h, next));
  }
  function replaceObj(o: EditObject, list = hist.present) {
    return list.map((x) => (x.id === o.id ? o : x));
  }
  function addObj(o: EditObject, select = true) {
    apply([...hist.present, o]);
    if (select) setSelectedId(o.id);
  }
  function removeObj(id: string) {
    apply(hist.present.filter((o) => o.id !== id));
    if (selectedId === id) setSelectedId(null);
  }
  function updateSelected(fn: (o: EditObject) => EditObject) {
    if (!selected) return;
    let next = fn(selected);
    if (next.type === "text") next = sizedText(next, lookup);
    apply(replaceObj(next));
  }

  function setTool(t: ToolId) {
    setToolState(t);
    setPolyDraft([]);
    if (t !== "select") setSelectedId(null);
    if (t === "image" && !pendingAsset) void pickImage();
  }

  function goToPage(i: number) {
    if (!frames || i < 0 || i >= frames.length) return;
    setPage(i);
    setSelectedId(null);
    setPolyDraft([]);
    setViewState(null);
  }

  // ------------------------------------------------------------ creating

  const sessionFields = hist.present.filter((o): o is FieldObj => o.type === "field");
  const fieldKey = (f: FieldObj) => (f.spec.type === "radio" ? f.spec.groupName : f.spec.name);
  const fieldNames = [...existingFields, ...sessionFields.map(fieldKey)];
  /** Spec for the next new field: radio buttons join the last group as its next choice. */
  function nextSpec(): FieldSpec | undefined {
    const t = props.fieldType;
    if (!t) return undefined;
    if (t === "radio") {
      const last = [...sessionFields].reverse().find((f) => f.spec.type === "radio");
      const group = last?.spec.groupName ?? nextFieldName("Choice group", fieldNames);
      const inGroup = sessionFields.filter((f) => f.spec.type === "radio" && f.spec.groupName === group).length;
      return { ...fieldSpec("radio", group), optionValue: `Choice ${inGroup + 1}` };
    }
    return fieldSpec(t, nextFieldName(FIELD_LABEL[t], fieldNames));
  }
  const fieldArg = nextSpec();

  async function pickImage(at?: Pt) {
    try {
      const [f] = await pickImages({});
      if (!f) return;
      const img = await prepareForPdf(f.uri, f.mimeType, 2000);
      const id = newId("img");
      setAssets((a) => ({ ...a, [id]: { bytes: img.bytes, kind: img.kind, width: img.width, height: img.height, uri: f.uri } }));
      setPendingAsset(id);
      placeImage(id, img, at);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  function placeImage(id: string, img: { width: number; height: number }, at?: Pt) {
    if (!pageSize) return;
    const c0 = at ?? visibleCenter();
    const w = Math.min(pageSize.width * 0.4, img.width);
    const h = (w * img.height) / img.width;
    addObj(keepOnPage({ id: newId(), page, opacity: 1, type: "image", x: c0.x - w / 2, y: c0.y - h / 2, w, h, assetId: id, lockAspect: true }, pageSize));
  }

  function visibleCenter(): Pt {
    if (!view || !container) return pageSize ? { x: pageSize.width / 2, y: pageSize.height / 2 } : { x: 100, y: 100 };
    const p = viewToPage(view, { x: container.width / 2, y: container.height / 2 });
    return pageSize ? { x: Math.max(0, Math.min(pageSize.width, p.x)), y: Math.max(0, Math.min(pageSize.height, p.y)) } : p;
  }

  /** Tap (or "Add in the middle") with a placing tool at `p`. */
  function placeAt(p: Pt) {
    if (!pageSize) return;
    switch (tool) {
      case "text":
        if (!faces) return setNotice(fontError ?? "The fonts are still loading. Try again in a moment.");
        setSheet({ kind: "text", draft: newText(page, p, style), isNew: true });
        return;
      case "sticky":
      case "comment":
        setSheet({ kind: "note", draft: newNote(tool, page, p, author), isNew: true });
        return;
      case "image": {
        const a = pendingAsset ? assets[pendingAsset] : null;
        if (pendingAsset && a) placeImage(pendingAsset, a, p);
        else void pickImage(p);
        return;
      }
      case "stamp": {
        if (!props.stamp) return setNotice("Set it up first with the button below.");
        let o = props.stamp.make(page, p, pageSize);
        if (o.type === "text") {
          o = sizedText(o, lookup);
          o = { ...o, x: p.x - o.w / 2, y: p.y - o.h / 2 };
        }
        addObj(keepOnPage(o, pageSize));
        return;
      }
      case "polygon": {
        const tol = TOUCH_PX * (view ? ptPerPx(view) : 1);
        if (polyDraft.length >= 3 && Math.hypot(p.x - polyDraft[0].x, p.y - polyDraft[0].y) <= tol) finishPolygon();
        else setPolyDraft((d) => [...d, p]);
        return;
      }
      default: {
        const o = defaultObject(tool, page, p, style, fieldArg);
        if (o) {
          addObj(keepOnPage(o, pageSize));
          if (o.type === "field") setSheet({ kind: "field", draft: o, isNew: false });
        }
      }
    }
  }

  function finishPolygon() {
    if (polyDraft.length >= 3) addObj({ id: newId(), page, opacity: style.opacity, type: "polygon", points: polyDraft, stroke: style.ink, fill: style.fill === "none" ? null : style.fill === "white" ? "#ffffff" : style.ink, strokeWidth: style.width });
    setPolyDraft([]);
  }

  function openEditor(o: EditObject) {
    if (o.type === "text") setSheet({ kind: "text", draft: o, isNew: false });
    else if (o.type === "note") setSheet({ kind: "note", draft: o, isNew: false });
    else if (o.type === "field") setSheet({ kind: "field", draft: o, isNew: false });
  }

  // ------------------------------------------------------------ gestures

  const toPage = (p: Pt) => (view ? viewToPage(view, p) : p);
  const tol = () => TOUCH_PX * (view ? ptPerPx(view) : 1);

  function beginSingle(screen: Pt) {
    if (!view || !pageSize) return;
    const p = toPage(screen);
    const st = g.current;
    st.base = hist.present;
    st.liveObjs = null;
    const px = ptPerPx(view);
    if (selected) {
      const h = handleAt(selected, p, HANDLE_PX * px, KNOB_PX * px);
      if (h && (h.kind !== "rotate" || canRotate(selected))) {
        st.action = { kind: "handle", id: selected.id, handle: h, p0: p, orig: selected };
        return;
      }
      if (topHit([selected], page, p, tol())) {
        st.action = { kind: "move", id: selected.id, p0: p, orig: selected };
        return;
      }
    }
    if (tool === "select") {
      const hit = topHit(hist.present, page, p, tol());
      if (hit) {
        setSelectedId(hit.id);
        st.action = { kind: "move", id: hit.id, p0: p, orig: hit };
        return;
      }
      setSelectedId(null);
    }
    if (DRAG_TOOLS.has(tool)) {
      setSelectedId(null);
      st.action = { kind: "create", p0: p, tool };
    } else if (INK_TOOLS.has(tool)) st.action = { kind: "ink", points: [p], smooth: tool === "pen" };
    else if (tool === "eraser") st.action = { kind: "erase", path: [p] };
    else st.action = { kind: "pan", s0: screen, v0: view };
  }

  function updateSingle(screen: Pt) {
    const st = g.current;
    const a = st.action;
    if (!a || !view || !pageSize) return;
    if (a.kind === "pan") {
      const v = { ...a.v0, tx: a.v0.tx + screen.x - a.s0.x, ty: a.v0.ty + screen.y - a.s0.y };
      st.liveView = v;
      preview(v, a.v0);
      return;
    }
    const p = toPage(screen);
    const show = (list: EditObject[]) => {
      st.liveObjs = list;
      setLive(list);
    };
    const set = (o: EditObject) => show(st.base.map((x) => (x.id === o.id ? o : x)));
    switch (a.kind) {
      case "move":
        set(translateObject(a.orig, p.x - a.p0.x, p.y - a.p0.y));
        return;
      case "handle":
        set(applyHandle(a.orig, a.handle, a.p0, p));
        return;
      case "create": {
        const o = dragObject(a.tool, page, a.p0, p, style, fieldArg);
        show(o ? [...st.base, o] : st.base);
        return;
      }
      case "ink": {
        const last = a.points[a.points.length - 1];
        if (Math.hypot(p.x - last.x, p.y - last.y) < 0.8 * ptPerPx(view)) return;
        a.points.push(p);
        show([...st.base, inkObject(a.points, a.smooth, "live")]);
        return;
      }
      case "erase": {
        a.path.push(p);
        const gone = erasedBy(st.base, page, a.path, tol());
        show(st.base.filter((o) => !gone.has(o.id)));
        return;
      }
    }
  }

  function inkObject(points: Pt[], smooth: boolean, id: string): EditObject {
    return { id, page, opacity: style.opacity, type: "ink", points, smooth, stroke: style.ink, strokeWidth: style.width };
  }

  function applyHandle(o: EditObject, h: Handle, p0: Pt, p: Pt): EditObject {
    if (h.kind === "end" && isLineObject(o)) {
      const fixed = h.which === "a" ? o.b : o.a;
      const moved = o.type === "underline" || o.type === "strikeout" ? snapStraight(fixed, p) : p;
      return h.which === "a" ? { ...o, a: moved } : { ...o, b: moved };
    }
    if (h.kind === "rotate") {
      if (isBoxObject(o)) return { ...o, angle: angleFromCenter(center(o), p) };
      if (o.type === "polygon" || o.type === "ink") {
        const c0 = center(boundsOf(o.points));
        return rotatePoints(o, angleFromCenter(c0, p) - angleFromCenter(c0, p0), c0);
      }
      return o;
    }
    if (h.kind === "corner") {
      if (o.type === "text") {
        if (!(o.w > 0 && o.h > 0)) return o;
        const r = resizeBox(o, h.corner, p, { aspect: o.w / o.h, min: 4 });
        const size = Math.max(4, Math.min(200, Math.round(o.size * (r.w / o.w) * 2) / 2));
        return sizedText({ ...o, x: r.x, y: r.y, size }, lookup);
      }
      if (isBoxObject(o)) {
        const aspect = o.type === "image" && o.lockAspect ? o.w / o.h : undefined;
        return { ...o, ...resizeBox(o, h.corner, p, { aspect, min: o.type === "field" ? 8 : 4 }) };
      }
      if (o.type === "polygon" || o.type === "ink") {
        const b = boundsOf(o.points);
        const r = resizeBox({ ...b, w: Math.max(b.w, 1), h: Math.max(b.h, 1) }, h.corner, p, { min: 2 });
        return { ...o, points: remapPoints(o.points, b, r) };
      }
    }
    return o;
  }

  function endSingle(cancelled: boolean) {
    const st = g.current;
    const a = st.action;
    st.action = null;
    if (!a) return;
    if (a.kind === "pan") {
      if (!cancelled && st.liveView) commitView(st.liveView);
      st.liveView = null;
      return;
    }
    const next = st.liveObjs;
    st.liveObjs = null;
    setLive(null);
    if (cancelled || !next) return;
    if (a.kind === "ink") {
      if (a.points.length === 0) return;
      const pts = simplifyPoints(a.points, 0.6);
      apply([...st.base, inkObject(pts, a.smooth, newId())]);
      return;
    }
    if (a.kind === "create") {
      const created = next[next.length - 1];
      if (next.length === st.base.length || !created) return;
      apply(next);
      setSelectedId(created.id);
      if (created.type === "field") setSheet({ kind: "field", draft: created, isNew: false });
      return;
    }
    if (a.kind === "move" || a.kind === "handle") {
      const o = next.find((x) => x.id === a.id);
      if (!o || !pageSize) return;
      apply(replaceObj(keepOnPage(o, pageSize), st.base));
      return;
    }
    apply(next);
  }

  function onTap(screen: Pt) {
    if (!view || !pageSize) return;
    const p = toPage(screen);
    const hit = topHit(hist.present, page, p, tol());
    if (tool === "select") {
      if (hit && hit.id === selectedId) openEditor(hit);
      setSelectedId(hit?.id ?? null);
      return;
    }
    if (tool === "polygon") return placeAt(p);
    if (tool === "eraser") {
      if (hit) removeObj(hit.id);
      return;
    }
    if (INK_TOOLS.has(tool)) return;
    if (hit) {
      // Tapping something this tool edits opens it; with a drag tool, tapping any object selects it.
      const own = (tool === "text" && hit.type === "text") || ((tool === "sticky" || tool === "comment") && hit.type === "note") || (tool === "field" && hit.type === "field");
      if (own) {
        setSelectedId(hit.id);
        openEditor(hit);
        return;
      }
      if (!TAP_TOOLS.has(tool)) {
        setSelectedId(hit.id);
        return;
      }
    }
    setSelectedId(null);
    if (TAP_TOOLS.has(tool)) placeAt(p);
  }

  // Gesture callbacks run on touch events (runOnJS), never during render; the ref holds the
  // in-progress gesture between them. The lint rule can't tell builder callbacks from render code.
  /* eslint-disable react-hooks/refs */
  const singleMin = INK_TOOLS.has(tool) || tool === "eraser" ? 1 : 6;
  const pan1 = Gesture.Pan()
    .runOnJS(true)
    .maxPointers(1)
    .minDistance(singleMin)
    .onBegin((e) => {
      g.current.start = { x: e.x, y: e.y };
    })
    .onStart(() => {
      if (g.current.start && !g.current.pinch) beginSingle(g.current.start);
    })
    .onUpdate((e) => {
      if (g.current.pinch) return;
      updateSingle({ x: e.x, y: e.y });
    })
    .onEnd(() => endSingle(!!g.current.pinch))
    .onFinalize(() => {
      if (g.current.action) endSingle(true);
    });

  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDistance(10)
    .onEnd((e, ok) => {
      if (ok) onTap({ x: e.x, y: e.y });
    });

  const pinch = Gesture.Pinch()
    .runOnJS(true)
    .onStart((e) => {
      if (!view) return;
      // Two fingers: whatever one finger started is dropped.
      if (g.current.action && g.current.action.kind !== "pan") {
        g.current.action = null;
        g.current.liveObjs = null;
        setLive(null);
      }
      g.current.pinch = { v0: view, f0: { x: e.focalX, y: e.focalY } };
    })
    .onUpdate((e) => {
      const st = g.current.pinch;
      if (!st) return;
      const v = pinchView(st.v0, e.scale, st.f0, { x: e.focalX, y: e.focalY });
      g.current.liveView = v;
      preview(v, st.v0);
    })
    .onEnd(() => {
      if (g.current.liveView) commitView(g.current.liveView);
      g.current.liveView = null;
    })
    .onFinalize(() => {
      g.current.pinch = null;
    });

  const pan2 = Gesture.Pan()
    .runOnJS(true)
    .minPointers(2)
    .onStart(() => {
      if (view) g.current.pan2 = { v0: view };
    })
    .onUpdate((e) => {
      const st = g.current.pan2;
      if (!st || g.current.pinch) return;
      const v = { ...st.v0, tx: st.v0.tx + e.translationX, ty: st.v0.ty + e.translationY };
      g.current.liveView = v;
      preview(v, st.v0);
    })
    .onEnd(() => {
      if (!g.current.pinch && g.current.pan2 && g.current.liveView) {
        commitView(g.current.liveView);
        g.current.liveView = null;
      }
    })
    .onFinalize(() => {
      g.current.pan2 = null;
    });

  /* eslint-enable react-hooks/refs */
  const gesture = Gesture.Simultaneous(pinch, pan2, Gesture.Race(pan1, tap));

  // ------------------------------------------------------------ saving

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const problem = props.validate?.(hist.present) ?? null;
      if (problem) throw new Error(problem);
      setResult(await props.onSave(hist.present, assets));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // ------------------------------------------------------------ render

  const px = view ? ptPerPx(view) : 1;
  const onPage = objects.filter((o) => o.page === page);
  const counts = useMemo(() => {
    const m = new Map<number, number>();
    for (const o of hist.present) m.set(o.page, (m.get(o.page) ?? 0) + 1);
    return m;
  }, [hist.present]);
  const textWarn = sheet?.kind === "text" ? textGeometry(sheet.draft, lookup) : null;

  const vb = view && container ? `${-view.tx / (view.s * view.fit)} ${-view.ty / (view.s * view.fit)} ${container.width / (view.s * view.fit)} ${container.height / (view.s * view.fit)}` : "0 0 1 1";
  const pageCount = frames?.length ?? pdf.pageCount;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Tools */}
      <View style={{ flexDirection: "row", alignItems: "center", borderBottomWidth: 2, borderColor: c.borderSubtle }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8, paddingVertical: 6, gap: 4 }} style={{ flex: 1 }}>
          {mode.tools.map((t) => {
            const Icon = TOOL_ICON[t];
            const on = t === tool;
            const label = t === "stamp" && props.stamp ? props.stamp.label : t === "field" && props.fieldType ? `${FIELD_LABEL[props.fieldType]}` : TOOL_LABEL[t];
            return (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityLabel={`${label} tool`}
                accessibilityState={{ selected: on }}
                onPress={() => setTool(t)}
                style={{ alignItems: "center", justifyContent: "center", minWidth: 52, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 10, backgroundColor: on ? c.ink : "transparent" }}
              >
                <Icon size={20} color={on ? c.bg : c.ink} strokeWidth={2.2} />
                <T variant="small" style={{ fontSize: 11, lineHeight: 14, color: on ? c.bg : c.ink }} numberOfLines={1}>
                  {label}
                </T>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: "row", paddingRight: 6 }}>
          <IconButton icon={Undo2} label="Undo" color={canUndo(hist) ? c.ink : c.inkMuted} onPress={() => canUndo(hist) && setHist(undo)} />
          <IconButton icon={Redo2} label="Redo" color={canRedo(hist) ? c.ink : c.inkMuted} onPress={() => canRedo(hist) && setHist(redo)} />
        </View>
      </View>

      {/* Page canvas */}
      <GestureDetector gesture={gesture}>
        <View
          style={{ flex: 1, overflow: "hidden", backgroundColor: c.scheme === "dark" ? "#2a2650" : "#E9E3D3" }}
          onLayout={(e: LayoutChangeEvent) => {
            const { width, height } = e.nativeEvent.layout;
            if (!container || container.width !== width || container.height !== height) {
              setContainer({ width, height });
              setViewState(null);
            }
          }}
          accessible
          accessibilityLabel={`Page ${page + 1} of ${pageCount}. ${onPage.length} item${onPage.length === 1 ? "" : "s"} added. Tool: ${TOOL_LABEL[tool]}. ${TOOL_HINT[tool]} Two fingers zoom and move the page.`}
        >
          {view && pageSize && container ? (
            <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: "0% 0%" }, animated]} pointerEvents="none">
              <View style={{ position: "absolute", left: view.tx, top: view.ty, width: pageSize.width * view.fit * view.s, height: pageSize.height * view.fit * view.s, backgroundColor: "#fff", boxShadow: "0px 2px 8px rgba(0,0,0,0.25)" }}>
                {pageImage ? <Image source={{ uri: pageImage.uri }} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} accessibilityIgnoresInvertColors /> : null}
              </View>
              <Svg width={container.width} height={container.height} viewBox={vb} style={StyleSheet.absoluteFill}>
                <Rect x={0} y={0} width={pageSize.width} height={pageSize.height} fill="none" stroke="#00000022" strokeWidth={px} />
                {onPage.map((o) => (
                  <ObjectShape key={o.id} o={o} faces={lookup} assets={assets} />
                ))}
                {tool === "polygon" ? <PolygonDraft points={polyDraft} color={style.ink} px={px} /> : null}
                {selected && !live ? <Selection o={selected} px={px} accent={c.accent} /> : null}
              </Svg>
            </Animated.View>
          ) : null}
          <View pointerEvents="none" style={{ position: "absolute", top: 6, left: 8, right: 8, alignItems: "center" }}>
            <View style={{ backgroundColor: "rgba(21,17,46,0.78)", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
              <T variant="small" style={{ color: "#fff", fontSize: 12, lineHeight: 16 }} numberOfLines={2}>
                {!canRenderPdf ? "Page preview needs the full app build; positions are still exact. " : ""}
                {TOOL_HINT[tool]}
              </T>
            </View>
          </View>
        </View>
      </GestureDetector>

      {/* Context bar: the selection, or the current tool's settings */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, borderTopWidth: 2, borderColor: c.borderSubtle }} contentContainerStyle={{ paddingHorizontal: 10, paddingVertical: 8, gap: 10, alignItems: "center" }}>
        {selected ? (
          <SelectionBar
            o={selected}
            onEdit={() => openEditor(selected)}
            onDelete={() => removeObj(selected.id)}
            onDuplicate={() => {
              const copy = keepOnPage(translateObject({ ...selected, id: newId() } as EditObject, 12, 12), pageSize ?? { width: 1e6, height: 1e6 });
              if (copy.type === "field") {
                const radio = copy.spec.type === "radio";
                const name = radio ? copy.spec.name : nextFieldName(FIELD_LABEL[copy.spec.type], fieldNames);
                addObj({ ...copy, spec: { ...copy.spec, name, optionValue: radio ? `${copy.spec.optionValue} copy` : "" } });
              } else addObj(copy);
            }}
            onAllPages={
              pageCount > 1 && selected.type !== "field" && selected.type !== "note"
                ? () => {
                    const copies = copyToPages(selected, sizes.map((_, i) => i), sizes);
                    apply([...hist.present, ...copies]);
                    setNotice(`Copied to ${copies.length} other page${copies.length === 1 ? "" : "s"}.`);
                  }
                : undefined
            }
            onStyle={(fn) => updateSelected(fn)}
          />
        ) : tool === "polygon" && polyDraft.length ? (
          <Row>
            <T variant="small">{polyDraft.length} corner{polyDraft.length === 1 ? "" : "s"}</T>
            <Button small icon={Check} title="Done" disabled={polyDraft.length < 3} onPress={finishPolygon} />
            <Button small kind="secondary" title="Remove last" onPress={() => setPolyDraft((d) => d.slice(0, -1))} />
            <Button small kind="ghost" icon={X} title="Cancel" onPress={() => setPolyDraft([])} />
          </Row>
        ) : (
          <ToolBar
            tool={tool}
            style={style}
            setStyle={setStyle}
            canPlace={tool !== "select" && tool !== "eraser" && !INK_TOOLS.has(tool) && !(tool === "stamp" && !props.stamp)}
            onPlace={() => placeAt(visibleCenter())}
            onPickImage={tool === "image" ? () => pickImage() : undefined}
            extra={props.extraBar}
          />
        )}
      </ScrollView>

      {notice ? (
        <Pressable onPress={() => setNotice(null)} accessibilityRole="button" accessibilityLabel={`${notice} Tap to dismiss.`} style={{ paddingHorizontal: 10, paddingBottom: 6 }}>
          <Notice tone="info">{notice}</Notice>
        </Pressable>
      ) : null}
      {error ? (
        <Pressable onPress={() => setError(null)} accessibilityRole="button" accessibilityLabel={`${error} Tap to dismiss.`} style={{ paddingHorizontal: 10, paddingBottom: 6 }}>
          <Notice tone="error">{error}</Notice>
        </Pressable>
      ) : null}

      {/* Pages + save */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, paddingVertical: 6, borderTopWidth: 2, borderColor: c.borderSubtle }}>
        <FlatList
          horizontal
          data={Array.from({ length: pageCount }, (_, i) => i)}
          keyExtractor={(i) => String(i)}
          style={{ flex: 1 }}
          contentContainerStyle={{ gap: 6 }}
          showsHorizontalScrollIndicator={false}
          initialNumToRender={8}
          windowSize={5}
          renderItem={({ item: i }) => (
            <View>
              <PageThumb uri={pdf.file.uri} index={i} width={40} selected={i === page} onPress={() => goToPage(i)} label={`${i + 1}`} />
              {counts.get(i) ? (
                <View pointerEvents="none" style={{ position: "absolute", top: -2, left: -2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 }}>
                  <T variant="small" style={{ color: "#fff", fontSize: 10, lineHeight: 12 }}>
                    {counts.get(i)}
                  </T>
                </View>
              ) : null}
            </View>
          )}
        />
        <View style={{ gap: 6 }}>
          <Row gap={2}>
            <IconButton icon={List} label="Items on this page" onPress={() => setListOpen(true)} />
            <IconButton icon={Maximize2} label="Fit the page" onPress={() => setViewState(null)} />
            {mode.comments ? <IconButton icon={MessageSquare} label={`Comments already in this PDF${existingNotes ? `: ${existingNotes.length}` : ""}`} onPress={() => setCommentsOpen(true)} /> : null}
          </Row>
          <Button small title={props.saveLabel ?? "Save PDF"} busy={busy} disabled={!hist.present.length} onPress={save} />
        </View>
      </View>

      {/* Sheets */}
      {sheet?.kind === "text" ? (
        <TextSheet
          draft={sheet.draft}
          notice={textWarn?.replaced.length ? `These can't be written and will show as "?": ${textWarn.replaced.join(" ")}` : textWarn?.usedFallback ? "This font lacks some of these letters, so the text uses Sans." : null}
          onChange={(draft) => setSheet({ ...sheet, draft })}
          onClose={() => setSheet(null)}
          onDelete={sheet.isNew ? undefined : () => (removeObj(sheet.draft.id), setSheet(null))}
          onDone={() => {
            const d = sizedText(sheet.draft, lookup);
            setStyle((s) => ({ ...s, text: d.color, textSize: d.size, family: d.family }));
            if (!d.text.trim()) {
              if (!sheet.isNew) removeObj(d.id);
            } else if (sheet.isNew) addObj(pageSize ? keepOnPage(d, pageSize) : d);
            else apply(replaceObj(d));
            setSheet(null);
          }}
        />
      ) : null}
      {sheet?.kind === "note" ? (
        <NoteSheet
          draft={sheet.draft}
          onChange={(draft) => setSheet({ ...sheet, draft })}
          onClose={() => setSheet(null)}
          onDelete={sheet.isNew ? undefined : () => (removeObj(sheet.draft.id), setSheet(null))}
          onDone={() => {
            setAuthor(sheet.draft.author);
            if (sheet.isNew) addObj(sheet.draft);
            else apply(replaceObj(sheet.draft));
            setSheet(null);
          }}
        />
      ) : null}
      {sheet?.kind === "field" ? (
        <FieldSheet
          draft={sheet.draft}
          takenNames={[...existingFields, ...sessionFields.filter((f) => f.id !== sheet.draft.id && f.spec.type !== "radio").map(fieldKey)]}
          onChange={(draft) => setSheet({ ...sheet, draft })}
          onClose={() => setSheet(null)}
          onDelete={() => (removeObj(sheet.draft.id), setSheet(null))}
          onDone={() => {
            apply(replaceObj(sheet.draft));
            setSheet(null);
          }}
        />
      ) : null}

      <ListModal
        visible={listOpen}
        title={`Page ${page + 1}: items you added`}
        onClose={() => setListOpen(false)}
        items={hist.present.filter((o) => o.page === page).map((o) => ({ id: o.id, label: objectLabel(o) }))}
        onSelect={(id) => {
          setToolState("select");
          setSelectedId(id);
          setListOpen(false);
        }}
        onDelete={removeObj}
      />
      <Modal visible={commentsOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setCommentsOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <Row style={{ justifyContent: "space-between", padding: SPACE.lg }}>
            <T variant="title">Already in this PDF</T>
            <IconButton icon={X} label="Close" onPress={() => setCommentsOpen(false)} />
          </Row>
          <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, gap: 10, paddingBottom: 40 }}>
            {existingNotes === null ? <T>Reading comments…</T> : existingNotes.length === 0 ? <T>This PDF has no comments or notes yet.</T> : null}
            {existingNotes?.map((n, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`Page ${n.page + 1}, ${n.author || "no author"}: ${n.contents}. Go to page.`}
                onPress={() => {
                  goToPage(n.page);
                  setCommentsOpen(false);
                }}
                style={{ borderWidth: 2, borderColor: c.borderSubtle, borderRadius: 12, padding: 12, gap: 4, backgroundColor: c.surface }}
              >
                <T variant="label">
                  Page {n.page + 1} · {n.kind}
                  {n.author ? ` · ${n.author}` : ""}
                </T>
                <T>{n.contents || "(empty)"}</T>
              </Pressable>
            ))}
            <T variant="small">These stay in the saved file unchanged. New comments you add are saved alongside them.</T>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal visible={!!result} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setResult(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.lg }}>
            {result ? <ResultPanel output={result} /> : null}
            <Button kind="secondary" title="Keep editing" onPress={() => setResult(null)} />
            <Button
              kind="ghost"
              title="Edit another PDF"
              onPress={() => {
                setResult(null);
                props.onChangeFile();
              }}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

// ------------------------------------------------------------ bars

const WIDTHS = [
  { value: 1, label: "Thin" },
  { value: 2, label: "Medium" },
  { value: 4, label: "Thick" },
];
const OPACITY = [
  { value: 1, label: "100%" },
  { value: 0.6, label: "60%" },
  { value: 0.3, label: "30%" },
];

function ChipGroup<V extends string | number>({ value, options, onChange, label }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void; label: string }) {
  return (
    <View accessibilityLabel={label} style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
      {options.map((o) => (
        <Chip key={String(o.value)} label={o.label} active={o.value === value} onPress={() => onChange(o.value)} />
      ))}
    </View>
  );
}

function ToolBar({ tool, style, setStyle, canPlace, onPlace, onPickImage, extra }: { tool: ToolId; style: ToolStyle; setStyle: (fn: (s: ToolStyle) => ToolStyle) => void; canPlace: boolean; onPlace: () => void; onPickImage?: () => void; extra?: React.ReactNode }) {
  const strokes = ["rect", "ellipse", "line", "arrow", "polygon", "draw", "pen", "underline", "strikeout"].includes(tool);
  return (
    <>
      {onPickImage ? <Button small icon={ImagePlus} title="Pick image" onPress={onPickImage} /> : null}
      {canPlace ? <Button small kind="secondary" title="Add in the middle" onPress={onPlace} /> : null}
      {tool === "highlight" ? <Swatches label="Highlight colour" value={style.highlight} options={HIGHLIGHTS} onChange={(highlight) => setStyle((s) => ({ ...s, highlight }))} /> : null}
      {strokes ? <Swatches label="Colour" value={style.ink} options={COLORS.slice(0, 6)} onChange={(ink) => setStyle((s) => ({ ...s, ink }))} /> : null}
      {strokes ? <ChipGroup label="Line width" value={style.width} options={WIDTHS} onChange={(width) => setStyle((s) => ({ ...s, width }))} /> : null}
      {tool === "rect" || tool === "ellipse" || tool === "polygon" ? (
        <ChipGroup label="Fill" value={style.fill} options={[{ value: "none", label: "No fill" }, { value: "white", label: "White fill" }, { value: "colour", label: "Colour fill" }]} onChange={(fill) => setStyle((s) => ({ ...s, fill }))} />
      ) : null}
      {tool === "text" ? <Swatches label="Text colour" value={style.text} options={COLORS.slice(0, 6)} onChange={(text) => setStyle((s) => ({ ...s, text }))} /> : null}
      {tool === "whiteout" ? <T variant="small">Covers with white. What's underneath is still in the file: use Redact PDF to remove it for real.</T> : null}
      {extra}
    </>
  );
}

function SelectionBar({ o, onEdit, onDelete, onDuplicate, onAllPages, onStyle }: { o: EditObject; onEdit: () => void; onDelete: () => void; onDuplicate: () => void; onAllPages?: () => void; onStyle: (fn: (o: EditObject) => EditObject) => void }) {
  const editable = o.type === "text" || o.type === "note" || o.type === "field";
  const strokeColor = "stroke" in o ? o.stroke : null;
  return (
    <>
      <T variant="bodyBold" numberOfLines={1} style={{ maxWidth: 140 }}>
        {objectLabel(o)}
      </T>
      {editable ? <Button small icon={Pencil} title="Edit" onPress={onEdit} /> : null}
      <Button small kind="danger" icon={Trash2} title="Delete" onPress={onDelete} />
      <Button small kind="secondary" icon={Copy} title="Duplicate" onPress={onDuplicate} />
      {onAllPages ? <Button small kind="secondary" icon={Files} title="All pages" onPress={onAllPages} /> : null}
      {o.type === "text" ? <Swatches label="Text colour" value={o.color} options={COLORS.slice(0, 6)} onChange={(color) => onStyle((x) => ({ ...x, color }) as EditObject)} /> : null}
      {o.type === "highlight" ? <Swatches label="Highlight colour" value={o.color} options={HIGHLIGHTS} onChange={(color) => onStyle((x) => ({ ...x, color }) as EditObject)} /> : null}
      {strokeColor ? <Swatches label="Colour" value={strokeColor} options={COLORS.slice(0, 6)} onChange={(stroke) => onStyle((x) => ({ ...x, stroke }) as EditObject)} /> : null}
      {"strokeWidth" in o && o.type !== "underline" && o.type !== "strikeout" ? <ChipGroup label="Line width" value={o.strokeWidth} options={WIDTHS.some((w) => w.value === o.strokeWidth) ? WIDTHS : [...WIDTHS, { value: o.strokeWidth, label: `${o.strokeWidth}` }]} onChange={(strokeWidth) => onStyle((x) => ({ ...x, strokeWidth }) as EditObject)} /> : null}
      {o.type === "rect" || o.type === "ellipse" || o.type === "polygon" ? (
        <ChipGroup
          label="Fill"
          value={o.fill === null ? "none" : o.fill === "#ffffff" ? "white" : "colour"}
          options={[{ value: "none", label: "No fill" }, { value: "white", label: "White fill" }, { value: "colour", label: "Colour fill" }]}
          onChange={(f) => onStyle((x) => ({ ...x, fill: f === "none" ? null : f === "white" ? "#ffffff" : ((x as { stroke: string | null }).stroke ?? "#111111") }) as EditObject)}
        />
      ) : null}
      {o.type !== "redact" && o.type !== "field" && o.type !== "whiteout" && o.type !== "highlight" ? (
        <ChipGroup label="Opacity" value={OPACITY.some((p) => p.value === o.opacity) ? o.opacity : 1} options={OPACITY} onChange={(opacity) => onStyle((x) => ({ ...x, opacity }))} />
      ) : null}
      {o.type === "image" ? <Chip label={o.lockAspect ? "Keep shape: on" : "Keep shape: off"} active={o.lockAspect} onPress={() => onStyle((x) => ({ ...x, lockAspect: !(x as { lockAspect: boolean }).lockAspect }) as EditObject)} /> : null}
    </>
  );
}

function ListModal({ visible, title, items, onClose, onSelect, onDelete }: { visible: boolean; title: string; items: { id: string; label: string }[]; onClose: () => void; onSelect: (id: string) => void; onDelete: (id: string) => void }) {
  const c = useTheme();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Row style={{ justifyContent: "space-between", padding: SPACE.lg }}>
          <T variant="title" style={{ flex: 1 }}>
            {title}
          </T>
          <IconButton icon={X} label="Close" onPress={onClose} />
        </Row>
        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, gap: 8, paddingBottom: 40 }}>
          {items.length === 0 ? <T>Nothing added on this page yet.</T> : null}
          {items.map((it) => (
            <Row key={it.id} style={{ borderWidth: 2, borderColor: c.borderSubtle, borderRadius: 12, padding: 8, backgroundColor: c.surface }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Select ${it.label}`} onPress={() => onSelect(it.id)} style={{ flex: 1, paddingVertical: 6 }}>
                <T numberOfLines={2}>{it.label}</T>
              </Pressable>
              <IconButton icon={Trash2} label={`Delete ${it.label}`} color={c.danger} onPress={() => onDelete(it.id)} />
            </Row>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
