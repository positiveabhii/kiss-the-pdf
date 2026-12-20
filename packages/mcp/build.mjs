// Bundle src/ (and the website code it imports via "@/…") into dist/index.js.
// npm dependencies stay external: they are installed with the package.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(here, "package.json"), "utf8"));
const external = [...Object.keys(pkg.dependencies ?? {}), "pdfjs-dist/*", "@modelcontextprotocol/server/*", "docx"];

await build({
  entryPoints: [path.join(here, "src/index.ts")],
  outfile: path.join(here, "dist/index.js"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  sourcemap: false,
  legalComments: "none",
  alias: { "@": path.resolve(here, "../../src") },
  external,
  define: { __VERSION__: JSON.stringify(pkg.version) },
  logLevel: "info",
});
