import type { Locale } from "./locales";
import type { Catalog } from "./format";
import { loadCatalog } from "./catalogs";
import scopes from "./catalog/_scopes.json";
import type { ToolLoaders } from "@/features/tools/types";
import { organizationTools } from "@/features/tools/organization/registry";
import { pagesTools } from "@/features/tools/pages/registry";
import { convertTools } from "@/features/tools/convert/registry";
import { editTools } from "@/features/tools/edit/registry";
import { securityTools } from "@/features/tools/security/registry";
import { formsTools } from "@/features/tools/forms/registry";
import { enhancementTools } from "@/features/tools/enhancement/registry";
import { readingTools } from "@/features/tools/reading/registry";
import { aiTools } from "@/features/tools/ai/registry";
import { designTools } from "@/features/tools/design/registry";
import { developerTools } from "@/features/tools/developer/registry";
import { dataTools } from "@/features/tools/data/registry";
import { businessTools } from "@/features/tools/business/registry";
import { utilitiesTools } from "@/features/tools/utilities/registry";
import { secureTools } from "@/features/tools/secure/registry";
import { webdevTools } from "@/features/tools/webdev/registry";
import { everydayTools } from "@/features/tools/everyday/registry";
import { fontsTools } from "@/features/tools/fonts/registry";
import { textTools } from "@/features/tools/text/registry";
import { socialTools } from "@/features/tools/social/registry";
import { resumeTools } from "@/features/tools/resume/registry";
import { promptTools } from "@/features/tools/prompts/registry";
import { filesTools } from "@/features/tools/files/registry";
import { deviceTools } from "@/features/tools/device/registry";
import { imageTools } from "@/features/tools/image/registry";
import { audioTools } from "@/features/tools/audio/registry";
import { videoTools } from "@/features/tools/video/registry";
import { focusTools } from "@/features/tools/focus/registry";

/*
 * The interface strings a page sends to the browser. A full catalog is over a
 * megabyte, so the root layout ships only the shell (header, sidebar, search,
 * shared components) and each tool page adds the strings its tool can show.
 * Which string belongs where is computed by scripts/i18n-extract.mjs from the
 * import graph (src/i18n/catalog/_scopes.json). Server Components keep using
 * the full catalog through getT().
 */

const AREAS: Record<string, ToolLoaders> = {
  organization: organizationTools,
  pages: pagesTools,
  convert: convertTools,
  edit: editTools,
  security: securityTools,
  forms: formsTools,
  enhancement: enhancementTools,
  reading: readingTools,
  ai: aiTools,
  design: designTools,
  developer: developerTools,
  data: dataTools,
  business: businessTools,
  utilities: utilitiesTools,
  secure: secureTools,
  webdev: webdevTools,
  everyday: everydayTools,
  fonts: fontsTools,
  text: textTools,
  social: socialTools,
  resume: resumeTools,
  prompts: promptTools,
  files: filesTools,
  device: deviceTools,
  image: imageTools,
  audio: audioTools,
  video: videoTools,
  focus: focusTools,
};

const toolArea = new Map<string, string>();
for (const [area, loaders] of Object.entries(AREAS)) for (const id of Object.keys(loaders)) if (!toolArea.has(id)) toolArea.set(id, area);

const areaKeys = scopes.areas as Record<string, string[]>;

function pick(catalog: Catalog, keys: readonly string[]): Catalog {
  const out: Catalog = {};
  for (const k of keys) if (catalog[k] !== undefined) out[k] = catalog[k];
  return out;
}

const cache = new Map<string, Catalog>();

async function cached(locale: Locale, name: string, keys: () => readonly string[]): Promise<Catalog> {
  if (locale === "en") return {};
  const id = `${locale}:${name}`;
  let c = cache.get(id);
  if (!c) {
    c = pick(await loadCatalog(locale), keys());
    cache.set(id, c);
  }
  return c;
}

const pageKeys = scopes.pages as Record<string, string[]>;

/** Strings for a client component that lives in a route folder, by its path under src/app (no extension). */
export function pageCatalog(locale: Locale, path: string): Promise<Catalog> {
  return cached(locale, `page:${path}`, () => pageKeys[path] ?? []);
}

/** Strings every page needs in the browser. */
export function shellCatalog(locale: Locale): Promise<Catalog> {
  return cached(locale, "shell", () => scopes.shell);
}

/** Strings a tool's interface needs, on top of the shell. Unknown ids get every tool string. */
export function toolCatalog(locale: Locale, toolId: string): Promise<Catalog> {
  const area = toolArea.get(toolId);
  if (area && areaKeys[area]) return cached(locale, `area:${area}`, () => areaKeys[area]);
  return cached(locale, "areas", () => Object.values(areaKeys).flat());
}
