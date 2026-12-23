"use client";

import { useState } from "react";
import { AlertCircle, BookImage, Trash2 } from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { ToolProcessingState } from "@/features/pdf/components/shared/ToolProcessingState";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";

import { FileDropZone } from "../core/FileDropZone";
import { ToolResultView } from "../core/ToolResult";
import { Checkbox, ColorInput, Field, Notice, RangeInput, Select, TextInput } from "../core/ui";
import { TemplateGallery } from "../kit/templates/TemplateGallery";
import { decodeImageFile } from "./decode";
import { ImageCards } from "./ImageCards";
import { ALBUM_LIMITS, ALBUM_MAX_DIMENSION } from "./limits";
import { albumPageLayout, buildAlbumPdf } from "./ops/album";
import { PLAIN_STYLE, captionColorFor, captionCssFont, framedPlacement, type AlbumStyle, type CaptionFont } from "./ops/album-style";
import { ALBUM_TEMPLATES, type AlbumSettings } from "./templates/album-templates";
import { AlbumThumb } from "./templates/thumbs";
import type { PreparedImage } from "./ops/images-pdf";
import type { AlbumPerPage, FitMode } from "./ops/layout";
import { acceptFor, type ImageFormat } from "./ops/sniff";
import { useImageList, type ImageItem } from "./useImageList";
import { useRunner } from "./useRunner";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const FORMATS: ImageFormat[] = ["jpg", "png", "webp", "gif", "bmp", "tiff", "svg"];
const MM = 72 / 25.4;

const PER_PAGE: { value: AlbumPerPage; label: string }[] = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 4, label: "4" },
  { value: 6, label: "6" },
  { value: 9, label: "9" },
];
const SIZES: { value: "A4" | "Letter"; label: string }[] = [
  { value: "A4", label: "A4" },
  { value: "Letter", label: "Letter" },
];
const ORIENTATIONS: { value: "portrait" | "landscape"; label: string }[] = [
  { value: "portrait", label: msg("Portrait") },
  { value: "landscape", label: msg("Landscape") },
];
const FITS: { value: FitMode; label: string }[] = [
  { value: "fit", label: msg("Fit whole photo") },
  { value: "fill", label: msg("Fill cell (crop)") },
];

type Settings = AlbumSettings;

const CAPTION_FONTS: { value: CaptionFont; label: string }[] = [
  { value: "sans", label: msg("Sans") },
  { value: "sans-bold", label: msg("Sans bold") },
  { value: "serif", label: msg("Serif") },
  { value: "serif-italic", label: msg("Serif italic") },
  { value: "mono", label: msg("Typewriter") },
];

/** Live mock of the first album page, drawn from the same layout math as the PDF. */
function AlbumPreview({ items, s, style }: { items: ImageItem[]; s: Settings; style: AlbumStyle }) {
  const t = useT();
  const layout = albumPageLayout({
    pageSize: s.pageSize,
    orientation: s.orientation,
    perPage: s.perPage,
    marginPt: s.marginMm * MM,
    gapPt: s.gapMm * MM,
    captions: s.captions,
    style,
  });
  const W = layout.pageWidth;
  const H = layout.pageHeight;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className="flex justify-center">
      <div
        className="relative border border-slate-300 shadow-xs overflow-hidden"
        style={{
          width: W > H ? 320 : 230,
          aspectRatio: `${W} / ${H}`,
          backgroundColor: s.background,
          containerType: "inline-size",
        }}
        aria-label={t("Preview of the first album page")}
      >
        {layout.cells.map((c, i) => {
          const item = items[i];
          const box = (r: { x: number; y: number; width: number; height: number }) => ({
            left: pct(r.x, W),
            top: pct(H - (r.y + r.height), H),
            width: pct(r.width, W),
            height: pct(r.height, H),
          });
          if (!item) {
            return <div key={i} className="absolute border border-dashed border-slate-300" style={box(c.image)} />;
          }
          const place = framedPlacement(c, item.probe.width || 1, item.probe.height || 1, s.fit, style);
          const framed = style.matPt > 0 || style.matBottomPt > 0;
          const raw = s.captions ? item.caption.trim() : "";
          const caption = style.captionUpper ? raw.toUpperCase() : raw;
          return (
            <div key={item.id}>
              {(framed || style.borderPt > 0 || style.shadow) && (
                <div
                  className="absolute"
                  style={{
                    ...box(place.frame),
                    backgroundColor: framed ? style.matColor : undefined,
                    boxShadow: [
                      style.borderPt > 0 ? `inset 0 0 0 ${Math.max(0.5, (style.borderPt / W) * 230)}px ${style.borderColor}` : "",
                      style.shadow ? "1.5px 1.5px 3px rgb(0 0 0 / 0.18)" : "",
                    ]
                      .filter(Boolean)
                      .join(", ") || undefined,
                  }}
                />
              )}
              <div className="absolute overflow-hidden bg-slate-200/60" style={box(place.photo)}>
                {item.probe.previewUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.probe.previewUrl} alt="" className="w-full h-full" style={{ objectFit: s.fit === "fit" ? "contain" : "cover" }} />
                )}
              </div>
              {place.caption && caption && (
                <div
                  className="absolute flex items-center justify-center overflow-hidden whitespace-nowrap"
                  style={{
                    ...box(place.caption),
                    ...captionCssFont(style.captionFont),
                    fontSize: `${(style.captionSize / W) * 100}cqw`,
                    color: captionColorFor(style, s.background),
                  }}
                >
                  <span className="truncate">{caption}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PhotoAlbumPdf() {
  const t = useT();
  const list = useImageList(ALBUM_LIMITS, FORMATS);
  const runner = useRunner();
  const [s, setS] = useState<Settings>({
    pageSize: "A4",
    orientation: "portrait",
    perPage: 4,
    marginMm: 12,
    gapMm: 5,
    background: "#ffffff",
    fit: "fit",
    captions: false,
  });
  const [style, setStyle] = useState<AlbumStyle>(PLAIN_STYLE);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [coverTitle, setCoverTitle] = useState("");
  const [coverSubtitle, setCoverSubtitle] = useState("");
  const coverHint = ALBUM_TEMPLATES.find((tpl) => tpl.id === templateId)?.coverHint ?? "Our album";
  const setStyleKey = <K extends keyof AlbumStyle>(k: K, v: AlbumStyle[K]) => setStyle((p) => ({ ...p, [k]: v }));
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));
  const { items } = list;
  const pages = Math.ceil(items.length / s.perPage) + (style.cover && items.length > 0 ? 1 : 0);
  const multiFrame = items.some((i) => i.probe.frames > 1);

  const build = () =>
    runner.run(async ({ signal, onProgress }) => {
      const notes = new Set<string>();
      const getImage = async (i: number): Promise<PreparedImage> => {
        const got: { img?: PreparedImage } = {};
        // Albums use one picture per photo: the first frame / page of GIFs and TIFFs.
        const report = await decodeImageFile(
          items[i].file,
          { gifFrames: "first", maxFrames: 1, svgDpi: 300, maxDimension: ALBUM_MAX_DIMENSION, skipFrameNotes: true, t },
          async (img) => {
            got.img ??= img;
          },
          signal
        );
        report.notes.forEach((n) => notes.add(n));
        if (!got.img) throw new Error(t("\"{name}\" produced no image.", { name: items[i].file.name }));
        return got.img;
      };
      const { bytes, pageCount } = await buildAlbumPdf({
        count: items.length,
        getImage,
        onProgress,
        signal,
        title: "Photo album",
        pageSize: s.pageSize,
        orientation: s.orientation,
        perPage: s.perPage,
        marginPt: s.marginMm * MM,
        gapPt: s.gapMm * MM,
        background: s.background,
        fit: s.fit,
        captions: s.captions ? items.map((it) => it.caption) : null,
        style,
        coverTitle: coverTitle.trim() || "Photo album",
        coverSubtitle,
      });
      return {
        kind: "file",
        data: bytes,
        fileName: "photo-album.pdf",
        title: msg("Album created!"),
        summary: [
          `${t(style.cover ? msg("{photos} and a cover on {pages}") : msg("{photos} on {pages}"), {
            photos: items.length === 1 ? t("1 photo") : t("{count} photos", { count: items.length }),
            pages: pageCount === 1 ? t("1 page") : t("{count} pages", { count: pageCount }),
          })} · ${formatFileSize(bytes.byteLength)}`,
          ...notes,
        ].join(" "),
      };
    });

  const startOver = () => {
    runner.reset();
    list.clear();
  };

  if (runner.phase === "processing") {
    return (
      <div className="w-full min-w-0 max-w-3xl mx-auto">
        <ToolProcessingState message={msg("Building your album...")} progress={runner.progress} onCancel={runner.cancel} />
      </div>
    );
  }
  if (runner.phase === "done" && runner.output) {
    return (
      <div className="w-full min-w-0 max-w-3xl mx-auto">
        <ToolResultView output={runner.output} onStartOver={startOver} startOverLabel={msg("Make another album")} />
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-3xl mx-auto space-y-6">
      <FileDropZone
        accept={acceptFor(FORMATS)}
        multiple
        title={list.adding ? msg("Reading photos…") : msg("Select photos")}
        subtitle={msg("Drag and drop your photos here, or click to browse")}
        formatsLabel={msg("JPG · PNG · WebP · GIF · BMP · TIFF · SVG · Local processing")}
        onFiles={(f) => void list.add(f)}
        onRejected={list.reject}
      />
      <p className="text-[11px] text-slate-500">
        {t("Up to {count} photos · {size} each. Photos are scaled to at most {px}px on the long side — plenty for print.", {
          count: ALBUM_LIMITS.maxImages,
          size: formatFileSize(ALBUM_LIMITS.maxImageSizeBytes),
          px: String(ALBUM_MAX_DIMENSION),
        })}
      </p>
      {list.skipped.length > 0 && (
        <Notice tone="warning">
          {list.skipped.length === 1
            ? t("1 file skipped — not an image this tool can read.")
            : t("{count} files skipped — not an image this tool can read.", { count: list.skipped.length })}
        </Notice>
      )}
      {list.error && <Notice tone="error">{list.error}</Notice>}

      <div className="max-h-[360px] overflow-y-auto kp-scroll rounded-lg border border-slate-200 bg-white p-3">
        <TemplateGallery
          title={msg("Album templates")}
          templates={ALBUM_TEMPLATES}
          selectedId={templateId}
          columns="grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
          previewClassName="aspect-[4/3]"
          onSelect={(tpl) => {
            setTemplateId(tpl.id);
            setS({ ...tpl.settings });
            setStyle({ ...tpl.style });
          }}
          renderPreview={(tpl) => <AlbumThumb t={tpl} />}
        />
      </div>

      {items.length > 0 && (
        <>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t("Photos ({count})", { count: items.length })}</h3>
              <button
                type="button"
                onClick={startOver}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={13} /> {t("Clear all")}
              </button>
            </div>
            <ImageCards
              items={items}
              onMove={list.move}
              onRemove={list.remove}
              onCaption={s.captions ? list.setCaption : undefined}
            />
            {multiFrame && (
              <p className="text-[11px] text-slate-500">
                {t("Animated GIFs and multi-page TIFFs contribute their first frame / page.")}
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_auto]">
            <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-4 min-w-0">
              <SegmentedControl label={msg("Photos per page")} options={PER_PAGE} value={s.perPage} onChange={(v) => set("perPage", v)} size="sm" />
              <div className="flex flex-wrap gap-4">
                <SegmentedControl label={msg("Page size")} options={SIZES} value={s.pageSize} onChange={(v) => set("pageSize", v)} size="sm" />
                <SegmentedControl label={msg("Orientation")} options={ORIENTATIONS} value={s.orientation} onChange={(v) => set("orientation", v)} size="sm" />
              </div>
              <SegmentedControl label={msg("Photo placement")} options={FITS} value={s.fit} onChange={(v) => set("fit", v)} size="sm" />
              <Field label={msg("Margin")} htmlFor="album-margin">
                <RangeInput id="album-margin" min={0} max={40} value={s.marginMm} onChange={(v) => set("marginMm", v)} format={(v) => `${v} mm`} />
              </Field>
              <Field label={msg("Gap between photos")} htmlFor="album-gap">
                <RangeInput id="album-gap" min={0} max={20} value={s.gapMm} onChange={(v) => set("gapMm", v)} format={(v) => `${v} mm`} />
              </Field>
              <Field label={msg("Background")}>
                <ColorInput value={s.background} onChange={(v) => set("background", v)} />
              </Field>
              <Field label={msg("Photo mat")} htmlFor="album-mat" hint={msg("A border of colour around each photo, like a mounted print.")}>
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <RangeInput id="album-mat" min={0} max={20} value={style.matPt} onChange={(v) => setStyleKey("matPt", v)} format={(v) => `${v} pt`} />
                  </div>
                  <ColorInput value={style.matColor} onChange={(v) => setStyleKey("matColor", v)} />
                </div>
              </Field>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Checkbox id="album-shadow" checked={style.shadow} onChange={(v) => setStyleKey("shadow", v)} label={msg("Soft shadow")} />
                <Checkbox id="album-cover" checked={style.cover} onChange={(v) => setStyleKey("cover", v)} label={msg("Cover page")} />
              </div>
              {style.cover && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={msg("Cover title")} htmlFor="album-cover-title">
                    <TextInput id="album-cover-title" value={coverTitle} onChange={(e) => setCoverTitle(e.target.value)} placeholder={coverHint} maxLength={80} />
                  </Field>
                  <Field label={msg("Subtitle (optional)")} htmlFor="album-cover-sub">
                    <TextInput id="album-cover-sub" value={coverSubtitle} onChange={(e) => setCoverSubtitle(e.target.value)} placeholder="e.g. Goa · June 2026" maxLength={80} />
                  </Field>
                </div>
              )}
              <div className="space-y-1">
                <Checkbox id="album-captions" checked={s.captions} onChange={(v) => set("captions", v)} label={msg("Add captions")} />
                {s.captions && (
                  <Field label={msg("Caption font")} htmlFor="album-cap-font">
                    <Select id="album-cap-font" value={style.captionFont} onChange={(v) => setStyleKey("captionFont", v)} options={CAPTION_FONTS} />
                  </Field>
                )}
                {s.captions && (
                  <p className="text-[11px] text-slate-500">
                    {t("Captions start as the file name — edit them under each photo above. Characters outside Western European scripts print as “?”.")}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t("Page 1 preview")}</p>
              <AlbumPreview items={items} s={s} style={style} />
              <p className="text-[11px] text-slate-500 text-center">
                {pages === 1 ? t("1 page") : t("{count} pages", { count: pages })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void build()}
            disabled={list.adding}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-sm font-semibold transition-all shadow-2xs bg-slate-900 hover:bg-slate-800 text-white hover:shadow-xs active:translate-y-0.5 disabled:opacity-40"
          >
            <BookImage size={16} />
            {pages === 1 ? t("Create album (1 page)") : t("Create album ({count} pages)", { count: pages })}
          </button>
          {runner.phase === "error" && runner.error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{t("Could not create the album: {error}", { error: runner.error })}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
