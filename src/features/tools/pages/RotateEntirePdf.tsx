"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Notice, OptionsPanel } from "../core/ui";
import { rotatePages } from "./ops/rotate";

type Angle = 90 | 180 | 270;

const ANGLES: { value: Angle; label: string; icon?: React.ReactNode }[] = [
  { value: 90, label: msg("90° right"), icon: <RotateCw size={13} /> },
  { value: 180, label: "180°" },
  { value: 270, label: msg("90° left"), icon: <RotateCcw size={13} /> },
];

/** Rotate every page by the same angle. */
export default function RotateEntirePdf() {
  const t = useT();
  const [angle, setAngle] = useState<Angle>(90);
  return (
    <SimplePdfTool
      actionLabel={msg("Rotate all pages")}
      processingMessage={msg("Rotating pages…")}
      onReset={() => setAngle(90)}
      batch={{ zipName: "rotated-pdfs.zip" }}
      options={(doc) => (
        <OptionsPanel title={msg("Rotation")}>
          <SegmentedControl options={ANGLES} value={angle} onChange={setAngle} />
          <Notice>
            {doc.batch
              ? t("Every page of all {count} files will be turned.", { count: doc.batch.total })
              : doc.pageCount === 1
                ? t("The single page will be turned.")
                : t("All {count} pages will be turned.", { count: doc.pageCount })}{" "}
            {angle === 180
              ? t("They turn upside down.")
              : angle === 90
                ? t("They turn a quarter turn clockwise.")
                : t("They turn a quarter turn counter-clockwise.")}{" "}
            {t("Pages that were already rotated keep their rotation and turn further. Nothing is re-rendered, so text and quality stay exactly the same.")}
          </Notice>
        </OptionsPanel>
      )}
      run={async ({ file, bytes, onProgress, signal }) => {
        const { bytes: data, rotated } = await rotatePages(bytes, () => angle, { onProgress, signal });
        return {
          kind: "file",
          data,
          fileName: outputName(file, "rotated"),
          title: msg("PDF rotated"),
          summary:
            rotated === 1
              ? t("1 page rotated {angle}.", { angle: t(ANGLES.find((a) => a.value === angle)!.label) })
              : t("{count} pages rotated {angle}.", { count: rotated, angle: t(ANGLES.find((a) => a.value === angle)!.label) }),
        };
      }}
    />
  );
}
