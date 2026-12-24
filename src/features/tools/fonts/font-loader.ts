"use client";

import { useEffect, useRef, useState } from "react";
import { FONT_BY_SLUG, fontUrl, type FontFamily } from "./catalog";
import { fontFaceCss, readmeText } from "./font-css";
import { msg } from "@/i18n/msg";
import { UiError } from "../developer/ui-error";

/**
 * Loads library fonts on demand with the FontFace API, only from /fonts/library on our own domain.
 * Each family is registered under a private alias ("KP <Family>") so a copy installed on the
 * visitor's computer can never stand in for the file we preview.
 */

const loads = new Map<string, Promise<boolean>>();

export const previewFamily = (f: Pick<FontFamily, "family">) => `"KP ${f.family}"`;

export function loadFamily(slug: string): Promise<boolean> {
  let p = loads.get(slug);
  if (p) return p;
  const f = FONT_BY_SLUG.get(slug);
  if (!f || typeof FontFace === "undefined") return Promise.resolve(false);
  p = Promise.all(
    f.preview.map((entry) => {
      const face = new FontFace(`KP ${f.family}`, `url("${fontUrl(slug, entry.file)}") format("woff2")`, {
        style: entry.style,
        weight: entry.weight,
        display: "swap",
        ...(entry.unicodeRange ? { unicodeRange: entry.unicodeRange } : {}),
      });
      document.fonts.add(face);
      return face.load();
    })
  ).then(
    () => true,
    () => {
      loads.delete(slug); // allow a retry later
      return false;
    }
  );
  loads.set(slug, p);
  return p;
}

/** True once the family's preview files are loaded. Starts loading when `enabled` turns true. */
export function useFamilyLoaded(slug: string | undefined, enabled = true): boolean {
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!slug || !enabled) return;
    let alive = true;
    loadFamily(slug).then((ok) => {
      if (alive && ok) setLoaded((m) => (m[slug] ? m : { ...m, [slug]: true }));
    });
    return () => {
      alive = false;
    };
  }, [slug, enabled]);
  return slug ? Boolean(loaded[slug]) : false;
}

/** Observes an element and flips to true the first time it comes near the viewport (or `root`). */
export function useNearViewport<T extends Element>(rootMargin = "300px"): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, seen]);
  return [ref, seen];
}

async function fetchBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new UiError(msg("Could not load {url} (HTTP {status})."), { url, status: String(res.status) });
  return new Uint8Array(await res.arrayBuffer());
}

/** Builds "<Family>.zip": static TTFs, WOFF2 web fonts + CSS, the licence and a README. */
export async function buildFamilyZip(fonts: FontFamily[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const f of fonts) {
    const root = fonts.length > 1 ? zip.folder(f.family)! : zip;
    const [ttfs, woffs, licence] = await Promise.all([
      Promise.all(f.ttf.map((t) => fetchBytes(fontUrl(f.slug, t.file)))),
      Promise.all(f.preview.map((p) => fetchBytes(fontUrl(f.slug, p.file)))),
      fetch(fontUrl(f.slug, f.licenseFile)).then((r) => {
        if (!r.ok) throw new UiError(msg("The licence file for {family} is missing."), { family: f.family });
        return r.text();
      }),
    ]);
    f.ttf.forEach((t, i) => root.file(`static/${t.file}`, ttfs[i]));
    f.preview.forEach((p, i) => root.file(`webfonts/${p.file.slice(p.file.lastIndexOf("/") + 1)}`, woffs[i]));
    root.file(`${f.slug}.css`, fontFaceCss(f));
    root.file(f.licenseFile, licence);
    root.file("README.txt", readmeText(f));
  }
  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

export const zipName = (fonts: FontFamily[]) => `${fonts.map((f) => f.family.replace(/[^A-Za-z0-9]+/g, "")).join("-")}.zip`;
