import { describe, expect, it } from "vitest";
import { buildRequest, type RequestForm } from "./request-form";
import { generate } from "./request-codegen";

const base = (): RequestForm => ({
  method: "GET",
  url: "https://api.test/items",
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
});

describe("buildRequest", () => {
  it("encodes query rows and skips disabled ones", () => {
    const { request } = buildRequest({
      ...base(),
      query: [
        { id: 1, key: "q", value: "a b&c" },
        { id: 2, key: "off", value: "1", enabled: false },
        { id: 3, key: "", value: "ignored" },
      ],
    });
    expect(request.url).toBe("https://api.test/items?q=a%20b%26c");
  });

  it("adds a JSON content type and parses JSON", () => {
    const { request, problems } = buildRequest({ ...base(), method: "POST", bodyMode: "json", json: '{"a":1}' });
    expect(request.headers).toEqual([{ name: "Content-Type", value: "application/json" }]);
    expect(request.body).toEqual({ type: "json", text: '{"a":1}', value: { a: 1 } });
    expect(problems).toEqual([]);
  });

  it("reports invalid JSON but still builds", () => {
    const { request, problems } = buildRequest({ ...base(), method: "POST", bodyMode: "json", json: "{a:1}" });
    expect(request.body.type).toBe("text");
    expect(problems[0]).toMatch(/not valid/);
  });

  it("form-encodes fields with + for spaces", () => {
    const { request } = buildRequest({ ...base(), method: "POST", bodyMode: "form", form: [{ id: 1, key: "full name", value: "Ann Lee" }] });
    expect(request.body).toEqual({ type: "text", text: "full+name=Ann+Lee" });
  });

  it("assumes https:// and warns about a GET body", () => {
    const { request, problems } = buildRequest({ ...base(), url: "api.test", bodyMode: "raw", raw: "hi" });
    expect(request.url).toBe("https://api.test");
    expect(problems.join(" ")).toMatch(/https:\/\/ is assumed/);
    expect(problems.join(" ")).toMatch(/normally have no body/);
  });

  it("renders bearer auth in every target", () => {
    const { request } = buildRequest({ ...base(), authMode: "bearer", token: "T0K" });
    expect(generate(request, "curl")).toContain("-H 'Authorization: Bearer T0K'");
    expect(generate(request, "httpie")).toContain("-A bearer -a T0K");
    expect(generate(request, "fetch")).toContain(`Authorization: "Bearer T0K"`);
    expect(generate(request, "axios")).toContain(`Authorization: "Bearer T0K"`);
  });
});
