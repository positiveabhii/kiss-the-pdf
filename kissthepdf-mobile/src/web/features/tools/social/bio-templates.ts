// Copied from kissthepdf-web/src/features/tools/social/bio-templates.ts by scripts/sync-from-web.mjs (source sha256 1ea9434ba6b8).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Bio templates by niche. Each `body` uses the bio generator's fields as
 * `{role}`, `{topics}`, `{audience}`, `{location}`, `{proof}` and `{cta}`;
 * empty fields become `[hint]` placeholders. `example` fills the gallery
 * preview so every card reads like a finished bio. All wording is original.
 */

import type { TemplateMeta } from "@/kit/template-types";
import type { BioFields } from "./bio-core";
import { fillTokens } from "./template-core";

export type BioTemplate = TemplateMeta & { body: string; example: BioFields };

export const BIO_HINTS: Record<keyof BioFields, string> = {
  role: "what you do",
  topics: "what you post about",
  audience: "who it's for",
  location: "your city",
  proof: "a fact that builds trust",
  cta: "what to do next",
};

const ex = (role: string, topics: string, audience: string, location: string, proof: string, cta: string): BioFields => ({ role, topics, audience, location, proof, cta });

export const BIO_TEMPLATES: BioTemplate[] = [
  {
    id: "creator-niche",
    name: "Niche creator",
    group: "Creator",
    description: "Leads with the topic and who it serves; good for a growing Instagram or TikTok account.",
    tags: ["instagram", "tiktok", "influencer"],
    body: "{topics} for {audience}\n{role} · {location}\n{cta}",
    example: ex("Home cook", "Weeknight dinners under 30 minutes", "busy parents", "Pune", "", "New recipe every Friday"),
  },
  {
    id: "creator-proof",
    name: "Creator with proof",
    group: "Creator",
    description: "Puts one trust fact up front for accounts pitching brands.",
    tags: ["collabs", "brand deals"],
    body: "{role} | {proof}\nPosting {topics} every week\n{cta}",
    example: ex("Tech reviewer", "honest phone and laptop reviews", "", "", "300+ gadgets tested", "Collabs: link below"),
  },
  {
    id: "food-creator",
    name: "Food and recipes",
    group: "Creator",
    description: "Warm, specific bio for recipe and food accounts.",
    tags: ["food", "recipes", "cooking"],
    body: "Cooking {topics} in {location}\nRecipes for {audience}\n{cta}",
    example: ex("", "regional thalis", "first-time cooks", "a tiny Kochi kitchen", "", "Full recipes on the blog"),
  },
  {
    id: "travel-creator",
    name: "Travel diary",
    group: "Creator",
    description: "For slow-travel and itinerary accounts.",
    tags: ["travel", "wanderlust"],
    body: "{role} on the road\n{topics}\nHome base: {location}\n{cta}",
    example: ex("Budget traveller", "Trains, hostels and hidden beaches", "", "Jaipur", "", "Free itineraries below"),
  },
  {
    id: "podcast-host",
    name: "Podcast host",
    group: "Creator",
    description: "Points listeners at the newest episode.",
    tags: ["podcast", "audio"],
    body: "Host of a weekly show on {topics}\nConversations for {audience}\n{proof}\n{cta}",
    example: ex("", "money and careers", "people in their first job", "", "120 episodes and counting", "Listen to the latest"),
  },
  {
    id: "fitness-coach",
    name: "Fitness coach",
    group: "Coach & teacher",
    description: "Outcome-first bio for trainers and coaches.",
    tags: ["fitness", "gym", "trainer"],
    body: "{role} helping {audience} get stronger\n{topics}\n{proof}\n{cta}",
    example: ex("Strength coach", "Simple home workouts, no fads", "desk workers", "", "Coached 400+ clients", "Free 4-week plan below"),
  },
  {
    id: "life-coach",
    name: "Coach or mentor",
    group: "Coach & teacher",
    description: "States the problem you solve and who for.",
    tags: ["coach", "mentor", "consultant"],
    body: "I help {audience} with {topics}\n{proof}\n{cta}",
    example: ex("", "confident public speaking", "new managers", "", "ICF-certified, 8 years coaching", "Book a free call"),
  },
  {
    id: "teacher",
    name: "Teacher or tutor",
    group: "Coach & teacher",
    description: "Clear and friendly for educators and tutors.",
    tags: ["education", "tutor", "study"],
    body: "{role} making {topics} simple\nFor {audience}\n{cta}",
    example: ex("Maths teacher", "algebra and exam prep", "Class 9 to 12 students", "", "", "Free worksheets below"),
  },
  {
    id: "founder",
    name: "Startup founder",
    group: "Business",
    description: "What you're building and for whom, with one proof point.",
    tags: ["startup", "founder", "saas"],
    body: "{role}\nBuilding {topics} for {audience}\n{proof}\n{cta}",
    example: ex("Co-founder of a fintech startup", "simple invoicing", "freelancers", "", "Backed by angel investors", "We're hiring"),
  },
  {
    id: "local-business",
    name: "Local business",
    group: "Business",
    description: "Where you are, what you offer and how to visit or order.",
    tags: ["shop", "store", "local"],
    body: "{role} in {location}\n{topics}\n{proof}\n{cta}",
    example: ex("Neighbourhood bakery", "Sourdough, cakes and coffee", "", "Indiranagar, Bengaluru", "Baking since 2014", "Order for pickup below"),
  },
  {
    id: "online-shop",
    name: "Online shop",
    group: "Business",
    description: "Product, audience and shipping in three lines.",
    tags: ["ecommerce", "store", "brand"],
    body: "{topics}, made for {audience}\nShips from {location}\n{cta}",
    example: ex("", "Handmade cotton tote bags", "everyday errands", "Ahmedabad", "", "Shop the new drop"),
  },
  {
    id: "cafe-restaurant",
    name: "Café or restaurant",
    group: "Business",
    description: "Opening line, what to order and how to book.",
    tags: ["restaurant", "cafe", "food"],
    body: "{role} · {location}\n{topics}\n{proof}\n{cta}",
    example: ex("All-day café", "South Indian breakfast", "", "Chennai", "Open 7am to 10pm", "Reserve a table"),
  },
  {
    id: "nonprofit",
    name: "Non-profit",
    group: "Business",
    description: "Mission, impact number and a way to help.",
    tags: ["ngo", "charity", "cause"],
    body: "{role} working with {audience} in {location}\n{proof}\n{cta}",
    example: ex("Literacy charity", "", "children in government schools", "Odisha", "12,000 kids reading this year", "Volunteer or donate below"),
  },
  {
    id: "freelancer",
    name: "Freelancer",
    group: "Professional",
    description: "Service, client type and availability.",
    tags: ["freelance", "services", "hire"],
    body: "Freelance {role} for {audience}\n{topics}\n{proof} · {cta}",
    example: ex("copywriter", "Websites, emails and launch pages", "SaaS teams", "", "Clients in 9 countries", "Booking for next month"),
  },
  {
    id: "developer",
    name: "Developer",
    group: "Professional",
    description: "Stack, what you write about and a proof point.",
    tags: ["developer", "engineer", "tech"],
    body: "{role} · {topics}\n{proof}\n{location} · {cta}",
    example: ex("Frontend engineer", "React, accessibility and performance", "", "Hyderabad", "Open-source maintainer", "Notes on my blog"),
  },
  {
    id: "linkedin-headline",
    name: "LinkedIn headline",
    group: "Professional",
    description: "Role, value and proof separated by bars, sized for LinkedIn.",
    tags: ["linkedin", "headline", "career"],
    body: "{role} | Helping {audience} with {topics} | {proof}",
    example: ex("Product designer", "onboarding that converts", "B2B startups", "", "Ex-agency, 10 years", ""),
  },
  {
    id: "job-seeker",
    name: "Open to work",
    group: "Professional",
    description: "Signals the role you want without sounding desperate.",
    tags: ["linkedin", "job search", "career"],
    body: "{role} open to new roles | {topics} | {location}",
    example: ex("Data analyst", "SQL, dashboards and A/B tests", "", "Remote or Gurugram", "", ""),
  },
  {
    id: "consultant",
    name: "Consultant",
    group: "Professional",
    description: "One sentence on the result you deliver.",
    tags: ["consulting", "advisor", "b2b"],
    body: "{role} for {audience}. {proof}. {cta}.",
    example: ex("Growth consultant", "", "D2C brands", "", "Helped 30 brands double repeat orders", "Audit slots open"),
  },
  {
    id: "artist",
    name: "Artist",
    group: "Creative",
    description: "Medium, style and commission status.",
    tags: ["art", "illustration", "commissions"],
    body: "{role} · {topics}\nCommissions open\n{cta}",
    example: ex("Illustrator", "Ink, watercolour and city sketches", "", "", "", "Prints and enquiries below"),
  },
  {
    id: "photographer",
    name: "Photographer",
    group: "Creative",
    description: "Speciality, city and booking line.",
    tags: ["photography", "weddings", "portraits"],
    body: "{role} based in {location}\n{topics}\n{proof}\n{cta}",
    example: ex("Portrait photographer", "Natural light, real moments", "", "Goa", "Featured in two national magazines", "Booking 2027 dates"),
  },
  {
    id: "musician",
    name: "Musician",
    group: "Creative",
    description: "Sound, hometown and the newest release.",
    tags: ["music", "band", "singer"],
    body: "{role} from {location}\n{topics}\n{cta}",
    example: ex("Indie singer-songwriter", "Quiet songs about loud cities", "", "Shillong", "", "New single out now"),
  },
  {
    id: "writer",
    name: "Writer",
    group: "Creative",
    description: "What you write, who reads it and where.",
    tags: ["author", "newsletter", "writer"],
    body: "{role}. I write about {topics}\nFor {audience}\n{cta}",
    example: ex("Essayist", "work, burnout and slow living", "curious readers", "", "", "Free weekly letter"),
  },
  {
    id: "personal-minimal",
    name: "Minimal personal",
    group: "Personal",
    description: "Three short lines for a clean personal profile.",
    tags: ["simple", "personal", "aesthetic"],
    body: "{role}\n{location}\n{cta}",
    example: ex("Architect, plant parent", "", "", "Kolkata", "", "Say hi"),
  },
  {
    id: "learning-in-public",
    name: "Learning in public",
    group: "Personal",
    description: "For people documenting a journey or a skill.",
    tags: ["journey", "learning", "student"],
    body: "{role} learning {topics} in public\n{location}\n{cta}",
    example: ex("Student", "design and code", "", "Delhi", "", "Day-by-day log below"),
  },
];

/** The bio a template makes from the user's fields (`[hints]` where a field is empty). */
export function applyBioTemplate(t: BioTemplate, fields: BioFields): string {
  return tidy(fillTokens(t.body, fields, BIO_HINTS));
}

/** The gallery preview: the user's fields where filled, the template's example elsewhere. */
export function previewBioTemplate(t: BioTemplate, fields: BioFields): string {
  const merged = Object.fromEntries(Object.entries(t.example).map(([k, v]) => [k, fields[k as keyof BioFields]?.trim() || v])) as BioFields;
  return tidy(fillTokens(t.body, merged, BIO_HINTS));
}

/** Drops separators left dangling by empty example values ("A · " → "A"). */
function tidy(s: string): string {
  return s
    .split("\n")
    .map((l) => l.replace(/^\s*[·|]\s*|\s*[·|]\s*$/g, "").replace(/\s*\.\s*\./g, ".").replace(/^\.\s*/, "").trim())
    .filter((l) => l && !/^[.·|]$/.test(l))
    .join("\n");
}
