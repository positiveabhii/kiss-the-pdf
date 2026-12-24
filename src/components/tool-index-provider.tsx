"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ToolIndex, ToolSearchData } from "@/config/tool-index";
import { unpackToolIndex, type PackedToolIndex } from "@/config/tool-index-pack";
import { useLocale } from "@/i18n/client";

const EMPTY: ToolIndex = { tools: [], variantPaths: [], prompts: [] };
const ToolIndexContext = createContext<ToolIndex>(EMPTY);

/** Makes the lightweight tool list (see config/tool-index.ts) available to client components. It arrives packed (config/tool-index-pack.ts). */
export function ToolIndexProvider({ value, children }: { value: PackedToolIndex; children: React.ReactNode }) {
  const index = useMemo(() => unpackToolIndex(value), [value]);
  return <ToolIndexContext.Provider value={index}>{children}</ToolIndexContext.Provider>;
}

/** Every tool's id, name, category, href and icon. Descriptions and keywords: useToolSearchData(). */
export function useToolIndex(): ToolIndex {
  return useContext(ToolIndexContext);
}

const searchDataPromises = new Map<string, Promise<ToolSearchData>>();

/**
 * Tool descriptions and keywords for search, fetched from /tool-search.json the
 * first time `enabled` is true and shared afterwards. Empty until loaded (and
 * if the fetch fails, so search still works on names and categories).
 */
export function useToolSearchData(enabled: boolean): ToolSearchData {
  const [data, setData] = useState<ToolSearchData>({});
  const locale = useLocale();
  useEffect(() => {
    if (!enabled) return;
    let promise = searchDataPromises.get(locale);
    if (!promise) {
      promise = fetch(locale === "en" ? "/tool-search.json" : `/tool-search/${locale}`)
        .then((r) => (r.ok ? (r.json() as Promise<ToolSearchData>) : {}))
        .catch(() => {
          searchDataPromises.delete(locale);
          return {};
        });
      searchDataPromises.set(locale, promise);
    }
    let live = true;
    promise.then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [enabled, locale]);
  return data;
}
