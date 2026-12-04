export type ToolCategory =
  | "Organization"
  | "Pages"
  | "Convert"
  | "Edit"
  | "Security"
  | "Forms"
  | "Enhancement"
  | "Reading"
  | "Design"
  | "Developer"
  | "Data"
  | "Business"
  | "Utilities"
  | "Fonts"
  | "Text"
  | "Social";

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
  /** ISO date (YYYY-MM-DD) the tool's copy was last checked; shown as "Updated" and used as dateModified. Defaults to the site-wide review date. */
  updated?: string;
  /** Heading above this tool's preset links (e.g. "All 117 free font families"). Defaults to "Ready-made presets". */
  presetsHeading?: string;
};

export type CategoryGroup = {
  category: ToolCategory;
  tools: ToolDefinition[];
};
