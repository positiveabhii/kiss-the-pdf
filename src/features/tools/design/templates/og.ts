import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type OgLayout = "classic" | "centered" | "split" | "bold" | "quote" | "event" | "minimal";
export type OgPattern = "none" | "dots" | "grid" | "diagonal" | "glow";

export type Og = {
  layout: OgLayout;
  title: string;
  subtitle: string;
  tag: string;
  site: string;
  bg: string;
  bg2: string;
  gradient: boolean;
  angle: number;
  fg: string;
  accent: string;
  pattern: OgPattern;
  /** A system stack key (icon-render FONT_STACKS) or a library key "lib:<slug>". */
  font: string;
};

export type OgText = Pick<Og, "title" | "subtitle" | "tag" | "site">;
export type OgStyle = Omit<Og, keyof OgText>;
export type OgTemplate = TemplateMeta & { style: OgStyle; sample: OgText };

type St = Partial<OgStyle> & Pick<OgStyle, "layout" | "bg" | "fg" | "accent" | "font">;
const st = (o: St): OgStyle => ({ bg2: o.bg, gradient: false, angle: 135, pattern: "none", ...o });
const tx = (title: string, subtitle: string, tag: string, site: string): OgText => ({ title, subtitle, tag, site });

/**
 * 1200×630 social cards by use case. Names, sample copy and people are
 * fictional. Text colours meet WCAG AA on their backgrounds (og.test.ts).
 */
export const OG_TEMPLATES: OgTemplate[] = [
  // Blog and editorial
  { id: "blog-post", name: "Blog Post", group: msg("Blog & editorial"), description: "Warm paper card with a serif headline for articles.", style: st({ layout: "classic", bg: "#fffaf0", fg: "#1a1625", accent: "#5b3df5", pattern: "dots", font: "lib:fraunces" }), sample: tx("Ten habits of teams that ship every week", "What we learned from a year of small, frequent releases.", "Blog", "northwind.blog") },
  { id: "engineering-blog", name: "Engineering Blog", group: msg("Blog & editorial"), description: "Dark grid card for technical write-ups.", style: st({ layout: "classic", bg: "#0f172a", bg2: "#1e293b", gradient: true, angle: 160, fg: "#f8fafc", accent: "#38bdf8", pattern: "grid", font: "lib:inter" }), sample: tx("How we cut our API latency by 60%", "Profiling, caching and one surprising database index.", "Engineering", "dev.acme.example") },
  { id: "long-read", name: "Long Read", group: msg("Blog & editorial"), description: "Quiet editorial layout for essays and features.", style: st({ layout: "minimal", bg: "#f6f1e7", fg: "#1c1917", accent: "#b45309", font: "lib:newsreader" }), sample: tx("The slow return of the personal website", "Why writers are leaving platforms for pages they own.", "Essay · 12 min read", "Field Notes") },
  { id: "newsletter-issue", name: "Newsletter Issue", group: msg("Blog & editorial"), description: "Butter-yellow card for a weekly digest.", style: st({ layout: "minimal", bg: "#fef3c7", fg: "#1c1917", accent: "#b45309", pattern: "dots", font: "lib:young-serif" }), sample: tx("Five tools worth your attention this week", "A short, hand-picked digest for curious makers.", "Issue #112", "The Friday Fold") },
  { id: "recipe", name: "Recipe", group: msg("Blog & editorial"), description: "Warm, appetising card for food blogs.", style: st({ layout: "classic", bg: "#fff7ed", bg2: "#ffedd5", gradient: true, angle: 120, fg: "#431407", accent: "#c2410c", font: "lib:young-serif" }), sample: tx("Crispy masala dosa at home", "A fail-proof batter, two chutneys and a fluffy potato filling.", "Recipe · 30 min", "Kitchen Diaries") },
  // Product and SaaS
  { id: "product-launch", name: "Product Launch", group: msg("Product & SaaS"), description: "Bold gradient with a glow for launch day.", style: st({ layout: "centered", bg: "#4f46e5", bg2: "#a21caf", gradient: true, angle: 135, fg: "#ffffff", accent: "#fde047", pattern: "glow", font: "lib:plus-jakarta-sans" }), sample: tx("Introducing Orbit 2.0", "Plan, track and ship projects in one calm workspace.", "Now available", "orbit.example") },
  { id: "saas-feature", name: "SaaS Feature", group: msg("Product & SaaS"), description: "Split layout with a brand panel for feature pages.", style: st({ layout: "split", bg: "#eef2ff", fg: "#1e1b4b", accent: "#4f46e5", pattern: "dots", font: "lib:sora" }), sample: tx("Automations that run while you sleep", "Trigger workflows from any event, no code required.", "New feature", "Flowdesk") },
  { id: "changelog", name: "Changelog", group: msg("Product & SaaS"), description: "Neo-brutal card for release notes.", style: st({ layout: "bold", bg: "#ffd45c", fg: "#1a1625", accent: "#9bebc2", font: "lib:space-grotesk" }), sample: tx("Dark mode, faster search and 40 fixes", "Everything that shipped in March.", "v3.4", "relay.example") },
  { id: "app-release", name: "App Release", group: msg("Product & SaaS"), description: "Night-sky gradient for mobile app announcements.", style: st({ layout: "centered", bg: "#020617", bg2: "#1e1b4b", gradient: true, angle: 160, fg: "#ffffff", accent: "#a78bfa", pattern: "glow", font: "lib:outfit" }), sample: tx("Pocket Planner is now on Android", "Your week, organised in under a minute a day.", "Download free", "pocketplanner.example") },
  { id: "docs-page", name: "Docs Page", group: msg("Product & SaaS"), description: "Clean white grid card for documentation.", style: st({ layout: "classic", bg: "#ffffff", fg: "#0f172a", accent: "#0369a1", pattern: "grid", font: "lib:inter" }), sample: tx("Authentication: sessions, tokens and SSO", "API reference and guides for the Relay SDK.", "Docs", "docs.relay.example") },
  // Events
  { id: "webinar", name: "Webinar", group: msg("Events"), description: "Date block and details for a live online session.", style: st({ layout: "event", bg: "#f0fdfa", fg: "#134e4a", accent: "#0f766e", font: "lib:plus-jakarta-sans" }), sample: tx("Live webinar: Pricing your SaaS for India", "Thursday · 6:00 PM IST · Free, online", "18 JUN", "growthclub.example") },
  { id: "conference-talk", name: "Conference Talk", group: msg("Events"), description: "Dark stage look for speaker announcements.", style: st({ layout: "event", bg: "#18181b", bg2: "#3f3f46", gradient: true, angle: 135, fg: "#fafafa", accent: "#f97316", pattern: "grid", font: "lib:space-grotesk" }), sample: tx("Designing for the next billion users", "Main stage · Bengaluru Design Week", "09 OCT", "designweek.example") },
  { id: "meetup", name: "Community Meetup", group: msg("Events"), description: "Friendly, bright card for local meetups.", style: st({ layout: "event", bg: "#fef9c3", fg: "#1c1917", accent: "#be185d", pattern: "dots", font: "lib:bricolage-grotesque" }), sample: tx("Frontend Friends Meetup #12", "Talks, pizza and pairing · Koramangala", "27 FEB", "frontendfriends.example") },
  // Media
  { id: "podcast-episode", name: "Podcast Episode", group: msg("Podcast & media"), description: "Plum gradient with a show monogram panel.", style: st({ layout: "split", bg: "#1e0b2e", bg2: "#4a044e", gradient: true, angle: 135, fg: "#ffffff", accent: "#f97362", font: "lib:unbounded" }), sample: tx("Building a calm company with Priya Nair", "On saying no, small teams and profitable growth.", "Episode 48", "Quiet Builders") },
  { id: "video-guide", name: "Video Guide", group: msg("Podcast & media"), description: "High-contrast card for tutorials and videos.", style: st({ layout: "bold", bg: "#ff8a6b", fg: "#1a1625", accent: "#ffd45c", font: "lib:archivo-black" }), sample: tx("Edit a podcast in 10 minutes, free", "Cut, level and export without leaving the browser.", "Watch", "makerclass.example") },
  // Quotes
  { id: "quote-card", name: "Quote Card", group: msg("Quotes & stories"), description: "Large serif quote on charcoal.", style: st({ layout: "quote", bg: "#111827", fg: "#f9fafb", accent: "#facc15", font: "lib:playfair-display" }), sample: tx("Simplicity is not the absence of features. It is the presence of focus.", "Asha Menon, Product Lead", "", "ideas.example") },
  { id: "testimonial", name: "Testimonial", group: msg("Quotes & stories"), description: "Soft pink quote card for customer stories.", style: st({ layout: "quote", bg: "#fdf2f8", fg: "#500724", accent: "#be185d", font: "lib:fraunces" }), sample: tx("We replaced three tools with one and our onboarding time halved.", "Rahul Verma, COO at Brightline", "", "Customer stories") },
  // Careers
  { id: "job-post", name: "Job Post", group: msg("Careers & team"), description: "Fresh green card for open roles.", style: st({ layout: "classic", bg: "#ecfdf5", fg: "#064e3b", accent: "#047857", pattern: "dots", font: "lib:plus-jakarta-sans" }), sample: tx("Senior Frontend Engineer (Remote, India)", "Build the editor used by two million creators. React, TypeScript, Canvas.", "We're hiring", "Canvasly") },
  { id: "team-announcement", name: "Team Announcement", group: msg("Careers & team"), description: "Warm peach card for new hires and milestones.", style: st({ layout: "centered", bg: "#fff7ed", bg2: "#fed7aa", gradient: true, angle: 135, fg: "#431407", accent: "#c2410c", font: "lib:outfit" }), sample: tx("Meera Iyer joins as our Head of Design", "Bringing twelve years of product design to the team.", "Welcome", "Northstar Labs") },
  // Learning
  { id: "online-course", name: "Online Course", group: msg("Learning"), description: "Split layout for course and cohort pages.", style: st({ layout: "split", bg: "#f0fdf4", fg: "#14532d", accent: "#15803d", pattern: "grid", font: "lib:sora" }), sample: tx("Data Analysis with Python: Zero to Dashboard", "12 lessons · Certificate · Beginner friendly", "Free course", "Learnloop") },
  { id: "tutorial", name: "Tutorial", group: msg("Learning"), description: "Bold card for step-by-step guides.", style: st({ layout: "bold", bg: "#a9c8ff", fg: "#1a1625", accent: "#ff9ccf", font: "lib:space-grotesk" }), sample: tx("Make a responsive grid in five lines of CSS", "A step-by-step guide with copy-ready code.", "How-to", "gridnotes.example") },
  // Marketing
  { id: "sale-promo", name: "Sale Promo", group: msg("Marketing"), description: "Hot gradient with glow for limited-time offers.", style: st({ layout: "centered", bg: "#9f1239", bg2: "#c2410c", gradient: true, angle: 120, fg: "#ffffff", accent: "#fde047", pattern: "glow", font: "lib:unbounded" }), sample: tx("Monsoon Sale: up to 50% off", "Three days only. Free shipping on every order.", "Ends Sunday", "shopkart.example") },
  { id: "case-study", name: "Case Study", group: msg("Marketing"), description: "Black editorial card for agency work.", style: st({ layout: "minimal", bg: "#0c0a09", fg: "#fafaf9", accent: "#a3e635", font: "lib:syne" }), sample: tx("How Dhaba Co. tripled online orders in 90 days", "Brand refresh, new menu site and WhatsApp ordering.", "Case study", "Studio Kiln") },
  { id: "portfolio-project", name: "Portfolio Project", group: msg("Marketing"), description: "Stone-grey minimal card for design portfolios.", style: st({ layout: "minimal", bg: "#e7e5e4", fg: "#1c1917", accent: "#dc2626", pattern: "diagonal", font: "lib:bricolage-grotesque" }), sample: tx("Rebrand for a coffee roaster in Coorg", "Identity, packaging and website · 2026", "Project", "Anaya Rao Studio") },
  { id: "property-listing", name: "Property Listing", group: msg("Marketing"), description: "Navy panel card for real-estate listings.", style: st({ layout: "split", bg: "#f8fafc", fg: "#0f172a", accent: "#1e3a5f", font: "lib:fraunces" }), sample: tx("3 BHK lake-view apartment in Whitefield", "1,650 sq ft · Two balconies · Ready to move", "For sale", "Homestead Realty") },
];
