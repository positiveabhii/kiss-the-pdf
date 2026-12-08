import { childPath, isContainer } from "./path";

/**
 * Search over a JSON document for the tree viewer: every key or scalar value
 * that contains the query (case-insensitive), in document order, plus the
 * set of container paths that must be open to show them.
 */
export type TreeSearch = { matches: string[]; ancestors: Set<string>; truncated: boolean };

export function searchJson(root: unknown, query: string, limit = 2000): TreeSearch {
  const q = query.trim().toLowerCase();
  const matches: string[] = [];
  const ancestors = new Set<string>();
  if (!q) return { matches, ancestors, truncated: false };
  let truncated = false;
  // Explicit stack (document order: push children in reverse), each with its ancestor chain length.
  const stack: { v: unknown; path: string; key: string | null; parents: string[] }[] = [{ v: root, path: "$", key: null, parents: [] }];
  while (stack.length) {
    const { v, path, key, parents } = stack.pop()!;
    const keyHit = key !== null && key.toLowerCase().includes(q);
    const valueHit = !isContainer(v) && String(v).toLowerCase().includes(q);
    if (keyHit || valueHit) {
      if (matches.length >= limit) {
        truncated = true;
        break;
      }
      matches.push(path);
      for (const p of parents) ancestors.add(p);
    }
    if (isContainer(v)) {
      const next = [...parents, path];
      if (Array.isArray(v)) {
        for (let i = v.length - 1; i >= 0; i--) stack.push({ v: v[i], path: childPath(path, i), key: null, parents: next });
      } else {
        const keys = Object.keys(v);
        for (let i = keys.length - 1; i >= 0; i--) stack.push({ v: (v as Record<string, unknown>)[keys[i]], path: childPath(path, keys[i]), key: keys[i], parents: next });
      }
    }
  }
  return { matches, ancestors, truncated };
}

/** Short summary of a container: "{3 keys}" / "[12 items]". */
export function summary(v: unknown): string {
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? "" : "s"}`;
  if (isContainer(v)) {
    const n = Object.keys(v).length;
    return `${n} key${n === 1 ? "" : "s"}`;
  }
  return "";
}
