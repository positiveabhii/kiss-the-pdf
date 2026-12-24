/**
 * AI actions for the HTTP tools (cURL converter, request code generator, UTM
 * builder). Each reply is checked with the tool's own parser before it can be
 * applied. Only the typed description (and, for UTM, the campaign fields) is
 * sent: commands and forms that may hold tokens or passwords are not.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { asArray, asEnum, asObject, asString, dataBlock, defineAiAction, optString } from "@/features/tools/ai-kit/core";
import { parseCurl } from "./curl-parse";
import { buildRequest, type AuthMode, type BodyMode, type RequestForm } from "./request-form";
import { newRow } from "./KeyValueRows";
import type { UtmFields } from "./url-core";
import { msg } from "@/i18n/msg";

const formatError = (message: string) => new AiError(message, "format");

// --- cURL -------------------------------------------------------------------

export type CurlSuggestion = { command: string; notes: string };

/** Strips a leading "$ " prompt and code fences the model may add. */
export function cleanCommand(cmd: string): string {
  return cmd
    .trim()
    .replace(/^```[a-z]*\n?|```$/g, "")
    .trim()
    .replace(/^\$\s+/, "");
}

export function parseCurlSuggestion(v: unknown): CurlSuggestion {
  const o = asObject(v);
  const command = cleanCommand(asString(o.command, "a cURL command"));
  if (!/^curl(\.exe)?\s/i.test(command)) throw formatError(msg("The model didn't return a cURL command. Try again, or describe the request in more detail."));
  try {
    parseCurl(command);
  } catch (e) {
    throw formatError(`The suggested command couldn't be parsed (${e instanceof Error ? e.message : "invalid"}). Try again, or describe the request in more detail.`);
  }
  return { command, notes: optString(o.notes) };
}

export const writeCurlAction = (apply: (command: string) => void) =>
  defineAiAction<CurlSuggestion>({
    id: "write-curl",
    label: msg("Write cURL"),
    description: msg("Describe the request; you get a cURL command that is converted to code right here. Your current command isn't sent."),
    input: {
      label: msg("Describe the request"),
      required: true,
      placeholder: msg("POST a JSON order with two items to https://api.example.com/v1/orders using a bearer token"),
      examples: ["GET https://api.github.com/repos/vercel/next.js with JSON accept header", "Upload invoice.pdf as multipart field 'file' to https://example.com/upload"],
    },
    system: [
      "You write a single cURL command for the request the user describes.",
      "Use long, explicit options (-X, -H, --data-raw, -F, -u). Quote with single quotes. One command, line continuations with backslash are fine.",
      "Never invent real credentials: use placeholders such as YOUR_API_TOKEN, USERNAME, PASSWORD.",
      "If the URL isn't given, use https://api.example.com with a sensible path.",
    ].join(" "),
    prompt: (input) => `Request to build:\n${dataBlock("description", input, 4000)}`,
    output: {
      schema: {
        type: "object",
        properties: { command: { type: "string", description: "The cURL command" }, notes: { type: "string", description: "One or two sentences on assumptions made" } },
        required: ["command"],
      },
      parse: parseCurlSuggestion,
    },
    apply: (r) => apply(r.command),
    applyLabel: msg("Use this command"),
  });

// --- Request code generator -------------------------------------------------

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;
const AUTH: AuthMode[] = ["none", "basic", "bearer"];
const BODY: BodyMode[] = ["none", "json", "form", "raw"];

export type RequestSuggestion = Pick<RequestForm, "method" | "url" | "authMode" | "bodyMode" | "json" | "raw" | "rawType"> & {
  query: { key: string; value: string }[];
  headers: { key: string; value: string }[];
  form: { key: string; value: string }[];
  user: string;
  token: string;
  notes: string;
};

const pairs = (v: unknown): { key: string; value: string }[] =>
  v === undefined || v === null
    ? []
    : asArray(v, "a list of name/value pairs")
        .map((p) => {
          const o = asObject(p, "name/value pairs");
          return { key: optString(o.key ?? o.name).trim(), value: optString(o.value) };
        })
        .filter((p) => p.key);

export function parseRequestSuggestion(v: unknown): RequestSuggestion {
  const o = asObject(v);
  const method = asEnum(optString(o.method).toUpperCase(), METHODS, "GET");
  const url = asString(o.url, "the request URL").trim();
  const bodyMode = asEnum(o.bodyMode, BODY, "none");
  let json = typeof o.json === "string" ? o.json : o.json !== undefined && o.json !== null ? JSON.stringify(o.json, null, 2) : "";
  if (bodyMode === "json" && json) {
    try {
      json = JSON.stringify(JSON.parse(json), null, 2);
    } catch {
      throw formatError(msg("The suggested JSON body isn't valid JSON. Try again, or describe the request in more detail."));
    }
  }
  const s: RequestSuggestion = {
    method,
    url,
    query: pairs(o.query),
    headers: pairs(o.headers),
    authMode: asEnum(o.auth, AUTH, "none"),
    user: optString(o.user),
    token: optString(o.token, "YOUR_API_TOKEN") || "YOUR_API_TOKEN",
    bodyMode,
    json,
    form: pairs(o.form),
    raw: optString(o.raw),
    rawType: optString(o.rawType, "text/plain") || "text/plain",
    notes: optString(o.notes),
  };
  const { problems } = buildRequest(toForm(s, emptyForm()));
  const bad = problems.find((p) => /not a valid URL|Enter the request URL/.test(p));
  if (bad) throw formatError(`${bad} Try again, or describe the request in more detail.`);
  return s;
}

export function emptyForm(): RequestForm {
  return {
    method: "GET",
    url: "",
    query: [],
    headers: [],
    authMode: "none",
    user: "",
    password: "",
    token: "",
    bodyMode: "none",
    json: "",
    raw: "",
    rawType: "text/plain",
    form: [],
    multipart: [],
    followRedirects: false,
    insecure: false,
  };
}

/** Puts a suggestion into the form, keeping the user's password and redirect/TLS choices. */
export function toForm(s: RequestSuggestion, prev: RequestForm): RequestForm {
  const rows = (list: { key: string; value: string }[]) => list.map((p) => newRow(p.key, p.value));
  return {
    ...prev,
    method: s.method,
    url: s.url,
    query: rows(s.query),
    headers: rows(s.headers),
    authMode: s.authMode,
    user: s.authMode === "basic" ? s.user || prev.user : prev.user,
    token: s.authMode === "bearer" ? s.token : prev.token,
    bodyMode: s.bodyMode,
    json: s.bodyMode === "json" ? s.json : prev.json,
    form: s.bodyMode === "form" ? rows(s.form) : prev.form,
    raw: s.bodyMode === "raw" ? s.raw : prev.raw,
    rawType: s.bodyMode === "raw" ? s.rawType : prev.rawType,
  };
}

export const buildRequestAction = (apply: (s: RequestSuggestion) => void) =>
  defineAiAction<RequestSuggestion>({
    id: "build-request",
    label: msg("Build request"),
    description: msg("Describe the call; the method, URL, query, headers, auth and body are filled in for you. Your current form (and any token in it) isn't sent."),
    input: {
      label: msg("Describe the request"),
      required: true,
      placeholder: msg("Create a Stripe customer with email and name, form-encoded, bearer auth"),
      examples: ["List open GitHub issues for vercel/next.js, 50 per page", "Send a Slack webhook message with JSON text"],
    },
    system: [
      "You turn a description of an HTTP API call into a structured request.",
      "Use the real public endpoint when the user names a well-known API and you are confident of it; otherwise use https://api.example.com.",
      "Put query parameters in `query`, not in the URL. Never invent real credentials: use placeholders like YOUR_API_TOKEN. `password` is never returned.",
      "bodyMode is one of none, json, form, raw. For json, `json` is the body as a JSON string.",
    ].join(" "),
    prompt: (input) => `Request to build:\n${dataBlock("description", input, 4000)}`,
    output: {
      schema: {
        type: "object",
        properties: {
          method: { type: "string", enum: [...METHODS] },
          url: { type: "string" },
          query: { type: "array", items: { type: "object", properties: { key: { type: "string" }, value: { type: "string" } } } },
          headers: { type: "array", items: { type: "object", properties: { key: { type: "string" }, value: { type: "string" } } } },
          auth: { type: "string", enum: AUTH },
          user: { type: "string" },
          token: { type: "string" },
          bodyMode: { type: "string", enum: BODY },
          json: { type: "string" },
          form: { type: "array", items: { type: "object", properties: { key: { type: "string" }, value: { type: "string" } } } },
          raw: { type: "string" },
          rawType: { type: "string" },
          notes: { type: "string" },
        },
        required: ["method", "url"],
      },
      parse: parseRequestSuggestion,
    },
    apply,
    applyLabel: msg("Fill the form"),
  });

// --- UTM --------------------------------------------------------------------

export type UtmSuggestion = { source: string; medium: string; campaign: string; content: string; term: string; rationale: string };

/** GA4's default channel media; others work but land in "Unassigned". */
export const GA4_MEDIUMS = ["cpc", "ppc", "paid", "paid_social", "social", "email", "affiliate", "referral", "display", "banner", "organic", "video", "sms", "push", "audio", "print", "qr"];

export function parseUtmSuggestion(v: unknown): UtmSuggestion {
  const o = asObject(v);
  const clean = (s: unknown) => optString(s).trim().toLowerCase().replace(/\s+/g, "_");
  const s = { source: clean(o.source), medium: clean(o.medium), campaign: clean(o.campaign), content: clean(o.content), term: optString(o.term).trim(), rationale: optString(o.rationale) };
  if (!s.source) throw formatError(msg("The suggestion had no utm_source. Try again, or describe the request in more detail."));
  return s;
}

export const utmNamesAction = (current: { url: string; fields: UtmFields }, apply: (s: UtmSuggestion) => void) =>
  defineAiAction<UtmSuggestion>({
    id: "utm-names",
    label: msg("Suggest names"),
    description: msg("Describe the campaign; you get consistent lowercase source, medium and campaign values. The page URL and current fields are sent for context."),
    input: {
      label: msg("Describe the campaign"),
      required: true,
      placeholder: msg("Diwali sale email to existing customers, two buttons: hero banner and footer link"),
      examples: ["Instagram paid story ads for the spring collection", "QR code on a printed flyer for our Pune store opening"],
    },
    system: [
      "You name UTM parameters for Google Analytics 4. Use lowercase, underscores instead of spaces, no dates unless asked, and short stable names.",
      `Prefer a utm_medium from GA4's default channel groups (${GA4_MEDIUMS.join(", ")}) so traffic is classified correctly.`,
      "utm_content distinguishes links or creatives in one message; utm_term is only for paid search keywords. Leave unused fields empty.",
    ].join(" "),
    prompt: (input) =>
      [
        `Campaign: ${dataBlock("description", input, 4000)}`,
        `Landing page: ${dataBlock("url", current.url || "(none)", 2000)}`,
        `Current values: ${dataBlock("fields", JSON.stringify({ source: current.fields.source, medium: current.fields.medium, campaign: current.fields.campaign, content: current.fields.content, term: current.fields.term }), 2000)}`,
      ].join("\n"),
    output: {
      schema: {
        type: "object",
        properties: {
          source: { type: "string" },
          medium: { type: "string" },
          campaign: { type: "string" },
          content: { type: "string" },
          term: { type: "string" },
          rationale: { type: "string", description: "One sentence on the naming choices" },
        },
        required: ["source", "medium", "campaign"],
      },
      parse: parseUtmSuggestion,
    },
    apply,
    applyLabel: msg("Fill the fields"),
  });
