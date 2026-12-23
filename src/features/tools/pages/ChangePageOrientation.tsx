"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName, UserFacingError } from "../core/pdf-io";
import { Notice, OptionsPanel } from "../core/ui";
import { ScopePicker, resolveScope, useScope } from "./components/PageScope";
import { changeOrientation, type OrientationMethod, type OrientationTarget } from "./ops/orientation";

const TARGETS: { value: OrientationTarget; label: string }[] = [
  { value: "portrait", label: msg("Portrait") },
  { value: "landscape", label: msg("Landscape") },
];

const METHODS: { value: OrientationMethod; label: string }[] = [
  { value: "rotate", label: msg("Rotate pages") },
  { value: "relayout", label: msg("Re-layout on turned paper") },
];

const DIRECTIONS: { value: 90 | 270; label: string }[] = [
  { value: 90, label: msg("Clockwise") },
  { value: 270, label: msg("Counter-clockwise") },
];

export default function ChangePageOrientation() {
  const t = useT();
  const [target, setTarget] = useState<OrientationTarget>("landscape");
  const [method, setMethod] = useState<OrientationMethod>("rotate");
  const [direction, setDirection] = useState<90 | 270>(90);
  const [scope, setScope, resetScope] = useScope();

  return (
    <SimplePdfTool
      preview
      actionLabel={target === "portrait" ? msg("Make pages portrait") : msg("Make pages landscape")}
      processingMessage={msg("Changing orientation…")}
      onReset={resetScope}
      validate={(doc) => resolveScope(scope, doc.pageCount, t).error}
      options={(doc) => (
        <>
          <OptionsPanel title={msg("Orientation")}>
            <SegmentedControl label={msg("Make pages")} options={TARGETS} value={target} onChange={setTarget} />
            <SegmentedControl label={msg("How")} options={METHODS} value={method} onChange={setMethod} />
            {method === "rotate" ? (
              <>
                <SegmentedControl label={msg("Turn")} options={DIRECTIONS} value={direction} onChange={setDirection} size="sm" />
                <p className="text-[11px] text-slate-500">
                  {target === "portrait"
                    ? t("Each page that isn't portrait yet is turned a quarter turn — the content turns with it, like rotating a sheet of paper. Nothing is re-rendered.")
                    : t("Each page that isn't landscape yet is turned a quarter turn — the content turns with it, like rotating a sheet of paper. Nothing is re-rendered.")}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-500">
                {target === "portrait"
                  ? t("Each page that isn't portrait yet is swapped for the same paper turned sideways (e.g. A4 landscape → A4 portrait). The content stays upright and is scaled down to fit, centred, so there will be blank space above and below.")
                  : t("Each page that isn't landscape yet is swapped for the same paper turned sideways (e.g. A4 portrait → A4 landscape). The content stays upright and is scaled down to fit, centred, so there will be blank space on the sides.")}
              </p>
            )}
          </OptionsPanel>
          {doc.pageCount > 1 && (
            <OptionsPanel>
              <ScopePicker doc={doc} value={scope} onChange={setScope} />
            </OptionsPanel>
          )}
          <Notice>
            {target === "portrait"
              ? t("Pages that are already portrait (and square pages) are left untouched.")
              : t("Pages that are already landscape (and square pages) are left untouched.")}
          </Notice>
        </>
      )}
      run={async ({ file, bytes, pageCount, onProgress, signal }) => {
        const { pages } = resolveScope(scope, pageCount, t);
        const res = await changeOrientation(bytes, pages, { target, method, direction, onProgress, signal });
        if (res.changed === 0) {
          throw new UserFacingError(
            target === "portrait"
              ? msg("All the chosen pages are already portrait, so there is nothing to change.")
              : msg("All the chosen pages are already landscape, so there is nothing to change.")
          );
        }
        return {
          kind: "file",
          data: res.bytes,
          fileName: outputName(file, target),
          title: target === "portrait" ? msg("Pages now portrait") : msg("Pages now landscape"),
          summary:
            (target === "portrait"
              ? res.changed === 1
                ? t("1 page changed to portrait.")
                : t("{count} pages changed to portrait.", { count: res.changed })
              : res.changed === 1
                ? t("1 page changed to landscape.")
                : t("{count} pages changed to landscape.", { count: res.changed })) +
            (res.alreadyOk ? ` ${t("Already that way and left alone: {count}.", { count: res.alreadyOk })}` : ""),
        };
      }}
    />
  );
}
