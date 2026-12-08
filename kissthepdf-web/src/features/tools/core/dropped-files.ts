/**
 * Reading a drop that may contain folders.
 *
 * `DataTransfer.files` lists a dropped folder as one unreadable pseudo-file,
 * so folders are walked through the entries API instead
 * (`webkitGetAsEntry`, supported by every current browser despite the name).
 * Nothing is read here: a `File` is only a handle until its bytes are asked for.
 */

/** Stop walking once this many files have been found, so a huge tree can't hang the tab. */
const MAX_FILES_PER_DROP = 2000;

export interface DroppedFolder {
  name: string;
  /** Every file inside, at any depth, sorted by path. Hidden files (".DS_Store") are left out. */
  files: File[];
}

export interface DropContents {
  /** Files dropped directly. */
  files: File[];
  folders: DroppedFolder[];
}

/**
 * The entries have to be taken from the event synchronously — the
 * DataTransfer is emptied as soon as the drop handler returns. This does that
 * part and hands back a function for the asynchronous walk.
 */
export function captureDrop(dt: DataTransfer): () => Promise<DropContents> {
  const files: File[] = [];
  const dirs: FileSystemDirectoryEntry[] = [];

  const items = dt.items ? Array.from(dt.items) : [];
  if (items.length === 0) {
    files.push(...Array.from(dt.files));
  } else {
    for (const item of items) {
      if (item.kind !== "file") continue;
      const entry = typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null;
      if (entry?.isDirectory) {
        dirs.push(entry as FileSystemDirectoryEntry);
      } else {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
  }

  return async () => {
    const budget = { left: MAX_FILES_PER_DROP };
    const folders: DroppedFolder[] = [];
    for (const dir of dirs) {
      const found: { path: string; file: File }[] = [];
      await walk(dir, "", found, budget);
      found.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: "base" }));
      folders.push({ name: dir.name, files: found.map((f) => f.file) });
    }
    return { files, folders };
  };
}

async function walk(
  dir: FileSystemDirectoryEntry,
  prefix: string,
  out: { path: string; file: File }[],
  budget: { left: number }
): Promise<void> {
  const reader = dir.createReader();
  // readEntries returns the listing in chunks; an empty chunk means the end.
  for (;;) {
    if (budget.left <= 0) return;
    const chunk = await new Promise<FileSystemEntry[]>((resolve) => reader.readEntries(resolve, () => resolve([])));
    if (chunk.length === 0) return;
    for (const entry of chunk) {
      if (budget.left <= 0) return;
      if (entry.name.startsWith(".")) continue;
      const path = `${prefix}${entry.name}`;
      if (entry.isDirectory) {
        await walk(entry as FileSystemDirectoryEntry, `${path}/`, out, budget);
      } else if (entry.isFile) {
        const file = await new Promise<File | null>((resolve) =>
          (entry as FileSystemFileEntry).file(resolve, () => resolve(null))
        );
        if (file) {
          out.push({ path, file });
          budget.left--;
        }
      }
    }
  }
}
