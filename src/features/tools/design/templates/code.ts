import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type CodeFrame = { name: string; css: string; stops: string[] | null };

const lg = (a: string, b: string) => ({ css: `linear-gradient(135deg,${a},${b})`, stops: [a, b] });

/** Backgrounds behind the code window. */
export const CODE_FRAMES: CodeFrame[] = [
  { name: "Violet", ...lg("#5b3df5", "#ff9ccf") },
  { name: "Sunset", ...lg("#ff8a6b", "#ffd45c") },
  { name: "Mint", ...lg("#9bebc2", "#7fdbe0") },
  { name: "Deep sea", ...lg("#0f2027", "#2c5364") },
  { name: "Aurora", ...lg("#7c3aed", "#22d3ee") },
  { name: "Peach", ...lg("#fdba74", "#f9a8d4") },
  { name: "Midnight", ...lg("#0f172a", "#312e81") },
  { name: "Lime", ...lg("#bef264", "#22d3ee") },
  { name: "Rose", ...lg("#fb7185", "#a855f7") },
  { name: "Graphite", ...lg("#3f3f46", "#18181b") },
  { name: "Sky", ...lg("#bae6fd", "#c7d2fe") },
  { name: "Cream", css: "#f3ead7", stops: ["#f3ead7"] },
  { name: "White", css: "#ffffff", stops: ["#ffffff"] },
  { name: "None", css: "transparent", stops: null },
];

export type CodeTemplate = TemplateMeta & {
  theme: string;
  frame: string;
  padding: number;
  chrome: "mac" | "windows" | "none";
  lineNumbers: boolean;
  fontSize: number;
  shadow: boolean;
};

type C = Omit<CodeTemplate, keyof TemplateMeta>;
const c = (o: Partial<C> & Pick<C, "theme" | "frame">): C => ({ padding: 48, chrome: "mac", lineNumbers: true, fontSize: 15, shadow: true, ...o });

/** Code card styles by where the image will be used. Your code and title are kept. */
export const CODE_TEMPLATES: CodeTemplate[] = [
  // Social
  { id: "social-violet", name: "Social Snippet", group: msg("Social posts"), description: "Dark code on a violet gradient, made for feeds.", ...c({ theme: "Midnight", frame: "Violet" }) },
  { id: "social-neon", name: "Neon Pop", group: msg("Social posts"), description: "Neon theme on a rose gradient that stands out.", ...c({ theme: "Neon Night", frame: "Rose", padding: 56 }) },
  { id: "social-aurora", name: "Aurora", group: msg("Social posts"), description: "Violet-to-cyan frame for launch threads.", ...c({ theme: "Neon Night", frame: "Aurora" }) },
  { id: "social-light", name: "Light & Airy", group: msg("Social posts"), description: "Light theme on a sky gradient for professional networks.", ...c({ theme: "Slate Light", frame: "Sky" }) },
  { id: "social-compact", name: "Compact Tip", group: msg("Social posts"), description: "Small padding and no line numbers for one-liners.", ...c({ theme: "Midnight", frame: "Violet", padding: 24, fontSize: 14, lineNumbers: false }) },
  // Docs and blogs
  { id: "docs-light", name: "Docs Light", group: msg("Docs & blogs"), description: "Frameless light block that sits inside documentation.", ...c({ theme: "Paper", frame: "None", chrome: "none", shadow: false, padding: 0 }) },
  { id: "blog-embed", name: "Blog Embed", group: msg("Docs & blogs"), description: "Graphite window on cream for articles.", ...c({ theme: "Graphite", frame: "Cream", chrome: "windows" }) },
  { id: "tutorial-step", name: "Tutorial Step", group: msg("Docs & blogs"), description: "Larger text on white for step-by-step guides.", ...c({ theme: "Slate Light", frame: "White", fontSize: 17 }) },
  { id: "readme-hero", name: "README Hero", group: msg("Docs & blogs"), description: "Roomy gradient card for project READMEs.", ...c({ theme: "Slate Light", frame: "Aurora", padding: 80, fontSize: 16 }) },
  { id: "bug-report", name: "Bug Report", group: msg("Docs & blogs"), description: "Plain, readable window for issues and tickets.", ...c({ theme: "Paper", frame: "Cream", chrome: "windows", padding: 32, shadow: false }) },
  // Slides
  { id: "slide-big", name: "Slide · Big Code", group: msg("Slides & talks"), description: "22 px code on a dark frame, readable on projectors.", ...c({ theme: "Midnight", frame: "Midnight", chrome: "none", fontSize: 22, padding: 64 }) },
  { id: "slide-ember", name: "Conference Dark", group: msg("Slides & talks"), description: "Warm dark theme on graphite for talks.", ...c({ theme: "Ember", frame: "Graphite", fontSize: 20, padding: 56 }) },
  { id: "slide-light", name: "Keynote Light", group: msg("Slides & talks"), description: "Light theme on a peach frame for bright decks.", ...c({ theme: "Paper", frame: "Peach", fontSize: 20, padding: 56 }) },
  // Themes
  { id: "ocean-breeze", name: "Ocean Breeze", group: msg("Colour themes"), description: "Ocean theme on a mint gradient.", ...c({ theme: "Ocean", frame: "Mint" }) },
  { id: "deep-sea", name: "Deep Sea", group: msg("Colour themes"), description: "Ocean theme on a deep-sea frame, calm and dark.", ...c({ theme: "Ocean", frame: "Deep sea" }) },
  { id: "candy-shop", name: "Candy Shop", group: msg("Colour themes"), description: "Pink light theme on a peach frame.", ...c({ theme: "Candy", frame: "Peach" }) },
  { id: "forest-walk", name: "Forest Walk", group: msg("Colour themes"), description: "Green dark theme on a lime gradient.", ...c({ theme: "Forest", frame: "Lime" }) },
  { id: "sunset-terminal", name: "Sunset Terminal", group: msg("Colour themes"), description: "Ember theme on a sunset gradient.", ...c({ theme: "Ember", frame: "Sunset" }) },
  { id: "mono-print", name: "Mono Print", group: msg("Colour themes"), description: "Black and white for print and books.", ...c({ theme: "Mono Ink", frame: "White", shadow: false, chrome: "none", padding: 24 }) },
  // Minimal
  { id: "minimal-window", name: "Floating Window", group: msg("Minimal"), description: "Just the window and a shadow, transparent around it.", ...c({ theme: "Graphite", frame: "None" }) },
  { id: "windows-classic", name: "Windows Style", group: msg("Minimal"), description: "Windows title bar on a soft sky frame.", ...c({ theme: "Graphite", frame: "Sky", chrome: "windows" }) },
  { id: "no-chrome-dark", name: "Bare Dark", group: msg("Minimal"), description: "No title bar, dark theme, graphite frame.", ...c({ theme: "Midnight", frame: "Graphite", chrome: "none", padding: 40 }) },
];
