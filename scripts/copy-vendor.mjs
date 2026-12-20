// Copies browser-side engines that must be served as static files (not
// bundled) into public/vendor. Runs before `dev` and `build`.
//
// qpdf-wasm is an Emscripten build: a UMD script that defines a global
// `Module` factory plus a .wasm binary it fetches at runtime. Bundling it
// through Turbopack would pull in its Node branches (fs/path), so it is
// loaded with a <script> tag on demand instead — only by the tools that
// need it (encrypt / decrypt / permissions).
import { cpSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const qpdfDist = dirname(require.resolve("@neslinesli93/qpdf-wasm/dist/qpdf.js"));
const out = join(root, "public", "vendor", "qpdf");
mkdirSync(out, { recursive: true });
for (const f of ["qpdf.js", "qpdf.wasm"]) cpSync(join(qpdfDist, f), join(out, f));
console.log("[copy-vendor] qpdf-wasm → public/vendor/qpdf");

// tesseract.js (OCR PDF) starts a Web Worker from `workerPath` and that worker
// importScripts() one WebAssembly core build from `corePath`, picked by the
// browser's SIMD support. Serving both from our own origin means the only
// third-party download OCR makes is the language data. The tool creates
// LSTM-only workers, so only the three *-lstm builds are needed (each .wasm.js
// has its WebAssembly binary inlined).
const tessOut = join(root, "public", "vendor", "tesseract");
mkdirSync(tessOut, { recursive: true });
const tessDist = dirname(require.resolve("tesseract.js/dist/worker.min.js"));
const tessCore = dirname(require.resolve("tesseract.js-core/package.json"));
for (const f of ["worker.min.js", "worker.min.js.LICENSE.txt"]) cpSync(join(tessDist, f), join(tessOut, f));
for (const f of [
  "tesseract-core-lstm.wasm.js",
  "tesseract-core-simd-lstm.wasm.js",
  "tesseract-core-relaxedsimd-lstm.wasm.js",
]) {
  cpSync(join(tessCore, f), join(tessOut, f));
}
// Both packages are Apache-2.0: ship their licence texts with the copies.
cpSync(join(tessDist, "..", "LICENSE.md"), join(tessOut, "LICENSE.tesseract.js.md"));
cpSync(join(tessCore, "LICENSE"), join(tessOut, "LICENSE.tesseract.js-core.txt"));
console.log("[copy-vendor] tesseract.js → public/vendor/tesseract");

// lamejs (MP3 export) is LGPL-3.0. It is kept as a separate, unmodified and
// replaceable file, loaded with importScripts() only by the MP3 export worker
// (public/audio/mp3-worker.js) and never bundled into the app, so the rest
// of KissThePDF stays MIT. Its licence text ships next to it.
const lameOut = join(root, "public", "vendor", "lame");
mkdirSync(lameOut, { recursive: true });
const lameDir = dirname(require.resolve("lamejs/package.json"));
cpSync(join(lameDir, "lame.min.js"), join(lameOut, "lame.min.js"));
cpSync(join(lameDir, "LICENSE"), join(lameOut, "LICENSE"));
console.log("[copy-vendor] lamejs → public/vendor/lame");
