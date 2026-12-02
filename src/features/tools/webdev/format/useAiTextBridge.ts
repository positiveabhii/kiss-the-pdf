"use client";

import { useCallback, useRef, useState } from "react";
import type { TransformResult } from "@/features/tools/kit/TextTransformTool";

/**
 * Lets AI assist read and replace the input of a `TextTransformTool` without
 * changing the kit: the current input is read from the input textarea inside
 * `containerRef`, the formatter's last error is captured by wrapping
 * `transform`, and a replacement remounts the tool with it as `initialInput`
 * (its options live in the parent, so they are kept).
 */
export function useAiTextBridge() {
  const containerRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<string | null>(null);
  const [seed, setSeed] = useState({ key: 0, text: "" });

  const getText = useCallback(() => containerRef.current?.querySelector<HTMLTextAreaElement>("textarea:not([readonly])")?.value ?? "", []);
  const getError = useCallback(() => errorRef.current, []);
  const replaceInput = useCallback((text: string) => setSeed((s) => ({ key: s.key + 1, text })), []);

  /** Wrap the tool's transform so its error for the current input is known. */
  const track = useCallback(
    (transform: (input: string) => TransformResult | Promise<TransformResult>) => async (input: string) => {
      try {
        const r = await transform(input);
        errorRef.current = null;
        return r;
      } catch (e) {
        errorRef.current = e instanceof Error ? e.message : String(e);
        throw e;
      }
    },
    []
  );

  return { containerRef, getText, getError, replaceInput, track, toolKey: seed.key, initialInput: seed.text };
}
