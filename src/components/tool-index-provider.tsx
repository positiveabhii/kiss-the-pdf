"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ToolIndex, ToolSearchData } from "@/config/tool-index";

const EMPTY: ToolIndex = { tools: [], variantPaths: [], prompts: [] };
const ToolIndexContext = createContext<ToolIndex>(EMPTY);

/** Makes the lightweight tool list (see config/tool-index.ts) available to client components. */
export function ToolIndexProvider({ value, children }: { value: ToolIndex; children: React.ReactNode }) {
  return <ToolIndexContext.Provider value={value}>{children}</ToolIndexContext.Provider>;
}

/** Every tool's id, name, category, href and icon. Descriptions and keywords: useToolSearchData(). */
export function useToolIndex(): ToolIndex {
  return useContext(ToolIndexContext);
}

let searchDataPromise: Promise<ToolSearchData> | undefined;

/**
 * Tool descriptions and keywords for search, fetched from /tool-search.json the
 * first time `enabled` is true and shared afterwards. Empty until loaded (and
 * if the fetch fails, so search still works on names and categories).
 */
export function useToolSearchData(enabled: boolean): ToolSearchData {
  const [data, setData] = useState<ToolSearchData>({});
  useEffect(() => {
    if (!enabled) return;
    searchDataPromise ??= fetch("/tool-search.json")
      .then((r) => (r.ok ? (r.json() as Promise<ToolSearchData>) : {}))
      .catch(() => {
        searchDataPromise = undefined;
        return {};
      });
    let live = true;
    searchDataPromise.then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [enabled]);
  return data;
}
