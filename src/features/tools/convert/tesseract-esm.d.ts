/**
 * tesseract.js ships a self-contained browser ES module next to its CommonJS
 * source. Importing that file directly keeps the Node worker code (fs,
 * worker_threads, node-fetch) out of the bundler's sight entirely.
 */
declare module "tesseract.js/dist/tesseract.esm.min.js" {
  const tesseract: typeof import("tesseract.js");
  export default tesseract;
}
