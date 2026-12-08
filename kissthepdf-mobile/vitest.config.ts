import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = fileURLToPath(new URL("./src", import.meta.url));

/** Unit tests for pure logic (ported web modules + mobile logic). Runs in Node, no React Native. */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@web\/(.*)$/, replacement: `${src}/web/$1` },
      { find: /^@\/(.*)$/, replacement: `${src}/$1` },
    ],
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    testTimeout: 30000,
  },
});
