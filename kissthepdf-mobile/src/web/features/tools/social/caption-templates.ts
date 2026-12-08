// Copied from kissthepdf-web/src/features/tools/social/caption-templates.ts by scripts/sync-from-web.mjs (source sha256 858fa7a582dd).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Caption structures for the caption formatter. Each body is a ready-to-edit
 * caption with `[placeholders]` and blank lines where the formatter adds its
 * invisible spacers. All wording is original.
 */

import type { TemplateMeta } from "@/kit/template-types";

export type CaptionTemplate = TemplateMeta & { body: string };

export const CAPTION_TEMPLATES: CaptionTemplate[] = [
  {
    id: "hook-story-cta",
    name: "Hook, story, call to action",
    group: "Storytelling",
    description: "The all-rounder: a line that stops the scroll, a short story, one clear ask.",
    tags: ["hook", "story", "cta"],
    body: `[A surprising one-line hook about what happened]

[Two or three lines on the moment it started: where you were, what went wrong or right.]

[What you did next, and the turning point.]

[The lesson, in one sentence.]

[Your question or ask: save this, share it, or tell me below.]`,
  },
  {
    id: "listicle-tips",
    name: "Numbered tips",
    group: "Educational",
    description: "A promise up top, then quick numbered tips that are easy to save.",
    tags: ["list", "tips", "save"],
    body: `[Number] [topic] tips I wish I knew sooner

1. [Tip one, short and specific]
2. [Tip two]
3. [Tip three]
4. [Tip four]
5. [Tip five]

Save this for later and send it to someone who needs it.

#[topic] #[niche]`,
  },
  {
    id: "before-after",
    name: "Before and after",
    group: "Storytelling",
    description: "Shows a transformation with the steps in between.",
    tags: ["transformation", "results", "makeover"],
    body: `Before: [how things looked or felt]
After: [the result, with a number if you have one]

What changed:
- [Step or habit one]
- [Step or habit two]
- [Step or habit three]

It took [time frame]. Worth every [day / week].

Want the full breakdown? [Your ask]`,
  },
  {
    id: "product-launch",
    name: "Product launch",
    group: "Promotion",
    description: "Announces something new with the problem it solves and where to get it.",
    tags: ["launch", "new product", "release"],
    body: `It's here: [product name].

We made it because [the problem your customers kept telling you about].

What you get:
- [Feature or benefit one]
- [Feature or benefit two]
- [Feature or benefit three]

Available from [date] at [where to buy]. Link in bio.`,
  },
  {
    id: "sale-offer",
    name: "Sale or offer",
    group: "Promotion",
    description: "Urgency without shouting: the offer, the terms and the deadline.",
    tags: ["discount", "sale", "offer"],
    body: `[Percentage]% off [what's included], this [weekend / week] only.

Use code [CODE] at checkout.
Ends [day and time].

[One line on your best-seller or why now is a good time.]

Shop through the link in bio. [Terms, e.g. not valid with other offers.]`,
  },
  {
    id: "giveaway-rules",
    name: "Giveaway rules",
    group: "Community",
    description: "Clear entry steps, dates and eligibility so nobody has to ask.",
    tags: ["contest", "giveaway", "win"],
    body: `GIVEAWAY: win [prize].

To enter:
1. Follow [@account]
2. Like this post
3. Tag [number] friends in the comments (each comment is one entry)

Closes [date] at [time, time zone]. One winner, picked at random and announced in our stories on [date].

Open to [who can enter]. Not sponsored or endorsed by [platform name].`,
  },
  {
    id: "event-recap",
    name: "Event recap",
    group: "Community",
    description: "Thank-you post after an event, with highlights and what's next.",
    tags: ["recap", "event", "thank you"],
    body: `That's a wrap on [event name].

[Number] people, [number] talks and one very long chai queue.

Highlights:
- [Moment one]
- [Moment two]
- [Moment three]

Thank you to [speakers, sponsors, volunteers]. Photos in the carousel; tag yourself.

Next one: [date or "sign up for updates, link in bio"].`,
  },
  {
    id: "event-invite",
    name: "Event invite",
    group: "Community",
    description: "Date, place and the reason to come, in that order.",
    tags: ["invite", "workshop", "meetup"],
    body: `You're invited: [event name]

When: [day, date, time]
Where: [venue or online link]
Who it's for: [audience]

[One line on what people will learn, try or take home.]

Seats are limited. RSVP through the link in bio.`,
  },
  {
    id: "behind-the-scenes",
    name: "Behind the scenes",
    group: "Storytelling",
    description: "Shows the work nobody sees; builds trust for small brands.",
    tags: ["bts", "process", "making of"],
    body: `What [number] hours of work on [project] actually looks like.

[First step of the process, and the part people don't expect.]

[The messy middle: what went wrong.]

[The finished piece, and how it felt.]

Which part surprised you?`,
  },
  {
    id: "myth-vs-fact",
    name: "Myth vs fact",
    group: "Educational",
    description: "Corrects a common belief in your niche.",
    tags: ["myth", "fact", "education"],
    body: `Myth: [the thing everyone believes]

Fact: [what's actually true]

Why it matters: [one or two lines]

What to do instead:
- [Action one]
- [Action two]

Heard this myth before? Tell me where.`,
  },
  {
    id: "how-to-steps",
    name: "How-to in steps",
    group: "Educational",
    description: "A mini tutorial that fits in one caption.",
    tags: ["tutorial", "how to", "guide"],
    body: `How to [do the thing] in [time or number] steps:

Step 1: [Action]
Step 2: [Action]
Step 3: [Action]
Step 4: [Action]

Common mistake: [what to avoid]

Try it today and show me the result.`,
  },
  {
    id: "testimonial",
    name: "Customer testimonial",
    group: "Promotion",
    description: "Lets a customer's words do the selling.",
    tags: ["review", "social proof", "customer"],
    body: `"[A short quote from your customer]"
- [Customer first name], [city or role]

[One line on what they came to you for.]

[The result they got.]

Want the same? [Your offer or next step]. Link in bio.`,
  },
  {
    id: "announcement",
    name: "Big announcement",
    group: "Professional",
    description: "News, why it matters and what changes for your audience.",
    tags: ["news", "update", "announce"],
    body: `Some news: [the announcement in one line].

[Why you're doing this.]

What this means for you:
- [Change or benefit one]
- [Change or benefit two]

[Thank-you line.] More details at [where].`,
  },
  {
    id: "hiring",
    name: "We're hiring",
    group: "Professional",
    description: "Role, what the person will do and how to apply.",
    tags: ["job", "careers", "recruiting"],
    body: `We're hiring a [role] in [location / remote].

You'll:
- [Responsibility one]
- [Responsibility two]
- [Responsibility three]

You might be a fit if you [one or two traits].

[Pay range or perks.] Apply at [link or email] by [date]. Please share with someone who'd love this.`,
  },
  {
    id: "lesson-learned",
    name: "Lesson learned",
    group: "Professional",
    description: "A reflective LinkedIn-style post with a takeaway.",
    tags: ["linkedin", "reflection", "career"],
    body: `[Number] years ago I [mistake or decision].

At the time, I thought [what you believed].

What actually happened: [the outcome].

The lesson: [one sentence].

If you're [in a similar situation], here's what I'd do: [advice].

Agree or disagree?`,
  },
  {
    id: "milestone-thanks",
    name: "Milestone thank-you",
    group: "Community",
    description: "Celebrates a follower count, anniversary or order number.",
    tags: ["milestone", "anniversary", "thanks"],
    body: `[Milestone, e.g. 10,000 of you / 3 years / order number 1,000].

When I started, [where you began].

Thank you for [what the audience did].

To celebrate, [small reward or plan].

What should I make next?`,
  },
  {
    id: "question-poll",
    name: "Question for comments",
    group: "Engagement",
    description: "A low-effort question that invites replies.",
    tags: ["engagement", "poll", "comments"],
    body: `Settle this for me:

[Option A] or [Option B]?

[One line on why you're asking.]

Reply with A or B. I'll share the results [day].`,
  },
  {
    id: "this-or-that",
    name: "Hot take",
    group: "Engagement",
    description: "A clear opinion with reasons, to start a conversation.",
    tags: ["opinion", "debate", "unpopular opinion"],
    body: `Unpopular opinion: [your take].

Here's why:
1. [Reason one]
2. [Reason two]
3. [Reason three]

I might be wrong. Change my mind in the comments.`,
  },
  {
    id: "carousel-teaser",
    name: "Carousel teaser",
    group: "Engagement",
    description: "Gets people to swipe and save a multi-slide post.",
    tags: ["carousel", "swipe", "slides"],
    body: `[Number] [things] that [benefit]. Swipe to see them all.

Number [X] is the one most people miss.

Save this so you can find it later.

[Question about which one they'll try first?]`,
  },
  {
    id: "recipe",
    name: "Recipe card",
    group: "Lifestyle",
    description: "Ingredients and method in a caption people can cook from.",
    tags: ["food", "recipe", "cooking"],
    body: `[Dish name] in [time]. Serves [number].

Ingredients:
- [Ingredient and amount]
- [Ingredient and amount]
- [Ingredient and amount]
- [Ingredient and amount]

Method:
1. [Step]
2. [Step]
3. [Step]

Tip: [your secret]. Save this for dinner tonight.`,
  },
  {
    id: "travel-diary",
    name: "Travel diary",
    group: "Lifestyle",
    description: "Place, practical details and one feeling.",
    tags: ["travel", "trip", "itinerary"],
    body: `[Place], [month].

[One sensory line: what it smelled, sounded or felt like.]

Good to know:
- Getting there: [how]
- Stay: [where, rough price]
- Don't miss: [one thing]

Have you been? Tell me your favourite spot.`,
  },
  {
    id: "fitness-progress",
    name: "Fitness progress",
    group: "Lifestyle",
    description: "An honest progress update with the routine behind it.",
    tags: ["gym", "workout", "progress"],
    body: `Week [number] of [program or goal].

Where I started: [starting point]
Where I am now: [current point]

What I actually do:
- [Training days and type]
- [Food habit]
- [Recovery habit]

Not perfect, just consistent. Who's training with me this week?`,
  },
  {
    id: "collab-shoutout",
    name: "Collaboration shout-out",
    group: "Community",
    description: "Credits a partner and explains the collaboration.",
    tags: ["collab", "partner", "shoutout"],
    body: `Teamed up with [@partner] on [project].

[Why you wanted to work with them.]

Together we made [what you made].

Go and say hi to [@partner]. [Where to see or buy it.]`,
  },
];
