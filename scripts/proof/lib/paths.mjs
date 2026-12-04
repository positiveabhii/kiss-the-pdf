import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const PROOF_PUBLIC = join(ROOT, "public", "proof");
export const CORPUS_DIR = join(PROOF_PUBLIC, "corpus");
export const SCREENS_DIR = join(PROOF_PUBLIC, "screens");
export const GALLERY_DIR = join(PROOF_PUBLIC, "gallery");
export const CONTENT_DIR = join(ROOT, "src", "content", "proof");
