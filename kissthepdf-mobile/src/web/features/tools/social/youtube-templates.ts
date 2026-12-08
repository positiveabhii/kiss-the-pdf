// Copied from kissthepdf-web/src/features/tools/social/youtube-templates.ts by scripts/sync-from-web.mjs (source sha256 a589142f3734).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * YouTube description layouts by video type. `{title}`, `{chapters}` and
 * `{hashtags}` are filled from the helper's own Title, Chapters and Tags;
 * `[placeholders]` mark what to write. Disclosure lines are there because
 * paid promotions and affiliate links must be declared. All wording is original.
 */

import type { TemplateMeta } from "@/kit/template-types";
import { formatChapters, parseChapters } from "./youtube-core";
import { fillTokens } from "./template-core";

export type YoutubeTemplate = TemplateMeta & { body: string };

export const YOUTUBE_TEMPLATES: YoutubeTemplate[] = [
  {
    id: "tutorial",
    name: "Tutorial",
    group: "Education",
    description: "What you'll learn, chapters, resources and a next video.",
    tags: ["how to", "guide", "lesson"],
    body: `{title}: [one sentence on what the viewer will be able to do by the end].

In this video:
- [Skill or step one]
- [Skill or step two]
- [Skill or step three]

Chapters
{chapters}

Resources mentioned:
- [Resource name]: [link]
- [Resource name]: [link]

Next, watch: [related video title and link]

{hashtags}`,
  },
  {
    id: "course-lesson",
    name: "Course lesson",
    group: "Education",
    description: "One lesson in a series, with previous and next links.",
    tags: ["series", "course", "class"],
    body: `Lesson [number] of [series name]: {title}.

[Two lines on what this lesson covers and who it's for.]

Previous lesson: [link]
Next lesson: [link]
Full playlist: [link]

Chapters
{chapters}

Practice file / worksheet: [link]

{hashtags}`,
  },
  {
    id: "explainer",
    name: "Explainer",
    group: "Education",
    description: "Explains a topic, with sources listed.",
    tags: ["explained", "science", "news"],
    body: `{title}. [A one-line question the video answers.]

[Two or three sentences of summary in plain words.]

Chapters
{chapters}

Sources:
- [Source title, publisher, year]: [link]
- [Source title, publisher, year]: [link]

Corrections will be pinned in the comments.

{hashtags}`,
  },
  {
    id: "recipe",
    name: "Recipe",
    group: "Lifestyle",
    description: "Ingredients and steps right in the description.",
    tags: ["cooking", "food", "recipe"],
    body: `{title}. Ready in [time], serves [number].

Ingredients:
- [Amount] [ingredient]
- [Amount] [ingredient]
- [Amount] [ingredient]
- [Amount] [ingredient]

Chapters
{chapters}

Printable recipe: [link]
Tools I use: [link] (affiliate links; I may earn a small commission at no cost to you)

{hashtags}`,
  },
  {
    id: "vlog",
    name: "Vlog",
    group: "Lifestyle",
    description: "A relaxed day-in-the-life layout.",
    tags: ["vlog", "daily", "day in the life"],
    body: `{title}. [A line about the day or trip.]

[A short note on what happened and how you felt about it.]

Chapters
{chapters}

Places in this video: [list]
Music: [track, artist, licence]

Follow along: [Instagram or other link]

{hashtags}`,
  },
  {
    id: "travel",
    name: "Travel guide",
    group: "Lifestyle",
    description: "Itinerary, costs and places with links.",
    tags: ["travel", "itinerary", "trip"],
    body: `{title}: [number] days in [place] on [budget].

Trip cost breakdown:
- Travel: [amount]
- Stay: [amount]
- Food: [amount]

Chapters
{chapters}

Where we stayed: [name and link]
Best time to visit: [months]

{hashtags}`,
  },
  {
    id: "workout",
    name: "Workout",
    group: "Lifestyle",
    description: "Exercise list, equipment and a safety note.",
    tags: ["fitness", "exercise", "home workout"],
    body: `{title}. [Duration], [level], [equipment or "no equipment"].

The workout:
- [Exercise] x [reps or time]
- [Exercise] x [reps or time]
- [Exercise] x [reps or time]

Chapters
{chapters}

Check with a doctor before starting a new exercise programme, and stop if anything hurts.

Free plan: [link]

{hashtags}`,
  },
  {
    id: "product-review",
    name: "Product review",
    group: "Reviews",
    description: "Verdict up top, with a clear disclosure.",
    tags: ["review", "honest review", "tested"],
    body: `{title}. Short verdict: [one line].

Disclosure: [I bought this myself / the brand sent this for review / this video is sponsored by brand]. They did not see the video before it went live.

Chapters
{chapters}

Specs and price at the time of filming: [details]
Where to buy: [link] (affiliate link)

{hashtags}`,
  },
  {
    id: "unboxing",
    name: "Unboxing",
    group: "Reviews",
    description: "What's in the box, first impressions and links.",
    tags: ["unboxing", "first look", "haul"],
    body: `{title}. Unboxing and first impressions.

In the box:
- [Item]
- [Item]
- [Item]

Chapters
{chapters}

Full review coming [when]. Subscribe so you don't miss it.

[Disclosure, if the product was provided.]

{hashtags}`,
  },
  {
    id: "comparison",
    name: "Comparison",
    group: "Reviews",
    description: "A versus video with a winner per category.",
    tags: ["vs", "comparison", "which to buy"],
    body: `{title}. [Option A] vs [Option B], compared on [number] things that matter.

Winners:
- [Category]: [winner]
- [Category]: [winner]
- [Category]: [winner]

Chapters
{chapters}

Prices checked on [date]: [links]

{hashtags}`,
  },
  {
    id: "book-review",
    name: "Book review",
    group: "Reviews",
    description: "Spoiler warning, rating and who should read it.",
    tags: ["books", "booktube", "reading"],
    body: `{title}. [Book] by [author], reviewed [with / without] spoilers.

Rating: [x]/5
Read it if you like: [similar themes]

Chapters
{chapters}

Spoilers start at [timestamp].

{hashtags}`,
  },
  {
    id: "podcast-episode",
    name: "Podcast episode",
    group: "Audio",
    description: "Guest, topics, timestamps and where to listen.",
    tags: ["podcast", "episode", "show"],
    body: `Episode [number]: {title}

[Guest name] is [who they are]. We talk about [topic one], [topic two] and [topic three].

Chapters
{chapters}

Listen on audio apps: [link]
Connect with [guest]: [link]

{hashtags}`,
  },
  {
    id: "interview",
    name: "Interview",
    group: "Audio",
    description: "Introduces the guest and their best answer.",
    tags: ["interview", "conversation", "guest"],
    body: `{title}. A conversation with [guest name], [role].

"[A short quote from the interview]"

Chapters
{chapters}

Guest links: [link]
Recorded on [date] in [place].

{hashtags}`,
  },
  {
    id: "music-release",
    name: "Music release",
    group: "Entertainment",
    description: "Credits, lyrics link and streaming links.",
    tags: ["music video", "song", "official"],
    body: `{title} (official video)

Stream it: [link]

Written by [names]
Produced by [name]
Directed by [name]

Lyrics: [link or "in the first comment"]

{hashtags}`,
  },
  {
    id: "gaming",
    name: "Gaming",
    group: "Entertainment",
    description: "Game, mode, settings and the stream schedule.",
    tags: ["gaming", "gameplay", "let's play"],
    body: `{title}. [Game] [mode / chapter].

Settings: [platform, graphics, controller]
Streams: [days and times, time zone]

Chapters
{chapters}

Join the community: [link]

{hashtags}`,
  },
  {
    id: "short-comedy",
    name: "Sketch or comedy",
    group: "Entertainment",
    description: "Cast credits and a nudge to the next sketch.",
    tags: ["comedy", "sketch", "funny"],
    body: `{title}

[One-line setup without spoiling the joke.]

Cast: [names]
Written by: [name]

Watch next: [link]

{hashtags}`,
  },
  {
    id: "live-replay",
    name: "Live stream replay",
    group: "Business",
    description: "Replay with topic timestamps and Q&A.",
    tags: ["live", "stream", "replay", "webinar"],
    body: `Replay: {title}

Streamed live on [date]. Thanks to everyone who joined and asked questions.

Chapters
{chapters}

Slides and links: [link]
Next live: [date and time]

{hashtags}`,
  },
  {
    id: "product-demo",
    name: "Product demo",
    group: "Business",
    description: "Shows a product for customers, with a trial link.",
    tags: ["demo", "saas", "walkthrough"],
    body: `{title}. See how [product] helps [audience] [result].

Chapters
{chapters}

Start free: [link]
Help docs: [link]
Questions? Email [address]

{hashtags}`,
  },
  {
    id: "brand-story",
    name: "Brand or company story",
    group: "Business",
    description: "Who you are, what you make and where to find you.",
    tags: ["about us", "brand", "company"],
    body: `{title}

[Brand name] makes [product] for [audience] in [place]. [One line on why you started.]

Shop: [link]
Website: [link]
Careers: [link]

{hashtags}`,
  },
  {
    id: "sponsored",
    name: "Sponsored video",
    group: "Business",
    description: "Puts the paid-promotion disclosure first.",
    tags: ["sponsored", "paid partnership", "ad"],
    body: `This video is sponsored by [brand]. [Offer, e.g. code or free trial]: [link]

{title}. [One sentence on what the video covers.]

Chapters
{chapters}

My opinions are my own; [brand] did not review this video before publishing.

{hashtags}`,
  },
  {
    id: "event-recap",
    name: "Event recap",
    group: "Community",
    description: "Highlights from an event, with thanks and credits.",
    tags: ["event", "conference", "highlights"],
    body: `{title}. Highlights from [event] in [place], [date].

Thank you to [organisers, speakers, sponsors].

Chapters
{chapters}

Full talks playlist: [link]
Next edition: [date or sign-up link]

{hashtags}`,
  },
  {
    id: "nonprofit-appeal",
    name: "Non-profit appeal",
    group: "Community",
    description: "Story, impact and how to help.",
    tags: ["charity", "donate", "ngo"],
    body: `{title}

[One person's story in two lines.]

What your support does:
- [Amount] [impact]
- [Amount] [impact]

Donate: [link]
Volunteer: [link]

{hashtags}`,
  },
  {
    id: "faq-qa",
    name: "Q&A video",
    group: "Community",
    description: "Answers your audience's questions with timestamps.",
    tags: ["q&a", "questions", "ask me anything"],
    body: `{title}. Answering your [number] most asked questions.

Chapters
{chapters}

Didn't hear yours? Leave it in the comments for the next one.

{hashtags}`,
  },
];

/** The chapters block a template uses: the user's chapters, or an example list to edit. */
export function chaptersFor(chapters: string): string {
  const parsed = parseChapters(chapters).entries;
  return parsed.length ? formatChapters(parsed) : "0:00 Intro\n0:30 [First section]\n2:00 [Second section]\n5:00 [Wrap-up]";
}

/** The first three tags as description hashtags, or placeholders. */
export function hashtagsFor(tags: string[]): string {
  const h = tags
    .slice(0, 3)
    .map((t) => `#${t.replace(/[^\p{L}\p{N}_]+/gu, "")}`)
    .filter((t) => t.length > 1);
  return h.length ? h.join(" ") : "#[topic] #[niche]";
}

export function applyYoutubeTemplate(t: YoutubeTemplate, v: { title: string; tags: string[]; chapters: string }): string {
  return fillTokens(t.body, { title: v.title, chapters: chaptersFor(v.chapters), hashtags: hashtagsFor(v.tags) }, { title: "Video title" });
}
