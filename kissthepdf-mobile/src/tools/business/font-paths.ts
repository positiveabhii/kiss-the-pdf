/**
 * Which of the website's PDF fonts ship inside the app, and where.
 *
 * The copied renderers (business/doc/pdf.ts, resume/fonts.ts) ask for fonts by
 * their website path ("/fonts/library/inter/Inter-Regular.ttf"). The app
 * bundles a subset of those files under assets/fonts (all SIL OFL, licence
 * next to each family) and maps the website path to the bundled file. Pure,
 * so it is unit-tested without React Native.
 */

/** Resume font families bundled in the app: every font a resume template uses. */
export const BUNDLED_RESUME_SLUGS = [
  "source-sans-3",
  "inter",
  "ibm-plex-sans",
  "lato",
  "roboto",
  "open-sans",
  "work-sans",
  "dm-sans",
  "figtree",
  "manrope",
  "nunito-sans",
  "poppins",
  "pt-serif",
  "source-serif-4",
  "eb-garamond",
  "spectral",
  "libre-baskerville",
  "montserrat",
  "raleway",
  "playfair-display",
] as const;

/** Families only the business documents use. */
const DOC_ONLY_SLUGS = ["nunito", "source-code-pro"] as const;

const BUNDLED_SLUGS = new Set<string>([...BUNDLED_RESUME_SLUGS, ...DOC_ONLY_SLUGS]);

/**
 * Website font path → path of the bundled file relative to the app root
 * ("assets/fonts/…"), or null if the app doesn't ship that font.
 */
export function bundledFontPath(webPath: string): string | null {
  const noto = /^\/fonts\/(NotoSans-(?:Regular|Bold)\.ttf)$/.exec(webPath);
  if (noto) return `assets/fonts/${noto[1]}`;
  const lib = /^\/fonts\/library\/([a-z0-9-]+)\/([A-Za-z0-9-]+\.ttf)$/.exec(webPath);
  if (lib && BUNDLED_SLUGS.has(lib[1])) return `assets/fonts/pdf/${lib[1]}/${lib[2]}`;
  return null;
}

export const isBundledResumeFont = (slug: string) => slug === "noto-sans" || (BUNDLED_RESUME_SLUGS as readonly string[]).includes(slug);
