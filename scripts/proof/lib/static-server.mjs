// Tiny static server for the browser harness: public/ at the root (fonts,
// qpdf, corpus), the harness bundle under /__proof/, and pdf.js files for
// the worker URL the bundle resolves relative to itself.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

import { ROOT } from "./paths.mjs";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".pdf": "application/pdf", ".ttf": "font/ttf", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".map": "application/json" };

export function startStaticServer(bundleDir) {
  const server = createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file;
    const pdfjs = url.indexOf("/pdfjs-dist/");
    if (url === "/__proof/" || url === "/__proof/index.html") {
      res.writeHead(200, { "content-type": "text/html" });
      res.end('<!doctype html><meta charset="utf-8"><title>proof harness</title><body><script type="module" src="/__proof/browser.js"></script></body>');
      return;
    } else if (pdfjs >= 0) file = join(ROOT, "node_modules", url.slice(pdfjs + 1));
    else if (url.startsWith("/__proof/")) file = join(bundleDir, url.slice("/__proof/".length));
    else file = join(ROOT, "public", url);
    file = normalize(file);
    if (!(file.startsWith(ROOT) || file.startsWith(bundleDir)) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}
