import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Tests for the proof scripts' measuring helpers (the app's own tests live under src/).
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("../../src", import.meta.url)) } },
  test: { environment: "node", include: ["scripts/proof/**/*.test.ts"], root: fileURLToPath(new URL("../..", import.meta.url)) },
});
