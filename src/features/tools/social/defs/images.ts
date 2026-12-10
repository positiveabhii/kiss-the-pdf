import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";
import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { NONE } from "@/features/tools/ai-kit/none-reasons";

/** Social image tools: resizer, post maker, profile picture, meme generator and the size guide. */

const AI_KEY_NOTE = "It uses your own AI key (Claude, OpenAI, Gemini and others) and runs straight from your browser to that provider. Without a key the tool works exactly the same.";

export const imagesToolDefs: ToolDefinition[] = [
  {
    id: "social-media-image-resizer",
    name: "Social Media Image Resizer",
    description: "Resize and crop one photo to Instagram, X, LinkedIn, Facebook, YouTube, TikTok and Pinterest sizes, with safe-area guides.",
    category: "Social",
    href: "/social-media-image-resizer",
    icon: "Crop",
    status: "implemented",
    seoTitle: "Social Media Image Resizer (All Platforms)",
    seoDescription:
      "Social media image resizer for Instagram, X, LinkedIn, Facebook, YouTube, TikTok and Pinterest. Crop or fit, see safe areas. No upload.",
    keywords: [
      "social media image resizer",
      "resize image for social media",
      "image resizer for instagram",
      "crop photo for social media",
      "resize image for linkedin",
      "resize image for facebook",
      "social media image size converter",
      "photo resizer online free",
    ],
    seoH1: "Social Media Image Resizer",
    seoH2s: ["How to Resize an Image for Social Media", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This social media image resizer turns one photo into every size you need, without uploading it anywhere. Tick the formats you want across Instagram, Facebook, X, LinkedIn, YouTube, TikTok, Pinterest, Threads, WhatsApp and Twitch, or type a custom width and height. Fill and crop mode covers the frame edge to edge: drag the preview, or use the arrow keys, to keep a face or product in view, and zoom in when the subject is small. Fit mode keeps the whole picture and fills the gaps with a blurred copy of the photo or a solid colour, which works well for wide shots going into a Story. Guides show where app buttons, captions and round profile crops cover the image, so text stays readable. Export JPG, PNG or WebP one size at a time, or every selected size in one ZIP, with an optional file-size cap that lowers JPG quality only as much as needed. Re-encoding removes EXIF data such as GPS location. Optional AI assist can write alt text for the photo.",
    howTo: {
      name: "How to Resize an Image for Social Media",
      description: "Turn one photo into correctly sized images for each platform.",
      steps: [
        { name: "Choose a photo", text: "Click Choose a photo or drop an image onto the box. It opens in your browser and is never uploaded." },
        { name: "Tick the sizes", text: "Pick a platform and tick each size you need, or tick Custom size and enter a width and height." },
        { name: "Frame it", text: "Under Fit, choose Fill and crop and drag the preview, or Fit whole photo with a blurred or solid background." },
        { name: "Download", text: "Pick JPG, PNG or WebP and press Download, or All sizes (ZIP) to get every selected size at once." },
      ],
    },
    faqs: [
      {
        question: "What size should an Instagram post be?",
        answer:
          "At the time of writing, 1080×1350 px (4:5 portrait) takes the most space in the feed. 1080×1440 (3:4) matches the profile grid exactly, 1080×1080 is the classic square, and Stories and Reels use 1080×1920. See every size in the [Social Media Image Size Guide](/social-media-image-sizes).",
      },
      {
        question: "Will resizing make my photo blurry?",
        answer:
          "Making a photo smaller keeps it sharp. Blur appears when a small photo is enlarged, for example a 600 px wide picture used as a 1500 px X header. Start from the largest original you have, and keep zoom near 1× when the photo is small.",
      },
      {
        question: "Does this remove location and camera data from my photo?",
        answer:
          "Yes. Every export is drawn onto a canvas and encoded again, so EXIF metadata such as GPS coordinates, camera model and capture time is not carried over. To inspect what a file contains first, use the [EXIF Viewer](/exif-viewer).",
      },
      {
        question: "What is a safe area?",
        answer:
          "It's the part of the image that stays visible and uncovered on every device. Stories hide the top and bottom under the profile bar and reply box, YouTube banners show only a 1546×423 centre strip on phones, and profile photos are cut into circles. Keep text and faces inside the guide.",
      },
      {
        question: "Can AI write alt text for my image?",
        answer: `Yes, optionally. Click AI and choose Write alt text: a small, downscaled copy of the photo and any context you type are sent to your AI provider, which needs a model that can see images. ${AI_KEY_NOTE}`,
      },
    ],
    relatedTools: ["social-media-post-maker", "profile-picture-maker", "social-media-image-sizes", "exif-viewer", "meme-generator"],
  },
  {
    id: "social-media-post-maker",
    name: "Social Media Post Maker",
    description: "Design a post image from 35 use-case templates (sales, hiring, events, tips, quotes, video covers) or from scratch, at any social size.",
    category: "Social",
    href: "/social-media-post-maker",
    icon: "LayoutTemplate",
    status: "implemented",
    seoTitle: "Social Media Post Maker: Text on Image",
    seoDescription:
      "Social media post maker with 35 templates for sales, hiring, events, tips and quotes, sized for Instagram, LinkedIn, X or YouTube.",
    keywords: [
      "social media post maker",
      "social media post generator",
      "instagram post maker",
      "linkedin post image maker",
      "text on image maker",
      "carousel slide maker",
      "post design online free",
      "social media graphic maker",
    ],
    seoH1: "Social Media Post Maker",
    seoH2s: ["How to Make a Social Media Post Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A social media post maker for the everyday graphics that don't need a design app. Start from 35 templates written for real jobs: a product launch, a flash sale with an offer badge, a hiring post, an event with a date tile, a webinar, a customer review card, a milestone number, a tip, a carousel cover, a checklist, a podcast episode, recipe, travel, fitness and money posts, quotes, and four YouTube thumbnail styles. Each one is a distinct composition with its own fonts, colours and original patterns, and switching keeps the text you've typed. Then edit everything: thirteen layouts, a label, headline, supporting text, button, badge and handle, colour, gradient or your own photo, and fonts from the site's bundled library. Pick the size from a list covering Instagram, Facebook, X, LinkedIn, YouTube, TikTok and Pinterest, or set your own; text fits itself and stays inside each platform's safe area. Everything is drawn in your browser and exported as PNG or JPG with no watermark. Optional AI assist can fill a template for your business.",
    howTo: {
      name: "How to Make a Social Media Post Image",
      description: "Design and download a post graphic in four steps.",
      steps: [
        { name: "Pick a size", text: "Open Size and choose the platform format, for example Instagram portrait post 1080×1350, or Custom size." },
        { name: "Choose a template", text: "On the Templates tab, filter by group or search, and click a design such as Flash sale, We're hiring or Challenge video." },
        { name: "Make it yours", text: "Open Text and style to change the headline, label, button and badge, switch Background to Photo, or adjust colours, pattern and fonts." },
        { name: "Download", text: "Press Download PNG, or JPG for a smaller file. The safe-area guide is not included in the export." },
      ],
    },
    faqs: [
      {
        question: "What templates are included?",
        answer:
          "35 original designs in eight groups: Promote (launch, sales, discount code, giveaway), Business (hiring, announcement, review, milestone), Events, Education (tips, carousel cover, checklist), Creators, Video covers, Lifestyle and Quotes. The thumbnails are drawn live at your chosen size, so what you pick is what you get.",
      },
      {
        question: "What is the best size for a social media post image?",
        answer:
          "At the time of writing, 1080×1350 (4:5) works for Instagram, Facebook and Threads feeds and shows well on LinkedIn too. Use 1200×627 for landscape LinkedIn posts, 1600×900 for X, and 1280×720 for YouTube thumbnails. The [size guide](/social-media-image-sizes) lists them all.",
      },
      {
        question: "How do I make text readable on a photo?",
        answer:
          "Raise Darken photo until the text stands out, use white text on dark photos, and turn on Text outline for busy backgrounds. Every template's colours already meet the WCAG AA contrast ratio of 4.5:1.",
      },
      {
        question: "Can I make carousel slides with it?",
        answer:
          "Yes. Start from Carousel cover for slide one, then keep the same size and colours, switch to Card or Numbered list for the inner slides, and download each in turn. Name the files in order so they upload in sequence.",
      },
      {
        question: "Which fonts are used?",
        answer:
          "Templates use open-licence fonts bundled with the site, such as Anton, Montserrat, Fraunces and Playfair Display, loaded from our own server, so the export matches the preview. You can also pick system fonts. For styled Unicode text in captions, try the [Fancy Text Generator](/fancy-text-generator).",
      },
      {
        question: "Can AI fill a template for my business?",
        answer: `Yes, optionally. Click AI, choose Fill this template, describe your business or event, and apply the suggested label, headline, supporting text, button and badge. Only your description and the current text are sent. ${AI_KEY_NOTE}`,
      },
    ],
    relatedTools: ["social-media-image-resizer", "og-image-generator", "gradient-generator", "fancy-text-generator", "meme-generator"],
  },
  {
    id: "profile-picture-maker",
    name: "Profile Picture Maker",
    description: "Make a round, rounded or square profile picture from 25 templates: rings, status banners, backgrounds and photo looks.",
    category: "Social",
    href: "/profile-picture-maker",
    icon: "CircleUserRound",
    status: "implemented",
    seoTitle: "Profile Picture Maker: Circle Crop & Ring",
    seoDescription:
      "Profile picture maker: circle crop any photo, add rings, status banners, backgrounds or duotone from 25 templates, sized for each platform.",
    keywords: [
      "profile picture maker",
      "pfp maker",
      "circle crop image",
      "round profile picture",
      "profile photo border",
      "avatar maker from photo",
      "dp maker",
      "linkedin profile picture maker",
    ],
    seoH1: "Profile Picture Maker",
    seoH2s: ["How to Make a Profile Picture", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Use this profile picture maker to turn any photo into a clean avatar for Instagram, LinkedIn, X, Facebook, YouTube, TikTok, WhatsApp or a team page. Drag the photo or use the arrow keys to centre your face, zoom in, and pick a circle, rounded square or square shape. Then try 25 templates, each previewed live with your own photo: gradient, segmented, dashed and double rings; curved status banners such as Open to new roles, We're hiring or Available for projects; an online dot; backgrounds with original patterns that show behind cut-out portraits; professional greys and navies; and photo looks including black and white, duotone, warm and cool. Everything stays editable, including the banner wording. The preview also shows 110, 56 and 32 px versions like the ones people see in comments. Export at the recommended size for each platform, or any square from 32 to 4,096 px, as PNG with transparent corners or JPG. The picture is redrawn in your browser, so location and camera details are left behind, and nothing is uploaded.",
    howTo: {
      name: "How to Make a Profile Picture",
      description: "Crop and style a profile photo in three steps.",
      steps: [
        { name: "Choose a photo", text: "Click Choose a photo. Drag the preview or use the arrow keys to centre your face." },
        { name: "Pick a template", text: "On the Templates tab, click a ring, status banner, background or photo look; open Adjust to change shape, zoom, colours or the banner text." },
        { name: "Download", text: "Choose the Output size for your platform and press Download PNG, or JPG for a solid background." },
      ],
    },
    faqs: [
      {
        question: "How do I make a circular profile picture?",
        answer:
          "Choose a photo, pick the Circle shape, then drag or zoom until your face sits in the middle. Tick Transparent corners and download a PNG to keep the area outside the circle clear, or download a JPG if the app crops to a circle itself, as most do. Export at the size each platform recommends; the [Social Media Image Sizes](/social-media-image-sizes) guide lists them.",
      },
      {
        question: "What size should a profile picture be?",
        answer:
          "Use a square at least 400×400 px. At the time of writing, larger is safer: about 1080 px for Instagram, 800 px for YouTube and 720 px for Facebook and TikTok, because the image is shown on high-density screens.",
      },
      {
        question: "Why is my profile picture cut off?",
        answer:
          "Most apps crop the square you upload into a circle, which trims the corners. Keep your face in the middle 70% of the frame, and check the round preview here before you upload.",
      },
      {
        question: "Should I download PNG or JPG?",
        answer:
          "PNG keeps transparent corners and sharp edges. JPG is smaller and fills the corners with your background colour. Platforms convert uploads anyway, so either works; choose JPG if there's a file-size limit.",
      },
      {
        question: "How do I add an open to work style banner to my photo?",
        answer:
          "Pick a template from the Status banner group, or type your own words in Status banner on the Adjust tab. The text curves along the bottom of a round picture and becomes a strip on rounded or square ones. Keep it under about 24 characters so it stays readable.",
      },
      {
        question: "Why don't I see the template background behind me?",
        answer:
          "A normal photo covers the whole circle, so backgrounds and patterns only show behind a cut-out portrait: a PNG with a transparent background. Rings, banners, the status dot and photo looks work with any photo.",
      },
    ],
    relatedTools: ["social-media-image-resizer", "bio-generator", "link-in-bio-builder", "favicon-generator", "fancy-text-generator"],
  },
  {
    id: "meme-generator",
    name: "Meme Generator",
    description: "Make memes from 26 original layouts: classic text, caption bars, comparisons, four panels, post cards, posters and stickers.",
    category: "Social",
    href: "/meme-generator",
    icon: "Laugh",
    status: "implemented",
    seoTitle: "Meme Generator: Add Text to Any Picture",
    seoDescription:
      "Meme generator with 26 original layouts for your own pictures: top and bottom text, caption bars, two and four panels. No watermark.",
    keywords: ["meme generator", "meme maker", "make a meme", "add text to meme", "meme creator online", "custom meme generator", "meme maker no watermark", "caption meme maker"],
    seoH1: "Meme Generator",
    seoH2s: ["How to Make a Meme", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A no-fuss meme generator for your own pictures, with 26 original layouts instead of borrowed photos. Pick classic top and bottom text in bold outlined capitals, a modern caption bar above or below, two pictures side by side with labels, a two-row choice layout, a four-panel story, a social post card with your name and handle, a poster with a spaced title, an instant-photo frame with a handwritten caption, a film subtitle, a live update banner or a tilted sticker. Each layout is a frame you fill with your own picture or screenshot; slots without a photo get an original pattern such as a sunburst, night sky, notebook paper or halftone dots, so text-only jokes work too. Text sizes itself to fit, and you can change fonts, colours, outline, size and capitals. Switching layouts keeps the text you've typed. Large photos are scaled to 2,400 px on the long side, and downloads are PNG or JPG with no watermark. Everything runs in your browser. Optional AI assist can suggest caption ideas.",
    howTo: {
      name: "How to Make a Meme",
      description: "Make and download a meme in three steps.",
      steps: [
        { name: "Pick a layout", text: "On the Layouts tab, choose a design such as Classic outline, Caption above, Plan versus result or Four-panel week." },
        { name: "Add pictures and text", text: "Click Choose a picture for each slot, or leave them empty for a pattern, then type your text on the Text and style tab." },
        { name: "Adjust and download", text: "Tune text size, outline, colours and font, then press Download PNG or JPG." },
      ],
    },
    faqs: [
      {
        question: "How do I make a meme for free?",
        answer:
          "Pick a layout such as Classic outline, add your own picture or screenshot, type the top and bottom text, then press Download PNG or JPG. It is free, needs no account and adds no watermark: the download contains only your pictures and your text, and the picture never leaves your browser. For text in a bar above the photo instead, use [Add Caption to Image](/add-caption-to-image).",
      },
      {
        question: "What meme layouts are included?",
        answer:
          "26 original layouts in groups: Classic, Caption, Compare, Four panels, Post card, Poster, Video frame and No picture needed. None uses a famous meme photo; every one is a frame for your own picture, with an original pattern drawn when a slot is empty.",
      },
      {
        question: "What font do memes use?",
        answer:
          "Classic memes use Impact in white with a black outline. The generator uses Impact where your device has it and falls back to Anton, bundled with the site, elsewhere. Other layouts use fonts such as Inter, Caveat and Playfair Display.",
      },
      {
        question: "Can I use any image for a meme?",
        answer:
          "Technically yes, but images you didn't create may be protected by copyright, and some platforms remove memes on request. Your own photos, screenshots and openly licensed images are the safest choice.",
      },
      {
        question: "How do I put the text above the picture instead of on it?",
        answer: "Pick Caption above (or Dark caption) from the Layouts tab, or set Layout to Caption bar and Position to Above. Use the White bar or Black bar buttons for the familiar looks.",
      },
      {
        question: "Can AI suggest meme captions?",
        answer: `Yes, optionally. Click AI, describe the picture and topic, and pick from several caption ideas. The picture itself is sent only if you tick Let AI see the picture. ${AI_KEY_NOTE}`,
      },
    ],
    relatedTools: ["social-media-post-maker", "fancy-text-generator", "image-redact", "social-media-image-resizer"],
  },
  {
    id: "social-media-image-sizes",
    name: "Social Media Image Size Guide",
    description: "Every recommended image size, aspect ratio and safe area for Instagram, X, LinkedIn, Facebook, YouTube, TikTok and more, plus text limits.",
    category: "Social",
    href: "/social-media-image-sizes",
    icon: "Ruler",
    status: "implemented",
    seoTitle: "Social Media Image Sizes: Cheat Sheet",
    seoDescription:
      "Social media image sizes for Instagram, X, LinkedIn, Facebook, YouTube, TikTok and Pinterest: pixels, ratios, safe areas, text limits.",
    keywords: [
      "social media image sizes",
      "social media image size guide",
      "social media cheat sheet",
      "instagram image size",
      "youtube banner size",
      "linkedin banner size",
      "facebook cover photo size",
      "twitter header size",
      "image dimensions for social media",
    ],
    seoH1: "Social Media Image Sizes",
    seoH2s: ["How to Use the Size Guide", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A searchable guide to social media image sizes for posts, Stories, banners, thumbnails and profile photos across Instagram, Facebook, X, LinkedIn, YouTube, TikTok, Pinterest, Threads, WhatsApp and Twitch. Each row gives the recommended pixel size, the aspect ratio, a small diagram of the shape, and plain notes on what gets cropped: the 3:4 Instagram grid, the reply box on Stories, the centre strip of a YouTube banner that phones show, and the circle profile photos are cut to. Filter by platform or search for words such as story, banner or 1080, copy a size with one click, then open it straight in the resizer or the post designer to make the image. A second tab lists character limits for posts, captions, bios, titles and descriptions, including how much shows before the More link. Platforms change these numbers, so the guide states when they were last checked; for anything critical, confirm in the platform's own help pages. It is a reference only: nothing is sent anywhere.",
    howTo: {
      name: "How to Use the Social Media Size Guide",
      description: "Find the right size and make the image in three steps.",
      steps: [
        { name: "Find the format", text: "Pick a platform chip or type in the search box, for example story or banner." },
        { name: "Read the notes", text: "Check the pixel size, aspect ratio and the safe-area note for what gets covered or cropped." },
        { name: "Make the image", text: "Press Resize to crop a photo to that size, or Design to make a post at that size." },
      ],
    },
    faqs: [
      {
        question: "What size is a YouTube thumbnail?",
        answer:
          "1280×720 px (16:9), at least 640 px wide, saved as a JPG or PNG under 2 MB, which is the cap YouTube Studio has long applied. The video length badge covers the lower right corner, so keep faces and text away from it. The [YouTube Thumbnail Maker](/youtube-thumbnail-maker) designs one at that size, and the [YouTube Thumbnail Resizer](/youtube-thumbnail-resizer) crops a photo to fit.",
      },
      {
        question: "What is the most common social media image size?",
        answer:
          "1080 px wide. At the time of writing, 1080×1350 (4:5) suits Instagram, Facebook and Threads feeds, 1080×1920 (9:16) covers Stories, Reels, Shorts, TikTok and WhatsApp status, and 1080×1080 squares work almost everywhere.",
      },
      {
        question: "What is the YouTube banner size?",
        answer:
          "Upload 2560×1440 px (at least 2048×1152) under 6 MB. Only the centre 1546×423 px is visible on every device, so keep your name and logo there. Use the [YouTube banner resizer](/youtube-banner-resizer) to check.",
      },
      {
        question: "What size is a LinkedIn banner?",
        answer: "1584×396 px (4:1) for a personal profile. Your profile photo covers part of the lower left on desktop, so keep text towards the right.",
      },
      {
        question: "Why do my images look blurry after uploading?",
        answer:
          "Usually because the image was smaller than the recommended size and the app enlarged it, or because the app recompressed a large, detailed file. Export at the exact recommended size, and prefer PNG for graphics with text.",
      },
      {
        question: "How often do these sizes change?",
        answer:
          "A few times a year across all platforms. The guide shows the date it was last checked; for anything critical, such as ad specifications, confirm in the platform's own help centre.",
      },
    ],
    relatedTools: ["social-media-image-resizer", "social-media-post-maker", "aspect-ratio-calculator", "og-image-generator", "word-counter"],
  },
];

/* ----------------------------------------------------------- Variants */

type ResizerVariant = { slug: string; preset: string; label: string; d: ToolVariant["definition"] };

const resizer = (v: ResizerVariant): ToolVariant => ({ slug: v.slug, baseToolId: "social-media-image-resizer", label: v.label, toolProps: { preset: v.preset }, definition: v.d });

const howResize = (name: string, size: string, extra: string): NonNullable<ToolDefinition["howTo"]> => ({
  name: `How to Resize an Image for ${name}`,
  description: `Crop a photo to ${size} in three steps.`,
  steps: [
    { name: "Choose a photo", text: `Click Choose a photo. The ${name} size is already ticked.` },
    { name: "Frame it", text: extra },
    { name: "Download", text: "Pick JPG, PNG or WebP and press Download." },
  ],
});

export const imagesVariants: ToolVariant[] = [
  resizer({
    slug: "instagram-post-resizer",
    preset: "instagram-portrait",
    label: "Instagram post",
    d: {
      name: "Instagram Post Resizer",
      description: "Resize a photo to 1080×1350 for an Instagram post, with 3:4 grid and square options.",
      seoTitle: "Instagram Post Resizer: 1080×1350 & 3:4",
      seoDescription:
        "Instagram post resizer: 1080×1350 portrait, 1080×1440 grid-matching 3:4 or 1080×1080 square, without losing the subject. No upload.",
      keywords: ["instagram post resizer", "resize photo for instagram", "instagram post size", "1080x1350", "instagram 4:5 crop", "fit photo to instagram", "instagram 3:4 post size"],
      seoH1: "Instagram Post Resizer",
      introParagraph:
        "Instagram crops photos that don't match its shapes, so a group photo can lose the people on the edges. This Instagram post resizer opens with the 1080×1350 portrait size ticked, the shape that takes the most room in the feed at the time of writing. Drag the photo to choose what stays in the frame, or switch to Fit whole photo to keep everything and fill the sides with a blurred copy or a colour. Since the profile grid now shows posts as 3:4, the guide marks the slim strips the grid trims from each side, and you can also tick 1080×1440 to match the grid exactly or 1080×1080 for a square. Tick several sizes to export a matching set as one ZIP, which is handy for carousels and cross-posting. Files are re-encoded in your browser, so GPS data from your phone isn't published with the post.",
      howTo: howResize("Instagram", "1080×1350", "Drag the preview to keep the subject in view, or choose Fit whole photo for a blurred border."),
      faqs: [
        { question: "Is 1080×1350 or 1080×1440 better for Instagram?", answer: "1080×1350 (4:5) is the safest default and is accepted everywhere, including ads. 1080×1440 (3:4) matches the profile grid exactly but may be cropped back to 4:5 in some placements." },
        { question: "How do I post a whole landscape photo on Instagram without cropping?", answer: "Choose Fit whole photo. The full photo is placed in the 4:5 frame, and the empty space is filled with a blurred copy of the picture or a colour you pick." },
        { question: "Why does Instagram make my photo blurry?", answer: "Instagram resizes anything wider than 1080 px and recompresses it. Uploading exactly 1080 px wide, as this tool exports, avoids an extra resize step." },
      ],
    },
  }),
  resizer({
    slug: "instagram-story-resizer",
    preset: "instagram-story",
    label: "Instagram Story",
    d: {
      name: "Instagram Story Resizer",
      description: "Fit any photo to a 1080×1920 Instagram Story with the safe zone marked.",
      seoTitle: "Instagram Story Resizer (1080×1920, 9:16)",
      seoDescription:
        "Instagram Story resizer for 1080×1920 Stories and Reel covers. Fill the screen or keep the whole photo on a blurred background.",
      keywords: ["instagram story resizer", "instagram story size", "resize photo for instagram story", "1080x1920", "9:16 image converter", "fit whole photo in instagram story", "story safe zone"],
      seoH1: "Instagram Story Resizer",
      introParagraph:
        "Stories are tall 9:16 screens, and most photos are not, so Instagram zooms in and cuts off whatever doesn't fit. This Instagram Story resizer starts at 1080×1920 with two ways to fix that. Fill and crop covers the whole screen; drag the photo up, down or sideways to keep what matters. Fit whole photo keeps a landscape or square picture intact and fills the rest of the screen with a soft blurred copy of it, the look people usually want for travel and group shots. The guide shades the top 250 px, where your name and the progress bar sit, and the bottom 250 px, where the reply box goes, so you can keep faces and text clear of them. Tick Instagram Reel cover too if you want a cover image with the 3:4 grid area marked. Everything runs on your device.",
      howTo: howResize("an Instagram Story", "1080×1920", "Choose Fill and crop and drag the photo, or Fit whole photo with Blurred photo as the background."),
      faqs: [
        { question: "What is the Instagram Story size?", answer: "1080×1920 px, a 9:16 ratio. At the time of writing, keep text out of roughly the top and bottom 250 px, which the interface covers." },
        { question: "How do I put a horizontal photo in a Story without cutting it?", answer: "Use Fit whole photo with Blurred photo. The full image sits in the middle and the rest of the screen is filled with a blurred version of it." },
        { question: "Is a Reel cover the same size as a Story?", answer: "Both are 1080×1920, but the profile grid shows only the centre 3:4 part of a Reel cover, so keep the title in the middle of the frame." },
      ],
    },
  }),
  resizer({
    slug: "youtube-thumbnail-resizer",
    preset: "youtube-thumbnail",
    label: "YouTube thumbnail",
    d: {
      name: "YouTube Thumbnail Resizer",
      description: "Resize an image to a 1280×720 YouTube thumbnail and keep it under the 2 MB upload limit.",
      seoTitle: "YouTube Thumbnail Resizer: 1280×720",
      seoDescription:
        "YouTube thumbnail resizer to 1280×720 that keeps the subject clear of the time badge and squeezes the JPG under 2 MB. Free, private.",
      keywords: ["youtube thumbnail resizer", "youtube thumbnail size", "resize image for youtube thumbnail", "1280x720", "thumbnail under 2mb", "youtube thumbnail converter", "16:9 image resizer"],
      seoH1: "YouTube Thumbnail Resizer",
      introParagraph:
        "YouTube thumbnails need a 16:9 image at 1280×720, and YouTube Studio has long rejected thumbnail files over 2 MB. This YouTube thumbnail resizer handles both. Choose a frame grab, photo or design, crop it to 1280×720 by dragging the preview, and the guide marks the lower right corner where the video length badge covers the picture. Keep each file under is switched on at 2 MB, so the JPG quality is lowered only as far as needed to fit, and the result line tells you the final size and quality. If your image is a vertical phone shot, Fit whole photo places it on a blurred 16:9 background instead of cropping off heads and feet. Want to add big text to the thumbnail? Use the YouTube Thumbnail Maker. Everything happens in your browser, and metadata from the original file is dropped.",
      howTo: howResize("a YouTube Thumbnail", "1280×720", "Drag the preview so faces and text stay clear of the lower right corner. Keep each file under stays at 2 MB."),
      faqs: [
        { question: "What size is a YouTube thumbnail?", answer: "1280×720 px (16:9), at least 640 px wide. JPG, PNG and GIF are accepted, and files have long been capped at 2 MB; check YouTube Studio if the limit changes." },
        { question: "How do I get my thumbnail under 2 MB?", answer: "Leave Format on JPG and Keep each file under at 2 MB. The tool finds the highest quality, up to your Quality setting, that fits under the cap, and shows the final size and quality after you download." },
        { question: "Can I add text to my thumbnail?", answer: "Yes, with the [YouTube Thumbnail Maker](/youtube-thumbnail-maker), which places bold outlined text on your photo at 1280×720." },
      ],
    },
  }),
  resizer({
    slug: "youtube-banner-resizer",
    preset: "youtube-banner",
    label: "YouTube banner",
    d: {
      name: "YouTube Banner Resizer",
      description: "Resize channel art to 2560×1440 and see the 1546×423 area every device shows.",
      seoTitle: "YouTube Banner Resizer: 2560×1440 Safe Area",
      seoDescription:
        "YouTube banner resizer to 2560×1440 showing the 1546×423 safe area on every device. Export JPG under 6 MB or PNG. Free, no sign-up.",
      keywords: ["youtube banner resizer", "youtube banner size", "youtube channel art size", "2560x1440", "youtube banner safe area", "resize youtube banner", "1546x423"],
      seoH1: "YouTube Banner Resizer",
      introParagraph:
        "A YouTube channel banner is uploaded at 2560×1440, but a TV is the only screen that shows all of it. Desktops show a wide band through the middle, and phones show just the centre 1546×423 strip. This YouTube banner resizer opens at 2560×1440 and shades everything outside that strip, so you can see at once whether your channel name, logo or schedule will be cut off on a phone. Drag a wide photo until the important part sits inside the guide, or use Fit whole photo on a coloured background when your artwork is already a narrow strip. The file-size cap is preset to 6 MB, the channel art limit at the time of writing. Export JPG for photos or PNG for flat artwork with text. If you'd rather design the banner from scratch, the Social Media Post Maker has the same size and safe area built in.",
      howTo: howResize("a YouTube Banner", "2560×1440", "Drag the preview so names and logos sit inside the dashed centre strip."),
      faqs: [
        { question: "What is the YouTube banner safe area?", answer: "The centre 1546×423 px of the 2560×1440 image. It is the only part visible on every device, including phones." },
        { question: "What is the minimum YouTube banner size?", answer: "2048×1152 px, under 6 MB at the time of writing. Uploading the full 2560×1440 gives the sharpest result on large screens." },
        { question: "Why is my banner cut off on mobile?", answer: "Phones crop to the centre strip. Move text and logos inside the 1546×423 guide, or use [Social Media Post Maker](/social-media-post-maker) with the YouTube banner size, which keeps text there automatically." },
      ],
    },
  }),
  resizer({
    slug: "x-header-resizer",
    preset: "x-header",
    label: "X header",
    d: {
      name: "X (Twitter) Header Resizer",
      description: "Resize a photo to a 1500×500 X header with the crop and profile photo overlap marked.",
      seoTitle: "X (Twitter) Header Resizer: 1500×500",
      seoDescription:
        "X (Twitter) header resizer to 1500×500: drag to frame, see the strips that get cropped, export JPG or PNG without metadata. Free.",
      keywords: ["twitter header resizer", "x header size", "twitter banner size", "1500x500", "resize image for twitter header", "x banner maker", "twitter header crop"],
      seoH1: "X (Twitter) Header Resizer",
      introParagraph:
        "The X header, still widely called the Twitter banner, is a very wide 3:1 strip at 1500×500, so most photos need heavy cropping to fit. This X header resizer opens at that size and lets you drag the photo until the best slice of it shows, with zoom for small subjects. The guide shades the top and bottom 60 px, which some screens trim, and remember that your round profile photo overlaps the lower left of the header, so keep faces and text towards the centre or right. If you'd rather keep the whole image, Fit whole photo centres it on a blurred or coloured band. Tick X post image too if you want a matching 1600×900 picture to announce the new look. Images are processed on your device and re-encoded, so camera and location data aren't included.",
      howTo: howResize("an X Header", "1500×500", "Drag the preview to choose the slice, keeping text away from the lower left where the profile photo sits."),
      faqs: [
        { question: "What size is the X (Twitter) header?", answer: "1500×500 px, a 3:1 ratio, up to 5 MB, at the time of writing." },
        { question: "Why does my header look cropped on my phone?", answer: "Different screens trim slightly different amounts from the top and bottom, and the profile photo covers the lower left. Keep important content in the middle band." },
        { question: "What size should an X post image be?", answer: "1600×900 (16:9) shows uncropped in the timeline. Tick X post image in the size list to export both together." },
      ],
    },
  }),
  resizer({
    slug: "linkedin-banner-resizer",
    preset: "linkedin-banner",
    label: "LinkedIn banner",
    d: {
      name: "LinkedIn Banner Resizer",
      description: "Resize a photo to a 1584×396 LinkedIn profile background with the photo overlap marked.",
      seoTitle: "LinkedIn Banner Resizer: 1584×396",
      seoDescription:
        "LinkedIn banner resizer to 1584×396 that shows where your profile photo covers it. Export JPG or PNG. Free, nothing is uploaded.",
      keywords: ["linkedin banner resizer", "linkedin banner size", "linkedin background photo size", "1584x396", "resize image for linkedin banner", "linkedin cover photo", "linkedin header image"],
      seoH1: "LinkedIn Banner Resizer",
      introParagraph:
        "LinkedIn's profile background is a long 4:1 strip at 1584×396, and on desktop your profile photo sits over its lower left corner. This LinkedIn banner resizer opens at that size and shades the left part of the banner the photo can cover, so a city skyline, a product shot or a line of text ends up where visitors can actually see it. Drag the photo to pick the slice you want and zoom when the subject is small, or choose Fit whole photo to centre a wider design on a matching colour. Need the company page instead? Tick LinkedIn company cover for 1128×191, or LinkedIn post image for a 1200×627 announcement in the same export. Everything stays in your browser, and the exported file carries no EXIF data from your camera.",
      howTo: howResize("a LinkedIn Banner", "1584×396", "Drag the preview so text sits to the right of the shaded profile photo area."),
      faqs: [
        { question: "What size is the LinkedIn background banner?", answer: "1584×396 px (4:1) for personal profiles, under 8 MB, at the time of writing. Company pages use 1128×191." },
        { question: "Why is part of my LinkedIn banner hidden?", answer: "Your profile photo overlaps the lower left on desktop and the centre on the mobile app. Keep text towards the right and vertically centred." },
        { question: "Can I add text to the banner?", answer: "Yes: choose the LinkedIn profile banner size in the [Social Media Post Maker](/social-media-post-maker) and type your headline; it keeps text clear of the photo area." },
      ],
    },
  }),
  resizer({
    slug: "facebook-cover-photo-resizer",
    preset: "facebook-cover",
    label: "Facebook cover",
    d: {
      name: "Facebook Cover Photo Resizer",
      description: "Resize a photo to a 1640×624 Facebook cover and see what phones crop off the sides.",
      seoTitle: "Facebook Cover Photo Resizer: 1640×624",
      seoDescription:
        "Facebook cover photo resizer to a sharp 1640×624, showing the centre area phones keep. Drag to frame, export JPG or PNG. Free.",
      keywords: ["facebook cover photo resizer", "facebook cover photo size", "facebook cover size", "1640x624", "facebook page cover", "resize image for facebook cover", "facebook banner size"],
      seoH1: "Facebook Cover Photo Resizer",
      introParagraph:
        "Facebook shows a cover photo at about 820×312 on a computer but crops the sides on phones, so a design that looks right on desktop can lose its edges in the app. This Facebook cover photo resizer exports 1640×624, twice the desktop display size, so it stays sharp on high-resolution screens, and shades the outer strips that the mobile view cuts away. Drag the photo until people and text sit in the centre, or switch to Fit whole photo to keep everything on a colour or blurred band. Tick Facebook event cover for a 1920×1005 image, or Facebook feed post for a matching 1080×1350 announcement, and export them together as a ZIP. Processing happens on your device; your photo is not uploaded to any server.",
      howTo: howResize("a Facebook Cover", "1640×624", "Drag the preview so faces and words stay inside the dashed centre area that phones show."),
      faqs: [
        { question: "What size is a Facebook cover photo?", answer: "Facebook displays it at 820×312 on desktop and about 640×360 on phones at the time of writing. Uploading 1640×624 keeps it sharp on high-density screens." },
        { question: "Why is my Facebook cover cut off on mobile?", answer: "The app shows a taller, narrower crop from the middle. Keep important content in the centre two thirds of the width." },
        { question: "Does Facebook compress cover photos?", answer: "Yes. A PNG of flat graphics or text often survives compression better; for photos, a high-quality JPG keeps the file small." },
      ],
    },
  }),
  resizer({
    slug: "pinterest-pin-resizer",
    preset: "pinterest-pin",
    label: "Pinterest pin",
    d: {
      name: "Pinterest Pin Resizer",
      description: "Resize a photo to a 1000×1500 Pinterest pin in the 2:3 shape the feed shows best.",
      seoTitle: "Pinterest Pin Resizer: 1000×1500 (2:3)",
      seoDescription:
        "Pinterest pin resizer to 1000×1500 in the recommended 2:3 shape. Crop or fit on a blurred background, export JPG, PNG or WebP.",
      keywords: ["pinterest pin resizer", "pinterest pin size", "pinterest image size", "1000x1500", "2:3 image resizer", "resize image for pinterest", "pinterest pin dimensions"],
      seoH1: "Pinterest Pin Resizer",
      introParagraph:
        "Pinterest favours tall pins in a 2:3 shape, 1000×1500 px, and may cut off pins that are much taller than that. Most phone photos are 3:4 and most camera photos are 3:2 landscape, so both need reshaping. This Pinterest pin resizer opens at 1000×1500: drag a landscape photo to choose the vertical slice you want, or use Fit whole photo to place the entire picture on a blurred or coloured background with room for a title. Tick Pinterest square pin as well for 1000×1000 if you post product shots, and export several sizes as a ZIP. Pins are often recipes, outfits and room ideas, so check that ingredients or items don't fall off the edges. Everything runs locally, and the export contains no location metadata.",
      howTo: howResize("a Pinterest Pin", "1000×1500", "Drag the preview to pick the vertical slice, or choose Fit whole photo to keep the entire picture."),
      faqs: [
        { question: "What is the best Pinterest pin size?", answer: "1000×1500 px (2:3) at the time of writing. Longer pins may be truncated in the feed." },
        { question: "Can I use a square image on Pinterest?", answer: "Yes, 1000×1000 works and suits product photos, but 2:3 pins take more space in the feed." },
        { question: "How do I add a title to my pin?", answer: "Make the image here, then add text with the [Social Media Post Maker](/social-media-post-maker) using the Pinterest pin size and the Bottom band layout over your photo." },
      ],
    },
  }),
  resizer({
    slug: "whatsapp-dp-resizer",
    preset: "whatsapp-dp",
    label: "WhatsApp DP",
    d: {
      name: "WhatsApp DP Resizer",
      description: "Resize a photo for a WhatsApp profile picture (DP) so it fits the circle without cutting off faces.",
      seoTitle: "WhatsApp DP Resizer: Full Photo, No Crop",
      seoDescription:
        "WhatsApp DP resizer: crop to a square with the round view shown, or keep the full photo on a blurred background. Free, no upload.",
      keywords: ["whatsapp dp resizer", "whatsapp dp size", "whatsapp profile picture size", "full size dp for whatsapp", "whatsapp dp without crop", "fit photo in whatsapp dp", "square photo for whatsapp"],
      seoH1: "WhatsApp DP Resizer",
      introParagraph:
        "WhatsApp asks for a square profile picture and then shows it as a circle, so a tall or wide photo loses heads, feet or friends on the sides. This WhatsApp DP resizer makes a 640×640 square with the circle drawn over the preview, so you can see exactly what contacts will see. Drag the photo to centre your face, or pick Fit whole photo to fit the entire picture inside the square on a blurred or plain background, the popular full-size DP look with nothing cut off. Tick WhatsApp status for a 1080×1920 version of the same photo. The result is a normal JPG or PNG you can send to your phone and set as your profile photo. Your photo is processed in the browser, and its location details are removed in the process.",
      howTo: howResize("a WhatsApp DP", "640×640", "Drag your face into the circle, or choose Fit whole photo to keep the entire picture."),
      faqs: [
        { question: "What size is a WhatsApp DP?", answer: "WhatsApp crops uploads to a square and displays them as a circle; 640×640 px is plenty, and the app reduces larger images." },
        { question: "How can I set a full photo as my WhatsApp DP without cropping?", answer: "Choose Fit whole photo. The full picture is scaled into the square, and the empty space is filled with a blurred copy or a colour, so nothing gets cut off." },
        { question: "Why does my DP look blurry?", answer: "WhatsApp compresses profile pictures heavily. Start from a sharp, well-lit original and export PNG for the best chance." },
      ],
    },
  }),
  {
    slug: "youtube-thumbnail-maker",
    baseToolId: "social-media-post-maker",
    label: "YouTube thumbnail",
    toolProps: { preset: "youtube-thumbnail", layout: "left" },
    definition: {
      name: "YouTube Thumbnail Maker",
      description: "Put big, outlined text on a photo at 1280×720 for a YouTube thumbnail.",
      seoTitle: "YouTube Thumbnail Maker: Bold Text on Photo",
      seoDescription:
        "YouTube thumbnail maker at 1280×720: bold outlined text on your photo or a bright gradient, clear of the time badge. PNG or JPG.",
      keywords: ["youtube thumbnail maker", "thumbnail maker", "youtube thumbnail creator", "make youtube thumbnail", "thumbnail with text", "free thumbnail maker no watermark", "1280x720 thumbnail"],
      seoH1: "YouTube Thumbnail Maker",
      introParagraph:
        "A YouTube thumbnail has to be readable at the size of a postage stamp, so it needs few words, big letters and strong contrast. This YouTube thumbnail maker opens at 1280×720 with the Bold left layout: a heavy headline with an accent bar and a black outline that stays legible on any background. Add a frame grab or photo as the background, darken it until the words pop, and slide the focus so your face stays in view. The text fits itself to the space and keeps away from the lower right corner, where YouTube puts the video length. For other looks, the Video covers templates add a tilted corner sticker for a day count, a duration or a score, and 31 more templates cover sales, events, tips, quotes and other posts. Download PNG for the crispest text or JPG for a smaller file. Optional AI assist can suggest short, specific headline text.",
      howTo: {
        name: "How to Make a YouTube Thumbnail",
        description: "Make a 1280×720 thumbnail in three steps.",
        steps: [
          { name: "Add your photo", text: "Open Text and style, set Background to Photo, then Choose a background photo and adjust Darken photo." },
          { name: "Write the headline", text: "Type three to five words in Headline. Keep Text outline on and raise Text size if needed." },
          { name: "Download", text: "Press Download PNG, then upload it in YouTube Studio as a custom thumbnail." },
        ],
      },
      faqs: [
        { question: "How many words should a thumbnail have?", answer: "Three to five. Thumbnails are seen small, mostly on phones, and the video title already sits beside them, so the image text should add to it, not repeat it." },
        { question: "Why can't I upload a custom thumbnail?", answer: "Custom thumbnails need a verified YouTube account. Verify with a phone number in YouTube Studio, then the upload option appears." },
        { question: "Is there a watermark?", answer: "No. The thumbnail is drawn in your browser and downloaded as a plain PNG or JPG." },
        { question: "Are there thumbnail templates?", answer: "Yes. The Video covers group has Challenge video, Tutorial video, Review video and Vlog cover, each with its own font, colours and outline. Your photo and typed text stay when you switch." },
        { question: "Can AI write my thumbnail text?", answer: "Yes, optionally. Click AI, describe the video, and apply a short headline. It uses your own AI key; only the description and current text are sent." },
      ],
    },
  },
  {
    slug: "quote-post-maker",
    baseToolId: "social-media-post-maker",
    label: "Quote post",
    toolProps: { layout: "quote" },
    definition: {
      name: "Quote Post Maker",
      description: "Turn a quote into a clean image for Instagram, LinkedIn or X, with attribution and handle.",
      seoTitle: "Quote Post Maker: Quote Images for Social",
      seoDescription:
        "Quote post maker for Instagram, LinkedIn or X: large serif quote, attribution and handle on a colour or photo. Free, no watermark.",
      keywords: ["quote post maker", "quote image maker", "quote maker", "instagram quote maker", "quote card generator", "text quote to image", "quote graphic maker"],
      seoH1: "Quote Post Maker",
      introParagraph:
        "Quote posts are some of the most shared images on Instagram and LinkedIn, and they are quick to make well. This quote post maker opens with the Quote layout: a large opening quote mark in your accent colour, the quote set in italics and sized to fit, an attribution line beneath it and your handle at the bottom. It starts at 1080×1350 for the Instagram and LinkedIn feeds; switch Size to square, Story or X formats without redoing anything. Use a soft paper background for a calm look, a gradient for something brighter, or one of your own photos with the darkening slider. Three quote templates, Quote on paper, Quote at night and Bold statement, set fonts, colours and patterns for you. Please quote accurately and credit the source; when a line is your own, put your name in Attribution. Everything is rendered in your browser and downloaded without a watermark.",
      howTo: {
        name: "How to Make a Quote Image",
        description: "Make a quote post in three steps.",
        steps: [
          { name: "Type the quote", text: "Write it in Quote and the speaker or source in Attribution. Add your Handle or website." },
          { name: "Style it", text: "Pick a Size, a theme under Background, a Headline font, and adjust Text size." },
          { name: "Download", text: "Press Download PNG and post it, with the quote in your caption for screen readers." },
        ],
      },
      faqs: [
        { question: "Can I post quotes by famous people?", answer: "Short quotes with clear attribution are widely shared, but check that the quote is genuine; many popular lines are misattributed. Long excerpts from books or songs may be protected by copyright." },
        { question: "What size should a quote post be?", answer: "1080×1350 suits Instagram and LinkedIn feeds; 1080×1080 is a safe square. See all sizes in the [size guide](/social-media-image-sizes)." },
        { question: "Are there quote templates?", answer: "Yes: Quote on paper (calm serif on cream), Quote at night (italic on a starry blue sky) and Bold statement (loud capitals). The other templates work for quotes too, and your text stays when you switch." },
        { question: "Should I also put the quote in the caption?", answer: "Yes. Text inside an image can't be read by screen readers or found in search, so repeat the quote in the caption or alt text." },
      ],
    },
  },
  {
    slug: "add-caption-to-image",
    baseToolId: "meme-generator",
    label: "Caption bar",
    toolProps: { mode: "caption" },
    definition: {
      name: "Add Caption to Image",
      description: "Add a clean white or black caption bar above or below any picture.",
      seoTitle: "Add Caption to Image: Text Above or Below",
      seoDescription:
        "Add a caption to an image as a white or black text bar above or below it, in your chosen font and size, without covering the picture.",
      keywords: ["add caption to image", "add text above image", "caption maker", "add text below picture", "image caption generator", "put text on top of picture", "caption bar"],
      seoH1: "Add Caption to Image",
      introParagraph:
        "Sometimes the words belong next to the picture rather than on top of it: a screenshot with context, a before-and-after explanation, or the modern meme with a plain-text joke above the image. This tool adds a caption bar above or below any picture, so nothing in the image is hidden. Type your caption and it wraps across as many lines as it needs; the bar grows to fit. Choose a white bar with dark text, a black bar with white text, or any colours you like, then pick the font, text size and left or centred alignment. Large photos are scaled to 2,400 px on the long side so the result stays easy to share, and the download is a PNG or JPG with no watermark. Want outlined text on the picture, two pictures compared or a poster frame? Pick another of the 26 layouts.",
      howTo: {
        name: "How to Add a Caption to an Image",
        description: "Add a caption bar to a picture in three steps.",
        steps: [
          { name: "Choose a picture", text: "Click Choose a picture, or set a blank size and colour." },
          { name: "Write the caption", text: "Type in Caption, choose Above or Below, and pick White bar or Black bar." },
          { name: "Download", text: "Adjust Text size, Font and Align, then press Download PNG or JPG." },
        ],
      },
      faqs: [
        { question: "Does the caption cover part of my image?", answer: "No. The caption bar is added above or below the picture, and the image keeps all of its pixels." },
        { question: "Can I add a caption to a screenshot?", answer: "Yes. PNG screenshots stay sharp if you download as PNG. To hide private details in a screenshot first, use [Image Redact](/image-redact)." },
        { question: "Are there other caption styles?", answer: "Yes. Dark caption, Caption below and Notebook confession are ready-made caption layouts, and the Layouts tab has 26 in all, from film subtitles to instant-photo frames." },
        { question: "How long can the caption be?", answer: "As long as you like; the bar grows with the text. For social posts, one or two lines read best." },
      ],
    },
  },
];

/* ----------------------------------------------------------- AI coverage */

export const imagesAiCoverage: Record<string, AiCoverage> = {
  "social-media-image-resizer": { ai: ["Write alt text for the uploaded photo (vision models)"] },
  "social-media-post-maker": { ai: ["Fill the chosen template (label, headline, text, button, badge) for your business", "Write the headline and supporting line, or an original quote, from a short description"] },
  "profile-picture-maker": { none: NONE.visualControls },
  "meme-generator": { ai: ["Suggest several meme or caption ideas from a description, optionally looking at the picture"] },
  "social-media-image-sizes": { none: NONE.reference },
};
