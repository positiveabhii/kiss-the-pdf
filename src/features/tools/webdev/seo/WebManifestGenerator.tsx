"use client";

import { useMemo, useState } from "react";
import { ColorInput, Field, Select, TextInput, SecondaryButton } from "@/features/tools/core/ui";
import { CopyButton, Panel, downloadFile } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function WebManifestGenerator() {
  const t = useT();
  const [name, setName] = useState("KissThePDF App");
  const [shortName, setShortName] = useState("KissThePDF");
  const [description, setDescription] = useState("Private browser-based PDF, developer, and calculator suite.");
  const [startUrl, setStartUrl] = useState("/");
  const [display, setDisplay] = useState("standalone");
  const [orientation, setOrientation] = useState("any");
  const [themeColor, setThemeColor] = useState("#6d28d9");
  const [bgColor, setBgColor] = useState("#fffdf7");

  const json = useMemo(() => {
    const manifest = {
      name,
      short_name: shortName,
      description,
      start_url: startUrl,
      display,
      orientation,
      theme_color: themeColor,
      background_color: bgColor,
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    };
    return JSON.stringify(manifest, null, 2);
  }, [name, shortName, description, startUrl, display, orientation, themeColor, bgColor]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("PWA manifest settings")}>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("App name")} htmlFor="wm-name">
              <TextInput id="wm-name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label={msg("Short name (≤ 12 chars)")} htmlFor="wm-short">
              <TextInput id="wm-short" value={shortName} onChange={(e) => setShortName(e.target.value)} />
            </Field>
          </div>
          <Field label={msg("Description")} htmlFor="wm-desc">
            <TextInput id="wm-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="start_url" htmlFor="wm-start">
              <TextInput id="wm-start" value={startUrl} onChange={(e) => setStartUrl(e.target.value)} />
            </Field>
            <Field label={msg("Display mode")} htmlFor="wm-disp">
              <Select
                id="wm-disp"
                value={display}
                onChange={setDisplay}
                options={[
                  { value: "standalone", label: "standalone" },
                  { value: "minimal-ui", label: "minimal-ui" },
                  { value: "fullscreen", label: "fullscreen" },
                  { value: "browser", label: "browser" },
                ]}
              />
            </Field>
            <Field label={msg("Orientation")} htmlFor="wm-ori">
              <Select
                id="wm-ori"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "any", label: "any" },
                  { value: "portrait", label: "portrait" },
                  { value: "landscape", label: "landscape" },
                ]}
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Theme color")} htmlFor="wm-tc">
              <div className="flex items-center gap-2">
                <ColorInput id="wm-tc" value={themeColor} onChange={setThemeColor} />
                <TextInput value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="font-mono text-xs" />
              </div>
            </Field>
            <Field label={msg("Background color")} htmlFor="wm-bg">
              <div className="flex items-center gap-2">
                <ColorInput id="wm-bg" value={bgColor} onChange={setBgColor} />
                <TextInput value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-xs" />
              </div>
            </Field>
          </div>
        </div>
      </Panel>

      <Panel
        title="manifest.webmanifest"
        actions={
          <div className="flex gap-2">
            <CopyButton text={json} label={msg("Copy JSON")} />
            <SecondaryButton onClick={() => downloadFile(json, "manifest.webmanifest", "application/manifest+json")}>{t("Download")}</SecondaryButton>
          </div>
        }
      >
        <pre className="kp-scroll max-h-[400px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{json}</pre>
      </Panel>
    </div>
  );
}
