import { appendQuery, emptyRequest, encodeComponent, findHeader, type HttpRequest, type MultipartPart } from "./request-model";
import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);

/**
 * Splits a shell command into words the way bash would for a pasted cURL
 * command: single quotes, double quotes (with \" \\ \$ \` escapes), ANSI-C
 * $'…' strings, backslash escapes and backslash-newline continuations.
 * Windows cmd commands (Chrome's "Copy as cURL (cmd)") use ^ as the escape
 * and line-continuation character; those are detected and unescaped first.
 */
export function tokenize(command: string): string[] {
  let src = command.replace(/\r\n?/g, "\n");
  if (/\^\s*\n/.test(src) || /\^"/.test(src)) {
    src = src.replace(/\^[ \t]*\n/g, " ").replace(/\^(.)/g, "$1");
  }
  // PowerShell continuation (backtick at end of line).
  src = src.replace(/`[ \t]*\n/g, " ");

  const words: string[] = [];
  let cur = "";
  let inWord = false;
  let i = 0;
  const push = () => {
    if (inWord) words.push(cur);
    cur = "";
    inWord = false;
  };

  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t" || c === "\n") {
      push();
      i++;
      continue;
    }
    if (c === "#" && !inWord) {
      // A comment runs to the end of the line.
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "\\" && src[i + 1] === "\n") {
      i += 2;
      continue;
    }
    inWord = true;
    if (c === "\\") {
      const next = src[i + 1];
      if (next !== undefined) cur += next;
      i += 2;
      continue;
    }
    if (c === "'") {
      const end = src.indexOf("'", i + 1);
      if (end < 0) throw new Error(msg("A single-quoted string is never closed. Check the quotes in the command."));
      cur += src.slice(i + 1, end);
      i = end + 1;
      continue;
    }
    if (c === "$" && src[i + 1] === "'") {
      i += 2;
      let closed = false;
      while (i < src.length) {
        const d = src[i];
        if (d === "'") {
          closed = true;
          i++;
          break;
        }
        if (d === "\\") {
          const e = src[i + 1];
          const simple: Record<string, string> = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", '"': '"', a: "\x07", b: "\b", e: "\x1b", E: "\x1b", f: "\f", v: "\v", "?": "?" };
          if (e in simple) {
            cur += simple[e];
            i += 2;
          } else if (e === "x") {
            const m = /^[0-9a-fA-F]{1,2}/.exec(src.slice(i + 2));
            cur += m ? String.fromCharCode(parseInt(m[0], 16)) : "\\x";
            i += 2 + (m ? m[0].length : 0);
          } else if (e === "u" || e === "U") {
            const m = (e === "u" ? /^[0-9a-fA-F]{1,4}/ : /^[0-9a-fA-F]{1,8}/).exec(src.slice(i + 2));
            cur += m ? String.fromCodePoint(parseInt(m[0], 16)) : "\\" + e;
            i += 2 + (m ? m[0].length : 0);
          } else if (e !== undefined && /[0-7]/.test(e)) {
            const m = /^[0-7]{1,3}/.exec(src.slice(i + 1))!;
            cur += String.fromCharCode(parseInt(m[0], 8));
            i += 1 + m[0].length;
          } else {
            cur += "\\" + (e ?? "");
            i += 2;
          }
          continue;
        }
        cur += d;
        i++;
      }
      if (!closed) throw new Error(msg("A $'…' string is never closed. Check the quotes in the command."));
      continue;
    }
    if (c === '"') {
      i++;
      let closed = false;
      while (i < src.length) {
        const d = src[i];
        if (d === '"') {
          closed = true;
          i++;
          break;
        }
        if (d === "\\") {
          const e = src[i + 1];
          if (e === "\n") {
            i += 2;
            continue;
          }
          if (e === '"' || e === "\\" || e === "$" || e === "`") {
            cur += e;
            i += 2;
            continue;
          }
        }
        cur += d;
        i++;
      }
      if (!closed) throw new Error(msg("A double-quoted string is never closed. Check the quotes in the command."));
      continue;
    }
    cur += c;
    i++;
  }
  push();
  return words;
}

type Opt = { key: string; arg: boolean };

const LONG: Record<string, Opt> = {
  request: { key: "X", arg: true },
  header: { key: "H", arg: true },
  data: { key: "d", arg: true },
  "data-ascii": { key: "d", arg: true },
  "data-raw": { key: "data-raw", arg: true },
  "data-binary": { key: "data-binary", arg: true },
  "data-urlencode": { key: "data-urlencode", arg: true },
  json: { key: "json", arg: true },
  user: { key: "u", arg: true },
  form: { key: "F", arg: true },
  "form-string": { key: "form-string", arg: true },
  cookie: { key: "b", arg: true },
  "user-agent": { key: "A", arg: true },
  referer: { key: "e", arg: true },
  get: { key: "G", arg: false },
  head: { key: "I", arg: false },
  location: { key: "L", arg: false },
  "location-trusted": { key: "L", arg: false },
  insecure: { key: "k", arg: false },
  compressed: { key: "compressed", arg: false },
  url: { key: "url", arg: true },
  proxy: { key: "x", arg: true },
  "oauth2-bearer": { key: "oauth2-bearer", arg: true },
  range: { key: "r", arg: true },
  "upload-file": { key: "T", arg: true },
  output: { key: "o", arg: true },
  "max-time": { key: "m", arg: true },
  "connect-timeout": { key: "connect-timeout", arg: true },
  "cookie-jar": { key: "c", arg: true },
  "write-out": { key: "w", arg: true },
  "dump-header": { key: "D", arg: true },
  cert: { key: "E", arg: true },
  cacert: { key: "cacert", arg: true },
  key: { key: "key", arg: true },
  "proxy-user": { key: "U", arg: true },
  retry: { key: "retry", arg: true },
  "retry-delay": { key: "retry-delay", arg: true },
  "retry-max-time": { key: "retry-max-time", arg: true },
  "max-redirs": { key: "max-redirs", arg: true },
  "limit-rate": { key: "limit-rate", arg: true },
  resolve: { key: "resolve", arg: true },
  "connect-to": { key: "connect-to", arg: true },
  interface: { key: "interface", arg: true },
  config: { key: "K", arg: true },
  ciphers: { key: "ciphers", arg: true },
  "unix-socket": { key: "unix-socket", arg: true },
  "aws-sigv4": { key: "aws-sigv4", arg: true },
  "request-target": { key: "request-target", arg: true },
  "trace": { key: "trace", arg: true },
  "trace-ascii": { key: "trace", arg: true },
  stderr: { key: "stderr", arg: true },
  "speed-limit": { key: "speed-limit", arg: true },
  "speed-time": { key: "speed-time", arg: true },
  "keepalive-time": { key: "keepalive-time", arg: true },
  "expect100-timeout": { key: "expect100-timeout", arg: true },
  "proto": { key: "proto", arg: true },
  "proto-redir": { key: "proto", arg: true },
  "variable": { key: "variable", arg: true },
  "url-query": { key: "url-query", arg: true },
  digest: { key: "digest", arg: false },
  ntlm: { key: "ntlm", arg: false },
  basic: { key: "basic", arg: false },
  anyauth: { key: "anyauth", arg: false },
};

const SHORT: Record<string, Opt> = {
  X: { key: "X", arg: true },
  H: { key: "H", arg: true },
  d: { key: "d", arg: true },
  u: { key: "u", arg: true },
  F: { key: "F", arg: true },
  b: { key: "b", arg: true },
  A: { key: "A", arg: true },
  e: { key: "e", arg: true },
  G: { key: "G", arg: false },
  I: { key: "I", arg: false },
  L: { key: "L", arg: false },
  k: { key: "k", arg: false },
  x: { key: "x", arg: true },
  r: { key: "r", arg: true },
  T: { key: "T", arg: true },
  o: { key: "o", arg: true },
  m: { key: "m", arg: true },
  c: { key: "c", arg: true },
  w: { key: "w", arg: true },
  D: { key: "D", arg: true },
  E: { key: "E", arg: true },
  U: { key: "U", arg: true },
  K: { key: "K", arg: true },
  y: { key: "speed-time", arg: true },
  Y: { key: "speed-limit", arg: true },
  z: { key: "z", arg: true },
  C: { key: "C", arg: true },
  Q: { key: "Q", arg: true },
  t: { key: "t", arg: true },
};

/** Options that only change curl's own output or verbosity: dropped silently. */
const QUIET = new Set(["s", "S", "v", "i", "f", "#", "n", "N", "O", "J", "R", "q", "silent", "show-error", "verbose", "include", "fail", "fail-with-body", "progress-bar", "no-progress-meter", "remote-name", "remote-header-name", "no-buffer", "http1.1", "http2", "http2-prior-knowledge", "http1.0", "0", "tlsv1.2", "tlsv1.3", "tlsv1", "1", "2", "3", "4", "6", "ipv4", "ipv6", "globoff", "g", "path-as-is", "styled-output", "no-keepalive", "tcp-nodelay", "remote-time", "create-dirs", "raw", "tr-encoding", "ssl", "ssl-reqd", "no-sessionid", "fail-early", "disable", "q"]);

export type ParsedCurl = { request: HttpRequest; warnings: string[] };

type DataPiece = { kind: "d" | "data-raw" | "data-binary" | "data-urlencode" | "json"; value: string };

/** Parses a cURL command line into a normalised request plus warnings for anything not carried over. */
export function parseCurl(command: string, t: Translate = en): ParsedCurl {
  const words = tokenize(command.trim());
  if (!words.length) throw new Error(msg("Paste a cURL command, for example: curl https://api.example.com/users"));
  let start = 0;
  while (start < words.length && (words[start] === "$" || words[start] === "sudo")) start++;
  if (/^curl(\.exe)?$/i.test(words[start] ?? "")) start++;
  else if (words[start]?.toLowerCase().endsWith("/curl")) start++;

  const req = emptyRequest();
  const warnings: string[] = [];
  const data: DataPiece[] = [];
  const parts: MultipartPart[] = [];
  let explicitMethod: string | undefined;
  let get = false;
  let head = false;
  const urls: string[] = [];
  const queryAdds: string[] = [];
  let user: string | undefined;
  const warned = new Set<string>();
  const warn = (text: string) => {
    if (!warned.has(text)) {
      warned.add(text);
      warnings.push(text);
    }
  };

  const apply = (key: string, value: string, flag: string) => {
    switch (key) {
      case "X":
        explicitMethod = value.toUpperCase();
        break;
      case "H": {
        const idx = value.indexOf(":");
        if (idx < 0) {
          if (value.endsWith(";")) req.headers.push({ name: value.slice(0, -1).trim(), value: "" });
          else if (value.startsWith("@")) warn(t("{flag} {value} reads headers from a file, which isn't available here. Paste the headers instead.", { flag, value }));
          else warn(t("Ignored header \"{value}\": a header needs the form \"Name: value\".", { value }));
          break;
        }
        const name = value.slice(0, idx).trim();
        const v = value.slice(idx + 1).trim();
        if (!v && !value.endsWith(";")) {
          // `-H "Accept:"` removes a default curl header; nothing to send.
          break;
        }
        req.headers.push({ name, value: v });
        break;
      }
      case "d":
      case "data-raw":
      case "data-binary":
      case "data-urlencode":
      case "json":
        data.push({ kind: key, value });
        break;
      case "u":
        user = value;
        break;
      case "F":
      case "form-string": {
        const eq = value.indexOf("=");
        if (eq < 0) {
          warn(t("Ignored form field \"{value}\": it needs the form name=value.", { value }));
          break;
        }
        const name = value.slice(0, eq);
        let v = value.slice(eq + 1);
        if (key === "F" && (v.startsWith("@") || v.startsWith("<"))) {
          const literal = v.startsWith("<");
          v = v.slice(1);
          let contentType: string | undefined;
          const segs = v.split(";");
          const path = segs[0];
          for (const s of segs.slice(1)) {
            const m = /^type=(.+)$/.exec(s.trim());
            if (m) contentType = m[1];
          }
          if (literal) {
            parts.push({ name, value: path, file: true, contentType });
            warn(t("-F {name}=<{path} sends the file's contents as a text field; the code attaches it as a file. Adjust if the server expects plain text.", { name, path }));
          } else parts.push({ name, value: path, file: true, contentType });
        } else {
          let contentType: string | undefined;
          if (key === "F") {
            const m = /^(.*?);type=([^;]+)$/.exec(v);
            if (m) {
              v = m[1];
              contentType = m[2];
            }
          }
          parts.push({ name, value: v, contentType });
        }
        break;
      }
      case "b":
        if (value.includes("=")) {
          const existing = req.headers.find((h) => h.name.toLowerCase() === "cookie");
          if (existing) existing.value = `${existing.value}; ${value}`;
          else req.headers.push({ name: "Cookie", value });
        } else warn(t("{flag} {value} reads cookies from a file, which can't be converted. Add a Cookie header instead.", { flag, value }));
        break;
      case "A":
        req.headers.push({ name: "User-Agent", value });
        break;
      case "e":
        req.headers.push({ name: "Referer", value: value.replace(/;auto$/, "") });
        break;
      case "G":
        get = true;
        break;
      case "I":
        head = true;
        break;
      case "L":
        req.followRedirects = true;
        break;
      case "k":
        req.insecure = true;
        break;
      case "compressed":
        req.compressed = true;
        break;
      case "url":
        urls.push(value);
        break;
      case "url-query":
        queryAdds.push(value.startsWith("+") ? value.slice(1) : value);
        break;
      case "x":
        warn(t("Proxy {value} is not carried over: configure a proxy in your HTTP client or environment (for example HTTPS_PROXY).", { value }));
        break;
      case "oauth2-bearer":
        req.headers.push({ name: "Authorization", value: `Bearer ${value}` });
        break;
      case "r":
        req.headers.push({ name: "Range", value: `bytes=${value}` });
        break;
      case "T":
        warn(t("{flag} {value} uploads a file with PUT. The converted code sends no body; read the file and send it yourself.", { flag, value }));
        if (!explicitMethod) explicitMethod = "PUT";
        break;
      case "o":
      case "D":
      case "w":
      case "c":
      case "stderr":
      case "trace":
        break;
      case "m":
      case "connect-timeout":
        warn(t("Timeout {flag} {value} is not included in the generated code. Add your client's timeout option if you need one.", { flag, value }));
        break;
      case "E":
      case "cacert":
      case "key":
        warn(t("Client certificate option {flag} is not converted. Configure TLS certificates in your HTTP client.", { flag }));
        break;
      case "digest":
      case "ntlm":
      case "anyauth":
        warn(t("{flag} authentication is not converted; the code uses Basic auth with the same user and password.", { flag }));
        break;
      case "basic":
        break;
      default:
        warn(t("Ignored {option}: it has no equivalent in the generated code.", { option: value ? `${flag} ${value}` : flag }));
    }
  };

  for (let i = start; i < words.length; i++) {
    const w = words[i];
    if (w === "--") {
      urls.push(...words.slice(i + 1));
      break;
    }
    if (w.startsWith("--") && w.length > 2) {
      let name = w.slice(2);
      let inline: string | undefined;
      const eq = name.indexOf("=");
      if (eq > 0 && !LONG[name]) {
        inline = name.slice(eq + 1);
        name = name.slice(0, eq);
      }
      if (name.startsWith("no-") && !LONG[name] && !QUIET.has(name)) {
        // --no-location, --no-compressed… just turn the option off.
        const base = name.slice(3);
        if (base === "location") req.followRedirects = false;
        if (base === "compressed") req.compressed = false;
        if (base === "insecure") req.insecure = false;
        continue;
      }
      if (QUIET.has(name)) continue;
      const opt = LONG[name];
      if (!opt) {
        warn(t("Ignored unknown option --{name}.", { name }));
        continue;
      }
      if (opt.arg) {
        const v = inline ?? words[++i];
        if (v === undefined) throw new UiError(msg("--{name} needs a value after it."), { name });
        apply(opt.key, v, `--${name}`);
      } else apply(opt.key, "", `--${name}`);
      continue;
    }
    if (w.startsWith("-") && w.length > 1) {
      // Short options may be combined (-sSL) and may carry their value (-XPOST).
      for (let j = 1; j < w.length; j++) {
        const ch = w[j];
        if (QUIET.has(ch)) continue;
        const opt = SHORT[ch];
        if (!opt) {
          warn(t("Ignored unknown option -{ch}.", { ch }));
          continue;
        }
        if (opt.arg) {
          const rest = w.slice(j + 1);
          const v = rest || words[++i];
          if (v === undefined) throw new UiError(msg("-{ch} needs a value after it."), { ch });
          apply(opt.key, v, `-${ch}`);
          break;
        }
        apply(opt.key, "", `-${ch}`);
      }
      continue;
    }
    urls.push(w);
  }

  if (!urls.length) throw new Error(msg("No URL found. Add the address to request, for example curl https://api.example.com/users"));
  if (urls.length > 1) warn(t("The command requests {count} URLs; only the first ({first}) is converted.", { count: urls.length, first: urls[0] }));

  let url = urls[0];
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) {
    url = `http://${url}`;
    warn(t("The URL has no scheme, so http:// was assumed (curl does the same)."));
  }
  for (const q of queryAdds) url = appendQuery(url, q);

  if (user !== undefined) {
    const c = user.indexOf(":");
    if (c < 0) {
      req.auth = { type: "basic", user, password: "" };
      warn(t("-u {user} has no password; curl would prompt for it. The code uses an empty password.", { user }));
    } else req.auth = { type: "basic", user: user.slice(0, c), password: user.slice(c + 1) };
  }

  // Assemble the body.
  const pieces: string[] = [];
  let isJson = false;
  for (const p of data) {
    if (p.kind === "json") isJson = true;
    if ((p.kind === "d" || p.kind === "data-binary" || p.kind === "json") && p.value.startsWith("@")) {
      req.bodyFromFile = p.value.slice(1);
      warn(t("The body is read from the file {value}. The code leaves a placeholder; load the file's contents there.", { value: p.value.slice(1) }));
      pieces.push(`<contents of ${p.value.slice(1)}>`);
      continue;
    }
    if (p.kind === "data-urlencode") {
      const v = p.value;
      const eq = v.indexOf("=");
      const at = v.indexOf("@");
      if (eq === 0) pieces.push(encodeComponent(v.slice(1), true));
      else if (eq > 0 && (at < 0 || eq < at)) pieces.push(`${v.slice(0, eq)}=${encodeComponent(v.slice(eq + 1), true)}`);
      else if (at >= 0) {
        warn(t("--data-urlencode {v} reads a file, which isn't available here; a placeholder is used.", { v }));
        pieces.push(at === 0 ? "<file contents>" : `${v.slice(0, at)}=<file contents>`);
      } else pieces.push(encodeComponent(v, true));
      continue;
    }
    // curl strips CR/LF from -d @file only; inline data is sent as-is.
    pieces.push(p.value);
  }

  if (parts.length && pieces.length) warn(t("The command mixes -F and -d. curl refuses that; only the -F form fields are converted."));

  if (get && pieces.length) {
    url = appendQuery(url, pieces.join("&"));
  } else if (parts.length) {
    req.body = { type: "multipart", parts };
  } else if (pieces.length) {
    const text = pieces.join("&");
    if (isJson) {
      if (!findHeader(req, "content-type")) req.headers.push({ name: "Content-Type", value: "application/json" });
      if (!findHeader(req, "accept")) req.headers.push({ name: "Accept", value: "application/json" });
    } else if (!findHeader(req, "content-type")) {
      req.headers.push({ name: "Content-Type", value: "application/x-www-form-urlencoded" });
    }
    const ct = findHeader(req, "content-type")?.value ?? "";
    let parsed: unknown;
    let ok = false;
    if (/json/i.test(ct) && !req.bodyFromFile) {
      try {
        parsed = JSON.parse(text);
        ok = true;
      } catch {
        warn(t("The Content-Type is JSON but the body is not valid JSON, so it is sent as plain text."));
      }
    }
    req.body = ok ? { type: "json", text, value: parsed } : { type: "text", text };
  }

  const hasBody = req.body.type !== "none";
  req.method = explicitMethod ?? (head ? "HEAD" : get ? "GET" : hasBody ? "POST" : "GET");
  req.url = url;
  return { request: req, warnings };
}
