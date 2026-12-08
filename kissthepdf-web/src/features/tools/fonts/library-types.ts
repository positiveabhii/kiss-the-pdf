/** Shape of src/features/tools/fonts/library.generated.ts (written by scripts/fonts/fetch-library.mjs). */
export type GeneratedFamily = {
  slug: string;
  family: string;
  designer: string;
  /** Licence key from the family's METADATA.pb in google/fonts. */
  license: "OFL" | "APACHE2" | "UFL";
  licenseName: string;
  /** Licence text shipped next to the fonts, e.g. "OFL.txt". */
  licenseFile: string;
  copyright: string;
  gfCategory: string;
  dateAdded: string;
  /** Every character set the full family covers (the TTFs contain all of them). */
  subsets: string[];
  variable: boolean;
  /** Weights the family offers (100–900). */
  weights: number[];
  italic: boolean;
  /** WOFF2 preview faces, relative to /fonts/library/<slug>/. */
  preview: { file: string; subset: string; style: string; weight: string; unicodeRange: string | null }[];
  /** Static TTFs for the download ZIP, relative to /fonts/library/<slug>/. */
  ttf: { file: string; weight: number; style: string; bytes: number }[];
};
