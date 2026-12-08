import { useMemo, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { X } from "lucide-react-native";
import { AVATAR_TEMPLATE_BY_ID, AVATAR_TEMPLATES, type AvatarTemplate } from "@web/features/tools/social/avatar-templates";
import { IMAGE_SIZES, PLATFORM_NAMES } from "@web/features/tools/social/platforms";
import { PHOTO_LOOKS, RING_STYLES, type Avatar, type PhotoLook, type RingStyle, type Shape } from "@web/features/tools/social/tpl-visual-avatar";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "@web/features/tools/social/tpl-visual-patterns";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { useTemplateFonts } from "./fonts";
import { avatarSvg } from "./render";
import type { SvgImage } from "./svg-canvas";
import { ArtBoard, ColorField, ExportButtons, PhotoButtons, StepField, TemplateStrip, Thumb, useShotRef } from "./ui";

const ROUND_SIZES = IMAGE_SIZES.filter((s) => s.round);

const fromTemplate = (tp: AvatarTemplate, prev: Pick<Avatar, "shape" | "zoom" | "focusX" | "focusY" | "transparent">): Avatar => ({
  ...tp.style,
  shape: tp.style.shape ?? prev.shape,
  zoom: prev.zoom,
  focusX: prev.focusX,
  focusY: prev.focusY,
  transparent: prev.transparent,
});

export function ProfilePictureMaker() {
  const [photo, setPhoto] = useState<(SvgImage & { name: string }) | null>(null);
  const [templateId, setTemplateId] = useState("ring-sunset");
  const [tab, setTab] = useState<"templates" | "photo" | "style">("templates");
  const [a, setA] = useState<Avatar>(() => fromTemplate(AVATAR_TEMPLATE_BY_ID.get("ring-sunset") ?? AVATAR_TEMPLATES[0], { shape: "circle", zoom: 1, focusX: 0.5, focusY: 0.42, transparent: true }));
  const [sizeId, setSizeId] = useState("instagram-profile");
  const [custom, setCustom] = useState(1000);
  const [opaque, setOpaque] = useState(false);
  const shot = useShotRef();
  const { width: screenW } = useWindowDimensions();
  const set = <K extends keyof Avatar>(k: K, v: Avatar[K]) => setA((p) => ({ ...p, [k]: v }));
  const { resolver } = useTemplateFonts(["inter"]);

  const out = sizeId === "custom" ? Math.round(custom) : (ROUND_SIZES.find((s) => s.id === sizeId)?.width ?? 1080);
  const sizeBad = !(out >= 32 && out <= 4096);
  const xml = useMemo(() => (sizeBad ? "" : avatarSvg(a, out, photo, opaque, resolver)), [a, out, photo, opaque, resolver, sizeBad]);
  const small = useMemo(() => avatarSvg(a, 240, photo, false, resolver, 110), [a, photo, resolver]);
  const thumbs = useMemo(() => new Map(AVATAR_TEMPLATES.map((tp) => [tp.id, avatarSvg(fromTemplate(tp, a), 240, photo, false, resolver, 84)])), [a, photo, resolver]);
  const side = Math.min(screenW - 40, 320);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        {photo ? (
          <Row>
            <T variant="small" numberOfLines={1} style={{ flex: 1 }}>
              {photo.name} · {photo.naturalWidth}×{photo.naturalHeight}
            </T>
            <Button small kind="ghost" icon={X} title="Remove" accessibilityLabel="Remove photo" onPress={() => setPhoto(null)} />
          </Row>
        ) : (
          <T variant="small">Choose your photo. Until then a silhouette shows the layout.</T>
        )}
        <PhotoButtons compact label={photo ? "Replace photo" : "Choose photo"} onPick={setPhoto} />
      </Card>

      {sizeBad ? (
        <Notice tone="warning">Choose a side between 32 and 4,096 px.</Notice>
      ) : (
        <View style={{ gap: 8, alignItems: "center" }}>
          <ArtBoard xml={xml} width={out} height={out} maxWidth={side} maxHeight={side} shotRef={shot} label={`Profile picture preview, ${a.shape}`} />
          <Row gap={14}>
            {[110, 56, 32].map((s) => (
              <View key={s} accessible accessibilityLabel={`How it looks at ${s} pixels`} style={{ width: s, height: s, borderRadius: a.shape === "circle" ? s / 2 : a.shape === "rounded" ? s * 0.22 : 0, overflow: "hidden" }}>
                <Thumb xml={small} width={s} height={s} />
              </View>
            ))}
          </Row>
          <T variant="small">How it looks in feeds and comments</T>
        </View>
      )}

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "templates", label: `Templates · ${AVATAR_TEMPLATES.length}` },
          { value: "photo", label: "Photo & size" },
          { value: "style", label: "Style" },
        ]}
      />

      {tab === "templates" ? (
        <Card>
          <TemplateStrip
            items={AVATAR_TEMPLATES}
            selectedId={templateId}
            thumbW={84}
            thumbH={84}
            onSelect={(tp) => {
              setTemplateId(tp.id);
              setA((prev) => fromTemplate(tp, prev));
            }}
            renderThumb={(tp) => <Thumb xml={thumbs.get(tp.id) ?? ""} width={84} height={84} />}
          />
          {AVATAR_TEMPLATE_BY_ID.get(templateId)?.description ? <T variant="small">{AVATAR_TEMPLATE_BY_ID.get(templateId)!.description}</T> : null}
        </Card>
      ) : null}

      {tab === "photo" ? (
        <Card>
          <Segmented
            label="Shape"
            value={a.shape}
            onChange={(v: Shape) => set("shape", v)}
            options={[
              { value: "circle", label: "Circle" },
              { value: "rounded", label: "Rounded" },
              { value: "square", label: "Square" },
            ]}
          />
          <StepField label="Zoom" value={a.zoom} min={1} max={4} step={0.1} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(1)}×`} />
          <StepField label="Move photo left–right" value={a.focusX} min={0} max={1} step={0.05} onChange={(v) => set("focusX", v)} format={(v) => `${Math.round(v * 100)}%`} />
          <StepField label="Move photo up–down" value={a.focusY} min={0} max={1} step={0.05} onChange={(v) => set("focusY", v)} format={(v) => `${Math.round(v * 100)}%`} />
          <Field label="Photo look">
            <Select title="Photo look" value={a.look} onChange={(v) => set("look", v as PhotoLook)} options={PHOTO_LOOKS} />
          </Field>
          {a.look === "duotone" ? (
            <>
              <ColorField label="Shadows" value={a.duoDark} onChange={(v) => set("duoDark", v)} />
              <ColorField label="Highlights" value={a.duoLight} onChange={(v) => set("duoLight", v)} />
            </>
          ) : null}
          <Field label="Output size">
            <Select title="Output size" value={sizeId} onChange={setSizeId} options={[...ROUND_SIZES.map((s) => ({ value: s.id, label: `${PLATFORM_NAMES[s.platform]} · ${s.width}×${s.height}` })), { value: "custom", label: "Custom" }]} />
          </Field>
          {sizeId === "custom" ? (
            <Field label="Side" hint="32 to 4,096 px.">
              <NumberField value={custom} integer suffix="px" onChange={setCustom} />
            </Field>
          ) : null}
          {a.shape !== "square" ? <Toggle label="Transparent corners (PNG)" checked={a.transparent} onChange={(v) => set("transparent", v)} /> : null}
        </Card>
      ) : null}

      {tab === "style" ? (
        <Card>
          <Toggle label="Gradient background" checked={a.bgGradient} onChange={(v) => set("bgGradient", v)} />
          <ColorField label={a.bgGradient ? "Background start" : "Background"} value={a.bg} onChange={(v) => set("bg", v)} />
          {a.bgGradient ? <ColorField label="Background end" value={a.bg2} onChange={(v) => set("bg2", v)} /> : null}
          <Field label="Pattern">
            <Select title="Pattern" value={a.pattern} onChange={(v) => set("pattern", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
          </Field>
          {a.pattern !== "none" ? <ColorField label="Pattern colour" value={a.patA} onChange={(v) => set("patA", v)} /> : null}
          <StepField label="Ring width" value={a.ring} min={0} max={0.12} step={0.01} onChange={(v) => set("ring", v)} format={(v) => (v ? `${Math.round(v * 100)}%` : "None")} />
          {a.ring > 0 ? (
            <>
              <Segmented label="Ring style" value={a.ringStyle} onChange={(v: RingStyle) => set("ringStyle", v)} options={RING_STYLES} />
              <Toggle label="Gradient ring" checked={a.ringGradient} onChange={(v) => set("ringGradient", v)} />
              <ColorField label={a.ringGradient ? "Ring start" : "Ring colour"} value={a.ringColor} onChange={(v) => set("ringColor", v)} />
              {a.ringGradient ? <ColorField label="Ring end" value={a.ringColor2} onChange={(v) => set("ringColor2", v)} /> : null}
              <Toggle label="Gap inside ring" checked={a.gap} onChange={(v) => set("gap", v)} />
              {a.gap ? <ColorField label="Gap colour" value={a.gapColor} onChange={(v) => set("gapColor", v)} /> : null}
            </>
          ) : null}
          <Field label="Status banner" hint="Curves along the bottom of a round picture. Leave empty for none.">
            <TextField value={a.bannerText} placeholder="e.g. #OPENTOWORK" maxLength={24} onChangeText={(v) => set("bannerText", v)} />
          </Field>
          {a.bannerText.trim() ? (
            <>
              <ColorField label="Banner colour" value={a.bannerBg} onChange={(v) => set("bannerBg", v)} />
              <ColorField label="Banner text" value={a.bannerInk} onChange={(v) => set("bannerInk", v)} />
            </>
          ) : null}
          <Toggle label="Status dot" checked={a.dot} onChange={(v) => set("dot", v)} />
          {a.dot ? <ColorField label="Dot colour" value={a.dotColor} onChange={(v) => set("dotColor", v)} /> : null}
        </Card>
      ) : null}

      <ExportButtons
        shotRef={shot}
        width={out}
        height={out}
        disabled={sizeBad}
        fileBase={`profile-picture-${out}`}
        beforeExport={async (fmt) => {
          // JPG has no transparency: draw the background into the corners first.
          if (fmt === "jpg") {
            setOpaque(true);
            await new Promise((r) => setTimeout(r, 150));
          }
        }}
        afterExport={() => setOpaque(false)}
      />
      <T variant="small">The platforms crop to a circle themselves; upload the square file. Photos are prepared on this phone.</T>
    </View>
  );
}
