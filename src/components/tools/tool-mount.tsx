"use client";

import { I18nExtend } from "@/i18n/client";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { ToolPreviewProvider, type ToolPreview } from "./tool-preview-context";

/**
 * A tool's interface with its strings (and, for PDF tools, the "You'll get"
 * preview). One client component instead of three: each client component a
 * Server Component renders adds a reference listing every script of the page,
 * repeated in the HTML, the RSC payload and each prefetch segment.
 */
export function ToolMount({
  scope,
  toolId,
  toolProps,
  preview,
}: {
  scope: string;
  toolId: string;
  toolProps?: Record<string, string | number | boolean>;
  preview?: ToolPreview;
}) {
  const tool = <ToolRenderer toolId={toolId} toolProps={toolProps} />;
  return <I18nExtend scope={scope}>{preview ? <ToolPreviewProvider value={preview}>{tool}</ToolPreviewProvider> : tool}</I18nExtend>;
}
