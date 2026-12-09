import { describe, expect, it } from "vitest";
import { parseCurl, tokenize } from "./curl-parse";
import { generate, pyLiteral, shellQuote, toCurl, toHttpie } from "./request-codegen";
import { emptyRequest, type HttpRequest } from "./request-model";

describe("tokenize", () => {
  it("handles quotes, escapes and continuations", () => {
    expect(tokenize(`curl 'a b' "c \\"d\\"" e\\ f \\\n -X POST`)).toEqual(["curl", "a b", 'c "d"', "e f", "-X", "POST"]);
  });
  it("decodes ANSI-C $'…' strings", () => {
    expect(tokenize(`curl --data-raw $'{"a":"it\\'s\\n\\u00e9"}'`)).toEqual(["curl", "--data-raw", `{"a":"it's\né"}`]);
  });
  it("keeps single quotes literal", () => {
    expect(tokenize(`curl 'a\\nb $HOME'`)).toEqual(["curl", "a\\nb $HOME"]);
  });
  it("unescapes Windows cmd carets", () => {
    const cmd = `curl ^"https://example.com/a?b=1^&c=2^" ^\n  -H ^"accept: */*^" ^\n  --compressed`;
    expect(tokenize(cmd)).toEqual(["curl", "https://example.com/a?b=1&c=2", "-H", "accept: */*", "--compressed"]);
  });
  it("throws on an unclosed quote", () => {
    expect(() => tokenize(`curl 'abc`)).toThrow(/never closed/);
  });
});

describe("parseCurl", () => {
  it("parses a simple GET", () => {
    const { request, warnings } = parseCurl("curl https://api.example.com/users");
    expect(request.method).toBe("GET");
    expect(request.url).toBe("https://api.example.com/users");
    expect(request.body).toEqual({ type: "none" });
    expect(warnings).toEqual([]);
  });

  it("infers POST and form content type from -d, joining multiple -d with &", () => {
    const { request } = parseCurl(`curl -d a=1 --data 'b=2 3' https://x.test/p`);
    expect(request.method).toBe("POST");
    expect(request.body).toEqual({ type: "text", text: "a=1&b=2 3" });
    expect(request.headers).toEqual([{ name: "Content-Type", value: "application/x-www-form-urlencoded" }]);
  });

  it("parses JSON bodies when Content-Type is JSON", () => {
    const { request } = parseCurl(`curl -X PUT https://x.test -H 'Content-Type: application/json' --data-raw '{"a":1,"b":[true,null]}'`);
    expect(request.method).toBe("PUT");
    expect(request.body.type).toBe("json");
    if (request.body.type === "json") expect(request.body.value).toEqual({ a: 1, b: [true, null] });
  });

  it("supports --json", () => {
    const { request } = parseCurl(`curl --json '{"x":1}' https://x.test`);
    expect(request.method).toBe("POST");
    expect(request.headers.map((h) => h.name)).toEqual(["Content-Type", "Accept"]);
    expect(request.body.type).toBe("json");
  });

  it("handles combined short flags and attached values", () => {
    const { request } = parseCurl(`curl -sSLk -XDELETE -H'X-Id: 7' https://x.test/item/7`);
    expect(request.method).toBe("DELETE");
    expect(request.followRedirects).toBe(true);
    expect(request.insecure).toBe(true);
    expect(request.headers).toEqual([{ name: "X-Id", value: "7" }]);
  });

  it("turns -u into basic auth, and -A / -e / -b into headers", () => {
    const { request } = parseCurl(`curl -u alice:s3cr:et -A 'Agent/1' -e https://ref.test -b 'a=1' -b 'b=2' https://x.test`);
    expect(request.auth).toEqual({ type: "basic", user: "alice", password: "s3cr:et" });
    expect(request.headers).toEqual([
      { name: "User-Agent", value: "Agent/1" },
      { name: "Referer", value: "https://ref.test" },
      { name: "Cookie", value: "a=1; b=2" },
    ]);
  });

  it("moves data into the query with -G", () => {
    const { request } = parseCurl(`curl -G https://x.test/search?lang=en -d q=cats --data-urlencode 'tag=a b&c'`);
    expect(request.method).toBe("GET");
    expect(request.url).toBe("https://x.test/search?lang=en&q=cats&tag=a+b%26c");
    expect(request.body.type).toBe("none");
  });

  it("encodes --data-urlencode forms", () => {
    const { request } = parseCurl(`curl https://x.test --data-urlencode '=a b' --data-urlencode 'n=é'`);
    expect(request.body).toEqual({ type: "text", text: "a+b&n=%C3%A9" });
  });

  it("parses multipart -F fields and files", () => {
    const { request } = parseCurl(`curl -F name=Ann -F 'photo=@./me.jpg;type=image/jpeg' https://x.test/up`);
    expect(request.method).toBe("POST");
    expect(request.body).toEqual({
      type: "multipart",
      parts: [
        { name: "name", value: "Ann", contentType: undefined },
        { name: "photo", value: "./me.jpg", file: true, contentType: "image/jpeg" },
      ],
    });
  });

  it("uses HEAD for -I, and warns about ignored flags", () => {
    const { request, warnings } = parseCurl(`curl -I -x http://proxy:8080 --max-time 5 example.com`);
    expect(request.method).toBe("HEAD");
    expect(request.url).toBe("http://example.com");
    expect(warnings.some((w) => w.includes("Proxy"))).toBe(true);
    expect(warnings.some((w) => w.includes("Timeout"))).toBe(true);
    expect(warnings.some((w) => w.includes("no scheme"))).toBe(true);
  });

  it("parses a Chrome 'Copy as cURL (bash)' command", () => {
    const cmd = `curl 'https://api.test/graphql' \\
  -H 'accept: */*' \\
  -H 'content-type: application/json' \\
  --data-raw $'{"query":"{ me { name } }"}' \\
  --compressed`;
    const { request, warnings } = parseCurl(cmd);
    expect(request.method).toBe("POST");
    expect(request.compressed).toBe(true);
    expect(request.headers).toHaveLength(2);
    expect(request.body.type).toBe("json");
    expect(warnings).toEqual([]);
  });

  it("rejects input without a URL", () => {
    expect(() => parseCurl("curl -X POST")).toThrow(/No URL/);
  });
});

const sample = (): HttpRequest => ({
  ...emptyRequest("https://api.test/items?x=1"),
  method: "POST",
  headers: [{ name: "Content-Type", value: "application/json" }],
  body: { type: "json", text: '{"name":"it\'s","ok":true,"n":null}', value: { name: "it's", ok: true, n: null } },
  auth: { type: "basic", user: "u", password: "p" },
});

describe("generators", () => {
  it("quotes shell words safely", () => {
    expect(shellQuote("abc")).toBe("abc");
    expect(shellQuote("it's")).toBe(`'it'\\''s'`);
    expect(shellQuote("a b")).toBe(`'a b'`);
  });

  it("writes Python literals", () => {
    expect(pyLiteral({ a: [1, true, null], b: "x'y" })).toBe(`{\n    'a': [\n        1,\n        True,\n        None,\n    ],\n    'b': 'x\\'y',\n}`);
  });

  it("round-trips through toCurl and parseCurl", () => {
    const req = sample();
    const back = parseCurl(toCurl(req)).request;
    expect(back.method).toBe("POST");
    expect(back.url).toBe(req.url);
    expect(back.auth).toEqual(req.auth);
    expect(back.body).toEqual(req.body);
  });

  it("emits an explicit method only when curl cannot infer it", () => {
    expect(toCurl(emptyRequest("https://x.test"))).toBe("curl https://x.test");
    expect(toCurl({ ...emptyRequest("https://x.test"), method: "DELETE" })).toBe("curl -X DELETE \\\n  https://x.test");
  });

  it("generates fetch with JSON.stringify and Basic auth", () => {
    const code = generate(sample(), "fetch");
    expect(code).toContain(`await fetch("https://api.test/items?x=1", {`);
    expect(code).toContain(`method: "POST"`);
    expect(code).toContain(`Authorization: "Basic " + btoa("u:p")`);
    expect(code).toContain(`body: JSON.stringify({\n    "name": "it's",`);
  });

  it("generates Node fetch with Buffer base64", () => {
    expect(generate(sample(), "node")).toContain(`Buffer.from("u:p").toString("base64")`);
  });

  it("generates Axios with auth and data", () => {
    const code = generate(sample(), "axios");
    expect(code).toContain(`import axios from "axios";`);
    expect(code).toContain(`method: "post"`);
    expect(code).toContain(`username: "u"`);
    expect(code).toContain(`data: {`);
  });

  it("generates Python requests", () => {
    const code = generate(sample(), "python");
    expect(code).toContain("json_data = {");
    expect(code).toContain("'name': 'it\\'s',");
    expect(code).toContain("'ok': True,");
    expect(code).toContain("auth=('u', 'p')");
    expect(code).toContain("requests.post(");
  });

  it("generates compilable-looking Go", () => {
    const code = generate(sample(), "go");
    expect(code).toContain(`req, err := http.NewRequest("POST", "https://api.test/items?x=1", body)`);
    expect(code).toContain(`req.SetBasicAuth("u", "p")`);
    expect(code).toContain(`"strings"`);
    expect(code).toMatch(/^package main/);
  });

  it("generates PHP with json_encode", () => {
    const code = generate(sample(), "php");
    expect(code).toContain("CURLOPT_CUSTOMREQUEST, 'POST'");
    expect(code).toContain("json_encode([");
    expect(code).toContain("'name' => 'it\\'s',");
    expect(code).toContain("CURLOPT_USERPWD, 'u:p'");
  });

  it("generates HTTPie for multipart with files", () => {
    const req: HttpRequest = {
      ...emptyRequest("https://x.test/up"),
      method: "POST",
      body: { type: "multipart", parts: [{ name: "a", value: "1" }, { name: "f", value: "pic.png", file: true }] },
    };
    expect(toHttpie(req)).toBe("http --multipart POST https://x.test/up a=1 f@pic.png");
    expect(generate(req, "python")).toContain("'f': open('pic.png', 'rb'),");
    expect(generate(req, "go")).toContain("writer.CreateFormFile");
  });

  it("drops a manual multipart Content-Type", () => {
    const req: HttpRequest = {
      ...emptyRequest("https://x.test/up"),
      method: "POST",
      headers: [{ name: "Content-Type", value: "multipart/form-data; boundary=abc" }],
      body: { type: "multipart", parts: [{ name: "a", value: "1" }] },
    };
    expect(generate(req, "fetch")).not.toContain("boundary=abc");
  });
});
