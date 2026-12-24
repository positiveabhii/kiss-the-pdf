/**
 * AI interpretation for the statistics tools. Only the computed results are
 * sent (plus the numbers themselves when the list is short), never more.
 */

import { AiInputError, dataBlock, defineAiAction, type AiAction } from "../../ai-kit/core";
import { msg } from "@/i18n/msg";
import type { Summary } from "./stats-core";

const f = (x: number) => (Number.isFinite(x) ? String(+x.toFixed(6)) : "n/a");

/** Small lists are sent in full; long ones only as their summary. */
export const RAW_LIMIT = 60;

export function summaryText(s: Summary): string {
  return [
    `n = ${s.n}, sum = ${f(s.sum)}`,
    `mean = ${f(s.mean)}, median = ${f(s.median)}, mode = ${s.modes.length ? s.modes.slice(0, 5).map(f).join(", ") : "none"}`,
    `min = ${f(s.min)}, max = ${f(s.max)}, range = ${f(s.range)}`,
    `sample sd = ${f(s.sdSample)}, population sd = ${f(s.sdPopulation)}, standard error = ${f(s.standardError)}, coefficient of variation = ${Number.isFinite(s.cv) ? `${f(s.cv * 100)}%` : "n/a"}`,
    `Q1 = ${f(s.q1)}, Q3 = ${f(s.q3)}, IQR = ${f(s.iqr)}, outlier fences = ${f(s.lowerFence)} to ${f(s.upperFence)}, outliers = ${s.outliers.length ? s.outliers.slice(0, 10).map(f).join(", ") : "none"}`,
    `skewness = ${f(s.skewness)}, excess kurtosis = ${f(s.kurtosis)}, geometric mean = ${f(s.geometricMean)}`,
  ].join("\n");
}

const INTERPRET_SYSTEM =
  "You explain descriptive statistics in plain English for someone who isn't a statistician. Use the numbers given (don't recompute them differently). Cover: the typical value, how spread out the data is, the shape (skew, outliers) and one or two practical cautions (sample size, which measure to report). If the user said what the numbers are, use that context and units. Keep it under 200 words, as short paragraphs or a list.";

export function interpretStatsAction(summary: Summary | null, values: number[]): AiAction<string> {
  return defineAiAction({
    id: "interpret",
    label: msg("Interpret the results"),
    description: values.length <= RAW_LIMIT ? msg("Sends the computed statistics and your numbers and explains them in plain words.") : msg("Sends the computed statistics (not your numbers) and explains them in plain words."),
    input: { label: msg("What are these numbers?"), placeholder: msg("e.g. exam scores out of 100 for one class"), examples: ["Delivery times in days", "Monthly sales in thousands of rupees"] },
    system: INTERPRET_SYSTEM,
    prompt: (context) => {
      if (!summary) throw new AiInputError(msg("Enter some numbers first"));
      return [
        context ? `The numbers are: ${context}` : "",
        dataBlock("Statistics", summaryText(summary)),
        values.length <= RAW_LIMIT ? dataBlock("Values", values.join(", ")) : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    },
  });
}

export function interpretSdAction(r: { n: number; mean: number; sd: number; variance: number; kind: "sample" | "population"; min: number; max: number } | null, values: number[]): AiAction<string> {
  return defineAiAction({
    id: "interpret-sd",
    label: msg("Interpret the spread"),
    description: values.length <= RAW_LIMIT ? msg("Sends the mean, standard deviation and variance and your numbers and explains what the spread means.") : msg("Sends the mean, standard deviation and variance and explains what the spread means."),
    input: { label: msg("What are these numbers?"), placeholder: msg("e.g. heights of plants in cm") },
    system: `${INTERPRET_SYSTEM} Explain what this standard deviation means relative to the mean (roughly how far a typical value sits from it), and whether sample or population was the right choice.`,
    prompt: (context) => {
      if (!r || !Number.isFinite(r.sd)) throw new AiInputError(msg("Enter at least two numbers first"));
      const text = `n = ${r.n} (${r.kind}), mean = ${f(r.mean)}, standard deviation = ${f(r.sd)}, variance = ${f(r.variance)}, min = ${f(r.min)}, max = ${f(r.max)}, coefficient of variation = ${r.mean ? `${f((r.sd / Math.abs(r.mean)) * 100)}%` : "n/a"}`;
      return [context ? `The numbers are: ${context}` : "", dataBlock("Results", text), values.length <= RAW_LIMIT ? dataBlock("Values", values.join(", ")) : ""].filter(Boolean).join("\n\n");
    },
  });
}
