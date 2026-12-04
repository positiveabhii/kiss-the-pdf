import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";
import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

/** YouTube helper, bio generator and link-in-bio builder: definitions, presets and AI coverage. */

export const profilesToolDefs: ToolDefinition[] = [
  {
    id: "youtube-tag-generator",
    name: "YouTube Tag Generator",
    description: "Build YouTube tags within the 500-character budget, and check titles, descriptions and chapter timestamps.",
    category: "Social",
    href: "/youtube-tag-generator",
    icon: "SquarePlay",
    status: "implemented",
    seoTitle: "YouTube Tag Generator & Title Checker",
    seoDescription:
      "Generate YouTube tags from your title and description, see the 500-character tag budget, and check titles, descriptions and chapters. Free and private.",
    keywords: ["youtube tag generator", "youtube tags", "youtube tag generator free", "youtube title checker", "youtube tags character limit", "youtube description generator", "youtube chapters", "youtube seo tool"],
    seoH1: "YouTube Tag Generator",
    seoH2s: ["How to Generate YouTube Tags", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This YouTube tag generator turns your title and description into tag ideas and keeps the list inside YouTube's 500-character budget, counted the way YouTube Studio counts it: commas between tags count, and a tag with a space counts two extra characters for the quotes YouTube adds. Click a suggestion to add it, remove the ones that don't fit, and copy the list straight into Studio. The same page checks the rest of your upload. The Title tab measures against the 100-character limit, shows where search results cut the title, and flags all caps, hashtags and repeated punctuation. The Description tab has 23 description templates for tutorials, recipes, reviews with disclosures, podcasts, music releases and more, filled with your title, chapters and tags, and shows what appears above “…more”, which hashtags can show above the title and whether you have crossed the 60-hashtag cut-off. The Chapters tab reads timestamps in almost any format and checks YouTube's rules: start at 0:00, at least three chapters, each at least ten seconds. Everything runs in your browser. Optional AI assist can write titles, a description or extra tags with your own AI key.",
    howTo: {
      name: "How to Generate Tags for a YouTube Video",
      description: "Build a tag list that fits YouTube's limit in four steps.",
      steps: [
        { name: "Enter the title", text: "Type your video title in the Tags tab, and paste the description in the Description tab if you have one." },
        { name: "Add suggestions", text: "Click tags under Suggestions, or press Add all, and type your own under Add tags." },
        { name: "Stay within the budget", text: "Watch the Tag budget meter and remove tags with the × until it is under 500." },
        { name: "Copy into YouTube Studio", text: "Press Copy tags and paste the list into the Tags field of your video's details." },
      ],
    },
    faqs: [
      { question: "How many tags can a YouTube video have?", answer: "There is no fixed number; the limit is 500 characters for all tags together. YouTube counts the commas between tags and adds two characters for the quotes around any tag that contains a space, so 'travel vlog' costs 13 characters. The meter here counts the same way." },
      { question: "Do YouTube tags still matter?", answer: "Less than the title, thumbnail and description, which YouTube says matter most for discovery. Tags still help with common misspellings of your topic and with words people use that aren't in your title, so a short, specific list is worth adding." },
      { question: "What are the rules for YouTube chapters?", answer: "List timestamps in the description, starting with 0:00. You need at least three chapters, in ascending order, and each must be at least 10 seconds long. The Chapters tab checks all of this and can add the block to your description." },
      { question: "How long should a YouTube title be?", answer: "The limit is 100 characters, but search results and suggestions usually show about 70, so put the words people search for at the start. The Title tab marks where it gets cut." },
      { question: "Can AI write my YouTube title, description or tags?", answer: "Yes, optionally. Click AI to get title options, a full description or extra tags based on what you've entered. It uses your own key (Claude, OpenAI, Gemini and others); only the title, description, tags and your note are sent, straight from your browser to that provider. Everything else works without a key." },
      { question: "Are there YouTube description templates?", answer: "Yes. Press Description templates for 23 layouts by video type: tutorial, course lesson, explainer, recipe, vlog, travel, workout, product review, unboxing, comparison, podcast, interview, music release, gaming, live replay, product demo, sponsored video and more. Your title, chapters and first three tags are filled in automatically, and review and sponsored layouts include a disclosure line to complete." },
    ],
    relatedTools: ["social-media-post-maker", "hashtag-generator", "caption-formatter", "word-counter", "social-media-image-resizer"],
  },
  {
    id: "bio-generator",
    name: "Bio Generator",
    description: "Write a social media bio that fits Instagram, X, TikTok, Threads, Bluesky or a LinkedIn headline.",
    category: "Social",
    href: "/bio-generator",
    icon: "UserPen",
    status: "implemented",
    seoTitle: "Bio Generator for Instagram, X & TikTok",
    seoDescription:
      "Generate a social media bio from a few details and see it against each platform's limit: Instagram, X, TikTok, Threads, Bluesky and LinkedIn. Free, no sign-up.",
    keywords: ["bio generator", "social media bio generator", "bio ideas", "profile bio generator", "twitter bio generator", "threads bio ideas", "bio character limit", "professional bio generator"],
    seoH1: "Social Media Bio Generator",
    seoH2s: ["How to Write a Social Media Bio", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This bio generator turns a handful of plain facts into bio ideas you can actually use. Say what you are, what you post about, who it's for, where you are, one thing that builds trust and what you want visitors to do next; leave out anything that doesn't apply. The tool combines them into several different structures, from a stacked list of short lines to a single sentence or a compact line split with bars or dots, and shows each idea's length against the platform you picked: 150 characters for Instagram and Threads, 160 for X, 80 for TikTok, 256 for Bluesky, 220 for a LinkedIn headline and 139 for WhatsApp About. Click Use to move an idea into the editor, or open Templates for 24 bio formats by niche, from creator and founder to coach, local business, artist and developer, each previewed with your details. Then tweak the wording and copy it. Nothing is invented: every idea uses only the words you typed, so it stays true. Everything runs in your browser. Optional AI assist can write more varied bios in a tone you choose, using your own AI key.",
    howTo: {
      name: "How to Generate a Bio",
      description: "Get a bio that fits your platform in three steps.",
      steps: [
        { name: "Pick the platform", text: "Choose the Platform so the meter uses the right limit, and a Layout: lines, bars, dots or sentences." },
        { name: "Fill in About you", text: "Type what you are, what you post about and the other fields that apply, or press Sample." },
        { name: "Use and copy", text: "Press Use on an idea, edit it in the bio box until the meter is green, then press Copy." },
      ],
    },
    faqs: [
      { question: "How long can an Instagram bio be?", answer: "150 characters at the time of writing. Emoji and accented letters count as one each, and line breaks count too. Threads uses the same 150-character limit." },
      { question: "What should a good bio include?", answer: "Who you are or what you do, what people get by following you, and one next step, such as a link or a reason to message you. A detail that builds trust, like experience or a result, helps. Keep each line short so it scans on a phone." },
      { question: "How do I put line breaks in my Instagram bio?", answer: "Choose the Lines layout, copy the bio and paste it into Edit profile in the app. The line breaks are kept. If you also want spacing in captions, use the [Caption Formatter](/caption-formatter)." },
      { question: "Can I use fancy fonts in my bio?", answer: "Yes, with care. Paste a word into the [Fancy Text Generator](/fancy-text-generator) for bold or script letters, but keep your name and keywords in plain text: search and screen readers don't treat styled letters as normal text." },
      { question: "Can AI write my bio?", answer: "Yes, optionally. Click AI, pick a tone and you get several bios that fit the platform's limit, built only from the details you entered. It uses your own key (Claude, OpenAI, Gemini and others); only your details and current bio are sent, straight from your browser to that provider." },
      { question: "Are there bio templates for my niche?", answer: "Yes. Templates holds 24 bio formats grouped as Creator, Coach and teacher, Business, Professional, Creative and Personal, such as food creator, fitness coach, local business, freelancer, LinkedIn headline, photographer and learning in public. Each preview uses your details where you've filled them in; applying one puts your words in place and marks anything missing as a [placeholder]." },
    ],
    relatedTools: ["link-in-bio-builder", "fancy-text-generator", "profile-picture-maker", "word-counter", "qr-code-generator"],
  },
  {
    id: "link-in-bio-builder",
    name: "Link in Bio Page Builder",
    description: "Build a simple link-in-bio page with your photo, intro and buttons, and download it as one HTML file.",
    category: "Social",
    href: "/link-in-bio-builder",
    icon: "Link2",
    status: "implemented",
    seoTitle: "Link in Bio Page Builder (Free HTML Export)",
    seoDescription:
      "Make a link in bio page with your photo, intro and link buttons, preview it live and download one HTML file to host anywhere. Free, no account or tracking.",
    keywords: ["link in bio", "link in bio page builder", "free link in bio", "linktree alternative", "bio link page", "link in bio html template", "instagram link in bio", "self hosted link in bio"],
    seoH1: "Link in Bio Page Builder",
    seoH2s: ["How to Make a Link in Bio Page", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This link in bio page builder makes the small landing page that sits behind the single link most apps allow in your profile. Add a profile photo, your name and a short intro, then list your buttons: videos, a shop, a booking page, an email address or a phone number. Reorder them with the arrows and pick one of 24 page themes, from minimal paper and terminal to neon, forest and riso print, or set your own colours, background pattern, button shape, shadow and font. The preview on the right is the real page, rendered from the same HTML you download. The export is a single index.html file with no scripts, trackers, fonts or images loaded from elsewhere; your photo is shrunk to 256 px and embedded, so the page is one small file that loads quickly. Host it on a free plan at GitHub Pages, Netlify or your own domain, with no account here and no monthly plan. Links are checked, and anything that isn't a web address, email or phone link is left out. Optional AI assist can write the intro or sharpen button labels with your own AI key.",
    howTo: {
      name: "How to Make a Link in Bio Page",
      description: "Build and publish your own page in four steps.",
      steps: [
        { name: "Add your profile", text: "Choose a profile photo, then type your Name and Short intro." },
        { name: "List your links", text: "Fill in a label and address for each link, press Add link for more, and reorder with the arrows." },
        { name: "Pick a look", text: "Open Page themes under Look, or set the colours, Button shape and Font." },
        { name: "Download and host", text: "Press Download index.html and put the file on a static host, then add its address to your profile." },
      ],
    },
    faqs: [
      { question: "Where can I host the page for free?", answer: "Any static host works because the page is one HTML file. GitHub Pages, Netlify (drag and drop the file) and Cloudflare Pages all have free plans and let you use your own domain later." },
      { question: "Is this a free Linktree alternative?", answer: "For a simple page, yes: you get the same list of buttons with your photo and colours, hosted wherever you like, with no account, branding or subscription. It doesn't include click analytics; your host's own statistics can cover that." },
      { question: "Does the page track visitors?", answer: "No. It contains no scripts, cookies, analytics or external fonts, and the photo is embedded in the file. Nothing is loaded from any other site when someone opens it." },
      { question: "Can I link to an email address or phone number?", answer: "Yes. Type an email address and it becomes a mailto link, or type tel: followed by the number for a call button. Addresses without a scheme, such as example.com, get https:// added." },
      { question: "Can AI help me write the page?", answer: "Yes, optionally. Click AI to write a short intro or to rewrite your button labels so they say what visitors get. It uses your own key (Claude, OpenAI, Gemini and others); only your name, intro and links are sent, straight from your browser to that provider. Your photo is never sent." },
      { question: "How many page themes are there?", answer: "24, grouped as Minimal, Dark, Bold, Nature, Soft, Professional and Creative. Each sets colours, a pure-CSS background (solid, gradient, glow, dots, grid or stripes), button shape and shadow, and a system font, and every theme meets WCAG AA contrast. Your name, intro and links stay as they are, and you can fine-tune any setting afterwards." },
    ],
    relatedTools: ["bio-generator", "qr-code-generator", "utm-builder", "favicon-generator", "profile-picture-maker"],
  },
];

export const profilesVariants: ToolVariant[] = [
  {
    slug: "youtube-title-checker",
    baseToolId: "youtube-tag-generator",
    label: "Title checker",
    toolProps: { focus: "title" },
    definition: {
      name: "YouTube Title Checker",
      description: "Check a YouTube title's length, where search results cut it, and common problems before you publish.",
      seoTitle: "YouTube Title Checker: Length & Preview",
      seoDescription:
        "Check your YouTube title against the 100-character limit, see where search results cut it off, and catch all caps, hashtags and clickbait. Free and private.",
      seoH1: "YouTube Title Checker",
      keywords: ["youtube title checker", "youtube title length", "youtube title character limit", "youtube title length checker", "how long can a youtube title be", "youtube title preview", "youtube title generator"],
      introParagraph:
        "Paste a title and this YouTube title checker tells you whether it will work where people actually see it. A meter measures it against the hard 100-character limit, and a search-result preview shows the point, around 70 characters, where results and suggested videos usually cut it with an ellipsis, so you can make sure the words people search for come first. The checks underneath flag what tends to hurt clicks and trust: a title that is mostly capital letters, repeated exclamation or question marks, hashtags that push real words out of view, angle brackets YouTube rejects, and titles so short they say little. The other tabs cover tags, the description and chapters with the same live checks. Nothing is uploaded. If you're stuck, optional AI assist can suggest five honest title options from your description using your own AI key.",
      howTo: {
        name: "How to Check a YouTube Title",
        description: "Test your title before you publish in three steps.",
        steps: [
          { name: "Type the title", text: "Enter it in Video title on the Title tab." },
          { name: "Read the preview and checks", text: "See where the Search result preview cuts it and fix anything the checks flag." },
          { name: "Copy it", text: "Press Copy and paste the title into YouTube Studio." },
        ],
      },
      faqs: [
        { question: "What is the character limit for a YouTube title?", answer: "100 characters, including spaces. YouTube Studio won't let you save a longer title." },
        { question: "How much of my title shows in search?", answer: "Usually about 70 characters on desktop search and less in some mobile layouts, because titles are cut by width. Lead with the main keyword and the promise of the video." },
        { question: "Should I use hashtags in a YouTube title?", answer: "Rarely. They take up the visible part of the title. Put two or three hashtags in the description instead; the first three can appear above your title anyway." },
        { question: "Can AI suggest better titles?", answer: "Yes, optionally. Click AI and Write titles to get five options based on your title and description, using your own AI key. Only that text is sent, straight from your browser to your provider." },
      ],
    },
  },
  {
    slug: "youtube-timestamp-generator",
    baseToolId: "youtube-tag-generator",
    label: "Chapters",
    toolProps: { focus: "chapters" },
    definition: {
      name: "YouTube Timestamp Generator",
      description: "Turn a list of timestamps into valid YouTube chapters and check YouTube's chapter rules.",
      seoTitle: "YouTube Timestamp & Chapter Generator",
      seoDescription:
        "Turn your notes into YouTube chapters: paste timestamps in any format, check the 0:00, three-chapter and 10-second rules, and copy the block. Free, no sign-up.",
      seoH1: "YouTube Timestamp Generator",
      keywords: ["youtube timestamp generator", "youtube chapters generator", "youtube chapters", "how to add chapters to youtube video", "youtube timestamps in description", "youtube chapter rules", "video timestamps"],
      introParagraph:
        "Chapters split a long video into sections viewers can jump to, but YouTube only shows them when the timestamps in your description follow its rules exactly. Paste your notes here in whatever shape they're in: “0:00 Intro”, “Intro - 0:00”, “(3:40) Frying” or “1:02:03 Q&A” all work, and lines without a time are skipped and counted. The tool lists the chapters it found with each one's length and checks every rule: the first must start at 0:00, there must be at least three, times must go up, and each chapter must last at least ten seconds. Enter the video length to check the last one too. The clean block uses one consistent format, with hours padded once the video passes an hour. Copy it, or press Add to description to put it into the description (replacing an older chapter list). Everything stays in your browser.",
      howTo: {
        name: "How to Add Chapters to a YouTube Video",
        description: "Create a valid chapter list in three steps.",
        steps: [
          { name: "Paste timestamps", text: "Type or paste one chapter per line in Timestamps, in any common format." },
          { name: "Fix any problems", text: "Read the checks under Chapters and adjust times; add the Video length to check the last chapter." },
          { name: "Copy or add to description", text: "Press Copy, or Add to description, then paste the description into YouTube Studio." },
        ],
      },
      faqs: [
        { question: "Why aren't my YouTube chapters showing?", answer: "Usually one rule is broken: the first timestamp isn't 0:00, there are fewer than three, one chapter is under 10 seconds, or the times aren't in order. Automatic chapters can also be turned off in YouTube Studio. The checks here show which rule fails." },
        { question: "Where do I put timestamps on YouTube?", answer: "In the video description, one per line with the time at the start, such as 0:00 Intro. YouTube reads them when you save." },
        { question: "How do I write timestamps for videos longer than an hour?", answer: "Use hours, minutes and seconds, such as 1:02:03. The tool pads every timestamp with hours once any chapter passes an hour, so the list stays consistent." },
      ],
    },
  },
  {
    slug: "youtube-description-generator",
    baseToolId: "youtube-tag-generator",
    label: "Description",
    toolProps: { focus: "description" },
    definition: {
      name: "YouTube Description Generator",
      description: "Draft a YouTube description from a template or with AI, and check length, hashtags and chapters.",
      seoTitle: "YouTube Description Generator & Checker",
      seoDescription:
        "Write a YouTube description from a ready template or with optional AI, preview what shows above more, and check length, hashtags and chapters. Free and private.",
      seoH1: "YouTube Description Generator",
      keywords: ["youtube description generator", "youtube description template", "youtube description character limit", "how to write a youtube description", "youtube description hashtags", "youtube video description"],
      introParagraph:
        "A good description helps people decide to watch and helps YouTube understand the video, yet most of it sits behind “…more”. Start from one of 23 templates by video type, from tutorial and recipe to review, podcast and sponsored video, with your title, chapters and hashtags already in place, and fill in the rest. The panel beside it shows the first lines as viewers see them before expanding, lists the hashtags it found with the first three marked because they can appear above your title, and runs the checks that matter: the 5,000-character limit, angle brackets YouTube rejects, a bare link as the first line, too many hashtags (over 60 and YouTube ignores all of them) and whether your chapter timestamps will actually work. Optional AI assist can write a complete draft from your title, tags, chapters and notes with your own AI key, keeping your links exactly as given. Nothing is uploaded.",
      howTo: {
        name: "How to Write a YouTube Description",
        description: "Draft and check a description in three steps.",
        steps: [
          { name: "Start a draft", text: "Press Description templates on the Description tab, or click AI and Write description." },
          { name: "Edit and check", text: "Fill in your details and watch Above “…more”, Hashtags and the checks update." },
          { name: "Copy it", text: "Press Copy and paste the description into YouTube Studio." },
        ],
      },
      faqs: [
        { question: "How long can a YouTube description be?", answer: "Up to 5,000 characters. Only about the first 150 show before viewers click “…more”, so the opening sentence carries the most weight." },
        { question: "How many hashtags should I use in a description?", answer: "Two or three relevant ones is typical. The first three can appear above the title. If a video has more than 60 hashtags, YouTube ignores all of them." },
        { question: "Will AI make up links or facts?", answer: "It is told to keep your links, timestamps and credits exactly and never to invent new ones, but always read the draft before you publish. AI is optional and uses your own key." },
      ],
    },
  },
  {
    slug: "instagram-bio-generator",
    baseToolId: "bio-generator",
    label: "Instagram bio",
    toolProps: { platform: "instagram-bio" },
    definition: {
      name: "Instagram Bio Generator",
      description: "Generate Instagram bio ideas that fit the 150-character limit, with line breaks that paste cleanly.",
      seoTitle: "Instagram Bio Generator (150 Characters)",
      seoDescription:
        "Get Instagram bio ideas from a few details: stacked lines or one-liners, each checked against the 150-character limit and ready to paste. Free and private.",
      seoH1: "Instagram Bio Generator",
      keywords: ["instagram bio generator", "instagram bio ideas", "bio for instagram", "instagram bio character limit", "aesthetic instagram bio", "business instagram bio", "instagram bio with line breaks"],
      introParagraph:
        "Your Instagram bio has 150 characters to tell a visitor who you are and why to follow, and most people read it in under a second. Fill in what you are, what you post about, who it's for, where you're based, a line that builds trust and what to do next, and this Instagram bio generator lays those facts out in several different shapes: short stacked lines that scan well on a phone, a single sentence, or a compact line split with bars or dots. Each idea shows its length against the 150 limit, so you can see at a glance which ones fit. Pick one, adjust the wording in the editor, and copy it; the line breaks paste straight into Edit profile. Add a Linktree-style page with the Link in Bio Page Builder for your one link. Optional AI assist can write more creative versions in the tone you want with your own AI key.",
      howTo: {
        name: "How to Write an Instagram Bio",
        description: "Get a bio that fits in three steps.",
        steps: [
          { name: "Fill in About you", text: "Type what you are, what you post about and anything else that applies, or press Sample." },
          { name: "Choose a layout", text: "Pick Lines for a stacked bio, or a one-line layout, and compare the ideas." },
          { name: "Use and copy", text: "Press Use, edit until the meter is green, then press Copy and paste it into Instagram." },
        ],
      },
      faqs: [
        { question: "What is the Instagram bio character limit?", answer: "150 characters at the time of writing, including spaces, emoji and line breaks. Your name field is separate and allows 30 characters." },
        { question: "Why do my bio line breaks disappear?", answer: "Usually because a line ends with a space or the text was typed in a browser that strips them. Copy the bio from here and paste it into the Instagram app's Edit profile screen." },
        { question: "Should I put keywords in my Instagram name?", answer: "Yes. The name field is searchable, so adding what you do, such as “Priya | Food Photographer”, helps people find you. Bio text is not searched the same way." },
        { question: "Can AI write my Instagram bio?", answer: "Yes, optionally. Click AI and choose a tone; you get several bios under 150 characters built from your details, using your own key. Only your details are sent, straight from your browser to the provider." },
      ],
    },
  },
  {
    slug: "linkedin-headline-generator",
    baseToolId: "bio-generator",
    label: "LinkedIn headline",
    toolProps: { platform: "linkedin-headline" },
    definition: {
      name: "LinkedIn Headline Generator",
      description: "Generate LinkedIn headline ideas from your role, skills and results, checked against the 220-character limit.",
      seoTitle: "LinkedIn Headline Generator (220 Characters)",
      seoDescription:
        "Write a LinkedIn headline from your role, focus, audience and results. Compare ideas against the 220-character limit and copy the best. Free and private.",
      seoH1: "LinkedIn Headline Generator",
      keywords: ["linkedin headline generator", "linkedin headline examples", "linkedin headline ideas", "linkedin headline character limit", "best linkedin headline", "linkedin headline for job seekers"],
      introParagraph:
        "Your LinkedIn headline follows you everywhere on the site: under your name in search, in comments, in connection requests and in recruiters' lists. A job title alone wastes most of it. Fill in your role, what you focus on, who you help, where you work from, a result or credential, and what you're open to, and this LinkedIn headline generator combines them into several headlines in the familiar formats: role with focus, the value you bring to a specific audience, or proof first. Ideas use bars or dots as separators because headlines are a single line. Each shows its length against the 220-character limit, though only about the first 60 to 70 characters show in many places, so lead with what matters most. Use one, polish it in the editor and copy it to your profile. Optional AI assist can write more varied headlines in a tone you choose with your own AI key.",
      howTo: {
        name: "How to Write a LinkedIn Headline",
        description: "Get a stronger headline in three steps.",
        steps: [
          { name: "Fill in About you", text: "Enter your role, focus, audience, a result and what you're open to." },
          { name: "Compare ideas", text: "Read the Ideas list; each shows its length against 220 characters." },
          { name: "Use and copy", text: "Press Use, refine it in the editor, then press Copy and paste it into your LinkedIn profile." },
        ],
      },
      faqs: [
        { question: "How long can a LinkedIn headline be?", answer: "220 characters at the time of writing. Many views, such as comments and search results on phones, show only the first part, so put your role and key skill first." },
        { question: "What makes a good LinkedIn headline?", answer: "Your role, the specific problem you solve or skill you're known for, and who for, with a result or credential if there's room. Keywords recruiters search for help you appear in search." },
        { question: "Should I say I'm open to work in my headline?", answer: "You can, but LinkedIn's Open to Work setting already signals it. Use the space for what you do best, and mention the kind of role you want if you're switching fields." },
      ],
    },
  },
  {
    slug: "tiktok-bio-generator",
    baseToolId: "bio-generator",
    label: "TikTok bio",
    toolProps: { platform: "tiktok-bio" },
    definition: {
      name: "TikTok Bio Generator",
      description: "Generate short TikTok bio ideas that fit the 80-character limit.",
      seoTitle: "TikTok Bio Generator (80 Characters)",
      seoDescription:
        "Make a TikTok bio that fits 80 characters: enter what you post and who it's for, compare short ideas with a live length check and copy one. Free, no sign-up.",
      seoH1: "TikTok Bio Generator",
      keywords: ["tiktok bio generator", "tiktok bio ideas", "tiktok bio character limit", "short bio ideas", "bio for tiktok", "tiktok bio for business"],
      introParagraph:
        "TikTok gives you only 80 characters for a bio, about half a tweet, so every word has to earn its place. Enter what you are, what your videos are about, who they're for and what viewers should do next, and this TikTok bio generator assembles short ideas from those exact words, from a two-line stack to a single compact line with bars or dots. The limit is shown on every idea, and the ones that run over are marked, so you can see which details to drop. The best TikTok bios usually say what the account posts and give one reason to follow, like how often you post or a series name. Pick one, trim it in the editor until the meter is green, and copy it into Edit profile. Optional AI assist can squeeze your details into punchier versions within 80 characters, using your own AI key.",
      howTo: {
        name: "How to Write a TikTok Bio",
        description: "Fit your bio into 80 characters in three steps.",
        steps: [
          { name: "Fill in the basics", text: "Type what you post about, who it's for and a call to action; keep each short." },
          { name: "Check the ideas", text: "Ideas over 80 characters are marked; pick one that fits or press Use and trim it." },
          { name: "Copy into TikTok", text: "Press Copy and paste it into Edit profile in the TikTok app." },
        ],
      },
      faqs: [
        { question: "How many characters can a TikTok bio have?", answer: "80 at the time of writing, including spaces and emoji. That is one of the shortest bio limits of any major app." },
        { question: "How do I add a link to my TikTok bio?", answer: "TikTok shows a website field once your account meets its requirements, such as a business account or a follower threshold. Build a page for it with the [Link in Bio Page Builder](/link-in-bio-builder)." },
        { question: "Can AI shorten my TikTok bio?", answer: "Yes, optionally. Click AI and ask for a short, punchy bio; every suggestion it returns fits 80 characters. It uses your own key and only sends the details you typed." },
      ],
    },
  },
];

export const profilesAiCoverage: Record<string, AiCoverage> = {
  "youtube-tag-generator": { ai: ["Write five title options from your title, description and notes", "Write a full video description that keeps your links and chapters", "Suggest extra tags within the 500-character budget"] },
  "bio-generator": { ai: ["Write several bios in a chosen tone that fit the platform's limit, from your details only"] },
  "link-in-bio-builder": { ai: ["Write the page's short intro", "Rewrite button labels so they say what visitors get"] },
};
