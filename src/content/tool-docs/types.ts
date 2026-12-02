/**
 * Reference data for one tool's docs page (/docs/tools/<id>), stored as
 * src/content/tool-docs/data/<id>.json.
 *
 * Every statement must come from the tool's code (`sources` lists the files it
 * was derived from): real defaults, real limits, real error messages. Nothing
 * is invented and nothing is padded. A tool whose code does not support at
 * least 300 words of such content sets `index: false` and is served noindex.
 *
 * Checked by scripts/check-tool-docs.mjs.
 */
export interface ToolDoc {
  /** Tool id from src/config/tools.ts; also the file name. */
  id: string;
  /** false: the page is noindex and left out of the sitemap. */
  index: boolean;
  /** Required when `index` is false: why the page has no unique value yet. */
  noindexReason?: string;
  /** Repo-relative files this document was derived from. */
  sources: string[];
  /** Meta description, 110 to 158 characters. */
  metaDescription: string;
  /** First paragraph of the page. */
  intro: string;
  howItWorks: {
    /** Libraries, browser APIs or algorithms doing the work, e.g. "pdf-lib". */
    engine: string[];
    body: string[];
  };
  /** Every setting the tool exposes. Empty when the tool has none. */
  options: { name: string; default: string; description: string }[];
  limits: {
    /** Accepted file types. */
    inputs: string;
    /** What the tool produces. */
    output: string;
    /** Size and count limits the code enforces. */
    fileSize: string;
    /** Browser features the tool depends on. */
    browsers: string;
    /** How it behaves on phones and touch screens. */
    mobile: string;
    /** Further limits: things the tool does not do or cannot keep. */
    notes: string[];
  };
  /** Errors this tool can show, with the cause and what to do. */
  errors: { message: string; cause: string; fix: string }[];
  privacy: {
    summary: string;
    /** What happens to the file, in order. */
    steps: string[];
  };
  /** Concrete situations where this tool is the right one. */
  useCases: string[];
  /** Ids of related tools. */
  related: string[];
}
