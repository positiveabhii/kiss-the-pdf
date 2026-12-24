import type { AuthMode, BodyMode, RequestForm, Row } from "./request-form";
import { msg } from "@/i18n/msg";

/**
 * Request templates for the common API shapes. Hosts are example.com
 * placeholders and secrets are obvious stand-ins (YOUR_API_TOKEN). When a
 * template is applied, the host you were already using is kept, and so is a
 * real token you typed in.
 */
type Pair = [key: string, value: string] | [key: string, value: string, file: true];

export type RequestTemplate = {
  id: string;
  name: string;
  group: "Read" | "Write" | "Auth" | "Files" | "Protocols" | "Reliability";
  description: string;
  method: string;
  url: string;
  query?: Pair[];
  headers?: Pair[];
  auth?: { mode: AuthMode; user?: string; password?: string; token?: string };
  body?: { mode: BodyMode; json?: string; raw?: string; rawType?: string; form?: Pair[]; multipart?: Pair[] };
  tags?: string[];
};

const ACCEPT_JSON: Pair = ["Accept", "application/json"];
const bearer = { mode: "bearer" as const, token: "YOUR_API_TOKEN" };
const json = (v: unknown) => ({ mode: "json" as const, json: JSON.stringify(v, null, 2) });

export const REQUEST_TEMPLATES: RequestTemplate[] = [
  {
    id: "get-bearer",
    name: "GET with bearer token",
    group: msg("Read"),
    description: "Fetch one resource from a REST API with an access token.",
    method: "GET",
    url: "https://api.example.com/v1/users/42",
    headers: [ACCEPT_JSON],
    auth: bearer,
  },
  {
    id: "paginated-list",
    name: "Paginated list",
    group: msg("Read"),
    description: "Page through a collection with page and per_page.",
    method: "GET",
    url: "https://api.example.com/v1/orders",
    query: [["page", "1"], ["per_page", "50"], ["sort", "-created_at"]],
    headers: [ACCEPT_JSON],
    auth: bearer,
  },
  {
    id: "cursor-list",
    name: "Cursor pagination",
    group: msg("Read"),
    description: "Fetch the next page with an opaque cursor from the last response.",
    method: "GET",
    url: "https://api.example.com/v1/events",
    query: [["limit", "100"], ["starting_after", "evt_0001"]],
    headers: [ACCEPT_JSON],
    auth: bearer,
  },
  {
    id: "search-filters",
    name: "Search with filters",
    group: msg("Read"),
    description: "Full-text search plus filter and date-range parameters.",
    method: "GET",
    url: "https://api.example.com/v1/products/search",
    query: [["q", "running shoes"], ["category", "footwear"], ["min_price", "1000"], ["in_stock", "true"], ["updated_since", "2026-01-01"]],
    headers: [ACCEPT_JSON],
  },
  {
    id: "api-key-header",
    name: "API key in a header",
    group: msg("Auth"),
    description: "Services that take a key in X-API-Key instead of a bearer token.",
    method: "GET",
    url: "https://api.example.com/v2/forecast",
    query: [["city", "Pune"], ["units", "metric"]],
    headers: [["X-API-Key", "YOUR_API_KEY"], ACCEPT_JSON],
  },
  {
    id: "basic-auth",
    name: "Basic auth",
    group: msg("Auth"),
    description: "Username and password over HTTPS, for internal tools and registries.",
    method: "GET",
    url: "https://registry.example.com/v2/_catalog",
    headers: [ACCEPT_JSON],
    auth: { mode: "basic", user: "deploy", password: "YOUR_PASSWORD" },
  },
  {
    id: "oauth-client-credentials",
    name: "OAuth 2.0 client credentials",
    group: msg("Auth"),
    description: "Exchange a client ID and secret for an access token (server to server).",
    method: "POST",
    url: "https://auth.example.com/oauth/token",
    headers: [ACCEPT_JSON],
    auth: { mode: "basic", user: "YOUR_CLIENT_ID", password: "YOUR_CLIENT_SECRET" },
    body: { mode: "form", form: [["grant_type", "client_credentials"], ["scope", "read:orders write:orders"]] },
    tags: ["token", "oauth2"],
  },
  {
    id: "oauth-refresh",
    name: "OAuth 2.0 refresh token",
    group: msg("Auth"),
    description: "Get a new access token with a refresh token.",
    method: "POST",
    url: "https://auth.example.com/oauth/token",
    headers: [ACCEPT_JSON],
    body: { mode: "form", form: [["grant_type", "refresh_token"], ["refresh_token", "YOUR_REFRESH_TOKEN"], ["client_id", "YOUR_CLIENT_ID"]] },
  },
  {
    id: "form-login",
    name: "Form login",
    group: msg("Auth"),
    description: "Classic HTML form sign-in posted as URL-encoded fields.",
    method: "POST",
    url: "https://app.example.com/login",
    body: { mode: "form", form: [["email", "ann@example.com"], ["password", "YOUR_PASSWORD"], ["remember", "1"]] },
  },
  {
    id: "post-json-create",
    name: "Create with JSON",
    group: msg("Write"),
    description: "POST a JSON object to create a record.",
    method: "POST",
    url: "https://api.example.com/v1/customers",
    headers: [ACCEPT_JSON],
    auth: bearer,
    body: json({ name: "Ann Lee", email: "ann@example.com", phone: "+91 98765 43210", tags: ["wholesale"] }),
  },
  {
    id: "put-replace",
    name: "Replace with PUT",
    group: msg("Write"),
    description: "Send the full resource to replace it.",
    method: "PUT",
    url: "https://api.example.com/v1/customers/42",
    headers: [ACCEPT_JSON],
    auth: bearer,
    body: json({ name: "Ann Lee", email: "ann.lee@example.com", phone: "+91 98765 43210", tags: [] }),
  },
  {
    id: "patch-update",
    name: "Partial update with PATCH",
    group: msg("Write"),
    description: "Change only the fields you send.",
    method: "PATCH",
    url: "https://api.example.com/v1/customers/42",
    headers: [ACCEPT_JSON],
    auth: bearer,
    body: json({ email: "ann.lee@example.com" }),
  },
  {
    id: "delete",
    name: "Delete a record",
    group: msg("Write"),
    description: "DELETE one resource by id.",
    method: "DELETE",
    url: "https://api.example.com/v1/customers/42",
    auth: bearer,
  },
  {
    id: "bulk-json",
    name: "Bulk create",
    group: msg("Write"),
    description: "Send an array of records in one request.",
    method: "POST",
    url: "https://api.example.com/v1/products/bulk",
    headers: [ACCEPT_JSON],
    auth: bearer,
    body: json({ items: [{ sku: "TS-001", name: "Cotton tee", price: 499 }, { sku: "TS-002", name: "Linen shirt", price: 1299 }] }),
  },
  {
    id: "jsonapi",
    name: "JSON:API document",
    group: msg("Write"),
    description: "Create a resource with the JSON:API media type.",
    method: "POST",
    url: "https://api.example.com/articles",
    headers: [["Content-Type", "application/vnd.api+json"], ["Accept", "application/vnd.api+json"]],
    auth: bearer,
    body: json({ data: { type: "articles", attributes: { title: "Release notes 2.4" } } }),
    tags: ["vnd.api+json"],
  },
  {
    id: "multipart-upload",
    name: "File upload (multipart)",
    group: msg("Files"),
    description: "Upload a file with extra form fields.",
    method: "POST",
    url: "https://api.example.com/v1/documents",
    auth: bearer,
    body: { mode: "multipart", multipart: [["title", "Signed contract"], ["folder", "legal"], ["file", "contract.pdf", true]] },
  },
  {
    id: "range-download",
    name: "Resume a download",
    group: msg("Files"),
    description: "Ask for a byte range to continue a large download.",
    method: "GET",
    url: "https://files.example.com/exports/backup-2026-12.tar.gz",
    headers: [["Range", "bytes=1048576-"]],
    auth: bearer,
  },
  {
    id: "graphql",
    name: "GraphQL query",
    group: msg("Protocols"),
    description: "POST a query with variables to a GraphQL endpoint.",
    method: "POST",
    url: "https://api.example.com/graphql",
    headers: [ACCEPT_JSON],
    auth: bearer,
    body: json({ query: "query Orders($first: Int!) { orders(first: $first) { id total status } }", variables: { first: 10 } }),
  },
  {
    id: "webhook-signed",
    name: "Signed webhook",
    group: msg("Protocols"),
    description: "Test your webhook receiver with a signature and timestamp header.",
    method: "POST",
    url: "https://hooks.example.com/payments",
    headers: [["X-Signature", "sha256=YOUR_HMAC_SIGNATURE"], ["X-Timestamp", "1767225600"]],
    body: json({ event: "payment.succeeded", id: "evt_123", data: { amount: 49900, currency: "INR" } }),
  },
  {
    id: "sse-stream",
    name: "Server-sent events",
    group: msg("Protocols"),
    description: "Open an event stream with Accept: text/event-stream.",
    method: "GET",
    url: "https://api.example.com/v1/stream/notifications",
    headers: [["Accept", "text/event-stream"], ["Cache-Control", "no-cache"]],
    auth: bearer,
  },
  {
    id: "xml-soap",
    name: "XML request",
    group: msg("Protocols"),
    description: "POST an XML document to an older service.",
    method: "POST",
    url: "https://legacy.example.com/services/stock",
    headers: [["Accept", "application/xml"]],
    body: { mode: "raw", rawType: "application/xml", raw: '<?xml version="1.0" encoding="UTF-8"?>\n<StockQuery>\n  <Sku>TS-001</Sku>\n</StockQuery>' },
  },
  {
    id: "idempotent-payment",
    name: "Idempotent payment",
    group: msg("Reliability"),
    description: "Retry-safe POST with an Idempotency-Key header.",
    method: "POST",
    url: "https://api.example.com/v1/payments",
    headers: [["Idempotency-Key", "order-1042-attempt-1"], ACCEPT_JSON],
    auth: bearer,
    body: json({ amount: 49900, currency: "INR", order_id: "1042" }),
  },
  {
    id: "conditional-get",
    name: "Conditional GET (ETag)",
    group: msg("Reliability"),
    description: "Skip the download when nothing changed: If-None-Match returns 304.",
    method: "GET",
    url: "https://api.example.com/v1/catalog",
    headers: [["If-None-Match", '"33a64df551425fcc"'], ACCEPT_JSON],
  },
  {
    id: "optimistic-update",
    name: "Update with If-Match",
    group: msg("Reliability"),
    description: "Only update if the record is still the version you read.",
    method: "PATCH",
    url: "https://api.example.com/v1/documents/7",
    headers: [["If-Match", '"v12"'], ACCEPT_JSON],
    auth: bearer,
    body: json({ title: "Q4 plan (final)" }),
  },
  {
    id: "health-head",
    name: "Health check (HEAD)",
    group: msg("Reliability"),
    description: "Check that an endpoint answers without downloading a body.",
    method: "HEAD",
    url: "https://api.example.com/health",
  },
];

const PLACEHOLDER = /^(|YOUR_[A-Z_]+)$/;

/**
 * The form for a template. Keeps what the person already set up that the
 * template has no opinion on: their own host (when they changed it from the
 * example) and a real token.
 */
export function applyRequestTemplate(t: RequestTemplate, current: RequestForm, makeRow: (key: string, value: string, extra?: Partial<Row>) => Row): RequestForm {
  const rows = (pairs: Pair[] = []) => pairs.map(([k, v, file]) => makeRow(k, v, file ? { file: true } : {}));
  let url = t.url;
  try {
    const mine = new URL(current.url.trim());
    const theirs = new URL(t.url);
    if (!/(^|\.)example\.com$/.test(mine.hostname)) url = `${mine.origin}${theirs.pathname}${theirs.search}`;
  } catch {
    // keep the template URL
  }
  const auth = t.auth ?? { mode: "none" as const };
  const keepToken = auth.mode === "bearer" && !PLACEHOLDER.test(current.token.trim());
  const b = t.body ?? { mode: "none" as const };
  return {
    ...current,
    method: t.method,
    url,
    query: rows(t.query),
    headers: rows(t.headers),
    authMode: auth.mode,
    user: auth.user ?? "",
    password: auth.password ?? "",
    token: keepToken ? current.token : (auth.token ?? current.token),
    bodyMode: b.mode,
    json: b.json ?? current.json,
    raw: b.raw ?? current.raw,
    rawType: b.rawType ?? current.rawType,
    form: b.form ? rows(b.form) : current.form,
    multipart: b.multipart ? rows(b.multipart) : current.multipart,
  };
}
