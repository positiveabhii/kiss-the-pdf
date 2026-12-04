import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";
import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

/** Caption formatter, hashtag generator, thread splitter and post preview: definitions, presets and AI coverage. */

export const postsToolDefs: ToolDefinition[] = [
  {
    id: "caption-formatter",
    name: "Caption Formatter",
    description: "Keep blank lines in Instagram and LinkedIn captions, tidy hashtags and check the length before you post.",
    category: "Social",
    href: "/caption-formatter",
    icon: "WrapText",
    status: "implemented",
    seoTitle: "Caption Formatter for Instagram & LinkedIn",
    seoDescription:
      "Format captions so blank lines survive on Instagram and LinkedIn, move and de-duplicate hashtags, and check the character limit. Free, private, no sign-up.",
    keywords: ["caption formatter", "instagram caption formatter", "instagram line breaks", "caption spacer", "instagram caption spacing", "how to add spaces in instagram caption", "caption line break generator", "linkedin post formatting"],
    seoH1: "Caption Formatter",
    seoH2s: ["How to Format a Caption", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This caption formatter fixes the small things that make a caption look messy once it is posted. Apps tend to swallow empty lines and break paragraphs into one block, so the tool puts an invisible spacer character on every blank line and removes the stray spaces at line ends that cause the problem in the first place. It can also collect every hashtag at the end of the caption, drop repeated ones, keep only as many as the platform accepts, and add the classic dotted gap before the tag block. Pick Instagram, LinkedIn, TikTok, Facebook, Threads or X and a meter shows your length against that limit, while the preview marks where the text collapses behind “more”, so your opening line does the work. Toggle Show spacers to see exactly what was inserted. Or start from one of 23 caption templates, such as hook, story and call to action, numbered tips, product launch, giveaway rules or event recap, and replace the highlighted placeholders. Everything runs in your browser. Optional AI assist can rewrite the caption in another tone, shorten it to fit, or add a hook and a call to action, using your own AI key.",
    howTo: {
      name: "How to Format a Caption for Instagram",
      description: "Make line breaks survive and tidy hashtags in three steps.",
      steps: [
        { name: "Paste your caption", text: "Type or paste it into Your caption, or press Sample to try it." },
        { name: "Pick the platform and options", text: "Choose the Platform and Blank-line spacer, and tick Move hashtags to the end or Remove duplicate hashtags if you want them." },
        { name: "Copy and post", text: "Check the length meter, then press Copy caption and paste it into the app." },
      ],
    },
    faqs: [
      { question: "Why does Instagram remove my line breaks?", answer: "Usually because a line ends with a space, or because there are several empty lines in a row. The app trims them and joins the paragraphs. Removing trailing spaces and putting an invisible character on each empty line keeps the layout." },
      { question: "What is the invisible character used as a spacer?", answer: "By default it is U+2800, the Braille blank. It looks like an empty space but counts as a real character, so apps keep the line. You can switch to a zero-width space or a visible dot instead." },
      { question: "How many hashtags can I use on Instagram?", answer: "At the time of writing, Instagram allows at most 5 hashtags per post or Reel; it cut the limit from 30 in December 2025. Tick Move hashtags to the end and Keep only 5, and any extra tags are listed so you can see what was left out. The [Hashtag Generator](/hashtag-generator) helps you pick them." },
      { question: "Do spacer characters count towards the caption limit?", answer: "Yes. Each spacer is one character, so a caption with many blank lines uses a few more of Instagram's 2,200 characters. The meter counts them." },
      { question: "Can AI help me write the caption?", answer: "Yes, optionally. Click AI to rewrite the caption in a tone, shorten it to fit the platform, or add a hook and a call to action, then apply it and format as usual. It uses your own key (Claude, OpenAI, Gemini and others); only the caption text and the platform limit are sent, straight from your browser to that provider." },
      { question: "Are there caption templates I can start from?", answer: "Yes. Press Templates to browse 23 caption structures grouped by purpose, including hook-story-CTA, numbered tips, before and after, product launch, sale, giveaway rules, event invite and recap, hiring and recipe. Picking one puts it in the editor with [placeholders] highlighted; Undo brings back what you had. With your own AI key, Fill this template writes the placeholders for your brief." },
    ],
    relatedTools: ["hashtag-generator", "word-counter", "fancy-text-generator", "social-post-preview", "url-cleaner"],
  },
  {
    id: "hashtag-generator",
    name: "Hashtag Generator & Extractor",
    description: "Turn words into clean hashtags, or pull every hashtag or @mention out of posts, with platform limits.",
    category: "Social",
    href: "/hashtag-generator",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Hashtag Generator, Formatter & Extractor",
    seoDescription:
      "Turn words or a caption into clean CamelCase hashtags, extract hashtags or @mentions from posts, and check Instagram's 5-tag limit. Free, runs in your browser.",
    keywords: ["hashtag generator", "hashtag formatter", "hashtag maker", "instagram hashtag generator", "camelcase hashtags", "hashtags for instagram", "tiktok hashtag generator", "hashtag extractor"],
    seoH1: "Hashtag Generator and Formatter",
    seoH2s: ["How to Make Hashtags", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A hashtag generator that keeps things tidy. Type words or phrases, one per line or separated by commas, and each becomes a valid hashtag: spaces and punctuation go, accents can be stripped, and multi-word tags use CamelCase so they are easier to read and work better with screen readers. Paste a whole caption instead and the tool picks the most frequent meaningful words and repeated two-word phrases. Two more modes work the other way round: extract every hashtag from a batch of posts with a count of how often each appears, or collect every @mention while ignoring email addresses. Hindi, Japanese and other scripts are kept intact, and number-only tags are skipped because apps don't link them. Not sure where to start? Niche sets add 24 starter lists, from home cooking and budget travel to personal finance and coding, under your own words. Remove a tag with one click, choose space, line or comma output, and check the count against the platform you post to. Everything runs locally. Optional AI assist suggests relevant niche hashtags from a short description, using your own AI key.",
    howTo: {
      name: "How to Generate Hashtags",
      description: "Make, extract or clean hashtags in three steps.",
      steps: [
        { name: "Choose a mode", text: "Pick Make hashtags, Extract hashtags or Extract mentions." },
        { name: "Paste your words or posts", text: "Type keywords or paste a caption into the left box; set Input is, Style and Platform as needed." },
        { name: "Copy the list", text: "Remove any tag you don't want, pick the Output format and press Copy all." },
      ],
    },
    faqs: [
      { question: "What characters can a hashtag contain?", answer: "Letters (in any script), numbers and underscores. Spaces, hyphens, apostrophes and most punctuation end the tag, and a tag made only of numbers isn't linked. The generator removes anything that would break the tag." },
      { question: "Why use CamelCase hashtags?", answer: "#StreetFoodMumbai is easier to read than #streetfoodmumbai, and screen readers pronounce it as words instead of one long string. Platforms match tags without caring about case, so reach is the same." },
      { question: "How many hashtags should I use?", answer: "At the time of writing Instagram allows at most 5 per post, Threads turns one tag into a topic, and YouTube ignores all hashtags on a video that has more than 60. On X and LinkedIn, two or three relevant tags read best." },
      { question: "Can I get hashtags out of old posts?", answer: "Yes. Switch to Extract hashtags and paste as many captions as you like; you get each tag once with how often it was used, most used first. Extract mentions does the same for @handles." },
      { question: "Can AI suggest hashtags for my post?", answer: "Yes, optionally. Click AI, describe the post or use the text in the box, and you get specific hashtags with a short reason for each, ranked for the platform's limit. It uses your own AI key; only the description, the text in the box and the tags you already have are sent, directly to your provider." },
      { question: "What are the niche hashtag sets?", answer: "They are 24 starter lists for common niches such as street food, baking, running, small business, photography, books, parenting and tech. Each mixes broad and specific phrases; picking one adds it below your own words without duplicates. Treat them as a starting point: keep the tags that describe the post and add your location or product." },
    ],
    relatedTools: ["caption-formatter", "thread-splitter", "youtube-tag-generator", "word-counter", "fancy-text-generator"],
  },
  {
    id: "thread-splitter",
    name: "Thread Splitter",
    description: "Split long text into a numbered thread for X, Threads, Bluesky or Mastodon, every post within the limit.",
    category: "Social",
    href: "/thread-splitter",
    icon: "ListOrdered",
    status: "implemented",
    seoTitle: "Thread Splitter for X, Threads & Bluesky",
    seoDescription:
      "Split long text into numbered posts for X, Threads, Bluesky or Mastodon. Breaks at paragraphs and sentences, and every post fits the limit. Free and private.",
    keywords: ["thread splitter", "tweet splitter", "thread maker", "split text into tweets", "long text to thread", "threads post splitter", "bluesky thread maker", "tweetstorm generator"],
    seoH1: "Thread Splitter",
    seoH2s: ["How to Split Text into a Thread", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a long post, a draft or notes and the thread splitter turns it into posts that each fit the platform. It breaks at paragraph ends first, then at line breaks, then at the end of a sentence, and only splits between words when a sentence is longer than a whole post, so each part reads naturally. Links stay whole unless one is longer than a post. Choose X, Threads, Bluesky, Mastodon or your own limit; for X the count follows its own rules, where every link counts as 23 characters and emoji and Chinese, Japanese or Korean characters count as two. Add numbering in the style you like, such as 1/7, (1/7) or 1/, at the start or end, and the room it needs is reserved so no post goes over. A line containing only three dashes forces a new post exactly where you want it. Or start from one of 21 thread templates, such as a step-by-step how-to, lessons learned, case study or launch thread. Copy each post on its own, copy everything, or download a text file. Optional AI assist can turn rough notes into a thread or write an opening hook, using your own AI key.",
    howTo: {
      name: "How to Split Text into a Thread",
      description: "Turn long text into numbered posts in three steps.",
      steps: [
        { name: "Paste your text", text: "Paste it into Your text. Leave blank lines between paragraphs, and put --- on its own line to force a break." },
        { name: "Choose platform and numbering", text: "Pick the Platform (or Custom limit), the Numbering style and where the number goes." },
        { name: "Copy the posts", text: "Copy each post with its own button as you publish, or press Copy all or Download." },
      ],
    },
    faqs: [
      { question: "How long can a post be on X, Threads and Bluesky?", answer: "At the time of writing: 280 on X for standard accounts (links count 23, emoji and CJK characters 2), 500 on Threads, 300 on Bluesky and 500 on most Mastodon servers. Premium X accounts can post longer texts, but threads are still easier to read." },
      { question: "Does the numbering count towards the limit?", answer: "Yes, so the tool reserves space for it. With 1/12 at the end of each post, every post's text is kept short enough that the counter and the space before it still fit." },
      { question: "How do I control where a post breaks?", answer: "Put a line with only --- where you want a new post. Otherwise the splitter breaks at paragraphs, then lines, then sentences, and only cuts between words if a sentence is too long for one post." },
      { question: "Will it split a link?", answer: "Not in normal use. On X a link always counts as 23 characters, so it never needs splitting. On other platforms a link stays whole unless it is longer than an entire post, in which case it is cut like any over-long word. Shorten tracking-heavy links first with the [URL Cleaner](/url-cleaner)." },
      { question: "Can AI write the thread for me?", answer: "Optionally. Click AI to turn your notes into a thread, where every post is checked against the limit and re-split if needed, or to get a few opening hooks to choose from. It uses your own AI key; only the text in the box and your guidance are sent, straight from your browser to that provider." },
      { question: "Do you have thread templates?", answer: "Yes, 21 of them: step-by-step how-to, lessons learned, case study, myth-busting, resource roundup, personal story, contrarian take, checklist, launch thread, build-in-public update, weekly recap and more. Each is already broken into posts with --- lines and has [placeholders] to replace; Undo restores your previous text." },
    ],
    relatedTools: ["caption-formatter", "social-post-preview", "word-counter", "url-cleaner", "hashtag-generator"],
  },
  {
    id: "social-post-preview",
    name: "Social Post Preview",
    description: "See how a post looks on X, LinkedIn, Instagram or Facebook, or as a link card, before you publish.",
    category: "Social",
    href: "/social-post-preview",
    icon: "PanelTop",
    status: "implemented",
    seoTitle: "Social Media Post Preview & Mockup Tool",
    seoDescription:
      "Preview a post as it would look on X, LinkedIn, Instagram or Facebook, or as a link card. See the “more” cut-off and length limit. Free, nothing is posted.",
    keywords: ["social media post preview", "post preview tool", "tweet preview", "linkedin post preview", "instagram post preview", "facebook post preview", "link preview generator", "social media mockup"],
    seoH1: "Social Media Post Preview",
    seoH2s: ["How to Preview a Social Media Post", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Check a social media post preview before it goes live. Write your text, add a name, handle and profile photo, and optionally an image, then switch between an X post, a LinkedIn update, an Instagram post, a Facebook post and two link-card styles to see each one laid out the way the feed shows it. The point is the details that catch people out: where LinkedIn, Instagram and Facebook collapse the text behind “more”, how much of an X post runs over 280 characters (highlighted, as in the composer), how a portrait image crops, and how long a link title can be before it is cut. Links, hashtags and mentions are coloured as the apps colour them, and X has a dark mode. Mock-ups are generic and drawn entirely on your device: nothing is posted, no account is needed and no URL is fetched, so you can preview unpublished pages. Optional AI assist can adapt your text to the selected platform, using your own AI key.",
    howTo: {
      name: "How to Preview a Post",
      description: "See your post in each feed in three steps.",
      steps: [
        { name: "Choose a platform", text: "Pick X post, LinkedIn, Instagram, Facebook or Link card under Platform." },
        { name: "Fill in the post", text: "Type your Name, Handle or Headline and Post text, and add a Profile photo and Post image if you have them." },
        { name: "Check and copy", text: "Read the preview and the length meter, tick Show full text to expand it, then press Copy text." },
      ],
    },
    faqs: [
      { question: "How many characters show before “see more” on LinkedIn?", answer: "About 210 characters, or three lines on a phone, at the time of writing. Put the point of the post in that first stretch. The preview marks the cut." },
      { question: "How much of an Instagram caption is visible?", answer: "Roughly the first 125 characters, and fewer if the caption starts with line breaks. The rest hides behind “more”. The [Caption Formatter](/caption-formatter) helps you keep the layout." },
      { question: "Is the preview exactly what people will see?", answer: "It is close but approximate. Fonts, screen widths and app versions change how lines wrap, so treat the cut-off points as a guide and leave a little room." },
      { question: "Does the link card fetch my page?", answer: "No. You type the title, description and domain, and choose the image from your device, so it works for pages that aren't live yet. To make the image itself, use the [OG Image Generator](/og-image-generator)." },
      { question: "Can AI adapt my post for each platform?", answer: "Yes, optionally. Click AI and it rewrites the text for the platform you selected, within its limit and style, and you choose whether to use it. It uses your own AI key; only the post text and platform name are sent, directly to that provider." },
    ],
    relatedTools: ["og-image-generator", "caption-formatter", "thread-splitter", "social-media-post-maker", "word-counter"],
  },
];

export const postsVariants: ToolVariant[] = [
  {
    slug: "instagram-line-break-generator",
    baseToolId: "caption-formatter",
    label: "Instagram line breaks",
    toolProps: { platform: "instagram-caption", spacer: "braille" },
    definition: {
      name: "Instagram Line Break Generator",
      description: "Add line breaks and spaces to Instagram captions and bios that stay put after you post.",
      seoTitle: "Instagram Line Break Generator (Spacer)",
      seoDescription:
        "Add line breaks to Instagram captions that don't disappear. Inserts an invisible spacer on blank lines and trims trailing spaces. Copy and paste, free, private.",
      keywords: ["instagram line break generator", "instagram line breaks", "instagram spacer", "invisible character for instagram", "line break instagram caption", "instagram caption spaces", "blank line instagram"],
      seoH1: "Instagram Line Break Generator",
      introParagraph:
        "Instagram is known for collapsing the empty lines you carefully typed, turning a neat caption into one dense block. This line break generator fixes it before you paste. Each empty line gets an invisible Braille blank character (U+2800), which the app treats as real content and keeps, and every line is trimmed of trailing spaces, the most common reason a break vanishes. Several blank lines in a row are reduced to one so the spacing looks deliberate, and you can switch to a zero-width space or a visible dot if you prefer. Turn on Show spacers to see where each one went, and use the meter to stay within the 2,200-character caption limit while watching the roughly 125 characters that show before “more”. It works for bios and comments too. Your text never leaves the browser.",
      howTo: {
        name: "How to Add Line Breaks on Instagram",
        description: "Keep blank lines in a caption in three steps.",
        steps: [
          { name: "Paste the caption", text: "Paste your caption, with the blank lines where you want them, into Your caption." },
          { name: "Keep the spacer", text: "Leave Blank-line spacer on Invisible (Braille blank) and Trim line ends ticked." },
          { name: "Copy into Instagram", text: "Press Copy caption and paste it into the caption box in the app." },
        ],
      },
      faqs: [
        { question: "Why do my Instagram line breaks disappear?", answer: "Lines that end with a space, and runs of empty lines, are trimmed when you post. An invisible character on each blank line and no trailing spaces stop that." },
        { question: "Will people see the invisible character?", answer: "No. U+2800 renders as an empty space. Screen readers usually skip it too. If you'd rather avoid special characters, choose the visible dot." },
        { question: "Does it work in an Instagram bio?", answer: "Yes. Format the bio here and paste it in; keep within the 150-character bio limit at the time of writing, and remember spacers count as characters." },
        { question: "Can I also clean up my hashtags?", answer: "Yes. Tick Move hashtags to the end to gather them after the text, remove duplicates, and keep only the 5 Instagram accepts at the time of writing." },
      ],
    },
  },
  {
    slug: "linkedin-post-formatter",
    baseToolId: "caption-formatter",
    label: "LinkedIn post",
    toolProps: { platform: "linkedin-post", spacer: "none" },
    definition: {
      name: "LinkedIn Post Formatter",
      description: "Format LinkedIn posts with clean spacing, tidy hashtags and a check of what shows before “see more”.",
      seoTitle: "LinkedIn Post Formatter: Spacing & Length",
      seoDescription:
        "Format a LinkedIn post with clean paragraph spacing, tidy hashtags and a 3,000-character check, and see what shows before “see more”. Free, no sign-up needed.",
      keywords: ["linkedin post formatter", "linkedin post formatting", "linkedin line breaks", "linkedin character limit", "linkedin see more", "format linkedin post", "linkedin post spacing"],
      seoH1: "LinkedIn Post Formatter",
      introParagraph:
        "Good LinkedIn posts are built from short paragraphs with air between them, and an opening that earns the click on “see more”. This formatter tidies a draft for exactly that. It removes the spaces at line ends that can break the spacing, reduces runs of empty lines to a single gap, and can keep blank lines with a spacer character if your posts have been losing them. Hashtags can be gathered at the end and repeated ones dropped, since three to five specific tags at the bottom is the usual practice. The meter tracks the 3,000-character post limit, and the preview marks the point, about 210 characters in at the time of writing, where LinkedIn folds the rest away, so you can check the hook stands on its own. Unicode bold for a heading is available in the Fancy Text Generator. Everything stays in your browser.",
      howTo: {
        name: "How to Format a LinkedIn Post",
        description: "Tidy a LinkedIn draft in three steps.",
        steps: [
          { name: "Paste your draft", text: "Paste the post into Your caption; LinkedIn post is already selected as the Platform." },
          { name: "Tidy it", text: "Keep Trim line ends and One blank line max ticked, and move hashtags to the end if you like." },
          { name: "Check the opening and copy", text: "See where “…more” falls in the preview, adjust the first lines, then press Copy caption." },
        ],
      },
      faqs: [
        { question: "How long can a LinkedIn post be?", answer: "3,000 characters for a regular post at the time of writing. Comments allow 1,250 and your headline 220." },
        { question: "How much of my post shows before “see more”?", answer: "About 210 characters, roughly three lines on a phone. Make that part a complete thought so people want to expand it." },
        { question: "Can I use bold text on LinkedIn?", answer: "LinkedIn has no formatting buttons for posts, but Unicode bold letters work. Make them with the [bold text generator](/bold-text-generator), and use them sparingly because screen readers spell them out." },
      ],
    },
  },
  {
    slug: "extract-hashtags",
    baseToolId: "hashtag-generator",
    label: "Extract hashtags",
    toolProps: { mode: "extract" },
    definition: {
      name: "Extract Hashtags from Text",
      description: "Pull every hashtag out of captions or posts, with how often each one is used.",
      seoTitle: "Extract Hashtags from Text or Captions",
      seoDescription:
        "Extract every hashtag from captions, posts or comments, with a count of how often each appears. Copy them as a list or space-separated. Free and private.",
      keywords: ["extract hashtags", "hashtag extractor", "extract hashtags from text", "get hashtags from instagram caption", "hashtag counter", "find hashtags in text", "copy hashtags from post"],
      seoH1: "Extract Hashtags from Text",
      introParagraph:
        "Paste any amount of text, from a single caption to a year of exported posts, and every hashtag comes out in a clean list. Each tag appears once, matched without caring about case, with a badge showing how many times it was used, and the most used tags come first, which makes it easy to audit which tags you lean on or to collect the ones a competitor uses. The extractor follows the same rules as the apps: a tag needs a letter, so #2026 is ignored, and characters such as C# or a link like page#section are not mistaken for tags. Hashtags in Hindi, Arabic, Japanese and other scripts are kept. Remove anything you don't want with one click, then copy the result space-separated, one per line or comma-separated, or download it as a text file. Nothing is uploaded.",
      howTo: {
        name: "How to Extract Hashtags",
        description: "List the hashtags in any text in three steps.",
        steps: [
          { name: "Paste your posts", text: "Paste captions, posts or comments into Posts to scan." },
          { name: "Review the list", text: "Check the hashtags and their counts, and remove any you don't need." },
          { name: "Copy or download", text: "Choose the Output format, then press Copy all or Download." },
        ],
      },
      faqs: [
        { question: "Are duplicate hashtags removed?", answer: "Yes. #Travel and #travel count as the same tag; the list keeps the first spelling and shows how many times it was used." },
        { question: "Why is #2026 not in the list?", answer: "Platforms don't link hashtags made only of digits, so they aren't real tags. Add a letter, like #Goals2026." },
        { question: "Can I check the tags against Instagram's limit?", answer: "Yes. Pick Instagram under Platform and you'll get a warning when the list has more than the 5 hashtags allowed per post at the time of writing." },
      ],
    },
  },
  {
    slug: "extract-mentions",
    baseToolId: "hashtag-generator",
    label: "Extract mentions",
    toolProps: { mode: "mentions" },
    definition: {
      name: "Extract Mentions (@usernames)",
      description: "Pull every @username out of posts and comments, ignoring email addresses.",
      seoTitle: "Extract @Mentions and Usernames from Text",
      seoDescription:
        "Extract every @mention or username from posts, comments or captions, with counts, while ignoring email addresses. Copy the list in one click. Free and private.",
      keywords: ["extract mentions", "extract usernames from text", "mention extractor", "get @ usernames from comments", "extract instagram usernames", "username extractor", "list mentions"],
      seoH1: "Extract @Mentions from Text",
      introParagraph:
        "Collect every @username from a block of text in seconds. Paste comments from a giveaway, a list of collaborators, or captions you want to credit, and the extractor lists each handle once with how often it appears, most frequent first. It understands the handle styles in use today: underscores and dots as on Instagram, domain-style handles such as name.bsky.social on Bluesky, and full addresses like @user@mastodon.social on Mastodon. Email addresses are left alone, because the @ in them follows a word, and a trailing full stop at the end of a sentence isn't swallowed into the name. Matching ignores case, so @Priya and @priya count together. Remove names you don't need, then copy the list with @ signs, one per line or comma-separated, or download it. It all runs locally, which matters when the comments belong to other people.",
      howTo: {
        name: "How to Extract Mentions",
        description: "List the @usernames in any text in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste comments, posts or captions into Posts to scan." },
          { name: "Check the names", text: "Review the list of mentions and their counts, and remove any you don't want." },
          { name: "Copy the list", text: "Pick the Output format and press Copy all or Download." },
        ],
      },
      faqs: [
        { question: "Does it pick up email addresses?", answer: "No. In an email address the @ comes straight after other characters, so it isn't treated as a mention." },
        { question: "Can I use it to pick a giveaway winner?", answer: "Yes. Extract the mentions, copy them one per line, and paste them into the [Random Picker](/random-picker) to draw a fair winner." },
        { question: "Which handle formats are supported?", answer: "Letters, numbers, underscores and dots (Instagram, X, TikTok), domain handles (Bluesky) and @user@server (Mastodon)." },
      ],
    },
  },
  {
    slug: "twitter-thread-maker",
    baseToolId: "thread-splitter",
    label: "X (Twitter) thread",
    toolProps: { platform: "x" },
    definition: {
      name: "Twitter Thread Maker",
      description: "Turn long text into a numbered X (Twitter) thread with every post under 280 characters.",
      seoTitle: "Twitter Thread Maker: Split Text for X",
      seoDescription:
        "Turn long text into a numbered X (Twitter) thread. Counts like X does, with links as 23 and emoji as 2, and keeps every post under 280. Free and private.",
      keywords: ["twitter thread maker", "twitter thread generator", "tweet splitter", "x thread maker", "split text into tweets", "thread generator for x", "tweetstorm maker"],
      seoH1: "Twitter Thread Maker",
      introParagraph:
        "Write the whole idea first, then let the thread maker cut it into tweets. Paste your text and it is split into posts of up to 280 characters, counted the way X counts them at the time of writing: every link is 23 characters however long it really is, and emoji and Chinese, Japanese or Korean characters count double, so the numbers match the composer. Breaks fall at paragraph ends and sentences wherever possible, never in the middle of a link, and space is reserved for the counter you choose, such as 1/8, (1/8) or a simple 1/. If you want a specific break, put three dashes on their own line. Each tweet card shows its length and has its own copy button, which makes posting the thread one reply at a time quick. Nothing you write is sent anywhere unless you use the optional AI assist.",
      howTo: {
        name: "How to Make a Twitter Thread",
        description: "Turn long text into tweets in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste the full text into Your text; X (Twitter) is already selected as the Platform." },
          { name: "Pick numbering", text: "Choose 1/7, (1/7), 1/ or None, and whether it goes at the start or end." },
          { name: "Post the thread", text: "Copy post 1 and publish it, then reply to it with post 2, and so on." },
        ],
      },
      faqs: [
        { question: "How do I post a thread on X?", answer: "Publish the first post, then reply to it with the second, or use the + button in the composer to add posts before publishing. Copy each post here with its own button." },
        { question: "Why does X count my tweet as longer than it looks?", answer: "Links always count 23 characters, and emoji and CJK characters count 2. The thread maker uses the same weighting, so the counts match." },
        { question: "Should I number my tweets?", answer: "Numbers like 3/8 tell readers how long the thread is and help when a single post is shared on its own. They cost a few characters, which the tool reserves for you." },
      ],
    },
  },
  {
    slug: "tweet-preview",
    baseToolId: "social-post-preview",
    label: "X post",
    toolProps: { platform: "x" },
    definition: {
      name: "Tweet Preview",
      description: "Preview how a post will look on X (Twitter), with the 280-character limit, images and dark mode.",
      seoTitle: "Tweet Preview: See Your X Post Before Posting",
      seoDescription:
        "Preview a tweet before you post it: see how text, links and an image look on X, in light or dark mode, with the 280-character limit checked. Free and private.",
      keywords: ["tweet preview", "twitter post preview", "x post preview", "preview tweet before posting", "tweet mockup", "twitter preview tool", "tweet character counter"],
      seoH1: "Tweet Preview",
      introParagraph:
        "See how your post will sit in the X timeline before you publish it. Type the text, add your name, handle and profile photo, and attach an image to check how it crops into the 16:9 frame. Links, hashtags and mentions are coloured the way the app colours them, and anything over the 280-character limit is highlighted in red, counted with X's own rules where a link is always 23 characters and emoji count as two. Switch on dark mode to check contrast for people who browse at night. It is handy for drafting launch posts, checking a screenshot for a presentation or showing a client a proposed post, and because the mock-up is generic and drawn on your device, nothing is posted and no account is involved. Use it alongside the thread maker when the idea needs more than one post.",
      howTo: {
        name: "How to Preview a Tweet",
        description: "See your X post before publishing in three steps.",
        steps: [
          { name: "Write the post", text: "Type your Name, Handle and Post text; X post is already selected." },
          { name: "Add images", text: "Choose a Profile photo and a Post image if the post has one." },
          { name: "Check and copy", text: "Look for red overflow, try Dark mode, then press Copy text." },
        ],
      },
      faqs: [
        { question: "What happens to text over 280 characters?", answer: "Standard accounts can't post it. The preview highlights the overflow in red so you know exactly what to cut, as the composer does." },
        { question: "What image size works best on X?", answer: "A 16:9 image such as 1600×900 shows uncropped in the timeline on most screens at the time of writing." },
        { question: "Is this a real X post?", answer: "No. It's an approximate, generic mock-up drawn in your browser to check layout and length. Nothing is posted, and it doesn't use X's logo or verification marks." },
      ],
    },
  },
  {
    slug: "linkedin-post-preview",
    baseToolId: "social-post-preview",
    label: "LinkedIn post",
    toolProps: { platform: "linkedin" },
    definition: {
      name: "LinkedIn Post Preview",
      description: "Preview a LinkedIn update with your headline and image, and see where “…more” cuts the text.",
      seoTitle: "LinkedIn Post Preview: See the “More” Cut",
      seoDescription:
        "Preview a LinkedIn post with your name, headline and image, and see exactly where “…more” cuts the text in the feed. Checks the 3,000 limit. Free and private.",
      keywords: ["linkedin post preview", "linkedin preview tool", "preview linkedin post", "linkedin see more cutoff", "linkedin post mockup", "linkedin post length", "linkedin hook checker"],
      seoH1: "LinkedIn Post Preview",
      introParagraph:
        "On LinkedIn the first two or three lines decide whether anyone reads the rest. This preview shows your update the way the feed lays it out, with your name, headline and profile photo above the text, and folds it at about 210 characters at the time of writing with the familiar “…more”, so you can see exactly what people read before deciding to expand. Paragraph breaks are kept, links, hashtags and mentions are coloured, and an attached image appears full width below the text. Tick Show full text to read the whole post as it will look once expanded, and watch the meter against the 3,000-character limit. Use it to test a few opening lines, to check a carousel cover image, or to send a teammate a picture of a post before it goes out. Everything is drawn in your browser and nothing is posted.",
      howTo: {
        name: "How to Preview a LinkedIn Post",
        description: "Check your LinkedIn post in three steps.",
        steps: [
          { name: "Add your details", text: "Enter your Name and Headline, and choose a Profile photo." },
          { name: "Paste the post", text: "Paste your text into Post text and add a Post image if you have one." },
          { name: "Check the fold", text: "Read what shows before “…more”, adjust the opening, then press Copy text." },
        ],
      },
      faqs: [
        { question: "Where does LinkedIn cut off a post?", answer: "After about 210 characters or three lines on mobile, at the time of writing. Blank lines near the top use up that space quickly." },
        { question: "How can I tidy the spacing?", answer: "Run the text through the [LinkedIn Post Formatter](/linkedin-post-formatter) to trim stray spaces and keep paragraph gaps, then preview it here." },
        { question: "What image size should I use?", answer: "1200×627 for landscape, 1200×1200 square or 1080×1350 portrait at the time of writing. Portrait takes more room on phones." },
      ],
    },
  },
  {
    slug: "link-preview-generator",
    baseToolId: "social-post-preview",
    label: "Link card",
    toolProps: { platform: "link" },
    definition: {
      name: "Link Preview Generator",
      description: "Preview how a shared link card looks from a title, description and image, without publishing the page.",
      seoTitle: "Link Preview Generator: Mock Up a Link Card",
      seoDescription:
        "See how a shared link will look as a card in social and chat apps from its title, description and image. Works for unpublished pages; nothing is fetched.",
      keywords: ["link preview generator", "link preview mockup", "og preview", "open graph preview", "social share preview", "link card preview", "whatsapp link preview"],
      seoH1: "Link Preview Generator",
      introParagraph:
        "When someone shares your page, most apps show a card built from its Open Graph title, description and image. This tool lets you design that card before the page exists. Type the title and description you plan to put in your og:title and og:description tags, enter the domain, and choose the share image, and two common layouts appear: the large card with a wide image above the text used by most social networks, and the compact card with a small thumbnail that chat apps use. Titles and descriptions are clipped the way feeds clip them, and a counter tells you when you pass about 60 and 160 characters. Because nothing is fetched, you can test drafts, staging pages and pages behind a login. When you're happy, create the image with the OG Image Generator and add the tags to your page.",
      howTo: {
        name: "How to Preview a Link Card",
        description: "Mock up a shared link in three steps.",
        steps: [
          { name: "Enter the text", text: "Fill in Title (og:title), Description (og:description) and Domain." },
          { name: "Add the image", text: "Choose a Link image, ideally 1200×630." },
          { name: "Compare the cards", text: "Check the large and compact cards, shorten anything that is clipped, and press Copy text." },
        ],
      },
      faqs: [
        { question: "What size should a link preview image be?", answer: "1200×630 pixels (1.91:1) works across most apps at the time of writing. Make one with the [OG Image Generator](/og-image-generator)." },
        { question: "Why does my live link show the wrong preview?", answer: "Apps cache link cards. After changing your tags, use the platform's own debugging tool to refresh, or add a query string to the link." },
        { question: "Does this tool read my website?", answer: "No. It only shows what you type and the image you choose, so it works for pages that aren't published yet and never contacts your server." },
      ],
    },
  },
];

export const postsAiCoverage: Record<string, AiCoverage> = {
  "caption-formatter": { ai: ["Rewrite a caption in a chosen tone", "Shorten a caption to fit the platform limit", "Add a hook and a call to action"] },
  "hashtag-generator": { ai: ["Suggest relevant hashtags from a description, ranked for the platform's limit"] },
  "thread-splitter": { ai: ["Turn notes or a draft into a thread where every post fits", "Write opening hooks for a thread"] },
  "social-post-preview": { ai: ["Adapt a post to the selected platform's length and style"] },
};
