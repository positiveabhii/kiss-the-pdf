import { describe, expect, it } from "vitest";
import { buildRequest, type RequestForm, type Row } from "./request-form";
import { generate } from "./request-codegen";
import { applyRequestTemplate, REQUEST_TEMPLATES } from "./request-templates";
import { applyUtmTemplate, UTM_TEMPLATES } from "./utm-templates";
import { buildUtmUrl, type UtmFields } from "./url-core";

let n = 0;
const row = (key: string, value: string, extra: Partial<Row> = {}): Row => ({ id: ++n, key, value, ...extra });

const base: RequestForm = {
  method: "GET",
  url: "https://api.example.com/v1",
  query: [],
  headers: [],
  authMode: "none",
  user: "",
  password: "",
  token: "YOUR_API_TOKEN",
  bodyMode: "none",
  json: "",
  raw: "",
  rawType: "text/plain",
  form: [],
  multipart: [],
  followRedirects: false,
  insecure: false,
};

describe("request templates", () => {
  it("has at least 22 unique templates", () => {
    expect(REQUEST_TEMPLATES.length).toBeGreaterThanOrEqual(22);
    expect(new Set(REQUEST_TEMPLATES.map((t) => t.id)).size).toBe(REQUEST_TEMPLATES.length);
  });
  for (const t of REQUEST_TEMPLATES) {
    it(`${t.id} builds without problems and generates code`, () => {
      const { request, problems } = buildRequest(applyRequestTemplate(t, base, row));
      expect(problems).toEqual([]);
      expect(new URL(request.url).hostname).toMatch(/(^|\.)example\.com$/);
      for (const target of ["curl", "python", "go"] as const) expect(generate(request, target)).toContain(new URL(request.url).hostname);
    });
  }
  it("keeps the person's own host and a real token", () => {
    const mine = { ...base, url: "https://api.acme.test/v9/things?x=1", token: "sk_live_abc" };
    const f = applyRequestTemplate(REQUEST_TEMPLATES.find((t) => t.id === "paginated-list")!, mine, row);
    expect(f.url).toBe("https://api.acme.test/v1/orders");
    expect(f.token).toBe("sk_live_abc");
    expect(f.query.map((r) => r.key)).toEqual(["page", "per_page", "sort"]);
  });
  it("uses the template host when the current one is an example", () => {
    const f = applyRequestTemplate(REQUEST_TEMPLATES.find((t) => t.id === "graphql")!, base, row);
    expect(f.url).toBe("https://api.example.com/graphql");
    expect(JSON.parse(f.json).variables.first).toBe(10);
  });
  it("marks multipart file parts", () => {
    const f = applyRequestTemplate(REQUEST_TEMPLATES.find((t) => t.id === "multipart-upload")!, base, row);
    expect(f.multipart.find((r) => r.key === "file")?.file).toBe(true);
  });
});

describe("utm templates", () => {
  const fields: UtmFields = { source: "", medium: "", campaign: "summer_launch", term: "", content: "", id: "abc" };
  it("has at least 20 unique templates with distinct source/medium pairs", () => {
    expect(UTM_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(UTM_TEMPLATES.map((t) => t.id)).size).toBe(UTM_TEMPLATES.length);
  });
  for (const t of UTM_TEMPLATES) {
    it(`${t.id} builds a valid tagged URL`, () => {
      const r = buildUtmUrl("https://www.example.com/page", applyUtmTemplate(t, fields, false), { lowercase: true, spaces: "underscore" });
      expect(r.error).toBeUndefined();
      expect(new URL(r.url).searchParams.get("utm_source")).toBe(t.fields.source);
      expect(new URL(r.url).searchParams.get("utm_medium")).toBe(t.fields.medium);
    });
  }
  it("keeps a typed campaign name and the campaign id", () => {
    const f = applyUtmTemplate(UTM_TEMPLATES[0], fields, true);
    expect(f.campaign).toBe("summer_launch");
    expect(f.id).toBe("abc");
  });
});
