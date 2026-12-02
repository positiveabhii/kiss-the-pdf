"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SplitTool } from "./design-ui";
import { ANDROID_ADAPTIVE_DP, ANDROID_DENSITIES, ANDROID_LEGACY_DP, IOS_ICONS, iosFiles } from "./icon-ico";
import { appIconZip, readIconFile, type IconSource, type IconStyle } from "./icon-render";
import { ErrorText, ExportButton, IconCanvas } from "./icon-ui";

const MASKS: { value: string; label: string; radius: string }[] = [
  { value: "circle", label: "Circle", radius: "50%" },
  { value: "squircle", label: "Squircle", radius: "32%" },
  { value: "rounded", label: "Rounded square", radius: "18%" },
];

/** iOS and Android launcher icons, with Contents.json and adaptive icon XML, in one ZIP. */
export default function AppIconGenerator() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [fit, setFit] = useState<"contain" | "cover">("cover");
  const [bg, setBg] = useState("#ffffff");
  const [padding, setPadding] = useState(0);
  const [ios, setIos] = useState(true);
  const [android, setAndroid] = useState(true);
  const [androidBg, setAndroidBg] = useState("#ffffff");
  const [mask, setMask] = useState("circle");

  const src: IconSource = useMemo(() => ({ kind: "image", img, fit }), [img, fit]);
  const iconStyle: IconStyle = useMemo(() => ({ background: bg, shape: "square", radius: 0, padding }), [bg, padding]);
  const fgStyle: IconStyle = useMemo(() => ({ background: null, shape: "square", radius: 0, padding }), [padding]);
  const small = img && Math.min(img.naturalWidth, img.naturalHeight) < 1024;
  const count = (ios ? iosFiles().size + 1 : 0) + (android ? ANDROID_DENSITIES.length * 3 + 4 : 0);

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError("");
    try {
      const r = await readIconFile(f);
      setImg(r.img);
      setFileName(f.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "This file couldn't be read.");
    }
  };

  const D = 76;
  const maskRadius = MASKS.find((m) => m.value === mask)!.radius;

  return (
    <SplitTool
      controls={
        <>
          <FileDropZone
            compact
            accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg,image/avif"
            title={fileName ? `Replace ${fileName}` : "Choose your icon artwork"}
            onFiles={onFile}
            onRejected={() => setError("Use a PNG, JPG, WebP or SVG file.")}
          />
          <ErrorText>{error}</ErrorText>
          <p className="text-[11px] text-ink-muted">Start from a square image of 1024×1024 px or an SVG. Leave the corners square: iOS and Android round them for you.</p>
          <SegmentedControl
            label="Fit"
            size="sm"
            value={fit}
            onChange={setFit}
            options={[
              { value: "cover", label: "Fill and crop" },
              { value: "contain", label: "Fit whole image" },
            ]}
          />
          <ColorField id="app-bg" label="Background (fills transparent areas)" value={bg} onChange={setBg} />
          <Field label="Padding" htmlFor="app-pad">
            <RangeInput id="app-pad" min={0} max={30} value={padding} onChange={setPadding} format={(v) => `${v}%`} />
          </Field>
          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Platforms</GroupLabel>
            <Checkbox id="app-ios" label={`iOS and iPadOS (${IOS_ICONS.length} slots, App Store 1024)`} checked={ios} onChange={setIos} />
            <Checkbox id="app-android" label="Android (mipmaps, round, adaptive, Play Store 512)" checked={android} onChange={setAndroid} />
          </div>
          {android && (
            <div className="space-y-3">
              <ColorField id="app-abg" label="Android adaptive background" value={androidBg} onChange={setAndroidBg} />
              <p className="text-[11px] text-ink-muted">
                Adaptive icons are two layers of 108 dp. Only the centre 66 dp is always visible, so the foreground artwork is shrunk to fit that safe zone.
              </p>
            </div>
          )}
        </>
      }
    >
      <Panel title="Preview">
        {img ? (
          <div className="space-y-4">
            {ios && (
              <div>
                <GroupLabel className="mb-2">iOS home screen</GroupLabel>
                <div className="flex flex-wrap items-end gap-4 rounded-xl border-2 border-ink bg-[linear-gradient(135deg,#1e1b4b,#5b3df5)] p-4">
                  {[1024, 180, 120].map((s, i) => (
                    <IconCanvas
                      key={s}
                      size={s === 1024 ? 256 : s}
                      display={[76, 60, 40][i]}
                      src={src}
                      iconStyle={iconStyle}
                      role="opaque"
                      className="rounded-[22.5%] shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
                      label={`iOS icon ${s} px`}
                    />
                  ))}
                </div>
              </div>
            )}
            {android && (
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <GroupLabel>Android adaptive icon</GroupLabel>
                  <SegmentedControl size="sm" value={mask} onChange={setMask} options={MASKS.map((m) => ({ value: m.value, label: m.label }))} label="Launcher mask" />
                </div>
                <div className="flex flex-wrap items-end gap-4 rounded-xl border-2 border-ink bg-[linear-gradient(135deg,#0f766e,#9bebc2)] p-4">
                  <div
                    className="relative shrink-0 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                    style={{ width: D, height: D, borderRadius: maskRadius, background: androidBg }}
                    role="img"
                    aria-label="Adaptive icon with the selected mask"
                  >
                    <div className="absolute" style={{ left: (D - (D * ANDROID_ADAPTIVE_DP) / 72) / 2, top: (D - (D * ANDROID_ADAPTIVE_DP) / 72) / 2 }}>
                      <IconCanvas size={216} display={(D * ANDROID_ADAPTIVE_DP) / 72} src={src} iconStyle={fgStyle} role="foreground" label="Adaptive foreground layer" />
                    </div>
                  </div>
                  <IconCanvas size={ANDROID_LEGACY_DP * 4} display={56} src={src} iconStyle={iconStyle} className="rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.3)]" label="Round legacy icon" />
                  <IconCanvas size={ANDROID_LEGACY_DP * 4} display={56} src={src} iconStyle={iconStyle} label="Legacy square icon" />
                </div>
              </div>
            )}
            {small && <Notice tone="warning">Your image is smaller than 1024 px, so the App Store icon will be upscaled and may look soft.</Notice>}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-ink-muted">Choose an image to preview your app icons.</p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton
          primary
          label="Download ZIP"
          fileName="app-icons.zip"
          disabled={!img || (!ios && !android)}
          onError={setExportError}
          make={() => appIconZip(src, iconStyle, { ios, android, androidBg })}
        />
        <span className="text-[11px] text-ink-muted">{count} files. iOS icons are flattened onto the background because the App Store rejects transparency.</span>
      </div>
      <ErrorText>{exportError}</ErrorText>
      <Panel title="What's in the ZIP">
        <ul className="space-y-1 font-mono text-[11.5px] leading-relaxed text-ink">
          {ios && <li>ios/AppIcon.appiconset/: Icon-20@2x.png … Icon-1024.png + Contents.json (drag into Assets.xcassets)</li>}
          {android && <li>android/app/src/main/res/mipmap-mdpi … xxxhdpi/: ic_launcher, ic_launcher_round, ic_launcher_foreground</li>}
          {android && <li>android/…/mipmap-anydpi-v26/ic_launcher.xml + values/ic_launcher_background.xml</li>}
          {android && <li>android/playstore-icon.png (512×512)</li>}
          {!ios && !android && <li className="font-sans text-ink-muted">Pick at least one platform.</li>}
        </ul>
      </Panel>
    </SplitTool>
  );
}
