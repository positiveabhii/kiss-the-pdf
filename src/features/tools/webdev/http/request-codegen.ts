import { effectiveHeaders, type HttpRequest, type MultipartPart } from "./request-model";

/**
 * Code generators for a normalised HttpRequest. Each returns a complete,
 * runnable snippet. String literals are escaped per language, JSON bodies
 * become native literals where the language has them, and multipart bodies
 * use each client's own form-data API (never a hand-set boundary).
 */
export type Target = "curl" | "fetch" | "node" | "axios" | "python" | "go" | "php" | "httpie";

export const TARGETS: { value: Target; label: string; file: string }[] = [
  { value: "curl", label: "cURL", file: "request.sh" },
  { value: "fetch", label: "fetch", file: "request.js" },
  { value: "node", label: "Node.js", file: "request.mjs" },
  { value: "axios", label: "Axios", file: "request.js" },
  { value: "python", label: "Python", file: "request.py" },
  { value: "go", label: "Go", file: "main.go" },
  { value: "php", label: "PHP", file: "request.php" },
  { value: "httpie", label: "HTTPie", file: "request.sh" },
];

export function generate(req: HttpRequest, target: Target): string {
  switch (target) {
    case "curl":
      return toCurl(req);
    case "fetch":
      return toFetch(req, false);
    case "node":
      return toFetch(req, true);
    case "axios":
      return toAxios(req);
    case "python":
      return toPython(req);
    case "go":
      return toGo(req);
    case "php":
      return toPhp(req);
    case "httpie":
      return toHttpie(req);
  }
}

// ---------- string literals ----------

/** POSIX shell single-quoted word ('it'\''s'); bare when it is obviously safe. */
export function shellQuote(s: string): string {
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(s)) return s;
  return `'${s.replace(/'/g, `'\\''`)}'`;
}
const js = (s: string) => JSON.stringify(s);
const go = (s: string) => JSON.stringify(s);
export function py(s: string): string {
  return `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")}'`;
}
export function php(s: string): string {
  if (/[\n\r\t]/.test(s)) {
    return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\$/g, "\\$").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")}"`;
  }
  return `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

/** Indents every line after the first by `pad`. */
const reindent = (s: string, pad: string) => s.split("\n").join(`\n${pad}`);

/** A JSON value as a Python literal (True/False/None). */
export function pyLiteral(v: unknown, indent = 0): string {
  const pad = "    ".repeat(indent + 1);
  const end = "    ".repeat(indent);
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return py(v);
  if (Array.isArray(v)) {
    if (!v.length) return "[]";
    return `[\n${v.map((x) => pad + pyLiteral(x, indent + 1)).join(",\n")},\n${end}]`;
  }
  const entries = Object.entries(v as Record<string, unknown>);
  if (!entries.length) return "{}";
  return `{\n${entries.map(([k, x]) => `${pad}${py(k)}: ${pyLiteral(x, indent + 1)}`).join(",\n")},\n${end}}`;
}

/** A JSON value as a PHP array literal. */
export function phpLiteral(v: unknown, indent = 0): string {
  const pad = "    ".repeat(indent + 1);
  const end = "    ".repeat(indent);
  if (v === null) return "null";
  if (v === true) return "true";
  if (v === false) return "false";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return php(v);
  if (Array.isArray(v)) {
    if (!v.length) return "[]";
    return `[\n${v.map((x) => pad + phpLiteral(x, indent + 1)).join(",\n")},\n${end}]`;
  }
  const entries = Object.entries(v as Record<string, unknown>);
  if (!entries.length) return "new stdClass()";
  return `[\n${entries.map(([k, x]) => `${pad}${php(k)} => ${phpLiteral(x, indent + 1)}`).join(",\n")},\n${end}]`;
}

const jsKey = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : js(k));
const fileName = (p: string) => p.split(/[\\/]/).pop() || p;
const hasNonAscii = (s: string) => /[^\x00-\x7f]/.test(s);

function basicValue(req: HttpRequest): string | undefined {
  return req.auth.type === "basic" ? `${req.auth.user}:${req.auth.password}` : undefined;
}

/** Headers plus an Authorization header for bearer auth (basic is handled per client). */
function headerList(req: HttpRequest): { name: string; value: string }[] {
  const list = [...effectiveHeaders(req)];
  if (req.auth.type === "bearer" && !list.some((h) => h.name.toLowerCase() === "authorization")) {
    list.push({ name: "Authorization", value: `Bearer ${req.auth.token}` });
  }
  return list;
}

// ---------- cURL ----------

export function toCurl(req: HttpRequest): string {
  const args: string[] = [];
  const hasBody = req.body.type !== "none";
  const implied = req.method === "GET" ? !hasBody : req.method === "POST" ? hasBody : false;
  if (req.method === "HEAD" && !hasBody) args.push("--head");
  else if (!implied) args.push(`-X ${req.method}`);
  args.push(shellQuote(req.url));
  for (const h of headerList(req)) args.push(`-H ${shellQuote(`${h.name}: ${h.value}`)}`);
  const basic = basicValue(req);
  if (basic !== undefined) args.push(`-u ${shellQuote(basic)}`);
  if (req.body.type === "text" || req.body.type === "json") {
    args.push(req.bodyFromFile ? `--data-binary ${shellQuote(`@${req.bodyFromFile}`)}` : `--data-raw ${shellQuote(req.body.text)}`);
  } else if (req.body.type === "multipart") {
    for (const p of req.body.parts) {
      if (p.file) args.push(`-F ${shellQuote(`${p.name}=@${p.value}${p.contentType ? `;type=${p.contentType}` : ""}`)}`);
      else if (/^[@<]/.test(p.value) || /[;"]/.test(p.value)) args.push(`--form-string ${shellQuote(`${p.name}=${p.value}`)}`);
      else args.push(`-F ${shellQuote(`${p.name}=${p.value}${p.contentType ? `;type=${p.contentType}` : ""}`)}`);
    }
  }
  if (req.followRedirects) args.push("-L");
  if (req.insecure) args.push("-k");
  if (req.compressed) args.push("--compressed");
  return `curl ${args.join(" \\\n  ")}`;
}

// ---------- HTTPie ----------

export function toHttpie(req: HttpRequest): string {
  const flags: string[] = [];
  const items: string[] = [];
  if (req.body.type === "multipart") flags.push("--multipart");
  if (req.followRedirects) flags.push("--follow");
  if (req.insecure) flags.push("--verify=no");
  if (req.auth.type === "basic") flags.push(`-a ${shellQuote(`${req.auth.user}:${req.auth.password}`)}`);
  if (req.auth.type === "bearer") flags.push(`-A bearer -a ${shellQuote(req.auth.token)}`);
  for (const h of effectiveHeaders(req)) items.push(shellQuote(`${h.name}:${h.value}`));
  if (req.body.type === "multipart") {
    for (const p of req.body.parts) {
      const name = p.name.replace(/([:=@\\])/g, "\\$1");
      if (p.file) items.push(shellQuote(`${name}@${p.value}${p.contentType ? `;type=${p.contentType}` : ""}`));
      else items.push(shellQuote(`${name}=${p.value}`));
    }
  } else if (req.body.type === "text" || req.body.type === "json") {
    if (req.bodyFromFile) items.push(shellQuote(`@${req.bodyFromFile}`));
    else flags.push(`--raw ${shellQuote(req.body.text)}`);
  }
  const parts = ["http", ...flags, req.method, shellQuote(req.url), ...items];
  // One line when short, otherwise one argument per line.
  const one = parts.join(" ");
  if (one.length <= 100) return one;
  return `http ${[...flags, `${req.method} ${shellQuote(req.url)}`, ...items].join(" \\\n  ")}`;
}

// ---------- fetch (browser) / Node ----------

function jsFormData(parts: MultipartPart[], node: boolean, pad = ""): string[] {
  const lines = [`${pad}const form = new FormData();`];
  for (const p of parts) {
    if (p.file) {
      lines.push(
        node
          ? `${pad}form.append(${js(p.name)}, await openAsBlob(${js(p.value)}${p.contentType ? `, { type: ${js(p.contentType)} }` : ""}), ${js(fileName(p.value))});`
          : `${pad}form.append(${js(p.name)}, fileInput.files[0], ${js(fileName(p.value))}); // ${p.value}`
      );
    } else lines.push(`${pad}form.append(${js(p.name)}, ${js(p.value)});`);
  }
  return lines;
}

function jsHeaders(req: HttpRequest, node: boolean, axios: boolean): string[] {
  const list = headerList(req).map((h) => `${jsKey(h.name)}: ${js(h.value)}`);
  const basic = basicValue(req);
  if (basic !== undefined && !axios) {
    list.push(node ? `Authorization: "Basic " + Buffer.from(${js(basic)}).toString("base64")` : `Authorization: "Basic " + btoa(${js(basic)})`);
  }
  return list;
}

function jsJson(value: unknown, pad: string): string {
  return reindent(JSON.stringify(value, null, 2), pad);
}

export function toFetch(req: HttpRequest, node: boolean): string {
  const pre: string[] = [];
  if (node && req.body.type === "multipart" && req.body.parts.some((p) => p.file)) pre.push(`import { openAsBlob } from "node:fs";`, "");
  if (req.body.type === "multipart") pre.push(...jsFormData(req.body.parts, node), "");
  if (req.insecure) {
    pre.push(
      node
        ? "// curl -k skipped TLS verification. Node's fetch has no per-request switch; for local testing only, run with NODE_TLS_REJECT_UNAUTHORIZED=0."
        : "// curl -k skipped TLS verification. Browsers always verify certificates; this can't be turned off in fetch."
    );
  }
  if (req.bodyFromFile) pre.push(`// The body comes from the file ${req.bodyFromFile}: replace the placeholder with its contents.`);
  const opts: string[] = [];
  if (req.method !== "GET") opts.push(`method: ${js(req.method)}`);
  const headers = jsHeaders(req, node, false);
  if (headers.length) opts.push(`headers: {\n    ${headers.join(",\n    ")},\n  }`);
  if (req.body.type === "json") opts.push(`body: JSON.stringify(${jsJson(req.body.value, "  ")})`);
  else if (req.body.type === "text") opts.push(`body: ${js(req.body.text)}`);
  else if (req.body.type === "multipart") opts.push("body: form");
  const call = opts.length ? `await fetch(${js(req.url)}, {\n  ${opts.join(",\n  ")},\n})` : `await fetch(${js(req.url)})`;
  return [
    ...pre,
    `const response = ${call};`,
    "",
    req.method === "HEAD" ? "console.log(response.status, Object.fromEntries(response.headers));" : "const body = await response.text();\nconsole.log(response.status, body);",
  ].join("\n");
}

// ---------- Axios ----------

export function toAxios(req: HttpRequest): string {
  const imports = [`import axios from "axios";`];
  const pre: string[] = [];
  if (req.body.type === "multipart") {
    if (req.body.parts.some((p) => p.file)) imports.push(`import { openAsBlob } from "node:fs";`);
    pre.push(...jsFormData(req.body.parts, true), "");
  }
  if (req.insecure) imports.push(`import https from "node:https";`);
  if (req.bodyFromFile) pre.push(`// The body comes from the file ${req.bodyFromFile}: replace the placeholder with its contents.`);
  const opts: { code: string; comment?: string }[] = [{ code: `method: ${js(req.method.toLowerCase())}` }, { code: `url: ${js(req.url)}` }];
  const headers = jsHeaders(req, true, true);
  if (headers.length) opts.push({ code: `headers: {\n    ${headers.join(",\n    ")},\n  }` });
  if (req.auth.type === "basic") opts.push({ code: `auth: {\n    username: ${js(req.auth.user)},\n    password: ${js(req.auth.password)},\n  }` });
  if (req.body.type === "json") opts.push({ code: `data: ${jsJson(req.body.value, "  ")}` });
  else if (req.body.type === "text") opts.push({ code: `data: ${js(req.body.text)}` });
  else if (req.body.type === "multipart") opts.push({ code: "data: form" });
  if (!req.followRedirects) opts.push({ code: "maxRedirects: 0", comment: "curl does not follow redirects without -L" });
  if (req.insecure) opts.push({ code: "httpsAgent: new https.Agent({ rejectUnauthorized: false })", comment: "like curl -k: testing only" });
  const body = opts.map((o) => `  ${o.code},${o.comment ? ` // ${o.comment}` : ""}`).join("\n");
  return [...imports, "", ...pre, `const response = await axios.request({\n${body}\n});`, "", "console.log(response.status, response.data);"].join("\n");
}

// ---------- Python requests ----------

export function toPython(req: HttpRequest): string {
  const lines = ["import requests", ""];
  if (req.insecure) lines.splice(1, 0, "import urllib3", "", "urllib3.disable_warnings()  # verify=False below: testing only");
  lines.push(`url = ${py(req.url)}`, "");
  const args = ["url"];
  const headers = headerList(req);
  if (headers.length) {
    lines.push(`headers = {\n${headers.map((h) => `    ${py(h.name)}: ${py(h.value)},`).join("\n")}\n}`, "");
    args.push("headers=headers");
  }
  if (req.body.type === "json") {
    lines.push(`json_data = ${pyLiteral(req.body.value)}`, "");
    args.push("json=json_data");
  } else if (req.body.type === "text") {
    if (req.bodyFromFile) {
      lines.push(`with open(${py(req.bodyFromFile)}, 'rb') as f:\n    data = f.read()`, "");
    } else lines.push(`data = ${py(req.body.text)}${hasNonAscii(req.body.text) ? ".encode('utf-8')" : ""}`, "");
    args.push("data=data");
  } else if (req.body.type === "multipart") {
    const entries = req.body.parts.map((p) => {
      if (p.file) {
        return p.contentType
          ? `    ${py(p.name)}: (${py(fileName(p.value))}, open(${py(p.value)}, 'rb'), ${py(p.contentType)}),`
          : `    ${py(p.name)}: open(${py(p.value)}, 'rb'),`;
      }
      return `    ${py(p.name)}: (None, ${py(p.value)}),`;
    });
    // Duplicate field names need a list of tuples rather than a dict.
    const names = req.body.parts.map((p) => p.name);
    if (new Set(names).size !== names.length) {
      lines.push(`files = [\n${entries.map((e) => e.replace(/^ {4}('(?:[^'\\]|\\.)*'): (.*),$/, "    ($1, $2),")).join("\n")}\n]`, "");
    } else lines.push(`files = {\n${entries.join("\n")}\n}`, "");
    args.push("files=files");
  }
  if (req.auth.type === "basic") args.push(`auth=(${py(req.auth.user)}, ${py(req.auth.password)})`);
  if (req.insecure) args.push("verify=False");
  if (!req.followRedirects && req.method !== "HEAD") args.push("allow_redirects=False");
  const m = req.method.toLowerCase();
  const fn = ["get", "post", "put", "patch", "delete", "head", "options"].includes(m) ? `requests.${m}(` : `requests.request(${py(req.method)}, `;
  const call = `response = ${fn}${args.join(", ")})`;
  lines.push(call.length > 88 ? `response = ${fn}\n    ${args.join(",\n    ")},\n)` : call, "");
  lines.push(req.method === "HEAD" ? "print(response.status_code, response.headers)" : "print(response.status_code)\nprint(response.text)");
  return lines.join("\n");
}

// ---------- Go net/http ----------

export function toGo(req: HttpRequest): string {
  const imports = new Set(["fmt", "io", "log", "net/http"]);
  const body: string[] = [];
  let bodyVar = "nil";
  if (req.body.type === "text" || req.body.type === "json") {
    if (req.bodyFromFile) {
      imports.add("os");
      body.push(`f, err := os.Open(${go(req.bodyFromFile)})`, "if err != nil {", "\tlog.Fatal(err)", "}", "defer f.Close()", "");
      bodyVar = "f";
    } else {
      imports.add("strings");
      const t = req.body.text;
      body.push(`body := strings.NewReader(${!t.includes("`") && /[\n"\\]/.test(t) ? `\`${t}\`` : go(t)})`, "");
      bodyVar = "body";
    }
  } else if (req.body.type === "multipart") {
    imports.add("bytes");
    imports.add("mime/multipart");
    body.push("body := &bytes.Buffer{}", "writer := multipart.NewWriter(body)");
    for (const p of req.body.parts) {
      if (p.file) {
        imports.add("os");
        imports.add("path/filepath");
        body.push(
          "{",
          `\tf, err := os.Open(${go(p.value)})`,
          "\tif err != nil {",
          "\t\tlog.Fatal(err)",
          "\t}",
          "\tdefer f.Close()",
          `\tpart, err := writer.CreateFormFile(${go(p.name)}, filepath.Base(${go(p.value)}))`,
          "\tif err != nil {",
          "\t\tlog.Fatal(err)",
          "\t}",
          "\tif _, err := io.Copy(part, f); err != nil {",
          "\t\tlog.Fatal(err)",
          "\t}",
          "}"
        );
      } else body.push(`if err := writer.WriteField(${go(p.name)}, ${go(p.value)}); err != nil {`, "\tlog.Fatal(err)", "}");
    }
    body.push("if err := writer.Close(); err != nil {", "\tlog.Fatal(err)", "}", "");
    bodyVar = "body";
  }

  body.push(`req, err := http.NewRequest(${go(req.method)}, ${go(req.url)}, ${bodyVar})`, "if err != nil {", "\tlog.Fatal(err)", "}");
  const seen = new Set<string>();
  for (const h of headerList(req)) {
    const k = h.name.toLowerCase();
    body.push(`req.Header.${seen.has(k) ? "Add" : "Set"}(${go(h.name)}, ${go(h.value)})`);
    seen.add(k);
  }
  if (req.body.type === "multipart") body.push(`req.Header.Set("Content-Type", writer.FormDataContentType())`);
  if (req.auth.type === "basic") body.push(`req.SetBasicAuth(${go(req.auth.user)}, ${go(req.auth.password)})`);
  body.push("");

  const clientOpts: string[] = [];
  if (req.insecure) {
    imports.add("crypto/tls");
    clientOpts.push("\tTransport: &http.Transport{\n\t\tTLSClientConfig: &tls.Config{InsecureSkipVerify: true}, // like curl -k: testing only\n\t},");
  }
  if (!req.followRedirects) {
    clientOpts.push("\t// Like curl without -L: return redirects instead of following them.\n\tCheckRedirect: func(req *http.Request, via []*http.Request) error {\n\t\treturn http.ErrUseLastResponse\n\t},");
  }
  body.push(clientOpts.length ? `client := &http.Client{\n${clientOpts.join("\n")}\n}` : "client := &http.Client{}");
  body.push("resp, err := client.Do(req)", "if err != nil {", "\tlog.Fatal(err)", "}", "defer resp.Body.Close()", "");
  body.push("respBody, err := io.ReadAll(resp.Body)", "if err != nil {", "\tlog.Fatal(err)", "}", `fmt.Println(resp.Status)`, `fmt.Printf("%s\\n", respBody)`);

  const imp = [...imports].sort();
  return `package main\n\nimport (\n${imp.map((i) => `\t"${i}"`).join("\n")}\n)\n\nfunc main() {\n${body.map((l) => (l ? `\t${l.replace(/\n/g, "\n\t")}` : "")).join("\n")}\n}`;
}

// ---------- PHP (cURL extension) ----------

export function toPhp(req: HttpRequest): string {
  const lines = ["<?php", "", "$ch = curl_init();", `curl_setopt($ch, CURLOPT_URL, ${php(req.url)});`, "curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);"];
  if (req.method === "HEAD") lines.push("curl_setopt($ch, CURLOPT_NOBODY, true);");
  else if (req.method !== "GET" || req.body.type !== "none") lines.push(`curl_setopt($ch, CURLOPT_CUSTOMREQUEST, ${php(req.method)});`);
  const headers = headerList(req);
  if (headers.length) lines.push(`curl_setopt($ch, CURLOPT_HTTPHEADER, [\n${headers.map((h) => `    ${php(`${h.name}: ${h.value}`)},`).join("\n")}\n]);`);
  if (req.auth.type === "basic") lines.push(`curl_setopt($ch, CURLOPT_USERPWD, ${php(`${req.auth.user}:${req.auth.password}`)});`);
  if (req.body.type === "json") {
    lines.push(`curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(${phpLiteral(req.body.value)}));`);
  } else if (req.body.type === "text") {
    lines.push(req.bodyFromFile ? `curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents(${php(req.bodyFromFile)}));` : `curl_setopt($ch, CURLOPT_POSTFIELDS, ${php(req.body.text)});`);
  } else if (req.body.type === "multipart") {
    const entries = req.body.parts.map((p) =>
      p.file
        ? `    ${php(p.name)} => new CURLFile(${php(p.value)}${p.contentType ? `, ${php(p.contentType)}` : ""}),`
        : `    ${php(p.name)} => ${php(p.value)},`
    );
    lines.push(`curl_setopt($ch, CURLOPT_POSTFIELDS, [\n${entries.join("\n")}\n]);`);
  }
  if (req.followRedirects) lines.push("curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);");
  if (req.compressed) lines.push("curl_setopt($ch, CURLOPT_ENCODING, ''); // accept gzip/deflate/br and decode it");
  if (req.insecure) lines.push("curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // like curl -k: testing only", "curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);");
  lines.push(
    "",
    "$response = curl_exec($ch);",
    "if ($response === false) {",
    "    echo 'Request failed: ' . curl_error($ch);",
    "} else {",
    "    echo curl_getinfo($ch, CURLINFO_RESPONSE_CODE) . PHP_EOL . $response;",
    "}",
    "curl_close($ch);"
  );
  return lines.join("\n");
}
