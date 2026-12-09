// Bundles scripts/proof/harness/browser.ts (and the app modules it imports)
// for the browser with rolldown, which is already installed as part of
// vite/vitest. Output goes to a temp dir, never into the repo.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { ROOT } from "./paths.mjs";

export async function bundleHarness() {
  const { build } = await import("rolldown");
  const dir = mkdtempSync(join(tmpdir(), "kissthepdf-proof-harness-"));
  await build({
    input: join(ROOT, "scripts/proof/harness/browser.ts"),
    platform: "browser",
    resolve: { alias: { "@": join(ROOT, "src") } },
    transform: { define: { "process.env.NODE_ENV": '"production"' } },
    onLog(level, log, handler) {
      if (log.code === "MODULE_LEVEL_DIRECTIVE" || /use client/.test(log.message)) return;
      if (level === "warn") return; // keep the run output readable; errors still throw
      handler(level, log);
    },
    output: { dir, format: "esm", entryFileNames: "browser.js", chunkFileNames: "[name]-[hash].js" },
  });
  return dir;
}
