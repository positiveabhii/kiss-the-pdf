/**
 * HTML/CSS/JS playground: builds the preview document. The preview runs in an
 * iframe with sandbox="allow-scripts" only, so the user's code gets a unique
 * opaque origin: it cannot read this site's cookies, storage or DOM. Console
 * output reaches the page through postMessage, tagged with a per-run token.
 */

export type Lang = "html" | "css" | "js";
export type LogLevel = "log" | "info" | "warn" | "error" | "debug" | "table" | "clear";

export type ConsoleMessage = { token: string; level: LogLevel; args: string[]; source: "kp-playground" };

export const MESSAGE_SOURCE = "kp-playground";

/**
 * Serialises a value for the console panel, like DevTools would show it:
 * strings as-is at the top level, objects as compact JSON, errors with stack,
 * cycles and depth handled.
 */
export function formatValue(value: unknown, top = true, seen: WeakSet<object> = new WeakSet(), depth = 0): string {
  if (typeof value === "string") return top ? value : JSON.stringify(value);
  if (value === undefined) return "undefined";
  if (value === null) return "null";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "symbol") return value.toString();
  if (typeof value === "function") return `ƒ ${value.name || "anonymous"}()`;
  if (value instanceof Error) return value.stack && value.stack.includes(value.message) ? value.stack : `${value.name}: ${value.message}`;
  if (typeof value !== "object") return String(value);
  if (seen.has(value)) return "[Circular]";
  if (depth > 4) return Array.isArray(value) ? "[…]" : "{…}";
  seen.add(value);
  try {
    if (Array.isArray(value)) return `[${value.map((v) => formatValue(v, false, seen, depth + 1)).join(", ")}]`;
    if (value instanceof Date) return value.toISOString();
    if (value instanceof RegExp) return value.toString();
    if (value instanceof Map) return `Map(${value.size}) {${[...value].map(([k, v]) => `${formatValue(k, false, seen, depth + 1)} => ${formatValue(v, false, seen, depth + 1)}`).join(", ")}}`;
    if (value instanceof Set) return `Set(${value.size}) {${[...value].map((v) => formatValue(v, false, seen, depth + 1)).join(", ")}}`;
    const ctor = (value as { constructor?: { name?: string } }).constructor?.name;
    const entries = Object.keys(value).map((k) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${formatValue((value as Record<string, unknown>)[k], false, seen, depth + 1)}`);
    const prefix = ctor && ctor !== "Object" ? `${ctor} ` : "";
    return `${prefix}{${entries.join(", ")}}`;
  } finally {
    seen.delete(value);
  }
}

/**
 * The script injected first into the preview. It is stringified from a real
 * function so it stays valid JS; `formatValue` travels with it.
 */
function bridge(token: string, source: string) {
  const send = (level: string, args: unknown[]) => {
    let out: string[];
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- injected helper
      out = args.map((a) => (globalThis as any).__kpFormat(a));
    } catch {
      out = args.map((a) => String(a));
    }
    try {
      parent.postMessage({ source, token, level, args: out }, "*");
    } catch {
      /* cloning failed; nothing to do */
    }
  };
  const c = console as unknown as Record<string, (...a: unknown[]) => void>;
  for (const level of ["log", "info", "warn", "error", "debug", "table"]) {
    const original = c[level];
    c[level] = (...args: unknown[]) => {
      send(level, args);
      try {
        original.apply(console, args);
      } catch {
        /* ignore */
      }
    };
  }
  const clear = c.clear;
  c.clear = () => {
    send("clear", []);
    try {
      clear.call(console);
    } catch {
      /* ignore */
    }
  };
  addEventListener("error", (e: ErrorEvent) => {
    const where = e.lineno ? ` (line ${e.lineno}${e.colno ? `:${e.colno}` : ""})` : "";
    send("error", [`Uncaught ${e.message || "error"}${where}`]);
  });
  addEventListener("unhandledrejection", (e: PromiseRejectionEvent) => {
    send("error", ["Uncaught (in promise)", e.reason]);
  });
}

const escapeScript = (s: string) => s.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
const escapeStyle = (s: string) => s.replace(/<\/style/gi, "<\\/style");

/** The full preview document. `withBridge=false` builds the plain export file. */
export function buildDocument({ html, css, js }: Record<Lang, string>, opts: { token?: string; withBridge?: boolean; title?: string } = {}): string {
  const { token = "", withBridge = true, title = "Playground" } = opts;
  const bridgeJs = withBridge
    ? `<script>(function(){var __kpFormat=${formatValue.toString()};globalThis.__kpFormat=function(v){return __kpFormat(v,true,new WeakSet(),0)};(${bridge.toString()})(${JSON.stringify(token)},${JSON.stringify(MESSAGE_SOURCE)});})();</script>`
    : "";
  // A full document pasted into the HTML pane: inject CSS/JS into it instead of nesting <html>.
  if (/<html[\s>]/i.test(html) || /<!doctype/i.test(html)) {
    let doc = html;
    const headInject = `${bridgeJs}${css.trim() ? `<style>${escapeStyle(css)}</style>` : ""}`;
    doc = /<head[^>]*>/i.test(doc) ? doc.replace(/<head([^>]*)>/i, `<head$1>${headInject}`) : doc.replace(/<html([^>]*)>/i, `<html$1><head>${headInject}</head>`);
    const tail = js.trim() ? `<script>${escapeScript(js)}\n</script>` : "";
    return /<\/body>/i.test(doc) ? doc.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${tail}</body>`) : doc + tail;
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replace(/</g, "&lt;")}</title>
${bridgeJs}<style>
${escapeStyle(css)}
</style>
</head>
<body>
${html}
<script>
${escapeScript(js)}
</script>
</body>
</html>
`;
}

/** Validates a message from the preview iframe (source window is checked by the caller). */
export function isConsoleMessage(data: unknown, token: string): data is ConsoleMessage {
  if (!data || typeof data !== "object") return false;
  const d = data as Partial<ConsoleMessage>;
  return d.source === MESSAGE_SOURCE && d.token === token && typeof d.level === "string" && Array.isArray(d.args);
}

export const SAMPLES: Record<"page" | "css" | "js", Record<Lang, string>> = {
  page: {
    html: `<main class="card">
  <h1>Hello, playground</h1>
  <p>Edit the HTML, CSS and JavaScript. The preview updates as you type.</p>
  <button id="btn">Clicked 0 times</button>
</main>`,
    css: `body {
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #fdf6e3;
}
.card {
  background: white;
  border: 2px solid #1d1d1f;
  border-radius: 14px;
  padding: 24px 28px;
  box-shadow: 4px 4px 0 #1d1d1f;
  max-width: 420px;
}
button {
  font: inherit;
  font-weight: 700;
  padding: 8px 14px;
  border: 2px solid #1d1d1f;
  border-radius: 999px;
  background: #7c5cff;
  color: white;
  cursor: pointer;
}`,
    js: `let count = 0;
const btn = document.getElementById("btn");
btn.addEventListener("click", () => {
  count++;
  btn.textContent = \`Clicked \${count} time\${count === 1 ? "" : "s"}\`;
  console.log("click", { count, at: new Date().toLocaleTimeString() });
});
console.info("Ready. Click the button and watch this console.");`,
  },
  css: {
    html: `<div class="stage">
  <div class="box">CSS</div>
  <div class="box">is</div>
  <div class="box">fun</div>
</div>`,
    css: `:root {
  --accent: #7c5cff;
}
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #fdf6e3, #e8e0ff);
  font-family: system-ui, sans-serif;
}
.stage {
  display: flex;
  gap: 16px;
}
.box {
  width: 90px;
  height: 90px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: var(--accent);
  color: white;
  font-weight: 800;
  font-size: 20px;
  animation: bob 1.6s ease-in-out infinite;
}
.box:nth-child(2) { animation-delay: 0.2s; background: #ff7a59; }
.box:nth-child(3) { animation-delay: 0.4s; background: #2bb673; }
@keyframes bob {
  50% { transform: translateY(-14px) rotate(-4deg); }
}`,
    js: "",
  },
  js: {
    html: `<p>Open the console below. Output from <code>console.log</code> appears there.</p>`,
    css: `body { font-family: system-ui, sans-serif; padding: 16px; }`,
    js: `// Try any JavaScript. console.log, warn, error and table are captured.
const people = [
  { name: "Asha", age: 31 },
  { name: "Ben", age: 25 },
  { name: "Chen", age: 42 },
];
const average = people.reduce((sum, p) => sum + p.age, 0) / people.length;
console.log("Average age:", average);
console.table(people);
console.warn("Sorted:", [...people].sort((a, b) => a.age - b.age).map((p) => p.name));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await wait(300);
  console.info("Async work done after 300 ms");
})();`,
  },
};
