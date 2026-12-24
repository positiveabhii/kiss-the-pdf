import { appendQuery, encodeComponent, emptyRequest, type HttpRequest } from "./request-model";
import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);

export type Row = { id: number; key: string; value: string; enabled?: boolean; file?: boolean };

export type BodyMode = "none" | "json" | "form" | "raw" | "multipart";
export type AuthMode = "none" | "basic" | "bearer";

export type RequestForm = {
  method: string;
  url: string;
  query: Row[];
  headers: Row[];
  authMode: AuthMode;
  user: string;
  password: string;
  token: string;
  bodyMode: BodyMode;
  json: string;
  raw: string;
  rawType: string;
  form: Row[];
  multipart: Row[];
  followRedirects: boolean;
  insecure: boolean;
};

const active = (r: Row) => r.enabled !== false && r.key.trim() !== "";

/**
 * Turns the request form into the normalised model. Returns problems the user
 * should fix (invalid URL, invalid JSON) next to the request, which is still
 * built so the code stays visible while typing.
 */
export function buildRequest(f: RequestForm, t: Translate = en): { request: HttpRequest; problems: string[] } {
  const problems: string[] = [];
  let url = f.url.trim();
  if (!url) problems.push(t("Enter the request URL."));
  else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) {
    url = `https://${url}`;
    problems.push(t("The URL has no scheme, so https:// is assumed."));
  }
  if (url) {
    try {
      new URL(url);
    } catch {
      problems.push(t("\"{url}\" is not a valid URL.", { url: f.url }));
    }
  }
  const qs = f.query.filter(active).map((r) => `${encodeComponent(r.key.trim())}=${encodeComponent(r.value)}`).join("&");
  url = appendQuery(url || "https://api.example.com", qs);

  const req = emptyRequest(url);
  req.method = f.method.toUpperCase();
  req.followRedirects = f.followRedirects;
  req.insecure = f.insecure;
  req.headers = f.headers.filter(active).map((r) => ({ name: r.key.trim(), value: r.value }));
  const hasHeader = (n: string) => req.headers.some((h) => h.name.toLowerCase() === n);

  if (f.authMode === "basic") req.auth = { type: "basic", user: f.user, password: f.password };
  if (f.authMode === "bearer") req.auth = { type: "bearer", token: f.token };

  switch (f.bodyMode) {
    case "json": {
      if (!hasHeader("content-type")) req.headers.push({ name: "Content-Type", value: "application/json" });
      const text = f.json.trim();
      if (!text) break;
      try {
        req.body = { type: "json", text, value: JSON.parse(text) };
      } catch (e) {
        problems.push(t("The JSON body is not valid ({error}); it is sent as text.", { error: e instanceof Error ? e.message : t("parse error") }));
        req.body = { type: "text", text };
      }
      break;
    }
    case "form": {
      if (!hasHeader("content-type")) req.headers.push({ name: "Content-Type", value: "application/x-www-form-urlencoded" });
      const text = f.form.filter(active).map((r) => `${encodeComponent(r.key.trim(), true)}=${encodeComponent(r.value, true)}`).join("&");
      req.body = { type: "text", text };
      break;
    }
    case "raw":
      if (f.rawType && !hasHeader("content-type")) req.headers.push({ name: "Content-Type", value: f.rawType });
      req.body = { type: "text", text: f.raw };
      break;
    case "multipart": {
      const parts = f.multipart.filter(active).map((r) => ({ name: r.key.trim(), value: r.value, ...(r.file ? { file: true } : {}) }));
      if (parts.some((p) => p.file && !p.value.trim())) problems.push(t("A file field has no file path. Enter the file name or path the code should open."));
      req.body = { type: "multipart", parts };
      break;
    }
  }
  if ((req.method === "GET" || req.method === "HEAD") && req.body.type !== "none") {
    problems.push(t("{method} requests normally have no body. Many servers and clients (including browser fetch) reject one.", { method: req.method }));
  }
  return { request: req, problems };
}
