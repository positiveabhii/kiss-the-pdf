"use client";

import { createContext, useContext } from "react";
import type { ToolIndex } from "@/config/tool-index";

const EMPTY: ToolIndex = { tools: [], variantPaths: [], prompts: [] };
const ToolIndexContext = createContext<ToolIndex>(EMPTY);

/** Makes the lightweight tool list (see config/tool-index.ts) available to client components. */
export function ToolIndexProvider({ value, children }: { value: ToolIndex; children: React.ReactNode }) {
  return <ToolIndexContext.Provider value={value}>{children}</ToolIndexContext.Provider>;
}

/** Every tool's id, name, description, category, href, icon and a few keywords. */
export function useToolIndex(): ToolIndex {
  return useContext(ToolIndexContext);
}
