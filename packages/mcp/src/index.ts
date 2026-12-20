#!/usr/bin/env node
/**
 * kissthepdf-mcp: a local MCP server.
 *
 *   kissthepdf-mcp            stdio (Claude Desktop, Claude Code, Cursor, VS Code, Gemini CLI, Codex…)
 *   kissthepdf-mcp --http     Streamable HTTP on 127.0.0.1 (for ChatGPT through your own tunnel)
 */
// Over stdio, stdout carries the protocol: route every stray console.log to stderr (runs before any tool does).
console.log = console.error;
console.info = console.error;
console.debug = console.error;

import { randomBytes, timingSafeEqual } from "node:crypto";
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from "node:http";
import { Readable } from "node:stream";

import { createMcpHandler } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

import { allowedRoots } from "./files";
import { createServer, VERSION } from "./server";
import { installImageShims } from "./shims";

const HELP = `kissthepdf-mcp ${VERSION}: PDF and image tools for AI apps, running on your computer.

Usage:
  kissthepdf-mcp                 Serve over stdio (what most AI apps expect)
  kissthepdf-mcp --http          Serve over HTTP at http://127.0.0.1:8787/mcp/<token>
      --port <n>                 Port (default 8787)
      --token <secret>           Secret part of the URL (default: random; or KISSTHEPDF_TOKEN)

Environment:
  KISSTHEPDF_ALLOWED_DIRS        Folders the tools may read and write, separated by "${process.platform === "win32" ? ";" : ":"}" (default: your home folder)
  KISSTHEPDF_DIR                 Folder that relative paths start from (default: the working directory)

Docs: https://www.kissthepdf.space/mcp`;

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function toRequest(req: IncomingMessage, url: URL): Promise<Request> {
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
    else if (v !== undefined) headers.set(k, v);
  }
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const chunks: Buffer[] = [];
  let size = 0;
  if (hasBody) {
    for await (const c of req) {
      size += (c as Buffer).length;
      if (size > 8 * 1024 * 1024) throw new Error("Request body too large");
      chunks.push(c as Buffer);
    }
  }
  return new Request(url, { method: req.method, headers, body: hasBody ? Buffer.concat(chunks) : undefined });
}

async function send(res: ServerResponse, r: Response): Promise<void> {
  res.statusCode = r.status;
  r.headers.forEach((v, k) => res.setHeader(k, v));
  if (!r.body) return void res.end();
  Readable.fromWeb(r.body as import("node:stream/web").ReadableStream).pipe(res);
}

function serveHttp(): void {
  const port = Number(arg("--port") ?? process.env.PORT ?? 8787);
  const token = arg("--token") ?? process.env.KISSTHEPDF_TOKEN ?? randomBytes(18).toString("base64url");
  const handler = createMcpHandler(() => createServer());
  const base = `/mcp/${token}`;

  const http = createHttpServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
      const bearer = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
      const pathOk = url.pathname === base || url.pathname === `${base}/`;
      const bearerOk = url.pathname.replace(/\/$/, "") === "/mcp" && !!bearer && sameSecret(bearer, token);
      if (!pathOk && !bearerOk) {
        res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
        return;
      }
      await send(res, await handler.fetch(await toRequest(req, url)));
    } catch (err) {
      console.error(err);
      if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain" });
      res.end("Internal error");
    }
  });

  // Loopback only: reach it from outside through a tunnel you control.
  http.listen(port, "127.0.0.1", () => {
    console.error(
      [
        `KissThePDF MCP ${VERSION} (HTTP) on http://127.0.0.1:${port}${base}`,
        `Files allowed in: ${allowedRoots().join(", ")}`,
        "For ChatGPT, expose this port with your own HTTPS tunnel and add https://<tunnel-host>" + base + " as the connector URL.",
        "Anyone with that URL can use these tools on the allowed folders: keep it private, and narrow KISSTHEPDF_ALLOWED_DIRS.",
      ].join("\n")
    );
  });
  const stop = () => http.close(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

function main(): void {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.error(HELP);
    return;
  }
  if (process.argv.includes("--version") || process.argv.includes("-v")) {
    console.error(VERSION);
    return;
  }
  installImageShims();
  if (process.argv.includes("--http")) serveHttp();
  else serveStdio(() => createServer(), { onerror: (e) => console.error(e) });
}

main();
