"use client";

import { useEffect, useMemo, useState } from "react";
import { Checkbox, Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, downloadFile, Panel } from "@/features/tools/kit/ui";
import { buildUtmUrl, type UtmFields, type UtmOptions } from "./url-core";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { utmNamesAction, type UtmSuggestion } from "./http-ai";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { rich } from "@/i18n/rich";
import { TemplateDrawer } from "../git/TemplateDrawer";
import { applyUtmTemplate, UTM_TEMPLATES, type UtmTemplate } from "./utm-templates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const GROUP_TONE: Record<UtmTemplate["group"], string> = {
  Email: "bg-sky",
  "Paid search": "bg-butter",
  "Paid social": "bg-peach",
  "Organic social": "bg-mint",
  Messaging: "bg-lime",
  "Video & audio": "bg-lilac",
  Offline: "bg-sand",
  Partners: "bg-pink",
};

/** Thumbnail: source / medium as the analytics report shows them, plus the tag string. */
function UtmThumb({ template }: { template: UtmTemplate }) {
  return (
    <div className="flex h-full flex-col justify-center gap-1 bg-white px-2">
      <div className="flex min-w-0 items-center gap-1">
        <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full border border-ink", GROUP_TONE[template.group])} aria-hidden="true" />
        <span className="truncate font-mono text-[10.5px] font-bold text-ink">
          {template.fields.source} / {template.fields.medium}
        </span>
      </div>
      <p className="truncate font-mono text-[9px] text-ink-muted">
        ?utm_campaign={template.fields.campaign}
        {template.fields.content ? `&utm_content=${template.fields.content}` : template.fields.term ? `&utm_term=${template.fields.term.replace(/ /g, "_")}` : ""}
      </p>
    </div>
  );
}

const FIELD_META: { key: keyof UtmFields; label: string; hint: string; placeholder: string }[] = [
  { key: "source", label: msg("utm_source (required)"), hint: msg("Where the traffic comes from."), placeholder: "google, newsletter, facebook" },
  { key: "medium", label: "utm_medium", hint: msg("The channel type."), placeholder: "cpc, email, social" },
  { key: "campaign", label: "utm_campaign", hint: msg("The promotion or campaign name."), placeholder: "spring_sale" },
  { key: "id", label: "utm_id", hint: msg("Campaign ID (used by GA4 imports)."), placeholder: "abc.123" },
  { key: "term", label: "utm_term", hint: msg("Paid search keyword."), placeholder: "running shoes" },
  { key: "content", label: "utm_content", hint: msg("Tells apart ads or links in one message."), placeholder: "header_button" },
];

/** Decodes a base64 data: URL into bytes (no fetch needed). */
function dataUrlBytes(dataUrl: string): Uint8Array {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Campaign URL builder with presets, bulk mode and a QR code of the result. */
export default function UtmBuilder() {
  const t = useT();
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [url, setUrl] = useState("https://www.example.com/spring-sale");
  const [bulkUrls, setBulkUrls] = useState("https://www.example.com/spring-sale\nhttps://www.example.com/new-arrivals");
  const [bulkSources, setBulkSources] = useState("newsletter, facebook, instagram");
  const [f, setF] = useState<UtmFields>({ source: "newsletter", medium: "email", campaign: "spring_sale", term: "", content: "", id: "" });
  const [o, setO] = useState<UtmOptions>({ lowercase: true, spaces: "underscore" });
  const [qr, setQr] = useState<{ png: string; svg: string; for: string } | null>(null);
  const [templateId, setTemplateId] = useState<string>();
  const [campaignTouched, setCampaignTouched] = useState(false);
  const template = UTM_TEMPLATES.find((tpl) => tpl.id === templateId);
  const set = (k: keyof UtmFields, v: string) => {
    if (k === "campaign") setCampaignTouched(true);
    setF((s) => ({ ...s, [k]: v }));
  };

  const single = useMemo(() => buildUtmUrl(url, f, o, t), [url, f, o, t]);

  const bulk = useMemo(() => {
    if (mode !== "bulk") return [];
    const bases = bulkUrls.split("\n").map((s) => s.trim()).filter(Boolean);
    const sources = bulkSources.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const srcs = sources.length ? sources : [f.source];
    return bases.flatMap((b) => srcs.map((s) => ({ base: b, source: s, ...buildUtmUrl(b, { ...f, source: s }, o, t) })));
  }, [mode, bulkUrls, bulkSources, f, o, t]);

  const qrText = mode === "single" && single.url && !single.error ? single.url : "";
  useEffect(() => {
    if (!qrText) return;
    let cancelled = false;
    void import("qrcode").then(async (QR) => {
      const png = await QR.toDataURL(qrText, { margin: 2, width: 480, errorCorrectionLevel: "M" });
      const svg = await QR.toString(qrText, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
      if (!cancelled) setQr({ png, svg, for: qrText });
    });
    return () => {
      cancelled = true;
    };
  }, [qrText]);

  const bulkErrors = bulk.filter((r) => r.error && !r.url);
  const aiActions = [
    {
      ...utmNamesAction({ url: mode === "single" ? url : bulkUrls.split("\n")[0] ?? "", fields: f }, (s) =>
        setF((cur) => ({ ...cur, source: s.source, medium: s.medium, campaign: s.campaign, content: s.content, term: s.term }))
      ),
      render: (s: UtmSuggestion) => (
        <div className="space-y-2 text-[12.5px] text-ink">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono">
            {(["source", "medium", "campaign", "content", "term"] as const).map((k) =>
              s[k] ? (
                <div key={k} className="contents">
                  <dt className="text-ink-muted">utm_{k}</dt>
                  <dd className="break-all font-bold">{s[k]}</dd>
                </div>
              ) : null
            )}
          </dl>
          {s.rationale && <p className="text-ink-soft">{s.rationale}</p>}
        </div>
      ),
    },
  ];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <Panel title={msg("Campaign")} actions={<AiAssist actions={aiActions} title={msg("Name your campaign")} />} bodyClassName="kp-scroll space-y-3 overflow-auto lg:max-h-[calc(100dvh-230px)]">
        <SegmentedControl
          size="sm"
          label={msg("Mode")}
          value={mode}
          onChange={setMode}
          options={[
            { value: "single", label: msg("Single link") },
            { value: "bulk", label: msg("Bulk") },
          ]}
        />
        {mode === "single" ? (
          <Field label={msg("Website URL")} htmlFor="utm-url">
            <TextInput id="utm-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.example.com/landing-page" spellCheck={false} className="font-mono" />
          </Field>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Website URLs (one per line)")} htmlFor="utm-bulk-urls">
              <TextArea id="utm-bulk-urls" value={bulkUrls} onChange={(e) => setBulkUrls(e.target.value)} spellCheck={false} rows={4} className="font-mono text-[12.5px]" />
            </Field>
            <Field label={msg("Sources (comma or line)")} htmlFor="utm-bulk-src" hint={msg("Empty: use utm_source below.")}>
              <TextArea id="utm-bulk-src" value={bulkSources} onChange={(e) => setBulkSources(e.target.value)} spellCheck={false} rows={4} className="font-mono text-[12.5px]" />
            </Field>
          </div>
        )}

        <TemplateDrawer label={msg("Channel templates")} count={UTM_TEMPLATES.length} current={template?.name}>
          <TemplateGallery
            templates={UTM_TEMPLATES}
            selectedId={templateId}
            onSelect={(tpl) => {
              setTemplateId(tpl.id);
              setF((cur) => applyUtmTemplate(tpl, cur, campaignTouched));
            }}
            renderPreview={(tpl) => <UtmThumb template={tpl} />}
            title={msg("Channels")}
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName="h-[48px]"
          />
          <p className="mt-2 text-[11px] text-ink-muted">{t("Sets source, medium and an example content or term. Your page URL, and a campaign name you typed, stay as they are.")}</p>
        </TemplateDrawer>

        <div className="grid gap-3 sm:grid-cols-2">
          {FIELD_META.map((m) => (
            <Field key={m.key} label={m.label} htmlFor={`utm-${m.key}`} hint={m.hint}>
              <TextInput id={`utm-${m.key}`} value={f[m.key]} onChange={(e) => set(m.key, e.target.value)} placeholder={m.placeholder} spellCheck={false} />
            </Field>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <Checkbox id="utm-lower" label={msg("Lowercase values")} checked={o.lowercase} onChange={(v) => setO((s) => ({ ...s, lowercase: v }))} />
          <div className="w-[180px]">
            <Field label={msg("Spaces become")} htmlFor="utm-spaces">
              <Select<UtmOptions["spaces"]>
                id="utm-spaces"
                value={o.spaces}
                onChange={(v) => setO((s) => ({ ...s, spaces: v }))}
                options={[
                  { value: "underscore", label: msg("Underscore _") },
                  { value: "dash", label: msg("Dash -") },
                  { value: "plus", label: msg("Plus +") },
                  { value: "keep", label: msg("%20 (keep spaces)") },
                ]}
              />
            </Field>
          </div>
        </div>
      </Panel>

      <div className="min-w-0 space-y-3">
        {mode === "single" ? (
          <>
            <Panel title={msg("Campaign URL")} actions={<CopyButton text={single.url} />}>
              <p className="break-all font-mono text-[13px] text-ink" aria-live="polite">
                {single.url || <span className="text-ink-muted">{t("Enter a website URL.")}</span>}
              </p>
            </Panel>
            {single.error && <Notice tone={single.url ? "warning" : "error"}>{single.error}</Notice>}
            {qrText && qr && qr.for === qrText && (
              <Panel
                title={msg("QR code")}
                actions={
                  <>
                    <button type="button" onClick={() => downloadFile(qr.svg, "campaign-qr.svg", "image/svg+xml")} className="rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm">
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadFile(dataUrlBytes(qr.png), "campaign-qr.png", "image/png")}
                      className="rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm"
                    >
                      PNG
                    </button>
                  </>
                }
              >
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a generated data: URL */}
                  <img src={qr.png} alt={t("QR code for {url}", { url: qrText })} width={180} height={180} className="h-[180px] w-[180px] rounded-lg border-2 border-ink bg-white" />
                  <p className="text-[12px] text-ink-soft">
                    {rich(t("Scanning opens the tagged URL, so visits show up under <b>{source}</b> / <b>{medium}</b> in analytics. For print, test the code at its final size and keep the URL short: long links make denser codes.", { source: f.source || t("your source"), medium: f.medium || t("your medium") }), { b: (c) => <b>{c}</b> })}
                  </p>
                </div>
              </Panel>
            )}
          </>
        ) : (
          <>
            <DataTable
              caption={t("{count} campaign URLs", { count: bulk.length })}
              columns={[msg("Page"), msg("Source"), msg("Campaign URL")]}
              rows={bulk.map((r) => [r.base, r.source, r.url || r.error || ""])}
              csvName="utm-links.csv"
              maxHeight="calc(100dvh - 320px)"
            />
            <div className="flex gap-2">
              <CopyButton text={bulk.filter((r) => r.url).map((r) => r.url).join("\n")} label={msg("Copy all URLs")} />
            </div>
            {bulkErrors.length > 0 && <Notice tone="error">{t("{count} line(s) are not valid http(s) URLs: {list}", { count: bulkErrors.length, list: bulkErrors.map((r) => r.base).join(", ") })}</Notice>}
          </>
        )}
      </div>
    </div>
  );
}
