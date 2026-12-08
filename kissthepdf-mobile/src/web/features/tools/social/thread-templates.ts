// Copied from kissthepdf-web/src/features/tools/social/thread-templates.ts by scripts/sync-from-web.mjs (source sha256 9123d5cb5c0e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Thread structures for the thread splitter. Posts are separated by a line
 * with only `---` (the splitter's own manual break); `[placeholders]` mark
 * what to write. All wording is original.
 */

import type { TemplateMeta } from "@/kit/template-types";

export type ThreadTemplate = TemplateMeta & { body: string };

const t = (...posts: string[]) => posts.join("\n---\n");

export const THREAD_TEMPLATES: ThreadTemplate[] = [
  {
    id: "how-to-steps",
    name: "Step-by-step how-to",
    group: "Educational",
    description: "Teaches one skill in numbered posts, ending with a recap.",
    tags: ["tutorial", "guide", "steps"],
    body: t(
      "How to [do the thing] in [number] steps, even if you've never [done it] before.\n\nA thread:",
      "Step 1: [Action]\n\n[Why it matters, in one or two lines.]",
      "Step 2: [Action]\n\n[A concrete example.]",
      "Step 3: [Action]\n\n[The mistake most people make here.]",
      "Step 4: [Action]\n\n[What good looks like.]",
      "Recap:\n1. [Step one]\n2. [Step two]\n3. [Step three]\n4. [Step four]\n\nIf this helped, share the first post so others find it."
    ),
  },
  {
    id: "lessons-learned",
    name: "Lessons learned",
    group: "Story",
    description: "Numbered lessons from years of doing something.",
    tags: ["lessons", "experience", "career"],
    body: t(
      "[Number] years of [doing what you do] taught me [number] lessons I wish I'd learned in year one:",
      "1. [Lesson]\n\n[The story or moment that taught it.]",
      "2. [Lesson]\n\n[The story or moment that taught it.]",
      "3. [Lesson]\n\n[The story or moment that taught it.]",
      "4. [Lesson]\n\n[The story or moment that taught it.]",
      "The one that matters most: [lesson number and why].\n\nWhat would you add?"
    ),
  },
  {
    id: "case-study",
    name: "Case study",
    group: "Business",
    description: "Problem, approach, result, with numbers.",
    tags: ["case study", "results", "growth"],
    body: t(
      "We took [client or project] from [starting number] to [result] in [time].\n\nHere's exactly what we did:",
      "The problem: [what was broken, with a number].",
      "What we tried first (and why it failed): [first attempt].",
      "What worked:\n- [Change one]\n- [Change two]\n- [Change three]",
      "The result: [outcome with numbers].\n\nWhat we'd do differently: [one honest line].",
      "Want the same for [your audience]? [Your offer or link]."
    ),
  },
  {
    id: "myth-busting",
    name: "Myth-busting",
    group: "Educational",
    description: "Takes apart common beliefs one post at a time.",
    tags: ["myths", "facts", "misconceptions"],
    body: t(
      "[Number] myths about [topic] that keep people stuck:",
      "Myth 1: [belief]\nReality: [fact, with a source if you have one]",
      "Myth 2: [belief]\nReality: [fact]",
      "Myth 3: [belief]\nReality: [fact]",
      "Myth 4: [belief]\nReality: [fact]",
      "Which one did you believe? I believed number [X] for years."
    ),
  },
  {
    id: "tool-roundup",
    name: "Resource roundup",
    group: "Educational",
    description: "A curated list of tools, books or resources with one line each.",
    tags: ["tools", "resources", "list"],
    body: t(
      "[Number] free [tools / resources] for [task] that I use every week:",
      "1. [Resource name]\nWhat it does: [one line]\nBest for: [use case]",
      "2. [Resource name]\nWhat it does: [one line]\nBest for: [use case]",
      "3. [Resource name]\nWhat it does: [one line]\nBest for: [use case]",
      "4. [Resource name]\nWhat it does: [one line]\nBest for: [use case]",
      "Bookmark this thread. Which one should I add next?"
    ),
  },
  {
    id: "story-arc",
    name: "Personal story",
    group: "Story",
    description: "Setup, conflict, turning point and takeaway.",
    tags: ["story", "personal", "journey"],
    body: t(
      "[Time] ago I [low point or bold decision].\n\nThis is what happened next.",
      "[Setting the scene: where you were, what you had.]",
      "[The problem got worse: what went wrong.]",
      "[The turning point: the conversation, idea or decision.]",
      "[Where you are now, with one concrete detail.]",
      "If you're where I was: [one piece of advice]."
    ),
  },
  {
    id: "contrarian-take",
    name: "Contrarian take",
    group: "Opinion",
    description: "Argues against popular advice, with reasons and nuance.",
    tags: ["opinion", "hot take", "debate"],
    body: t(
      "Everyone says [popular advice].\n\nI think it's wrong for most people. Here's why:",
      "Reason 1: [argument]",
      "Reason 2: [argument]",
      "Reason 3: [argument]",
      "Where the advice IS right: [the nuance].",
      "What I'd do instead: [your alternative].\n\nTell me where I'm wrong."
    ),
  },
  {
    id: "beginner-guide",
    name: "Beginner's guide",
    group: "Educational",
    description: "Explains a topic from zero with plain words.",
    tags: ["beginner", "explainer", "101"],
    body: t(
      "[Topic], explained for complete beginners. No jargon.",
      "What it is: [one-sentence definition].",
      "Why it matters: [one concrete reason].",
      "How it works: [simple analogy].",
      "How to start today: [the smallest first step].",
      "Words you'll hear:\n- [Term]: [meaning]\n- [Term]: [meaning]\n\nQuestions? Reply and I'll answer."
    ),
  },
  {
    id: "mistakes-to-avoid",
    name: "Mistakes to avoid",
    group: "Educational",
    description: "Common mistakes, each with the fix.",
    tags: ["mistakes", "avoid", "fix"],
    body: t(
      "[Number] [topic] mistakes I see every week (and how to fix them):",
      "Mistake: [mistake one]\nFix: [fix]",
      "Mistake: [mistake two]\nFix: [fix]",
      "Mistake: [mistake three]\nFix: [fix]",
      "Mistake: [mistake four]\nFix: [fix]",
      "The most expensive one is number [X]. Which have you made?"
    ),
  },
  {
    id: "framework",
    name: "Framework",
    group: "Business",
    description: "Introduces a named method in clear parts.",
    tags: ["framework", "method", "system"],
    body: t(
      "The simple framework I use for [task]. I call it [name].\n\nIt has [number] parts:",
      "Part 1: [name of part]\n[What you do and why.]",
      "Part 2: [name of part]\n[What you do and why.]",
      "Part 3: [name of part]\n[What you do and why.]",
      "Here it is on a real example: [short example].",
      "Steal it. Tell me how it goes."
    ),
  },
  {
    id: "checklist",
    name: "Checklist",
    group: "Educational",
    description: "A practical checklist people bookmark before a task.",
    tags: ["checklist", "before you", "prep"],
    body: t(
      "Before you [launch / travel / apply / publish], run through this checklist:",
      "Planning\n- [Item]\n- [Item]\n- [Item]",
      "Doing\n- [Item]\n- [Item]\n- [Item]",
      "After\n- [Item]\n- [Item]",
      "Save this thread for next time."
    ),
  },
  {
    id: "timeline",
    name: "Timeline",
    group: "Story",
    description: "Tells the history of something in dated posts.",
    tags: ["history", "timeline", "evolution"],
    body: t(
      "The story of [subject], from [start year] to today:",
      "[Year]: [what happened]",
      "[Year]: [what changed]",
      "[Year]: [turning point]",
      "[Year]: [where things stand]",
      "What comes next: [your prediction]."
    ),
  },
  {
    id: "book-summary",
    name: "Book or course notes",
    group: "Educational",
    description: "Key ideas from something you read, watched or took.",
    tags: ["book", "summary", "notes"],
    body: t(
      "I just finished [title] by [author]. My [number] biggest takeaways:",
      "1. [Idea]\n\n[How you'll use it.]",
      "2. [Idea]\n\n[How you'll use it.]",
      "3. [Idea]\n\n[How you'll use it.]",
      "Best line: \"[short quote]\"",
      "Worth it if you [who should read it]. What are you reading?"
    ),
  },
  {
    id: "launch-thread",
    name: "Launch thread",
    group: "Business",
    description: "Announces a product with the why, the what and the link.",
    tags: ["launch", "product", "release"],
    body: t(
      "Today we're launching [product]. It [does what] for [who].",
      "Why we built it: [the problem, in one or two lines].",
      "What it does:\n- [Feature]\n- [Feature]\n- [Feature]",
      "What it costs: [price or free plan].",
      "Try it: [link]\n\nA share or reply means a lot today."
    ),
  },
  {
    id: "build-in-public",
    name: "Build-in-public update",
    group: "Business",
    description: "Monthly numbers, wins, misses and next goals.",
    tags: ["indie hacker", "update", "metrics"],
    body: t(
      "[Month] update on [project]:",
      "Numbers:\n- [Metric]: [value] ([change])\n- [Metric]: [value] ([change])",
      "What went well: [win].",
      "What didn't: [miss, honestly].",
      "Next month: [goal].\n\nFollow along if you're building something too."
    ),
  },
  {
    id: "comparison",
    name: "A vs B comparison",
    group: "Opinion",
    description: "Compares two options on the points that matter.",
    tags: ["versus", "compare", "review"],
    body: t(
      "[Option A] vs [Option B]: which one is right for you?",
      "Price: [comparison]",
      "Ease of use: [comparison]",
      "Best feature of each: [A's], [B's]",
      "Choose [A] if [situation]. Choose [B] if [situation].",
      "What did you pick, and why?"
    ),
  },
  {
    id: "weekly-recap",
    name: "Weekly recap",
    group: "Recap",
    description: "The week's news or links in your niche.",
    tags: ["recap", "news", "weekly"],
    body: t(
      "This week in [topic]: the [number] things worth your time.",
      "1. [Headline]\n[Why it matters.]",
      "2. [Headline]\n[Why it matters.]",
      "3. [Headline]\n[Why it matters.]",
      "Follow for a recap every [day]."
    ),
  },
  {
    id: "event-live",
    name: "Live event notes",
    group: "Recap",
    description: "Live notes from a talk or conference.",
    tags: ["conference", "live", "notes"],
    body: t(
      "I'm at [event] today. Live notes in this thread.",
      "[Speaker] on [topic]: [key point].",
      "[Speaker] on [topic]: [key point].",
      "Best quote so far: \"[quote]\"",
      "My takeaway from the day: [one sentence]."
    ),
  },
  {
    id: "ama-recap",
    name: "Questions answered",
    group: "Recap",
    description: "Answers the questions your audience asks most.",
    tags: ["faq", "ama", "questions"],
    body: t(
      "You asked, I'm answering: the [number] questions I get most about [topic].",
      "Q: [question]\nA: [answer]",
      "Q: [question]\nA: [answer]",
      "Q: [question]\nA: [answer]",
      "Got another one? Reply and I'll add it."
    ),
  },
  {
    id: "data-breakdown",
    name: "Data breakdown",
    group: "Opinion",
    description: "Walks through a chart or numbers and what they mean.",
    tags: ["data", "chart", "statistics"],
    body: t(
      "I looked at [data source] on [topic]. [Number] things stood out:",
      "1. [Finding with a number]",
      "2. [Finding with a number]",
      "3. [Finding with a number]",
      "What I think it means: [interpretation].",
      "Source: [link]. How do you read it?"
    ),
  },
  {
    id: "milestone-thanks",
    name: "Milestone thank-you",
    group: "Story",
    description: "Celebrates a milestone and shares what got you there.",
    tags: ["milestone", "thanks", "celebration"],
    body: t(
      "[Milestone] today. A short thread of thanks and what got us here.",
      "Where it started: [first day detail].",
      "The hardest part: [low point].",
      "What made the difference: [habit, person or decision].",
      "Thank you to [people]. On to [next goal]."
    ),
  },
];
