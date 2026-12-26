/**
 * File names of the client data scripts/gen-client-data.mjs writes. Shared by
 * the generator, the server (which picks a scope) and the client (which loads it).
 */

/** A route-folder client component's strings: "[lang]/(app)/tools/tool-directory" → "page-tools-tool-directory". */
export function pageScopeName(path: string): string {
  const name = path
    .replace(/\[[^\]]*\]|\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return `page-${name}`;
}

/** A tool area's strings ("area-organization"); "area-_all" holds every tool string. */
export function areaScopeName(area: string | undefined): string {
  return `area-${area ?? "_all"}`;
}
