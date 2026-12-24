import { msg } from "@/i18n/msg";
/**
 * Platform facts used by every Social tool: image sizes, safe areas, text
 * limits and hashtag rules. Platforms change these often, so they live in this
 * one file. Values are what each platform recommends or enforces at the time
 * of writing (checked December 2026); update `DATA_CHECKED` when you review
 * them.
 */

export const DATA_CHECKED = msg("December 2026");

export type PlatformId = "instagram" | "facebook" | "x" | "linkedin" | "youtube" | "tiktok" | "pinterest" | "threads" | "whatsapp" | "twitch" | "bluesky" | "mastodon" | "web";

export const PLATFORM_NAMES: Record<PlatformId, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  tiktok: "TikTok",
  pinterest: "Pinterest",
  threads: "Threads",
  whatsapp: "WhatsApp",
  twitch: "Twitch",
  bluesky: "Bluesky",
  mastodon: "Mastodon",
  web: msg("Websites"),
};

/** Insets in pixels of the target image: keep text and faces inside. */
export type SafeInsets = { top: number; right: number; bottom: number; left: number };

export type ImageSize = {
  id: string;
  platform: PlatformId;
  label: string;
  width: number;
  height: number;
  /** What it's for, one short line. */
  use: string;
  /** Area that stays visible on every device / clear of app buttons. */
  safe?: SafeInsets;
  /** What the safe area means, shown next to the guide. */
  safeNote?: string;
  /** Shown as a circle by the platform. */
  round?: boolean;
  /** Upload size limit in bytes, where the platform states one. */
  maxBytes?: number;
  /** Extra fact worth knowing. */
  note?: string;
};

const MB = 1024 * 1024;

/** Recommended upload sizes. Order matters: it is the order of the preset lists. */
export const IMAGE_SIZES: ImageSize[] = [
  // Instagram
  { id: "instagram-portrait", platform: "instagram", label: msg("Instagram portrait post"), width: 1080, height: 1350, use: msg("Feed photo or carousel, 4:5. Takes the most room in the feed."), safe: { top: 0, right: 34, bottom: 0, left: 34 }, safeNote: msg("The profile grid shows a 3:4 crop, trimming about 34 px from each side.") },
  { id: "instagram-grid", platform: "instagram", label: msg("Instagram 3:4 post"), width: 1080, height: 1440, use: msg("Feed photo that matches the 3:4 profile grid exactly."), note: msg("Some ad placements and scheduling apps still crop 3:4 to 4:5.") },
  { id: "instagram-square", platform: "instagram", label: msg("Instagram square post"), width: 1080, height: 1080, use: msg("Classic 1:1 feed post.") },
  { id: "instagram-landscape", platform: "instagram", label: msg("Instagram landscape post"), width: 1080, height: 566, use: msg("Wide feed photo, 1.91:1. Looks small in the feed.") },
  {
    id: "instagram-story",
    platform: "instagram",
    label: msg("Instagram Story"),
    width: 1080,
    height: 1920,
    use: msg("Story, 9:16 full screen."),
    safe: { top: 250, right: 60, bottom: 250, left: 60 },
    safeNote: msg("The profile bar covers the top and the reply box covers the bottom 250 px."),
  },
  {
    id: "instagram-reel-cover",
    platform: "instagram",
    label: msg("Instagram Reel cover"),
    width: 1080,
    height: 1920,
    use: msg("Reel cover, 9:16. The grid shows the centre 3:4."),
    safe: { top: 240, right: 0, bottom: 240, left: 0 },
    safeNote: msg("The profile grid shows only the centre 1080×1440, so keep the title inside the guide."),
  },
  { id: "instagram-profile", platform: "instagram", label: msg("Instagram profile photo"), width: 1080, height: 1080, use: msg("Shown as a 110 px circle; upload large so it stays sharp."), round: true },

  // Facebook
  { id: "facebook-feed", platform: "facebook", label: msg("Facebook feed post"), width: 1080, height: 1350, use: msg("Portrait feed photo, 4:5.") },
  { id: "facebook-square", platform: "facebook", label: msg("Facebook square post"), width: 1080, height: 1080, use: msg("Square feed photo, 1:1.") },
  { id: "facebook-link", platform: "facebook", label: msg("Facebook link image"), width: 1200, height: 630, use: msg("Link share image, 1.91:1 (the same as Open Graph).") },
  {
    id: "facebook-cover",
    platform: "facebook",
    label: msg("Facebook cover photo"),
    width: 1640,
    height: 624,
    use: msg("Page or profile cover. Desktop shows 820×312, phones crop the sides."),
    safe: { top: 0, right: 265, bottom: 0, left: 265 },
    safeNote: msg("Phones show only the centre, so keep text inside the guide."),
  },
  { id: "facebook-story", platform: "facebook", label: msg("Facebook Story"), width: 1080, height: 1920, use: msg("Story, 9:16."), safe: { top: 250, right: 60, bottom: 250, left: 60 }, safeNote: msg("Keep the top and bottom 250 px free of text.") },
  { id: "facebook-event", platform: "facebook", label: msg("Facebook event cover"), width: 1920, height: 1005, use: msg("Event cover, about 1.91:1.") },
  { id: "facebook-profile", platform: "facebook", label: msg("Facebook profile photo"), width: 720, height: 720, use: msg("Shown as a circle."), round: true },

  // X
  { id: "x-post", platform: "x", label: msg("X post image"), width: 1600, height: 900, use: msg("In-feed image, 16:9. Shown uncropped on most screens.") },
  { id: "x-post-square", platform: "x", label: msg("X square image"), width: 1080, height: 1080, use: msg("Square in-feed image.") },
  {
    id: "x-header",
    platform: "x",
    label: msg("X header"),
    width: 1500,
    height: 500,
    use: msg("Profile header, 3:1."),
    safe: { top: 60, right: 0, bottom: 60, left: 0 },
    safeNote: msg("Top and bottom are cropped on some screens, and the profile photo covers the lower left."),
  },
  { id: "x-profile", platform: "x", label: msg("X profile photo"), width: 400, height: 400, use: msg("Shown as a circle."), round: true },

  // LinkedIn
  { id: "linkedin-post", platform: "linkedin", label: msg("LinkedIn post image"), width: 1200, height: 627, use: msg("Landscape feed image, 1.91:1.") },
  { id: "linkedin-square", platform: "linkedin", label: msg("LinkedIn square post"), width: 1200, height: 1200, use: msg("Square feed image.") },
  { id: "linkedin-portrait", platform: "linkedin", label: msg("LinkedIn portrait post"), width: 1080, height: 1350, use: msg("Portrait feed image, 4:5. Takes more room on phones.") },
  {
    id: "linkedin-banner",
    platform: "linkedin",
    label: msg("LinkedIn profile banner"),
    width: 1584,
    height: 396,
    use: msg("Personal profile background, 4:1."),
    safe: { top: 0, right: 0, bottom: 0, left: 420 },
    safeNote: msg("Your profile photo covers the lower left on desktop and the centre on phones."),
  },
  { id: "linkedin-company-cover", platform: "linkedin", label: msg("LinkedIn company cover"), width: 1128, height: 191, use: msg("Company page cover image.") },
  { id: "linkedin-article", platform: "linkedin", label: msg("LinkedIn article cover"), width: 1920, height: 1080, use: msg("Article or newsletter cover, 16:9.") },
  { id: "linkedin-profile", platform: "linkedin", label: msg("LinkedIn profile photo"), width: 400, height: 400, use: msg("Shown as a circle."), round: true },

  // YouTube
  { id: "youtube-thumbnail", platform: "youtube", label: msg("YouTube thumbnail"), width: 1280, height: 720, use: msg("Video thumbnail, 16:9 (at least 640 px wide)."), safe: { top: 0, right: 180, bottom: 90, left: 0 }, safeNote: msg("The duration badge sits in the lower right corner."), maxBytes: 2 * MB, note: msg("YouTube Studio has long capped thumbnails at 2 MB; JPG fits easily.") },
  {
    id: "youtube-banner",
    platform: "youtube",
    label: msg("YouTube channel banner"),
    width: 2560,
    height: 1440,
    use: msg("Channel art. TVs show it all, phones only the centre strip."),
    safe: { top: 508, right: 507, bottom: 509, left: 507 },
    safeNote: msg("Only the centre 1546×423 is visible on every device. Put text and logos there."),
    maxBytes: 6 * MB,
  },
  { id: "youtube-shorts", platform: "youtube", label: msg("YouTube Shorts cover"), width: 1080, height: 1920, use: msg("Shorts, 9:16."), safe: { top: 200, right: 140, bottom: 400, left: 60 }, safeNote: msg("Buttons sit on the right and the title on the bottom.") },
  { id: "youtube-profile", platform: "youtube", label: msg("YouTube profile picture"), width: 800, height: 800, use: msg("Channel icon, shown as a circle."), round: true },

  // TikTok
  { id: "tiktok-cover", platform: "tiktok", label: msg("TikTok video cover"), width: 1080, height: 1920, use: msg("Video cover, 9:16."), safe: { top: 150, right: 140, bottom: 420, left: 60 }, safeNote: msg("The caption and sound bar cover the bottom; buttons cover the right.") },
  { id: "tiktok-profile", platform: "tiktok", label: msg("TikTok profile photo"), width: 720, height: 720, use: msg("Shown as a circle."), round: true },

  // Pinterest
  { id: "pinterest-pin", platform: "pinterest", label: msg("Pinterest pin"), width: 1000, height: 1500, use: msg("Standard pin, 2:3. Taller pins may be cut off.") },
  { id: "pinterest-square", platform: "pinterest", label: msg("Pinterest square pin"), width: 1000, height: 1000, use: msg("Square pin, 1:1.") },

  // Threads
  { id: "threads-post", platform: "threads", label: msg("Threads post image"), width: 1080, height: 1350, use: msg("Portrait image, 4:5.") },

  // WhatsApp
  { id: "whatsapp-dp", platform: "whatsapp", label: msg("WhatsApp profile photo (DP)"), width: 640, height: 640, use: msg("Shown as a circle; corners are cut off."), round: true },
  { id: "whatsapp-status", platform: "whatsapp", label: msg("WhatsApp status"), width: 1080, height: 1920, use: msg("Status update, 9:16."), safe: { top: 200, right: 60, bottom: 260, left: 60 }, safeNote: msg("The name bar and reply box cover the top and bottom.") },

  // Twitch
  { id: "twitch-banner", platform: "twitch", label: msg("Twitch profile banner"), width: 1200, height: 480, use: msg("Channel profile banner, 5:2.") },

  // Web
  { id: "og-image", platform: "web", label: msg("Open Graph link image"), width: 1200, height: 630, use: msg("Link previews on most apps and sites, 1.91:1.") },
];

export const SIZE_BY_ID = new Map(IMAGE_SIZES.map((s) => [s.id, s]));

/** Platforms in the order they appear in preset pickers. */
export const SIZE_PLATFORMS: PlatformId[] = [...new Set(IMAGE_SIZES.map((s) => s.platform))];

/** Greatest common divisor, for aspect-ratio labels. */
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/** "4:5", "16:9", or "1.91:1" when the reduced ratio isn't a small one. */
export function ratioLabel(w: number, h: number): string {
  const g = gcd(w, h);
  const a = w / g;
  const b = h / g;
  if (a <= 21 && b <= 21) return `${a}:${b}`;
  return w >= h ? `${(w / h).toFixed(2).replace(/\.?0+$/, "")}:1` : `1:${(h / w).toFixed(2).replace(/\.?0+$/, "")}`;
}

/* ------------------------------------------------------------------ Text */

export type TextLimitId =
  | "x-post"
  | "x-premium"
  | "x-bio"
  | "x-name"
  | "threads-post"
  | "threads-bio"
  | "bluesky-post"
  | "bluesky-bio"
  | "mastodon-post"
  | "linkedin-post"
  | "linkedin-comment"
  | "linkedin-headline"
  | "linkedin-about"
  | "instagram-caption"
  | "instagram-bio"
  | "instagram-name"
  | "tiktok-caption"
  | "tiktok-bio"
  | "facebook-post"
  | "youtube-title"
  | "youtube-description"
  | "youtube-tags"
  | "youtube-channel-description"
  | "pinterest-title"
  | "pinterest-description"
  | "whatsapp-about";

export type TextLimit = {
  id: TextLimitId;
  platform: PlatformId;
  label: string;
  /** Hard maximum. */
  limit: number;
  /** Characters shown before "more" / truncation, where it matters. */
  visible?: number;
  /** X counts links as 23 and CJK/emoji as 2; everything else counts graphemes. */
  weighted?: boolean;
  note?: string;
};

export const TEXT_LIMITS: TextLimit[] = [
  { id: "x-post", platform: "x", label: msg("X post"), limit: 280, weighted: true, note: msg("Links count as 23; CJK characters and emoji count as 2.") },
  { id: "x-premium", platform: "x", label: msg("X post (Premium)"), limit: 25000, visible: 280, weighted: true, note: msg("Long posts show a “Show more” link after about 280 characters.") },
  { id: "x-bio", platform: "x", label: msg("X bio"), limit: 160 },
  { id: "x-name", platform: "x", label: msg("X display name"), limit: 50 },
  { id: "threads-post", platform: "threads", label: msg("Threads post"), limit: 500 },
  { id: "threads-bio", platform: "threads", label: msg("Threads bio"), limit: 150 },
  { id: "bluesky-post", platform: "bluesky", label: msg("Bluesky post"), limit: 300 },
  { id: "bluesky-bio", platform: "bluesky", label: msg("Bluesky bio"), limit: 256 },
  { id: "mastodon-post", platform: "mastodon", label: msg("Mastodon post"), limit: 500, note: msg("500 is the default; some servers allow more.") },
  { id: "linkedin-post", platform: "linkedin", label: msg("LinkedIn post"), limit: 3000, visible: 210, note: msg("About 210 characters (three lines) show before “…more”.") },
  { id: "linkedin-comment", platform: "linkedin", label: msg("LinkedIn comment"), limit: 1250 },
  { id: "linkedin-headline", platform: "linkedin", label: msg("LinkedIn headline"), limit: 220 },
  { id: "linkedin-about", platform: "linkedin", label: msg("LinkedIn About section"), limit: 2600 },
  { id: "instagram-caption", platform: "instagram", label: msg("Instagram caption"), limit: 2200, visible: 125, note: msg("About 125 characters show before “more”.") },
  { id: "instagram-bio", platform: "instagram", label: msg("Instagram bio"), limit: 150 },
  { id: "instagram-name", platform: "instagram", label: msg("Instagram name"), limit: 30 },
  { id: "tiktok-caption", platform: "tiktok", label: msg("TikTok caption"), limit: 4000, visible: 100 },
  { id: "tiktok-bio", platform: "tiktok", label: msg("TikTok bio"), limit: 80 },
  { id: "facebook-post", platform: "facebook", label: msg("Facebook post"), limit: 63206, visible: 480, note: msg("Longer posts collapse behind “See more”.") },
  { id: "youtube-title", platform: "youtube", label: msg("YouTube title"), limit: 100, visible: 70, note: msg("Search results usually show about 70 characters.") },
  { id: "youtube-description", platform: "youtube", label: msg("YouTube description"), limit: 5000, visible: 150, note: msg("About 150 characters show above “…more”.") },
  { id: "youtube-tags", platform: "youtube", label: msg("YouTube tags (total)"), limit: 500, note: msg("Commas count, and a tag with spaces counts its quotes.") },
  { id: "youtube-channel-description", platform: "youtube", label: msg("YouTube channel description"), limit: 1000 },
  { id: "pinterest-title", platform: "pinterest", label: msg("Pinterest pin title"), limit: 100, visible: 40 },
  { id: "pinterest-description", platform: "pinterest", label: msg("Pinterest pin description"), limit: 500 },
  { id: "whatsapp-about", platform: "whatsapp", label: msg("WhatsApp About"), limit: 139 },
];

export const LIMIT_BY_ID = new Map(TEXT_LIMITS.map((l) => [l.id, l]));

/** Hashtag rules per platform. `max` is a hard cap enforced by the app; `advice` is what works. */
export const HASHTAG_RULES: { platform: PlatformId; max?: number; advice: string }[] = [
  { platform: "instagram", max: 5, advice: msg("Instagram allows at most 5 hashtags per post or Reel (cut from 30 in December 2025). Pick specific ones.") },
  { platform: "threads", max: 1, advice: msg("Threads turns one tag per post into a topic; extra # words stay plain text.") },
  { platform: "tiktok", advice: msg("No fixed count, but tags share the 4,000-character caption. 3–5 relevant tags is typical.") },
  { platform: "x", advice: msg("No limit, but 1–2 tags per post read best; more look like spam.") },
  { platform: "linkedin", advice: msg("No limit; 3–5 specific tags at the end is the usual practice.") },
  { platform: "youtube", max: 60, advice: msg("Over 60 hashtags and YouTube ignores all of them. The first 3 show above the title.") },
  { platform: "facebook", advice: msg("No limit; 1–3 tags is plenty.") },
  { platform: "pinterest", advice: msg("Pinterest search uses keywords; hashtags add little. Use up to a handful.") },
];

export const HASHTAG_RULE_BY_PLATFORM = new Map(HASHTAG_RULES.map((r) => [r.platform, r]));
