export type ToolCategory =
  | "Organization"
  | "Pages"
  | "Convert"
  | "Edit"
  | "Security"
  | "Forms"
  | "Enhancement"
  | "Reading"
  | "Privacy"
  | "Images"
  | "Audio"
  | "Video"
  | "Design"
  | "Developer"
  | "Data"
  | "Business"
  | "Utilities"
  | "Fonts"
  | "Text"
  | "Social"
  | "Prompts";

export type ToolStatus = "implemented" | "partially_implemented" | "planned" | "active" | "placeholder";

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  href: string;
  icon: string;
  status: ToolStatus;
  
  // SEO Metadata
  seoTitle: string;
  seoDescription: string;
  keywords?: string[];
  
  // Extended SEO Content
  seoH1?: string;
  seoSubtitle?: string;
  seoAboutHeading?: string;
  seoH2s?: string[];
  introParagraph?: string;
  howTo?: {
    name: string;
    description: string;
    steps: { name: string; text: string }[];
  };
  faqs?: { question: string; answer: string }[];
  relatedTools?: string[]; // Array of tool IDs

  // Optional extras for the tool page template (all backward compatible).
  /** Short, factual capability lines (e.g. "Target size from 50 KB to 5 MB"). Shown on the page and used as schema.org featureList. */
  features?: string[];
  /**
   * ISO date (YYYY-MM-DD) the tool was last changed, shown as "Updated" and used as dateModified.
   * Overrides the git-derived date in src/config/generated/tool-dates.json (scripts/gen-tool-dates.mjs);
   * with neither, the page shows no date.
   */
  updated?: string;
  /** Heading above this tool's preset links (e.g. "All 117 free font families"). Defaults to "Ready-made presets". */
  presetsHeading?: string;
  /**
   * Reference tables shown in the page's "About" section as real, accessible HTML tables
   * (a caption, a header row and body rows; the first cell of each row is its row header).
   * Every row should have one cell per column.
   */
  tables?: { caption: string; columns: string[]; rows: string[][] }[];
  /**
   * One short, factual line shown directly under the H1, server-rendered (e.g. a dated source line and
   * "not tax advice" on YMYL pages). May contain `[Text](url)` links like FAQ answers.
   */
  notice?: string;
};

export type CategoryGroup = {
  category: ToolCategory;
  tools: ToolDefinition[];
};
