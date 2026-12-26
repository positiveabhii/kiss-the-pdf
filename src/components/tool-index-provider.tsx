"use client";

import { createContext, use, useContext, useEffect, useMemo, useState } from "react";
import type { ToolIndex, ToolSearchData } from "@/config/tool-index";
import { unpackToolIndex, type PackedToolIndex } from "@/config/tool-index-pack";
import { useLocale } from "@/i18n/client";
import { loadClientData } from "@/i18n/client-data";

const EMPTY: ToolIndex = { tools: [], variantPaths: [], prompts: [] };
const ToolIndexContext = createContext<ToolIndex>(EMPTY);

/**
 * Makes the lightweight tool list (see config/tool-index.ts) available to client components.
 * It's a static file per language (scripts/gen-client-data.mjs, packed as in config/tool-index-pack.ts),
 * downloaded once rather than embedded in every page. Must sit inside I18nProvider.
 */
export function ToolIndexProvider({ children }: { children: React.ReactNode }) {
  const packed = use(loadClientData<PackedToolIndex>(`index.${useLocale()}`));
  const index = useMemo(() => unpackToolIndex(packed), [packed]);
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
