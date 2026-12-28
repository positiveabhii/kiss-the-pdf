import { readFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { expect, it } from "vitest";

import { extractLinks } from "./extract-links";

it("joins wrapped URL paths and queries without absorbing prose, another link or another page", async () => {
  const bytes = readFileSync(new URL("./__fixtures__/wrapped-links.pdf", import.meta.url));
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true });
  try {
    const links = await extractLinks(await task.promise);
    expect(links.map(({ page, target }) => [page, target])).toEqual([
      [1, "https://example.org/guides/getting-started?lang=en&page=2"],
      [1, "https://www.example.org/about/us"],
      [1, "https://example.com/"],
      [1, "https://one.example/"],
      [1, "https://two.example/path"],
      [2, "mailto:john@example.org"],
      [2, "https://example.org/query?topic=foo#part"],
    ]);
  } finally {
    await task.destroy();
  }
});

it("keeps a query value on the next line and avoids duplicating an annotated link", async () => {
  const doc = {
    numPages: 1,
    getPage: async () => ({
      getAnnotations: async () => [{ subtype: "Link", url: "https://example.org/docs/index.html" }],
      getTextContent: async () => ({
        items: ["https://example.org/docs/", "index.html", "https://example.org/?q=", "maps and more"]
          .map((str) => ({ str, hasEOL: true })),
      }),
      cleanup() {},
    }),
  } as unknown as Parameters<typeof extractLinks>[0];
  expect(await extractLinks(doc)).toEqual([
    { page: 1, kind: "web", target: "https://example.org/docs/index.html" },
    { page: 1, kind: "text", target: "https://example.org/?q=maps" },
  ]);
});
