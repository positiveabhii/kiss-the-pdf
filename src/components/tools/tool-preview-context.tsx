"use client";

import { createContext, useContext } from "react";
import type { ValueKind } from "@/components/brand/value-art";

/**
 * What the current tool produces, so the empty drop zone can show a
 * "You'll get" illustration next to it. Set by the tool page.
 */
export interface ToolPreview {
  kind: ValueKind;
  tone: string;
  caption: string;
}

const ToolPreviewContext = createContext<ToolPreview | null>(null);

export function ToolPreviewProvider({ value, children }: { value: ToolPreview; children: React.ReactNode }) {
  return <ToolPreviewContext.Provider value={value}>{children}</ToolPreviewContext.Provider>;
}

export function useToolPreview(): ToolPreview | null {
  return useContext(ToolPreviewContext);
}
