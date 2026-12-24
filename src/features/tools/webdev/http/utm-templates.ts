import type { UtmFields } from "./url-core";
import { msg } from "@/i18n/msg";

/**
 * Campaign tagging templates for the channels people actually use. Each sets
 * a consistent source and medium (the pair GA4's default channel grouping
 * reads) plus an example content/term naming pattern. Your page URL is never
 * changed, and a campaign name you already typed is kept.
 */
export type UtmTemplate = {
  id: string;
  name: string;
  group: "Email" | "Paid search" | "Paid social" | "Organic social" | "Messaging" | "Video & audio" | "Offline" | "Partners";
  description: string;
  fields: Pick<UtmFields, "source" | "medium" | "campaign"> & Partial<Pick<UtmFields, "content" | "term">>;
  tags?: string[];
};

export const UTM_TEMPLATES: UtmTemplate[] = [
  { id: "newsletter", name: "Email newsletter", group: msg("Email"), description: "Regular newsletter; content tells the header link from the footer link.", fields: { source: "newsletter", medium: "email", campaign: "monthly_update", content: "header_button" } },
  { id: "email-drip", name: "Onboarding email series", group: msg("Email"), description: "Automated welcome or nurture emails, one content value per step.", fields: { source: "onboarding", medium: "email", campaign: "welcome_series", content: "day_3" } },
  { id: "email-transactional", name: "Order or receipt email", group: msg("Email"), description: "Links inside receipts and shipping updates.", fields: { source: "transactional", medium: "email", campaign: "order_confirmation", content: "track_order" } },
  { id: "google-search", name: "Google Ads search", group: msg("Paid search"), description: "Search ads tagged by keyword (turn off auto-tagging conflicts first).", fields: { source: "google", medium: "cpc", campaign: "brand_search", term: "running shoes" }, tags: ["adwords", "ppc"] },
  { id: "microsoft-search", name: "Microsoft Ads search", group: msg("Paid search"), description: "Bing search ads with the keyword in utm_term.", fields: { source: "bing", medium: "cpc", campaign: "brand_search", term: "running shoes" } },
  { id: "google-display", name: "Display banners", group: msg("Paid search"), description: "Banner ads; content names the size or creative.", fields: { source: "google", medium: "display", campaign: "retargeting", content: "300x250_v2" } },
  { id: "meta-ads", name: "Facebook and Instagram ads", group: msg("Paid social"), description: "Paid social ads; one content value per creative.", fields: { source: "facebook", medium: "paid_social", campaign: "festive_sale", content: "carousel_a" }, tags: ["meta"] },
  { id: "linkedin-sponsored", name: "LinkedIn sponsored post", group: msg("Paid social"), description: "B2B sponsored content and lead-gen ads.", fields: { source: "linkedin", medium: "paid_social", campaign: "webinar_signup", content: "single_image" } },
  { id: "youtube-ads", name: "YouTube video ad", group: msg("Paid social"), description: "In-stream video ads that send clicks to your page.", fields: { source: "youtube", medium: "paid_video", campaign: "product_launch", content: "15s_cut" } },
  { id: "instagram-bio", name: "Instagram bio link", group: msg("Organic social"), description: "The single link in your profile, so bio clicks show up on their own.", fields: { source: "instagram", medium: "social", campaign: "profile", content: "bio_link" } },
  { id: "linkedin-organic", name: "LinkedIn post", group: msg("Organic social"), description: "Unpaid posts from a company page or a founder's profile.", fields: { source: "linkedin", medium: "social", campaign: "launch_post", content: "company_page" } },
  { id: "x-post", name: "X (Twitter) post", group: msg("Organic social"), description: "A link in a post or thread.", fields: { source: "twitter", medium: "social", campaign: "launch_thread", content: "post_1" } },
  { id: "whatsapp-broadcast", name: "WhatsApp broadcast", group: msg("Messaging"), description: "Broadcast lists and channel updates.", fields: { source: "whatsapp", medium: "messaging", campaign: "diwali_offer", content: "broadcast" } },
  { id: "sms", name: "SMS campaign", group: msg("Messaging"), description: "Text messages; keep the tagged link short or use a shortener.", fields: { source: "sms", medium: "sms", campaign: "cart_reminder", content: "link_1" } },
  { id: "push", name: "App push notification", group: msg("Messaging"), description: "Web or app push messages that open a web page.", fields: { source: "app", medium: "push", campaign: "price_drop", content: "evening_send" } },
  { id: "youtube-description", name: "YouTube description link", group: msg("Video & audio"), description: "Links under your own videos.", fields: { source: "youtube", medium: "video", campaign: "tutorial_series", content: "description" } },
  { id: "podcast", name: "Podcast mention", group: msg("Video & audio"), description: "Show-notes link for a podcast read or sponsorship.", fields: { source: "podcast_name", medium: "audio", campaign: "sponsor_spot", content: "show_notes" } },
  { id: "qr-flyer", name: "QR code on a flyer", group: msg("Offline"), description: "Printed flyers and posters; content names the print run.", fields: { source: "flyer", medium: "qr", campaign: "store_opening", content: "a5_v1" }, tags: ["print"] },
  { id: "event-booth", name: "Event booth", group: msg("Offline"), description: "Standee or badge QR at a trade show or conference.", fields: { source: "event_name", medium: "event", campaign: "expo_2026", content: "booth_standee" } },
  { id: "packaging", name: "Product packaging", group: msg("Offline"), description: "QR on boxes, inserts or labels.", fields: { source: "packaging", medium: "qr", campaign: "registration", content: "box_insert" } },
  { id: "affiliate", name: "Affiliate link", group: msg("Partners"), description: "One source per affiliate so payouts match the data.", fields: { source: "partner_name", medium: "affiliate", campaign: "evergreen", content: "review_post" } },
  { id: "influencer", name: "Creator or influencer", group: msg("Partners"), description: "Creator collaborations; source is the creator's handle.", fields: { source: "creator_handle", medium: "influencer", campaign: "festive_collab", content: "reel_1" } },
  { id: "co-marketing", name: "Partner co-marketing", group: msg("Partners"), description: "Joint webinars, guides or newsletters with another company.", fields: { source: "partner_company", medium: "referral", campaign: "joint_webinar", content: "partner_newsletter" } },
];

/** New fields for a template: the template's naming, but a campaign name you already chose stays. */
export function applyUtmTemplate(t: UtmTemplate, current: UtmFields, keepCampaign: boolean): UtmFields {
  return {
    ...current,
    source: t.fields.source,
    medium: t.fields.medium,
    campaign: keepCampaign && current.campaign.trim() ? current.campaign : t.fields.campaign,
    content: t.fields.content ?? "",
    term: t.fields.term ?? "",
  };
}
