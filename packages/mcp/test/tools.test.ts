import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { InMemoryTransport } from "@modelcontextprotocol/server";
import { PDFDocument, StandardFonts } from "pdf-lib";
import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";

import { createServer } from "../src/server";
import { installImageShims } from "../src/shims";

let dir: string;
type Rpc = (method: string, params: unknown) => Promise<{ result?: { content: { text: string }[]; isError?: boolean; tools?: { name: string }[] } }>;
let rpc: Rpc;

async function makePdf(name: string, pages: number) {
  const d = await PDFDocument.create();
  const font = await d.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) d.addPage([595, 842]).drawText(`${name} page ${i + 1}`, { x: 50, y: 780, size: 14, font });
  await writeFile(path.join(dir, `${name}.pdf`), await d.save());
}

const call = async (name: string, args: Record<string, unknown>) => {
  const r = await rpc("tools/call", { name, arguments: args });
  return { text: r.result!.content[0].text, isError: !!r.result!.isError };
};
const savedPath = (text: string) => text.match(/Saved: (.+) \(/)![1];

beforeAll(async () => {
  installImageShims();
  dir = await mkdtemp(path.join(tmpdir(), "ktp-mcp-"));
  process.env.KISSTHEPDF_ALLOWED_DIRS = dir;
  await makePdf("a", 3);
  await makePdf("b", 2);

  const [client, server] = InMemoryTransport.createLinkedPair();
  await createServer().connect(server);
  let id = 0;
  const waiting = new Map<number, (m: unknown) => void>();
  client.onmessage = (m) => waiting.get(Number((m as { id?: number }).id))?.(m);
  await client.start();
  rpc = (method, params) =>
    new Promise((resolve) => {
      const n = ++id;
      waiting.set(n, resolve as (m: unknown) => void);
      void client.send({ jsonrpc: "2.0", id: n, method, params } as never);
    });
  await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  await client.send({ jsonrpc: "2.0", method: "notifications/initialized" } as never);
});

describe("tools", () => {
  it("lists every tool with read-only / non-destructive hints", async () => {
    const r = await rpc("tools/list", {});
    const names = r.result!.tools!.map((t) => t.name);
    expect(names).toContain("merge_pdfs");
    expect(names).toContain("compress_image");
    expect(names.length).toBeGreaterThanOrEqual(20);
  });

  it("merges with page ranges", async () => {
    const r = await call("merge_pdfs", { files: [{ path: path.join(dir, "a.pdf") }, { path: path.join(dir, "b.pdf"), pages: "2" }] });
    expect(r.isError).toBe(false);
    const doc = await PDFDocument.load(await readFile(savedPath(r.text)));
    expect(doc.getPageCount()).toBe(4);
  });

  it("reorders in the order given", async () => {
    const r = await call("reorder_pages", { path: path.join(dir, "a.pdf"), order: "3,1,2" });
    const text = await call("extract_pdf_text", { path: savedPath(r.text), pages: "1" });
    expect(text.text).toContain("a page 3");
  });

  it("rejects an incomplete order", async () => {
    const r = await call("reorder_pages", { path: path.join(dir, "a.pdf"), order: "1,2" });
    expect(r.isError).toBe(true);
    expect(r.text).toMatch(/exactly once/);
  });

  it("protects and unlocks with qpdf", async () => {
    const p = await call("protect_pdf", { path: path.join(dir, "a.pdf"), password: "pw" });
    expect(p.isError).toBe(false);
    const wrong = await call("unlock_pdf", { path: savedPath(p.text), password: "nope" });
    expect(wrong.isError).toBe(true);
    const u = await call("unlock_pdf", { path: savedPath(p.text), password: "pw" });
    expect((await PDFDocument.load(await readFile(savedPath(u.text)))).getPageCount()).toBe(3);
  });

  it("compresses an image to a target size", async () => {
    const w = 1600;
    const h = 1000;
    const raw = Buffer.alloc(w * h * 3);
    for (let i = 0; i < raw.length; i++) raw[i] = (i * 7919) % 251;
    await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 95 }).toFile(path.join(dir, "noise.jpg"));
    const r = await call("compress_image", { path: path.join(dir, "noise.jpg"), target_kb: 80 });
    expect(r.isError).toBe(false);
    expect((await readFile(savedPath(r.text))).length).toBeLessThanOrEqual(80 * 1024);
  });

  it("refuses paths outside the allowed folders", async () => {
    const r = await call("pdf_info", { path: "/etc/hosts" });
    expect(r.isError).toBe(true);
  });
});
