import type { Bank, DocData, DocKind, Party, Template } from "./model";
import { msg } from "@/i18n/msg";

/**
 * Drafts and "my business details", kept in this browser's localStorage only.
 * Every access is guarded: private windows and blocked storage just mean
 * nothing is remembered.
 */

const PROFILE_KEY = "kp.business.profile.v1";
const DRAFTS_KEY = "kp.business.drafts.v1";
const currentKey = (slot: string) => `kp.business.current.${slot}.v1`;
const MAX_DRAFTS = 40;

export type Profile = {
  from: Party;
  bank: Bank;
  logo: string;
  signature: string;
  signatory: string;
  currency: string;
  template: Template;
  accent: string;
};

export type Draft = { id: string; kind: DocKind; savedAt: number; data: DocData };

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refused (storage full or blocked). */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const loadProfile = () => read<Profile>(PROFILE_KEY);
export const saveProfile = (p: Profile) => write(PROFILE_KEY, p);
export function clearProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* ignore */
  }
}

/** The working document of one page (`slot` is the kind, plus the preset for variant pages). */
export const loadCurrent = (slot: string) => read<DocData>(currentKey(slot));
export const saveCurrent = (slot: string, d: DocData) => write(currentKey(slot), d);

export const listDrafts = () => (read<Draft[]>(DRAFTS_KEY) ?? []).filter((x) => x && x.data && x.id).sort((a, b) => b.savedAt - a.savedAt);

export function saveDraft(d: DocData, id?: string): { ok: boolean; id: string } {
  const drafts = listDrafts();
  const draftId = id ?? `d${Date.now().toString(36)}`;
  const next = [{ id: draftId, kind: d.kind, savedAt: Date.now(), data: d }, ...drafts.filter((x) => x.id !== draftId)].slice(0, MAX_DRAFTS);
  return { ok: write(DRAFTS_KEY, next), id: draftId };
}

export function deleteDraft(id: string) {
  write(DRAFTS_KEY, listDrafts().filter((x) => x.id !== id));
}

export function profileFrom(d: DocData): Profile {
  return { from: d.from, bank: d.bank, logo: d.logo, signature: d.signature, signatory: d.signatory, currency: d.currency, template: d.template, accent: d.accent };
}

/** Shrinks an uploaded image to at most `max` px and returns a PNG data URL (keeps transparency, fits in storage). */
export async function imageToDataUrl(file: File, max = 600): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(msg("Choose an image file (PNG, JPG, WebP or SVG)."));
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || max;
    const h = img.naturalHeight || max;
    const s = Math.min(1, max / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * s));
    canvas.height = Math.max(1, Math.round(h * s));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } catch {
    throw new Error(msg("Couldn't read that image. Try a PNG or JPG."));
  } finally {
    URL.revokeObjectURL(url);
  }
}
