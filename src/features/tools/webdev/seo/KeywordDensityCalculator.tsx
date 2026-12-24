"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, NumberInput, SecondaryButton, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DataTable, Panel, StatGrid } from "@/features/tools/kit/ui";
import { analyzeKeywordDensity } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE_TEXT = `Free online PDF tools make it simple to compress PDF, merge PDF files, and split PDF pages without uploading documents.
When you compress PDF documents locally in the browser, files remain private and PDF compression finishes in seconds.
Fast PDF tools also convert PDF to JPG, edit PDF metadata, and optimize PDF size for email or portal uploads.`;

export default function KeywordDensityCalculator() {
  const t = useT();
  const [text, setText] = useState(SAMPLE_TEXT);
  const [targetKeyword, setTargetKeyword] = useState("compress pdf");
  const [stripHtml, setStripHtml] = useState(true);
  const [ignoreStopwords, setIgnoreStopwords] = useState(true);
  const [minWordLen, setMinWordLen] = useState(2);
  const [ngram, setNgram] = useState<"1" | "2" | "3">("1");

  const stats = useMemo(
    () => analyzeKeywordDensity(text, { stripHtml, ignoreStopwords, minWordLen, targetKeyword }),
    [text, stripHtml, ignoreStopwords, minWordLen, targetKeyword]
  );

  const activeRows = ngram === "1" ? stats.unigrams : ngram === "2" ? stats.bigrams : stats.trigrams;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Panel
        title={msg("Article text or HTML")}
        actions={
          <div className="flex gap-2">
            <SecondaryButton onClick={() => setText(SAMPLE_TEXT)}>{t("Sample")}</SecondaryButton>
            <SecondaryButton onClick={() => setText("")}>{t("Clear")}</SecondaryButton>
          </div>
        }
      >
        <div className="space-y-3">
          <TextArea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("Paste article copy or HTML markup...")}
            className="kp-scroll"
          />
          <Field label={msg("Target keyword or phrase (optional)")} htmlFor="kd-target">
            <TextInput
              id="kd-target"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder={t("e.g. compress pdf")}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Checkbox label={msg("Strip HTML tags")} checked={stripHtml} onChange={setStripHtml} />
            <Checkbox label={msg("Ignore stop words")} checked={ignoreStopwords} onChange={setIgnoreStopwords} />
            <label className="flex items-center gap-2 text-xs font-bold text-ink">
              {t("Min length")}
              <NumberInput min={1} max={10} value={minWordLen} onChange={(val) => setMinWordLen(Math.max(1, Math.round(val) || 1))} />
            </label>
          </div>
        </div>
      </Panel>

      <div className="space-y-3">
        <StatGrid
          columns={stats.targetStats ? 4 : 3}
          items={[
            { label: msg("Total words"), value: stats.totalWords.toLocaleString("en-US") },
            { label: msg("Counted words"), value: stats.filteredWords.toLocaleString("en-US") },
            { label: msg("Unique terms"), value: stats.uniqueWords.toLocaleString("en-US") },
            ...(stats.targetStats
              ? [
                  {
                    label: `"${stats.targetStats.term}"`,
                    value: `${stats.targetStats.densityPct.toFixed(2)}%`,
                    hint: t("{count} matches", { count: stats.targetStats.count }),
                  },
                ]
              : []),
          ]}
        />

        <Panel
          title={msg("Top keywords by frequency")}
          actions={
            <SegmentedControl
              size="sm"
              value={ngram}
              onChange={setNgram}
              options={[
                { value: "1", label: msg("1-word") },
                { value: "2", label: msg("2-word") },
                { value: "3", label: msg("3-word") },
              ]}
            />
          }
        >
          <DataTable
            columns={[msg("Keyword"), msg("Count"), msg("Density")]}
            rows={activeRows.map((r) => [r.term, r.count, `${r.densityPct.toFixed(2)}%`])}
            csvName={`keyword-density-${ngram}gram.csv`}
          />
        </Panel>
      </div>
    </div>
  );
}
