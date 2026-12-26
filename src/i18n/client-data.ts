/**
 * Loads a file scripts/gen-client-data.mjs wrote to src/i18n/generated/ as its
 * own static chunk: downloaded once, cached by the browser, never embedded in a
 * page. The promise is kept, so `use()` sees the same one on every render.
 */
const loaded = new Map<string, Promise<unknown>>();

export function loadClientData<T>(file: string): Promise<T> {
  let promise = loaded.get(file);
  if (!promise) {
    promise = import(`./generated/${file}.json`).then((m: { default: unknown }) => m.default);
    loaded.set(file, promise);
  }
  return promise as Promise<T>;
}
