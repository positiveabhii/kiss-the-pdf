"use client";

import { useCallback, useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { PageViewer } from "../core/PageViewer";
import { SimplePdfTool } from "../core/SimplePdfTool";
import { hexToRgb01, outputName } from "../core/pdf-io";
import { TemplateGallery } from "../kit/templates/TemplateGallery";
import { Checkbox, Field, NumberInput, OptionsPanel, RangeInput, Select, TextInput } from "../core/ui";
import { PageNav } from "./components/BoxOverlay";
import { PageTargets, resolveTargets, type Targets } from "./components/PageTargets";
import { SignaturePad } from "./components/SignaturePad";
import { InkPicker } from "./components/SignatureSources";
import type { SignatureImage } from "./components/signature-image";
import { fetchHandFontTtf, HAND_FONTS, handFontCss, useHandFonts } from "./components/handwriting";
import { handId, INITIALS_STYLES, type InitialsFace, type InitialsStyle } from "./components/initials-styles";
import { clampToPage, cornerRect, type Corner } from "./ops/geometry";
import { cornerPlacements, stampImage, stampTextInCorner, type InitialsFont } from "./ops/stamp";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CORNERS: { value: Corner; label: string }[] = [
  { value: "top-left", label: msg("Top left") },
  { value: "top-right", label: msg("Top right") },
  { value: "bottom-left", label: msg("Bottom left") },
  { value: "bottom-right", label: msg("Bottom right") },
];

const FONTS: { value: InitialsFont; label: string; css: string }[] = [
  { value: "times-italic", label: msg("Serif italic"), css: "italic bold {s}px 'Times New Roman', Times, serif" },
  { value: "helvetica-bold", label: msg("Sans bold"), css: "bold {s}px Helvetica, Arial, sans-serif" },
  { value: "courier", label: msg("Mono"), css: "bold {s}px 'Courier New', Courier, monospace" },
];

/** Handwriting faces draw small for their point size; give them more of the box. */
const sizeFactor = (face: InitialsFace) => (handId(face) ? 0.78 : 0.62);

/** CSS `font` for a face at `px`. */
function faceCss(face: InitialsFace, px: number): string {
  const hand = handId(face);
  return hand ? handFontCss(hand, px) : FONTS.find((f) => f.value === face)!.css.replace("{s}", String(px));
}

/** Same box width formula as ops/stamp textBoxWidth, measured with the browser's equivalent font. */
function previewTextWidth(text: string, face: InitialsFace, height: number): number {
  const c = document.createElement("canvas").getContext("2d");
  const size = height * sizeFactor(face);
  if (!c) return text.length * size * 0.6 + height * 0.5;
  c.font = faceCss(face, size);
  return c.measureText(text).width + height * 0.5;
}

/** Thumbnail: a page corner with the initials where the style puts them. */
function InitialsThumb({ style, text }: { style: InitialsStyle; text: string }) {
  const h = 22;
  const top = style.corner.startsWith("top");
  const left = style.corner.endsWith("left");
  return (
    <span className="kp-light absolute inset-0 bg-white">
      <span className="absolute inset-x-3 top-3 space-y-1.5" aria-hidden="true">
        {[90, 75, 85, 60].map((w, i) => (
          <span key={i} className="block h-1 rounded bg-slate-200" style={{ width: `${w}%` }} />
        ))}
      </span>
      <span
        className="absolute flex items-center justify-center px-1.5 leading-none whitespace-nowrap"
        style={{
          [top ? "top" : "bottom"]: 6,
          [left ? "left" : "right"]: 8,
          height: h,
          color: style.color,
          font: faceCss(style.face, h * sizeFactor(style.face)),
          border: style.border ? `1px solid ${style.color}` : undefined,
        }}
      >
        {text}
      </span>
    </span>
  );
}

export default function AddInitials() {
  const t = useT();
  const faceOptions: { value: InitialsFace; label: string }[] = [
    ...FONTS.map((f) => ({ value: f.value as InitialsFace, label: f.label })),
    ...HAND_FONTS.map((f) => ({ value: `hand:${f.id}` as InitialsFace, label: t("{font} (handwriting)", { font: f.label }) })),
  ];
  const [mode, setMode] = useState<"type" | "draw">("type");
  const [text, setText] = useState("");
  const [face, setFace] = useState<InitialsFace>(INITIALS_STYLES[0].face);
  const [styleId, setStyleId] = useState<string | undefined>(INITIALS_STYLES[0].id);
  const [color, setColor] = useState(INITIALS_STYLES[0].color);
  const [img, setImgState] = useState<SignatureImage | null>(null);
  const [corner, setCorner] = useState<Corner>("bottom-right");
  const [margin, setMargin] = useState(28);
  const [height, setHeight] = useState(24);
  const [border, setBorder] = useState(false);
  const [targets, setTargets] = useState<Targets>({ scope: "all", range: "" });
  const [page, setPage] = useState(1);

  const setImg = useCallback((next: SignatureImage | null) => {
    setImgState((prev) => {
      if (prev && prev !== next) URL.revokeObjectURL(prev.url);
      return next;
    });
  }, []);

  const ready = mode === "type" ? text.trim().length > 0 : !!img;
  // Load every handwriting face the gallery shows; the state change re-measures the preview box.
  useHandFonts(INITIALS_STYLES.map((st) => handId(st.face) ?? "").concat(handId(face) ?? ""));
  const custom = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setStyleId(undefined);
  };
  const applyStyle = (st: InitialsStyle) => {
    setStyleId(st.id);
    setFace(st.face);
    setColor(st.color);
    setBorder(st.border);
    setCorner(st.corner);
    setHeight(st.height);
  };

  return (
    <SimplePdfTool
      preview
      actionLabel={msg("Add initials")}
      processingMessage={msg("Adding initials…")}
      onReset={() => setPage(1)}
      validate={(doc) => {
        if (!ready) return mode === "type" ? msg("Enter your initials.") : msg("Draw your initials.");
        return resolveTargets(targets, page, doc.pageCount).error;
      }}
      options={(doc) => {
        const boxW =
          mode === "type"
            ? text.trim()
              ? previewTextWidth(text.trim(), face, height)
              : height * 1.5
            : img
              ? (height * img.width) / img.height
              : height * 1.5;

        return (
          <>
            <OptionsPanel title={msg("Initials")}>
              <SegmentedControl
                options={[
                  { value: "type", label: msg("Type") },
                  { value: "draw", label: msg("Draw") },
                ]}
                value={mode}
                onChange={setMode}
              />
              {mode === "type" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={msg("Initials")} htmlFor="ini-text">
                    <TextInput
                      id="ini-text"
                      value={text}
                      maxLength={8}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="J.D."
                    />
                  </Field>
                  <Field label={msg("Font")} htmlFor="ini-face">
                    <Select id="ini-face" value={face} onChange={custom(setFace)} options={faceOptions} />
                  </Field>
                </div>
              ) : (
                <div className="max-w-sm">
                  <SignaturePad
                    color={color}
                    thickness={4}
                    onImage={setImg}
                    width={300}
                    height={150}
                    placeholder={msg("Draw initials")}
                  />
                </div>
              )}
              <Field label={msg("Ink")}>
                <InkPicker value={color} onChange={custom(setColor)} />
              </Field>
              {mode === "type" && (
                <div className="kp-scroll max-h-[300px] overflow-y-auto pr-1">
                  <TemplateGallery
                    title={msg("Initials styles")}
                    templates={INITIALS_STYLES}
                    selectedId={styleId}
                    onSelect={applyStyle}
                    columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                    previewClassName="h-20"
                    renderPreview={(st) => <InitialsThumb style={st} text={text.trim() || "J.D."} />}
                  />
                </div>
              )}
            </OptionsPanel>

            <OptionsPanel title={msg("Position")}>
              <SegmentedControl label={msg("Corner")} options={CORNERS} value={corner} onChange={custom(setCorner)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={msg("Distance from edges")}>
                  <NumberInput value={margin} onChange={setMargin} min={0} max={200} step={2} suffix="pt" />
                </Field>
                <Field label={msg("Height")}>
                  <RangeInput value={height} onChange={custom(setHeight)} min={12} max={72} format={(v) => `${v} pt`} />
                </Field>
              </div>
              {mode === "type" && (
                <Checkbox id="ini-border" checked={border} onChange={custom(setBorder)} label={msg("Draw a box around them")} />
              )}
              <PageTargets value={targets} onChange={setTargets} pageCount={doc.pageCount} current={page} />
            </OptionsPanel>

            {doc.pdfjs && (
              <div className="space-y-2">
                <PageNav page={page} count={doc.pageCount} onChange={setPage} />
                <PageViewer doc={doc.pdfjs} pageNumber={page} maxWidth={640}>
                  {(geom) => {
                    const pw = geom.width / geom.scale;
                    const ph = geom.height / geom.scale;
                    const r = clampToPage({ width: pw, height: ph }, cornerRect({ width: pw, height: ph }, corner, margin, boxW, height));
                    const onThisPage = resolveTargets(targets, page, doc.pageCount).indices.includes(page - 1);
                    const s = geom.scale;
                    return (
                      <div
                        className={`absolute flex items-center justify-center ${onThisPage ? "" : "opacity-30"} ${
                          border && mode === "type" ? "border" : "outline outline-1 outline-dashed outline-blue-400"
                        }`}
                        style={{
                          left: r.x * s,
                          top: r.y * s,
                          width: r.width * s,
                          height: r.height * s,
                          borderColor: color,
                          color,
                          font: faceCss(face, height * sizeFactor(face) * s),
                          lineHeight: 1,
                        }}
                        title={onThisPage ? undefined : t("Not added on this page")}
                      >
                        {mode === "type"
                          ? text.trim()
                          : img && (
                              // eslint-disable-next-line @next/next/no-img-element -- local blob URL
                              <img src={img.url} alt="" className="w-full h-full" />
                            )}
                      </div>
                    );
                  }}
                </PageViewer>
              </div>
            )}
          </>
        );
      }}
      run={async ({ file, bytes, pageCount }) => {
        const { indices, error } = resolveTargets(targets, page, pageCount);
        if (error) throw new Error(t(error));
        const hand = handId(face);
        const result =
          mode === "type"
            ? await stampTextInCorner(bytes, {
                text,
                font: hand ? "helvetica-bold" : (face as InitialsFont),
                fontBytes: hand ? await fetchHandFontTtf(hand) : undefined,
                sizeFactor: sizeFactor(face),
                height,
                color: hexToRgb01(color),
                corner,
                margin,
                pageIndices: indices,
                border,
              })
            : await stampImage(bytes, img!.png, (pdf) =>
                cornerPlacements(pdf, indices, corner, margin, height, img!.width / img!.height)
              );
        return {
          kind: "file",
          data: result.data,
          fileName: outputName(file, "initialed"),
          title: msg("Initials added"),
          summary: result.pages === 1 ? t("Added to 1 page.") : t("Added to {count} pages.", { count: result.pages }),
        };
      }}
    />
  );
}
