// Copied from kissthepdf-web/src/features/tools/social/hashtag-templates.ts by scripts/sync-from-web.mjs (source sha256 d0d3ced8afca).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Starter hashtag sets by niche for the hashtag generator. Each set mixes
 * broad, mid-size and specific phrases (the generator turns them into
 * hashtags in the chosen style). They are starting points: add your own
 * location and product words and drop anything that doesn't fit the post.
 */

import type { TemplateMeta } from "@/kit/template-types";

export type HashtagSet = TemplateMeta & { phrases: string[] };

export const HASHTAG_SETS: HashtagSet[] = [
  { id: "home-cooking", name: "Home cooking", group: "Food", description: "Recipes and everyday meals.", phrases: ["home cooking", "easy recipes", "dinner ideas", "homemade", "cooking at home", "quick meals", "healthy recipes", "meal prep", "comfort food", "family dinner", "recipe of the day", "food from scratch"] },
  { id: "street-food", name: "Street food", group: "Food", description: "Food walks, stalls and local bites.", phrases: ["street food", "food walk", "local eats", "food trail", "street snacks", "foodie finds", "hidden gems", "must try", "food lover", "eat local", "night market", "food guide"] },
  { id: "baking", name: "Baking and desserts", group: "Food", description: "Bakes, cakes and bread.", phrases: ["baking", "home baker", "bake from scratch", "sourdough", "cake decorating", "dessert time", "cookies", "bread baking", "baking day", "sweet tooth", "baked goods", "pastry"] },
  { id: "budget-travel", name: "Budget travel", group: "Travel", description: "Cheap trips, itineraries and tips.", phrases: ["budget travel", "travel on a budget", "backpacking", "travel tips", "solo travel", "weekend getaway", "hidden places", "travel guide", "slow travel", "itinerary", "train journey", "explore more"] },
  { id: "travel-photo", name: "Travel photography", group: "Travel", description: "Landscapes and city frames from your trips.", phrases: ["travel photography", "landscape photography", "golden hour", "wanderlust", "travel gram", "mountain views", "beach life", "city views", "sunset lovers", "nature lovers", "travel diaries", "view from here"] },
  { id: "gym-strength", name: "Gym and strength", group: "Fitness", description: "Lifting, progress and gym routines.", phrases: ["strength training", "gym life", "workout", "progressive overload", "leg day", "fitness journey", "lifting", "gym motivation", "home workout", "fit over forty", "workout routine", "strong not skinny"] },
  { id: "yoga-wellness", name: "Yoga and wellness", group: "Fitness", description: "Yoga, mobility and mindful routines.", phrases: ["yoga", "yoga practice", "morning yoga", "mobility", "mindfulness", "breathwork", "self care", "wellness journey", "stretching", "yoga for beginners", "meditation", "slow living"] },
  { id: "running", name: "Running", group: "Fitness", description: "Runs, races and training plans.", phrases: ["running", "run club", "marathon training", "half marathon", "morning run", "runners of the world", "trail running", "running community", "5k", "long run", "run happy", "race day"] },
  { id: "small-business", name: "Small business", group: "Business", description: "Shops and makers selling online.", phrases: ["small business", "shop small", "support small business", "handmade", "small business owner", "made in india", "new arrivals", "shop local", "behind the brand", "small batch", "order now", "maker life"] },
  { id: "entrepreneur", name: "Founders and startups", group: "Business", description: "Building, launching and lessons.", phrases: ["entrepreneur", "startup life", "founder", "build in public", "startup", "business tips", "side hustle", "growth", "product launch", "bootstrapped", "solopreneur", "lessons learned"] },
  { id: "personal-finance", name: "Personal finance", group: "Business", description: "Money tips, saving and investing basics.", phrases: ["personal finance", "money tips", "saving money", "budgeting", "financial freedom", "investing for beginners", "mutual funds", "financial literacy", "debt free", "money mindset", "emergency fund", "smart money"] },
  { id: "careers", name: "Careers and jobs", group: "Business", description: "Job search, interviews and workplace tips.", phrases: ["career advice", "job search", "hiring", "interview tips", "resume tips", "career growth", "remote work", "first job", "work life", "linkedin tips", "leadership", "upskilling"] },
  { id: "photography", name: "Photography", group: "Creative", description: "Portraits, street and phone photography.", phrases: ["photography", "portrait photography", "street photography", "phone photography", "photo of the day", "natural light", "photographer", "visual storytelling", "black and white", "composition", "behind the lens", "photo edit"] },
  { id: "art-illustration", name: "Art and illustration", group: "Creative", description: "Drawings, paintings and commissions.", phrases: ["illustration", "digital art", "artist on instagram", "sketchbook", "watercolor", "art process", "draw every day", "character design", "commissions open", "art community", "ink drawing", "work in progress"] },
  { id: "music", name: "Music", group: "Creative", description: "Covers, originals and new releases.", phrases: ["new music", "singer songwriter", "original song", "music producer", "cover song", "independent artist", "live music", "studio session", "acoustic", "song of the day", "music video", "new release"] },
  { id: "books", name: "Books and reading", group: "Lifestyle", description: "Reviews, reading lists and book chat.", phrases: ["book recommendations", "bookworm", "reading list", "currently reading", "book review", "book lover", "read more", "fiction", "non fiction", "book club", "tbr", "books of the month"] },
  { id: "fashion", name: "Fashion and style", group: "Lifestyle", description: "Outfits, styling and thrift finds.", phrases: ["outfit of the day", "style inspo", "street style", "thrift finds", "sustainable fashion", "ethnic wear", "minimal style", "capsule wardrobe", "how to style", "fashion tips", "everyday look", "saree love"] },
  { id: "home-decor", name: "Home and decor", group: "Lifestyle", description: "Rooms, makeovers and small-space ideas.", phrases: ["home decor", "interior design", "small space living", "room makeover", "diy home", "plant decor", "cozy home", "home styling", "apartment living", "before and after", "home inspo", "rental friendly"] },
  { id: "pets", name: "Pets", group: "Lifestyle", description: "Dogs, cats and pet care.", phrases: ["dogs of instagram", "cats of instagram", "pet care", "adopt dont shop", "puppy love", "rescue dog", "pet tips", "cat life", "dog training", "pet parent", "indie dogs", "furry friends"] },
  { id: "tech-coding", name: "Tech and coding", group: "Tech", description: "Programming, web development and dev tips.", phrases: ["coding", "programming", "web development", "javascript", "learn to code", "developer life", "python", "open source", "software engineer", "tech tips", "100 days of code", "frontend"] },
  { id: "gadgets", name: "Gadgets and reviews", group: "Tech", description: "Phones, laptops and setups.", phrases: ["tech review", "gadgets", "unboxing", "desk setup", "smartphone", "laptop", "tech news", "budget tech", "productivity tools", "home office", "wfh setup", "tech tips"] },
  { id: "education", name: "Study and exams", group: "Education", description: "Study tips, notes and exam prep.", phrases: ["study tips", "study with me", "exam prep", "student life", "study motivation", "notes", "productivity", "learning", "board exams", "competitive exams", "study routine", "online learning"] },
  { id: "parenting", name: "Parenting", group: "Education", description: "Kids, routines and family life.", phrases: ["parenting", "mom life", "dad life", "parenting tips", "toddler activities", "kids activities", "family time", "gentle parenting", "new parents", "screen free play", "kids learning", "family life"] },
  { id: "local-events", name: "Local events", group: "Community", description: "Meetups, workshops and city happenings.", phrases: ["things to do", "weekend plans", "local events", "workshop", "meetup", "community", "live event", "pop up", "open mic", "city life", "save the date", "this weekend"] },
];

/** Adds a set's phrases under the user's own list, without repeating any. */
export function addSet(input: string, phrases: string[]): string {
  const have = new Set(input.split(/\n|,/).map((l) => l.trim().toLocaleLowerCase()).filter(Boolean));
  const add = phrases.filter((p) => !have.has(p.toLocaleLowerCase()));
  return [input.trimEnd(), ...add].filter(Boolean).join("\n");
}
