"use client";

import { useCallback } from "react";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { errorText } from "./user-error";

export type TranslatedCompute = (v: CalcValues, t: Translate) => CalcResult;

export function bindCompute(compute: TranslatedCompute, t: Translate): (v: CalcValues) => CalcResult {
  return (v) => {
    try {
      return compute(v, t);
    } catch (e) {
      return { error: errorText(e, t) };
    }
  };
}

/** Hands a module-level `compute(values, t)` to CalculatorTool in the page's language. */
export function useCompute(compute: TranslatedCompute) {
  const t = useT();
  return useCallback((v: CalcValues) => bindCompute(compute, t)(v), [compute, t]);
}
