// Copied from kissthepdf-web/src/features/tools/social/post-templates.ts by scripts/sync-from-web.mjs (source sha256 5d7d9756926d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Ready-made designs for the Social Media Post Maker. Each template is data:
 * a layout, sample text written for its use case, colours, fonts and an
 * optional decoration, all drawn by tpl-visual-post.ts. Every composition and
 * every line of sample copy here is original to KissThePDF.
 */

import type { TemplateMeta } from "@/kit/template-types";
import type { PostDesign, PostLayout } from "./tpl-visual-post";
import type { Pattern } from "./tpl-visual-patterns";

export type PostSample = Pick<PostDesign, "headline" | "subtext" | "handle" | "eyebrow" | "cta" | "badge">;
export type PostStyle = Omit<PostDesign, keyof PostSample | "layout" | "focusX" | "focusY" | "scale">;
export type PostTemplate = TemplateMeta & { layout: PostLayout; sample: PostSample; style: PostStyle; group: string; description: string };

const INK = "#1a1625";
const WHITE = "#ffffff";

/** Fills in the style fields a template doesn't set. */
function s(p: Partial<PostStyle> & Pick<PostStyle, "bg" | "fg" | "accent" | "accentInk">): PostStyle {
  return {
    bgType: "solid",
    bg2: p.bg,
    angle: 135,
    dim: 0.5,
    panel: WHITE,
    panelInk: INK,
    font: "montserrat",
    bodyFont: "inter",
    outline: false,
    uppercase: false,
    deco: "none" as Pattern,
    decoA: p.accent,
    decoB: p.bg2 ?? p.accent,
    ...p,
  };
}

const t = (x: Partial<PostSample> & Pick<PostSample, "headline">): PostSample => ({ subtext: "", handle: "@yourbrand", eyebrow: "", cta: "", badge: "", ...x });

export const POST_TEMPLATES: PostTemplate[] = [
  /* ------------------------------------------------------------ Promote */
  {
    id: "product-launch",
    name: "Product launch",
    group: "Promote",
    description: "Announce a new product with a bold label block and a pre-order button.",
    tags: ["new", "launch", "pre-order", "shop"],
    layout: "split",
    sample: t({ eyebrow: "Just launched", badge: "Meet\nLumen", headline: "The desk lamp that follows the daylight", subtext: "Warm in the evening, bright at noon. Ships in two weeks.", cta: "Pre-order today" }),
    style: s({ bg: "#fffaf0", fg: INK, accent: "#5b3df5", accentInk: WHITE, font: "bricolage-grotesque", deco: "none" }),
  },
  {
    id: "flash-sale",
    name: "Flash sale",
    group: "Promote",
    description: "A starburst offer badge and countdown line for a short sale.",
    tags: ["sale", "discount", "offer", "percent off"],
    layout: "badge",
    sample: t({ badge: "40%\nOFF", eyebrow: "48 hours only", headline: "Every notebook and planner", subtext: "Ends Sunday at midnight. No code needed.", cta: "Shop the sale", handle: "yourshop.com" }),
    style: s({ bg: "#111111", fg: WHITE, accent: "#ffd45c", accentInk: INK, font: "archivo-black", deco: "stripes", decoA: "#ffd45c" }),
  },
  {
    id: "weekend-sale",
    name: "Weekend sale band",
    group: "Promote",
    description: "Bright gradient with confetti and the offer on a bottom band.",
    tags: ["sale", "weekend", "store", "festive"],
    layout: "band",
    sample: t({ eyebrow: "Weekend only", headline: "30% off every plant in the shop", subtext: "In store and online, Saturday and Sunday", handle: "greenroom.shop" }),
    style: s({ bgType: "gradient", bg: "#ff9ccf", bg2: "#ffd45c", fg: INK, accent: "#0f5132", accentInk: WHITE, font: "outfit", deco: "confetti", decoA: "#5b3df5", decoB: "#0f5132" }),
  },
  {
    id: "discount-code",
    name: "Discount code card",
    group: "Promote",
    description: "Member offer on a floating card, with the code as the button.",
    tags: ["coupon", "promo code", "voucher", "members"],
    layout: "card",
    sample: t({ eyebrow: "Members only", headline: "Take 15% off your next order", subtext: "Valid on everything except gift cards until the end of the month.", cta: "Code: THANKYOU15" }),
    style: s({ bgType: "gradient", bg: "#5b3df5", bg2: "#2a1a8a", fg: WHITE, accent: "#ffd45c", accentInk: INK, font: "league-spartan", deco: "dots", decoA: WHITE }),
  },
  {
    id: "new-arrival",
    name: "New arrival, editorial",
    group: "Promote",
    description: "Quiet framed layout with a serif title for a new collection.",
    tags: ["fashion", "collection", "boutique", "elegant"],
    layout: "frame",
    sample: t({ eyebrow: "Just in", headline: "The linen collection", subtext: "Breathable pieces for long summer days", handle: "@atelier.name" }),
    style: s({ bg: "#f3ead7", fg: "#2b2118", accent: "#8a5a2b", accentInk: WHITE, font: "instrument-serif", bodyFont: "dm-sans" }),
  },
  {
    id: "giveaway",
    name: "Giveaway",
    group: "Promote",
    description: "Contest post with a WIN badge and simple entry steps.",
    tags: ["contest", "win", "prize", "competition"],
    layout: "badge",
    sample: t({ badge: "WIN", eyebrow: "Giveaway", headline: "A year of free coffee", subtext: "Follow us, like this post and tag a friend to enter.", cta: "Closes Friday" }),
    style: s({ bgType: "gradient", bg: "#0b3d2e", bg2: "#14532d", fg: WHITE, accent: "#ffb4a2", accentInk: INK, font: "unbounded", deco: "sparkles", decoA: "#ffd45c" }),
  },

  /* ----------------------------------------------------------- Business */
  {
    id: "hiring",
    name: "We're hiring",
    group: "Business",
    description: "Role, location and deadline beside a big hiring label.",
    tags: ["job", "recruiting", "careers", "vacancy"],
    layout: "split",
    sample: t({ badge: "We're\nhiring", headline: "Senior product designer", subtext: "Remote in India · Full time · Apply by 30 June", cta: "Apply now", handle: "yourcompany.com/careers" }),
    style: s({ bg: WHITE, fg: INK, accent: "#0f766e", accentInk: WHITE, font: "space-grotesk", bodyFont: "inter" }),
  },
  {
    id: "hiring-perks",
    name: "Join the team",
    group: "Business",
    description: "Hiring post that lists three reasons to apply.",
    tags: ["job", "benefits", "perks", "careers"],
    layout: "list",
    sample: t({ eyebrow: "Now hiring", headline: "Join our customer support team", subtext: "Flexible hours, four-day weeks in summer\nHealth cover for you and your family\nA yearly learning budget", handle: "yourcompany.com/jobs" }),
    style: s({ bg: "#eef2ff", fg: "#1e1b4b", accent: "#4338ca", accentInk: WHITE, font: "outfit", deco: "grid", decoA: "#4338ca" }),
  },
  {
    id: "announcement",
    name: "Big announcement",
    group: "Business",
    description: "Centred news with a sunburst behind it.",
    tags: ["news", "update", "opening", "launch"],
    layout: "centered",
    sample: t({ eyebrow: "Big news", headline: "We're opening our second studio", subtext: "Same team, twice the space. Doors open on 1 August in Pune.", cta: "See the new space" }),
    style: s({ bg: "#ff7a59", fg: INK, accent: INK, accentInk: WHITE, font: "bricolage-grotesque", deco: "rays", decoA: WHITE }),
  },
  {
    id: "testimonial",
    name: "Customer review",
    group: "Business",
    description: "Five stars, a short review and the customer's name on a card.",
    tags: ["review", "testimonial", "feedback", "social proof"],
    layout: "review",
    sample: t({ headline: "They redesigned our menu in a week and orders went up the next month. Friendly, fast and clear about cost.", subtext: "Meera K., cafe owner" }),
    style: s({ bg: "#fde68a", fg: INK, accent: "#c2410c", accentInk: WHITE, panel: WHITE, panelInk: INK, font: "lora", bodyFont: "inter", deco: "blobs", decoA: "#fbbf24", decoB: "#fdba74" }),
  },
  {
    id: "milestone",
    name: "Milestone thank you",
    group: "Business",
    description: "One big number to celebrate subscribers, customers or orders.",
    tags: ["followers", "thank you", "celebration", "number"],
    layout: "stat",
    sample: t({ eyebrow: "Milestone", badge: "10,000", headline: "readers. Thank you for every share and reply.", subtext: "Here's to the next chapter of the newsletter." }),
    style: s({ bgType: "gradient", bg: "#111827", bg2: "#312e81", fg: WHITE, accent: "#f472b6", accentInk: INK, font: "unbounded", deco: "confetti", decoA: "#f472b6", decoB: "#facc15" }),
  },
  {
    id: "service-promo",
    name: "Service offer",
    group: "Business",
    description: "Clean left-aligned pitch for a freelancer or agency service.",
    tags: ["freelance", "agency", "consulting", "services"],
    layout: "left",
    sample: t({ eyebrow: "Taking new clients", headline: "Websites that small businesses can update themselves", subtext: "Fixed price, done in three weeks, training included.", cta: "Book a free call", handle: "yourstudio.in" }),
    style: s({ bg: "#0f172a", fg: "#f8fafc", accent: "#38bdf8", accentInk: INK, font: "inter", deco: "corners", decoA: "#38bdf8" }),
  },

  /* ------------------------------------------------------------- Events */
  {
    id: "event-meetup",
    name: "Community meetup",
    group: "Events",
    description: "Date tile, event name, place and time with an RSVP button.",
    tags: ["event", "meetup", "rsvp", "community"],
    layout: "event",
    sample: t({ badge: "Sat\n14 Jun", headline: "Community design meetup", subtext: "6 pm · Riverside Hall, Bengaluru", cta: "Save your seat" }),
    style: s({ bg: "#fff7ed", fg: "#431407", accent: "#c2410c", accentInk: WHITE, font: "bricolage-grotesque", deco: "arches", decoA: "#fdba74", decoB: "#fed7aa" }),
  },
  {
    id: "webinar",
    name: "Live webinar",
    group: "Events",
    description: "Dark event card for an online talk or workshop.",
    tags: ["webinar", "workshop", "online event", "live"],
    layout: "event",
    sample: t({ badge: "Thu\n3 Jul", eyebrow: "Free live session", headline: "Pricing your freelance work", subtext: "7 pm IST on Zoom · 45 minutes and Q&A", cta: "Register free" }),
    style: s({ bgType: "gradient", bg: "#0b1020", bg2: "#1e293b", fg: WHITE, accent: "#a3e635", accentInk: INK, font: "space-grotesk", deco: "grid", decoA: "#a3e635" }),
  },
  {
    id: "invitation",
    name: "Celebration invite",
    group: "Events",
    description: "Elegant framed invitation for a party, opening or anniversary.",
    tags: ["invitation", "party", "anniversary", "wedding"],
    layout: "frame",
    sample: t({ eyebrow: "You're invited", headline: "Ten years of the bakery", subtext: "Cake, music and old friends · Saturday 21 June, 5 pm", handle: "RSVP to hello@yourbakery.in" }),
    style: s({ bg: "#1f2937", fg: "#fdf6e3", accent: "#d4a373", accentInk: INK, font: "playfair-display", bodyFont: "lora", deco: "sparkles", decoA: "#d4a373" }),
  },
  {
    id: "open-house",
    name: "Open house",
    group: "Events",
    description: "Property viewing with the date tile and address.",
    tags: ["real estate", "property", "viewing", "home"],
    layout: "event",
    sample: t({ badge: "Sun\n22 Jun", eyebrow: "Open house", headline: "Sunny 3 bedroom flat near the park", subtext: "11 am to 2 pm · 14 Lake Road", cta: "Book a viewing" }),
    style: s({ bg: "#ecfdf5", fg: "#064e3b", accent: "#047857", accentInk: WHITE, font: "dm-sans", deco: "halftone", decoA: "#6ee7b7" }),
  },

  /* ---------------------------------------------------------- Education */
  {
    id: "quick-tip",
    name: "Quick tip",
    group: "Education",
    description: "A numbered tip on a card, made for a series.",
    tags: ["tip", "advice", "series", "how to"],
    layout: "card",
    sample: t({ eyebrow: "Tip #12", headline: "Check email twice a day, not twenty times", subtext: "Pick two fixed slots, turn off alerts in between and watch your focus come back.", handle: "@yourname" }),
    style: s({ bg: "#c7f9cc", fg: INK, accent: INK, accentInk: "#c7f9cc", panel: WHITE, panelInk: INK, font: "outfit", deco: "dots", decoA: INK }),
  },
  {
    id: "carousel-cover",
    name: "Carousel cover",
    group: "Education",
    description: "First slide of a swipe post: big promise and a swipe cue.",
    tags: ["carousel", "swipe", "slides", "thread"],
    layout: "left",
    sample: t({ eyebrow: "Save this", headline: "7 mistakes that slow down your website", subtext: "Most take ten minutes to fix.", cta: "Swipe to read →", handle: "@yourname" }),
    style: s({ bg: "#ffd45c", fg: INK, accent: INK, accentInk: "#ffd45c", font: "archivo-black", bodyFont: "inter", deco: "halftone", decoA: INK }),
  },
  {
    id: "checklist",
    name: "Checklist",
    group: "Education",
    description: "Headline and up to six numbered points.",
    tags: ["list", "steps", "checklist", "guide"],
    layout: "list",
    sample: t({ eyebrow: "Before you hit publish", headline: "A five point blog checklist", subtext: "A title under 60 characters\nOne clear question answered\nAlt text on every image\nLinks to two related posts\nA read aloud for typos", handle: "@yourname" }),
    style: s({ bg: WHITE, fg: INK, accent: "#e11d48", accentInk: WHITE, font: "league-spartan", deco: "notebook", decoA: "#93c5fd", decoB: "#fda4af" }),
  },
  {
    id: "lesson-card",
    name: "Lesson explainer",
    group: "Education",
    description: "Classroom-style card for a concept, lesson or definition.",
    tags: ["school", "teacher", "lesson", "study"],
    layout: "card",
    sample: t({ eyebrow: "Lesson 3", headline: "Photosynthesis in one sentence", subtext: "Plants use sunlight to turn water and carbon dioxide into sugar, releasing oxygen as they go.", handle: "@yourclass" }),
    style: s({ bg: "#1e3a8a", fg: WHITE, accent: "#facc15", accentInk: INK, panel: "#fffdf5", panelInk: "#1e293b", font: "fraunces", bodyFont: "dm-sans", deco: "grid", decoA: WHITE }),
  },
  {
    id: "did-you-know",
    name: "Did you know",
    group: "Education",
    description: "A striking fact led by one big figure.",
    tags: ["fact", "statistic", "trivia", "data"],
    layout: "stat",
    sample: t({ eyebrow: "Did you know?", badge: "70%", headline: "of the Earth's surface is covered by water", subtext: "Yet less than 1% of it is fresh water we can easily use.", handle: "@yourname" }),
    style: s({ bgType: "gradient", bg: "#0c4a6e", bg2: "#075985", fg: WHITE, accent: "#7dd3fc", accentInk: INK, font: "league-spartan", deco: "waves", decoA: "#7dd3fc" }),
  },

  /* ----------------------------------------------------------- Creators */
  {
    id: "podcast-episode",
    name: "Podcast episode",
    group: "Creators",
    description: "New episode artwork with guest name and a listen button.",
    tags: ["podcast", "episode", "audio", "guest"],
    layout: "centered",
    sample: t({ eyebrow: "Episode 42", headline: "Building a business on a shoestring", subtext: "with Priya Raman, founder of a two-person studio", cta: "Listen now", handle: "The Small Shop Show" }),
    style: s({ bgType: "gradient", bg: "#18181b", bg2: "#3f3f46", fg: WHITE, accent: "#fb7185", accentInk: INK, font: "league-spartan", deco: "rings", decoA: "#fb7185", decoB: "#fde68a" }),
  },
  {
    id: "newsletter",
    name: "Newsletter issue",
    group: "Creators",
    description: "Editorial frame for a new issue or blog post.",
    tags: ["newsletter", "blog", "article", "issue"],
    layout: "frame",
    sample: t({ eyebrow: "Issue 18", headline: "What I learned from a year without a car", subtext: "Read it free, link in bio", handle: "@yourname" }),
    style: s({ bg: "#fffaf0", fg: INK, accent: "#be123c", accentInk: WHITE, font: "dm-serif-display", bodyFont: "inter" }),
  },

  /* -------------------------------------------------------- Video covers */
  {
    id: "yt-challenge",
    name: "Challenge video",
    group: "Video covers",
    description: "Huge outlined words with a day-count sticker, for challenge videos.",
    tags: ["youtube", "thumbnail", "challenge", "vlog"],
    layout: "thumbnail",
    sample: t({ eyebrow: "I tried it", headline: "30 days without sugar", badge: "Day\n30", handle: "" }),
    style: s({ bgType: "gradient", bg: "#dc2626", bg2: "#7f1d1d", fg: WHITE, accent: "#facc15", accentInk: INK, font: "anton", outline: true, uppercase: true, deco: "rays", decoA: "#fca5a5" }),
  },
  {
    id: "yt-tutorial",
    name: "Tutorial video",
    group: "Video covers",
    description: "Clear tutorial cover with a level label and time sticker.",
    tags: ["youtube", "thumbnail", "tutorial", "how to"],
    layout: "thumbnail",
    sample: t({ eyebrow: "Beginner guide", headline: "Learn spreadsheets in 20 minutes", badge: "20\nmin", handle: "" }),
    style: s({ bg: "#1d4ed8", fg: WHITE, accent: "#fde047", accentInk: INK, font: "archivo-black", outline: true, deco: "grid", decoA: WHITE }),
  },
  {
    id: "yt-review",
    name: "Review video",
    group: "Video covers",
    description: "Verdict-style cover with a score sticker.",
    tags: ["youtube", "thumbnail", "review", "unboxing"],
    layout: "thumbnail",
    sample: t({ eyebrow: "Honest review", headline: "Is this budget phone enough?", badge: "8/10", handle: "" }),
    style: s({ bgType: "gradient", bg: "#111827", bg2: "#374151", fg: WHITE, accent: "#22c55e", accentInk: INK, font: "bebas-neue", outline: true, uppercase: true, deco: "halftone", decoA: "#22c55e" }),
  },
  {
    id: "yt-vlog",
    name: "Vlog cover",
    group: "Video covers",
    description: "Bold left layout made for a photo or frame grab behind it.",
    tags: ["youtube", "thumbnail", "vlog", "photo"],
    layout: "left",
    sample: t({ eyebrow: "Vlog", headline: "We moved to the mountains", subtext: "Week one: no internet, lots of rain", handle: "" }),
    style: s({ bgType: "gradient", bg: "#065f46", bg2: "#0f172a", fg: WHITE, accent: "#fbbf24", accentInk: INK, font: "oswald", bodyFont: "inter", outline: true, uppercase: true, dim: 0.45 }),
  },

  /* ---------------------------------------------------------- Lifestyle */
  {
    id: "recipe",
    name: "Recipe card",
    group: "Lifestyle",
    description: "Dish name with time, servings and key facts as points.",
    tags: ["food", "recipe", "cooking", "kitchen"],
    layout: "list",
    sample: t({ eyebrow: "Weeknight recipe", headline: "One-pan lemon garlic pasta", subtext: "Ready in 20 minutes\nServes two\nSix pantry ingredients", handle: "@yourkitchen" }),
    style: s({ bg: "#fef3c7", fg: "#3f2a14", accent: "#b45309", accentInk: WHITE, font: "fraunces", bodyFont: "dm-sans", deco: "blobs", decoA: "#fde68a", decoB: "#fcd34d" }),
  },
  {
    id: "travel",
    name: "Travel diary",
    group: "Lifestyle",
    description: "Sunset gradient and a bottom band; add your own trip photo.",
    tags: ["travel", "trip", "holiday", "photo"],
    layout: "band",
    sample: t({ eyebrow: "Travel diary", headline: "Three slow days in Hampi", subtext: "Boulders, ruins and the best sunsets of the year", handle: "@yourname" }),
    style: s({ bgType: "gradient", bg: "#f97316", bg2: "#7c3aed", angle: 180, fg: WHITE, accent: "#fff7ed", accentInk: "#7c2d12", font: "dm-serif-display", bodyFont: "inter", deco: "waves", decoA: "#fed7aa" }),
  },
  {
    id: "fitness",
    name: "Fitness challenge",
    group: "Lifestyle",
    description: "Big goal number on dark with a neon accent.",
    tags: ["fitness", "workout", "running", "gym"],
    layout: "stat",
    sample: t({ eyebrow: "30 day plan", badge: "5 km", headline: "From the sofa to your first run", subtext: "Three short sessions a week. Walk breaks allowed.", cta: "Start Monday", handle: "@yourcoach" }),
    style: s({ bg: "#0a0a0a", fg: WHITE, accent: "#bef264", accentInk: INK, font: "anton", bodyFont: "inter", uppercase: true, deco: "stripes", decoA: "#bef264" }),
  },
  {
    id: "finance-tip",
    name: "Money tip",
    group: "Lifestyle",
    description: "A budgeting rule led by its numbers.",
    tags: ["finance", "money", "budget", "savings"],
    layout: "stat",
    sample: t({ eyebrow: "Money basics", badge: "50/30/20", headline: "A simple way to split your salary", subtext: "Needs, wants, then savings. Adjust it to your city and stage of life.", handle: "@yourname" }),
    style: s({ bg: "#ecfccb", fg: "#14532d", accent: "#15803d", accentInk: WHITE, font: "dm-sans", deco: "dots", decoA: "#15803d" }),
  },
  {
    id: "wellness",
    name: "Gentle reminder",
    group: "Lifestyle",
    description: "Soft pastel reminder with rounded blobs.",
    tags: ["wellness", "mental health", "self care", "reminder"],
    layout: "centered",
    sample: t({ eyebrow: "Gentle reminder", headline: "Take a five minute walk before your next meeting", subtext: "Your inbox will still be there.", handle: "@yourname" }),
    style: s({ bg: "#f5f3ff", fg: "#2e1065", accent: "#6d28d9", accentInk: WHITE, font: "fraunces", bodyFont: "outfit", deco: "blobs", decoA: "#ddd6fe", decoB: "#fbcfe8" }),
  },

  /* ------------------------------------------------------------- Quotes */
  {
    id: "quote-paper",
    name: "Quote on paper",
    group: "Quotes",
    description: "Calm serif quote with a large quote mark.",
    tags: ["quote", "inspiration", "serif", "minimal"],
    layout: "quote",
    sample: t({ headline: "Small steps every day beat big plans once a year.", subtext: "Your Name", handle: "@yourname" }),
    style: s({ bg: "#fffaf0", fg: INK, accent: "#ff8a6b", accentInk: INK, font: "lora", bodyFont: "inter", deco: "corners", decoA: "#ff8a6b" }),
  },
  {
    id: "quote-night",
    name: "Quote at night",
    group: "Quotes",
    description: "Italic quote on a deep blue sky with soft stars.",
    tags: ["quote", "dark", "night", "calm"],
    layout: "quote",
    sample: t({ headline: "Rest is part of the work, not a reward for finishing it.", subtext: "Your Name", handle: "@yourname" }),
    style: s({ bgType: "gradient", bg: "#0f172a", bg2: "#1e3a8a", angle: 180, fg: "#f8fafc", accent: "#fbbf24", accentInk: INK, font: "playfair-display", bodyFont: "inter", deco: "stars", decoA: "#e0e7ff", decoB: "#fbbf24" }),
  },
  {
    id: "quote-bold",
    name: "Bold statement",
    group: "Quotes",
    description: "Loud all-caps statement on a bright block with offset frame.",
    tags: ["statement", "bold", "motivation", "typography"],
    layout: "centered",
    sample: t({ headline: "Done is better than perfect", subtext: "Ship it, then make it better.", handle: "@yourname" }),
    style: s({ bg: "#5b3df5", fg: WHITE, accent: "#ffd45c", accentInk: INK, font: "anton", bodyFont: "inter", uppercase: true, deco: "zigzag", decoA: "#ffd45c" }),
  },
];

export const POST_TEMPLATE_BY_ID = new Map(POST_TEMPLATES.map((x) => [x.id, x]));
