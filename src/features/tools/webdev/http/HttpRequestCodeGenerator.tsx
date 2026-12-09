"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { KeyValueRows, newRow } from "./KeyValueRows";
import { generate, TARGETS, type Target } from "./request-codegen";
import { buildRequest, type AuthMode, type BodyMode, type RequestForm } from "./request-form";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { buildRequestAction, toForm, type RequestSuggestion } from "./http-ai";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { TemplateDrawer } from "../git/TemplateDrawer";
import { applyRequestTemplate, REQUEST_TEMPLATES, type RequestTemplate } from "./request-templates";

const METHOD_TONE: Record<string, string> = { GET: "bg-mint", POST: "bg-sky", PUT: "bg-butter", PATCH: "bg-peach", DELETE: "bg-coral text-white", HEAD: "bg-lilac" };

/** Thumbnail: method badge, path, and the headers or body that make the template. */
function RequestThumb({ t }: { t: RequestTemplate }) {
  let path = t.url;
  try {
    path = new URL(t.url).pathname;
  } catch {
    // show the URL as written
  }
  const chips = [
    ...(t.auth?.mode === "bearer" ? ["Bearer"] : t.auth?.mode === "basic" ? ["Basic"] : []),
    ...(t.headers ?? []).filter(([k]) => k !== "Accept" || t.headers!.length === 1).map(([k]) => k),
    ...(t.body && t.body.mode !== "none" ? [{ json: "JSON", form: "Form", multipart: "Multipart", raw: "Raw", none: "" }[t.body.mode]] : []),
    ...(t.query?.length ? [`?${t.query.length} params`] : []),
  ].slice(0, 3);
  return (
    <div className="flex h-full flex-col gap-1 bg-white p-2">
      <div className="flex min-w-0 items-center gap-1">
        <span className={cn("shrink-0 rounded border border-ink px-1 font-mono text-[9px] font-bold text-ink", METHOD_TONE[t.method] ?? "bg-cream")}>{t.method}</span>
        <span className="truncate font-mono text-[9.5px] text-ink-soft">{path}</span>
      </div>
      <div className="mt-auto flex flex-wrap gap-0.5">
        {chips.map((c) => (
          <span key={c} className="max-w-full truncate rounded bg-cream px-1 font-mono text-[8.5px] font-bold text-ink-soft">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].map((m) => ({ value: m, label: m }));
const RAW_TYPES = ["text/plain", "application/xml", "text/csv", "text/html", "application/javascript", "application/octet-stream"].map((t) => ({ value: t, label: t }));
const OUTPUTS: Target[] = ["curl", "fetch", "axios", "httpie", "python", "node", "go", "php"];

const sectionTitle = "font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft";

/**
 * Request form → code. Builds a normalised request and renders it as cURL,
 * fetch, Axios, HTTPie, Python, Node, Go or PHP. It never sends the request.
 */
export default function HttpRequestCodeGenerator({ target = "curl" }: { target?: string }) {
  const [tab, setTab] = useState<Target>((OUTPUTS.includes(target as Target) ? target : "curl") as Target);
  const [f, setF] = useState<RequestForm>(() => ({
    method: "POST",
    url: "https://api.example.com/v1/users",
    query: [newRow("notify", "true")],
    headers: [newRow("Accept", "application/json")],
    authMode: "bearer",
    user: "",
    password: "",
    token: "YOUR_API_TOKEN",
    bodyMode: "json",
    json: '{\n  "name": "Ann Lee",\n  "email": "ann@example.com",\n  "roles": ["editor"]\n}',
    raw: "",
    rawType: "text/plain",
    form: [newRow("name", "Ann Lee")],
    multipart: [newRow("title", "Invoice"), newRow("file", "invoice.pdf", { file: true })],
    followRedirects: false,
    insecure: false,
  }));
  const set = <K extends keyof RequestForm>(k: K, v: RequestForm[K]) => setF((s) => ({ ...s, [k]: v }));
  const [templateId, setTemplateId] = useState<string>();
  const template = REQUEST_TEMPLATES.find((t) => t.id === templateId);

  const { request, problems } = useMemo(() => buildRequest(f), [f]);
  const code = useMemo(() => generate(request, tab), [request, tab]);
  const meta = TARGETS.find((t) => t.value === tab)!;
  const aiActions = useMemo(
    () => [
      {
        ...buildRequestAction((s) => setF((prev) => toForm(s, prev))),
        render: (s: RequestSuggestion) => (
          <div className="space-y-1.5 text-[12.5px] text-ink">
            <p className="break-all font-mono font-bold">
              {s.method} {s.url}
            </p>
            {s.query.length > 0 && <p className="text-ink-soft">Query: {s.query.map((q) => `${q.key}=${q.value}`).join(", ")}</p>}
            {s.headers.length > 0 && <p className="text-ink-soft">Headers: {s.headers.map((h) => h.key).join(", ")}</p>}
            <p className="text-ink-soft">
              Auth: {s.authMode} · Body: {s.bodyMode}
            </p>
            {s.bodyMode === "json" && s.json && <pre className="kp-scroll max-h-40 overflow-auto rounded-md bg-cream p-2 font-mono text-[11.5px]">{s.json}</pre>}
            {s.notes && <p className="text-ink-soft">{s.notes}</p>}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel title="Request" actions={<AiAssist actions={aiActions} title="Build a request with AI" />} bodyClassName="kp-scroll space-y-4 overflow-auto lg:max-h-[calc(100dvh-230px)]">
        <TemplateDrawer label="Request templates" count={REQUEST_TEMPLATES.length} current={template?.name}>
          <TemplateGallery
            templates={REQUEST_TEMPLATES}
            selectedId={templateId}
            onSelect={(t) => {
              setTemplateId(t.id);
              setF((cur) => applyRequestTemplate(t, cur, newRow));
            }}
            renderPreview={(t) => <RequestThumb t={t} />}
            title="API shapes"
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName="h-[58px]"
          />
          <p className="mt-2 text-[11px] text-ink-muted">Your own API host and a real token you typed are kept when you switch templates.</p>
        </TemplateDrawer>
        <div className="flex flex-wrap items-end gap-2">
          <div className="w-[120px] shrink-0">
            <Field label="Method" htmlFor="req-method">
              <Select id="req-method" value={f.method} onChange={(v) => set("method", v)} options={METHODS} />
            </Field>
          </div>
          <div className="min-w-[200px] flex-1">
            <Field label="URL" htmlFor="req-url">
              <TextInput id="req-url" value={f.url} onChange={(e) => set("url", e.target.value)} placeholder="https://api.example.com/path" spellCheck={false} className="font-mono" />
            </Field>
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className={sectionTitle}>Query parameters</h3>
          <KeyValueRows idPrefix="req-q" rows={f.query} onChange={(v) => set("query", v)} addLabel="Add parameter" />
        </div>

        <div className="space-y-1.5">
          <h3 className={sectionTitle}>Headers</h3>
          <KeyValueRows idPrefix="req-h" rows={f.headers} onChange={(v) => set("headers", v)} keyLabel="Header" addLabel="Add header" keyPlaceholder="Header-Name" />
        </div>

        <div className="space-y-2">
          <SegmentedControl<AuthMode>
            label="Authorization"
            size="sm"
            value={f.authMode}
            onChange={(v) => set("authMode", v)}
            options={[
              { value: "none", label: "None" },
              { value: "basic", label: "Basic" },
              { value: "bearer", label: "Bearer token" },
            ]}
          />
          {f.authMode === "basic" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Username" htmlFor="req-user">
                <TextInput id="req-user" value={f.user} onChange={(e) => set("user", e.target.value)} autoComplete="off" />
              </Field>
              <Field label="Password" htmlFor="req-pass">
                <TextInput id="req-pass" value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete="off" />
              </Field>
            </div>
          )}
          {f.authMode === "bearer" && (
            <Field label="Token" htmlFor="req-token">
              <TextInput id="req-token" value={f.token} onChange={(e) => set("token", e.target.value)} autoComplete="off" className="font-mono" />
            </Field>
          )}
        </div>

        <div className="space-y-2">
          <SegmentedControl<BodyMode>
            label="Body"
            size="sm"
            value={f.bodyMode}
            onChange={(v) => set("bodyMode", v)}
            options={[
              { value: "none", label: "None" },
              { value: "json", label: "JSON" },
              { value: "form", label: "Form URL-encoded" },
              { value: "multipart", label: "Multipart" },
              { value: "raw", label: "Raw text" },
            ]}
          />
          {f.bodyMode === "json" && (
            <textarea
              value={f.json}
              onChange={(e) => set("json", e.target.value)}
              aria-label="JSON body"
              spellCheck={false}
              rows={6}
              className="kp-scroll w-full rounded-lg border-2 border-ink bg-white p-2 font-mono text-[12.5px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
          )}
          {f.bodyMode === "form" && <KeyValueRows idPrefix="req-f" rows={f.form} onChange={(v) => set("form", v)} keyLabel="Field" addLabel="Add field" />}
          {f.bodyMode === "multipart" && <KeyValueRows idPrefix="req-m" rows={f.multipart} onChange={(v) => set("multipart", v)} keyLabel="Field" addLabel="Add field" fileToggle />}
          {f.bodyMode === "raw" && (
            <>
              <Field label="Content-Type" htmlFor="req-rawtype">
                <Select id="req-rawtype" value={f.rawType} onChange={(v) => set("rawType", v)} options={RAW_TYPES} />
              </Field>
              <textarea
                value={f.raw}
                onChange={(e) => set("raw", e.target.value)}
                aria-label="Raw body"
                spellCheck={false}
                rows={5}
                className="kp-scroll w-full rounded-lg border-2 border-ink bg-white p-2 font-mono text-[12.5px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Checkbox id="req-follow" label="Follow redirects" checked={f.followRedirects} onChange={(v) => set("followRedirects", v)} />
          <Checkbox id="req-insecure" label="Skip TLS verification (testing only)" checked={f.insecure} onChange={(v) => set("insecure", v)} />
        </div>
      </Panel>

      <div className="min-w-0 space-y-3">
        <Panel
          title={
            <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
              {OUTPUTS.map((t) => (
                <Chip key={t} active={t === tab} onClick={() => setTab(t)}>
                  {TARGETS.find((x) => x.value === t)!.label}
                </Chip>
              ))}
            </span>
          }
          bodyClassName="p-0"
          actions={
            <>
              <DownloadButton data={code} fileName={meta.file} />
              <CopyButton text={code} />
            </>
          }
        >
          <pre className="kp-scroll h-[clamp(240px,calc(100dvh-330px),640px)] overflow-auto whitespace-pre bg-white p-3 font-mono text-[12.5px] leading-relaxed text-ink" aria-label={`${meta.label} code`}>
            {code}
          </pre>
        </Panel>
        {problems.map((p) => (
          <Notice key={p} tone="warning">
            {p}
          </Notice>
        ))}
        <p className="text-[11px] text-ink-muted">The code is generated in your browser. This page never sends the request: run the code in your terminal or app.</p>
      </div>
    </div>
  );
}
