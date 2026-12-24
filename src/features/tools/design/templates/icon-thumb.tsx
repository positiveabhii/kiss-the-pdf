"use client";

import { useT } from "@/i18n/client";
import { useEffect, useMemo, useState } from "react";
import { IconCanvas } from "../icon-ui";
import type { IconSource, IconStyle } from "../icon-render";
import { designFontStack, ensureDesignFont } from "./library-fonts";
import type { IconTemplate } from "./icons";
import { useNearViewport } from "./ui";

export function iconTemplateSource(t: IconTemplate): IconSource {
  return { kind: "text", text: t.text, font: designFontStack(t.font), weight: t.weight, color: t.fg };
}

export function iconTemplateStyle(t: IconTemplate): IconStyle {
  return { background: t.bg, shape: t.shape, radius: t.radius, padding: t.padding, gradient: t.gradient, ring: t.ring };
}

/** Re-renders once a library font is ready, so canvas text uses it. Returns a counter for memo deps. */
export function useDesignFont(key: string, enabled = true): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void ensureDesignFont(key).then(() => live && setTick((n) => n + 1));
    return () => {
      live = false;
    };
  }, [key, enabled]);
  return tick;
}

/** Gallery thumbnail: the real icon drawn at 96 px, lazily. */
export function IconTemplateThumb({ t }: { t: IconTemplate }) {
  const tr = useT();
  const [ref, seen] = useNearViewport<HTMLDivElement>();
  const tick = useDesignFont(t.font, seen);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- tick re-creates the source after the font loads
  const src = useMemo(() => iconTemplateSource(t), [t, tick]);
  const style = useMemo(() => iconTemplateStyle(t), [t]);
  return (
    <div ref={ref} className="kp-checker flex h-full w-full items-center justify-center">
      {seen && <IconCanvas size={128} display={64} src={src} iconStyle={style} label={tr("{name} icon", { name: t.name })} className="drop-shadow-sm" />}
    </div>
  );
}
