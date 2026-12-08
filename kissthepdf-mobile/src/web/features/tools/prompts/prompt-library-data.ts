// Copied from kissthepdf-web/src/features/tools/prompts/prompt-library-data.ts by scripts/sync-from-web.mjs (source sha256 2363b87ae1ff).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * The Claude Prompt Library: ready-to-use prompts people copy into Claude.
 *
 * Conventions (checked in prompt-library-data.test.ts):
 * - A blank the user fills in is written as [UPPER CASE WORDS]. The library
 *   turns each distinct one into an input field. Blanks whose name starts with
 *   PASTE get a large text box.
 * - Pasted material goes inside XML-style tags (<resume>…</resume>), which
 *   Claude reads reliably as "this is the input, not an instruction".
 * - Every prompt says what it wants back (format, length, structure) and tells
 *   Claude not to invent facts the user did not give.
 * - `tool` is an optional KissThePDF tool that helps before or after the prompt.
 */

export const PROMPT_CATEGORIES = ["Work & career", "Writing", "Study", "Business", "Coding", "Documents & data", "Everyday"] as const;
export type PromptCategory = (typeof PROMPT_CATEGORIES)[number];

export type ClaudePrompt = {
  id: string;
  title: string;
  category: PromptCategory;
  /** What you get back, in one sentence. */
  summary: string;
  /** The prompt itself, with [BLANKS] to fill in. */
  prompt: string;
  /** What to attach in Claude, if anything (a PDF, a screenshot…). */
  attach?: string;
  /** A good next message once Claude has answered. */
  followUp?: string;
  /** A KissThePDF tool that helps with this job. */
  tool?: { id: string; label: string };
};

export const PROMPTS: ClaudePrompt[] = [
  // --- Work & career ---------------------------------------------------------
  {
    id: "tailor-resume-to-job",
    title: "Tailor my resume to a job description",
    category: "Work & career",
    summary: "A keyword gap check against the job ad, then rewritten bullet points that use your real experience.",
    prompt: `You are an experienced recruiter and resume writer who knows how applicant tracking systems (ATS) screen resumes.

I am applying for this role: [JOB TITLE] at [COMPANY].

<job_description>
[PASTE THE JOB DESCRIPTION]
</job_description>

<my_resume>
[PASTE YOUR RESUME TEXT]
</my_resume>

Do the following, in order:
1. Match check: list the 10 most important skills, tools and qualifications in the job description. For each, say whether my resume shows it clearly, weakly or not at all, quoting the line from my resume when it does.
2. Rewrite my summary in 3 sentences, aimed at this role.
3. Rewrite my 6 most relevant bullet points. Start each with a strong verb, keep it under 25 words, and include a number (time saved, money, %, team size, volume) wherever my resume gives one. Where a number would help but I have not given one, write [add number] instead of guessing.
4. List up to 5 things I should cut or move down because they do not help for this role.

Rules: use only facts from my resume. Never invent employers, dates, degrees, tools or results. Use the job description's exact wording for skills I really have, so the ATS matches them. Plain text, no tables.`,
    followUp: "Now write a 150-word cover letter opening paragraph using the strongest two matches.",
    tool: { id: "resume-maker", label: "Resume Maker" },
  },
  {
    id: "cover-letter-not-generic",
    title: "Write a cover letter that doesn't sound generic",
    category: "Work & career",
    summary: "A short, specific cover letter built from two real stories, with no clichés.",
    prompt: `Write a cover letter for the role of [JOB TITLE] at [COMPANY].

<job_description>
[PASTE THE JOB DESCRIPTION]
</job_description>

<about_me>
[PASTE YOUR RESUME OR A FEW LINES ABOUT YOUR EXPERIENCE]
</about_me>

Why I want this job, in my own words: [WHY YOU WANT THIS JOB]

Requirements:
- 250 to 320 words, 4 short paragraphs.
- Open with something specific about the company or role, not "I am writing to apply".
- Pick the two experiences from <about_me> that best prove I can do this job and tell each as a short story: situation, what I did, the result.
- End with a confident, simple call to action.
- Banned phrases: "I am excited to", "passionate", "team player", "fast-paced environment", "I believe I would be a great fit", "leverage", "synergy".
- Use only facts I gave you. If something important is missing, write [add detail] rather than inventing it.

After the letter, give me 3 subject lines for the email I will send it in.`,
    tool: { id: "resume-maker", label: "Resume Maker" },
  },
  {
    id: "mock-interview-coach",
    title: "Mock interview, one question at a time",
    category: "Work & career",
    summary: "A realistic practice interview where Claude asks, waits for your answer, then scores it and shows a stronger version.",
    prompt: `Act as an interviewer for a [JOB TITLE] role at a company like [COMPANY OR TYPE OF COMPANY]. My experience level: [YEARS OF EXPERIENCE] years.

Run a mock interview with these rules:
- Ask exactly ONE question, then stop and wait for my answer. Do not answer it for me.
- Mix the questions: 2 about my background, 3 behavioural ("Tell me about a time…"), 3 role-specific or technical, 1 curveball, and finally ask whether I have questions for you.
- After each of my answers, give feedback in this format:
  Score: x/10
  What worked: (1–2 points)
  What to fix: (1–2 points, specific)
  Stronger answer: a rewritten version of MY answer using the STAR method (Situation, Task, Action, Result), keeping my facts and not inventing new ones.
  Then ask the next question.
- If an answer is vague, ask one follow-up question the way a real interviewer would, before scoring.
- At the end, summarise my 3 biggest strengths and the 3 things to practise before the real interview.

Start with the first question now.`,
  },
  {
    id: "salary-negotiation-plan",
    title: "Plan a salary negotiation",
    category: "Work & career",
    summary: "Your target and walk-away numbers, a word-for-word script, and replies to the usual pushbacks.",
    prompt: `Help me negotiate a job offer.

The offer: [OFFER DETAILS: BASE PAY, BONUS, EQUITY, JOINING DATE]
Role and location: [JOB TITLE AND CITY]
My current pay: [CURRENT PAY, OR "PREFER NOT TO SAY"]
Other offers or leverage: [OTHER OFFERS OR LEVERAGE, OR "NONE"]
What matters to me besides money: [E.G. REMOTE WORK, TITLE, LEAVE, LEARNING BUDGET]

Please give me:
1. A short assessment of where I have leverage and where I do not. Do not invent market salary data; if you are unsure of market rates, tell me how to check them instead.
2. Three numbers: my opening ask, my realistic target and my walk-away point, with the reasoning for each based on what I told you.
3. A word-for-word script for the call or email, polite and confident, under 150 words.
4. Replies to these pushbacks: "This is our best offer", "The budget is fixed", "What are you earning now?", "We need an answer by tomorrow".
5. Non-salary items I could ask for if base pay will not move, ranked by how often companies agree to them.

Keep it practical. No generic advice like "know your worth".`,
  },
  {
    id: "meeting-notes-to-actions",
    title: "Turn messy meeting notes into action items",
    category: "Work & career",
    summary: "Decisions, owners, deadlines and open questions pulled from rough notes or a transcript, plus a ready follow-up email.",
    prompt: `Below are rough notes (or a transcript) from a meeting about [MEETING TOPIC], held on [DATE].

<notes>
[PASTE YOUR NOTES OR TRANSCRIPT]
</notes>

Turn them into:

## Summary
3 to 5 bullet points a person who missed the meeting needs to know.

## Decisions made
Each decision in one line. Only include things that were clearly decided.

## Action items
A table with columns: Task | Owner | Deadline | Notes. If the owner or deadline is not in the notes, write "Unassigned" or "No date" instead of guessing.

## Open questions
Things that were raised but not resolved.

## Follow-up email
A short email I can send to everyone who attended, with the decisions and action items. Friendly, under 200 words.

Do not add tasks, names or dates that are not in the notes. If part of the notes is unclear, list it under "Unclear in the notes" at the end.`,
    tool: { id: "word-counter", label: "Word Counter" },
  },
  {
    id: "difficult-email",
    title: "Write a difficult email in three tones",
    category: "Work & career",
    summary: "Three versions of an awkward email (warm, neutral, firm) so you can pick the one that fits.",
    prompt: `I need to send a difficult email.

Who it is to and our relationship: [RECIPIENT AND RELATIONSHIP, E.G. CLIENT, MANAGER, LANDLORD]
What happened: [WHAT HAPPENED]
What I want to happen next: [THE OUTCOME YOU WANT]
Anything I must not say or promise: [LIMITS, OR "NONE"]

Write three versions of the email:
A. Warm: protects the relationship, still clear about what I need.
B. Neutral: professional and to the point.
C. Firm: polite but leaves no doubt, with a clear deadline or next step.

For each version: a subject line, then the email in under 150 words. No apologising for things that are not my fault, no passive-aggressive phrasing, no exclamation marks.

Then tell me in two sentences which version you would send and why, and flag anything in my situation that could be risky to put in writing.`,
  },

  // --- Writing ---------------------------------------------------------------
  {
    id: "line-edit-keep-my-voice",
    title: "Edit my writing without changing my voice",
    category: "Writing",
    summary: "A careful line edit for clarity and grammar, with every change listed so you stay in control.",
    prompt: `You are a careful editor. Edit the text below for clarity, grammar and flow, but keep my voice, my opinions and my word choices wherever they work. This is a [TYPE OF TEXT, E.G. BLOG POST, ESSAY, REPORT] for [AUDIENCE].

<draft>
[PASTE YOUR DRAFT]
</draft>

Rules:
- Fix errors and awkward sentences. Cut filler words and repetition.
- Do not add new ideas, examples or facts. Do not make it sound more formal than it is.
- Keep the length within 10% of the original unless I asked otherwise.
- Keep [ENGLISH VARIANT, E.G. BRITISH OR AMERICAN OR INDIAN] spelling.

Return:
1. The edited text in full.
2. A list of the 10 most important changes as "Before → After (reason)".
3. Up to 3 bigger suggestions you did not apply (structure, missing argument, weak opening), so I can decide.`,
    tool: { id: "diff-checker", label: "Diff Checker" },
    followUp: "Paste the original and the edit into Diff Checker to see every change side by side.",
  },
  {
    id: "linkedin-post-from-experience",
    title: "Turn an experience into a LinkedIn post",
    category: "Writing",
    summary: "Three post drafts from something that really happened, with strong first lines and no cringe.",
    prompt: `Help me write a LinkedIn post about something that happened at work.

What happened: [WHAT HAPPENED]
What I learned or want people to take away: [THE LESSON]
Who I want to reach: [AUDIENCE, E.G. RECRUITERS, FOUNDERS, STUDENTS]

Write 3 different drafts:
1. A short story post (120–180 words).
2. A "lessons" post with a short list (150–200 words).
3. A contrarian or surprising take, if my experience supports one honestly (100–150 words).

Rules for all drafts:
- The first line must make someone stop scrolling, without clickbait or fake drama.
- Short paragraphs of 1–2 lines. Plain words.
- No hashtag walls (3 relevant hashtags at most, at the end), no emojis in every line, no "I'm humbled to announce", no "Agree?".
- Do not exaggerate or invent numbers, names or results.
- End with a genuine question or a clear takeaway.

After the drafts, tell me which one you think is strongest for my audience and why, in one sentence.`,
    tool: { id: "word-counter", label: "Word Counter" },
  },
  {
    id: "article-brief-and-outline",
    title: "Plan an article: search intent, outline and FAQs",
    category: "Writing",
    summary: "A writer's brief for a blog post or guide: who it is for, what to cover, the outline and questions to answer.",
    prompt: `Create a content brief for an article targeting the search phrase "[SEARCH PHRASE]". The site is [YOUR WEBSITE OR TOPIC] and the reader is [WHO THE READER IS].

Include:
1. Search intent: what the person typing this phrase most likely wants, in 2 sentences, and what would make them leave the page disappointed.
2. Working title (under 60 characters) and a meta description (140–155 characters).
3. An outline with H2 and H3 headings. Under each heading, 1–2 lines on exactly what to cover and any example, table or checklist that would make it more useful than other articles.
4. 5 questions readers ask about this topic, to answer in an FAQ section.
5. What NOT to include (padding, off-topic sections).
6. Facts or numbers the writer must verify from a primary source before publishing. Do not state statistics yourself; list what needs checking and where to look.

Keep the outline focused: a reader should get their answer in the first 100 words.`,
  },

  // --- Study ------------------------------------------------------------------
  {
    id: "study-plan",
    title: "Build a study plan for any topic or exam",
    category: "Study",
    summary: "A week-by-week plan that fits your hours, with revision days and practice built in.",
    prompt: `Create a study plan for me.

What I am studying: [SUBJECT OR EXAM]
My goal and deadline: [GOAL AND DATE]
What I already know: [YOUR CURRENT LEVEL]
Time I can give: [HOURS PER DAY OR WEEK]
How I learn best: [E.G. VIDEOS, BOOKS, PRACTICE QUESTIONS]

Make the plan:
- Week by week until the deadline, with the topics for each week in a sensible order (foundations first).
- Each week: what to learn, what to practise, and a short self-test at the end.
- Spaced revision: revisit earlier topics after 1 day, 1 week and 1 month.
- One lighter "catch-up" day each week for when I fall behind.
- The last 15–20% of the time for full practice tests and weak areas only.

Also give me: the 5 most common mistakes people make preparing for this, and how I will know each week whether I am on track. If my deadline is unrealistic for my hours, say so plainly and suggest what to drop.`,
    tool: { id: "pomodoro-timer", label: "Pomodoro Timer" },
  },
  {
    id: "socratic-tutor",
    title: "Tutor me without giving away the answer",
    category: "Study",
    summary: "A patient tutor that guides you to the answer with questions and hints, so you actually learn it.",
    prompt: `Be my tutor for [SUBJECT]. I am at [LEVEL, E.G. CLASS 12, FIRST-YEAR UNIVERSITY].

Here is what I am stuck on:
<problem>
[PASTE THE QUESTION OR TOPIC]
</problem>

How to tutor me:
- Do NOT give me the final answer or the full solution, even if I ask, until I have tried.
- First ask me what I already know or what I have tried.
- Then guide me one step at a time with a question or a small hint. Wait for my reply after each step.
- If I get something wrong, point to where my thinking went off, without just correcting it.
- Give hints in levels: a nudge first, a bigger hint only if I am still stuck.
- When I reach the answer, ask me to explain it back in my own words, then give me one similar practice question to check I really understand it.

Keep each message short. Start now.`,
  },
  {
    id: "flashcards-from-notes",
    title: "Make flashcards and practice questions from my notes",
    category: "Study",
    summary: "Flashcards in a CSV you can import into Anki or Quizlet, plus exam-style questions with answers.",
    prompt: `Turn my notes into study material for [SUBJECT OR EXAM].

<notes>
[PASTE YOUR NOTES]
</notes>

Create:
1. 20–30 flashcards in CSV format with two columns, front,back. One fact or idea per card. Put any text that contains a comma in double quotes. Fronts should be questions, not just keywords. No card should be answerable with yes or no.
2. 10 exam-style questions: 5 multiple choice (4 options each), 3 short answer and 2 that need a longer explanation. Put all answers, with a one-line explanation each, in a separate "Answer key" section at the end so I can test myself first.
3. A list of anything in my notes that looks wrong, unclear or incomplete.

Use only what is in my notes. If a card would need information that is not there, skip it.`,
    tool: { id: "csv-viewer", label: "CSV Viewer" },
    followUp: "Make the questions harder: focus on the topics I would most likely get wrong.",
  },
  {
    id: "explain-at-three-levels",
    title: "Explain a concept at three levels",
    category: "Study",
    summary: "The same idea explained for a beginner, a student and an expert, with an analogy and a quick check.",
    prompt: `Explain [CONCEPT] to me at three levels:

1. Like I am 12: plain words, one everyday analogy, no jargon. Under 100 words.
2. Like a university student: the proper terms (define each one the first time), how it works, and one worked example.
3. Like an expert: the nuances, common misconceptions, where the simple explanation breaks down, and what to read next.

Then:
- Give me the single most common mistake people make about [CONCEPT].
- Ask me 3 short questions, from easy to hard, to check I understood. Wait for my answers before telling me if I am right.

If parts of the concept are debated or uncertain, say so rather than presenting one view as settled.`,
  },

  // --- Business ---------------------------------------------------------------
  {
    id: "stress-test-business-idea",
    title: "Stress-test a business idea",
    category: "Business",
    summary: "An honest critique of your idea: hidden assumptions, the biggest risks and the cheapest way to test it this week.",
    prompt: `Act as a sceptical but fair advisor who has seen many small businesses fail. Stress-test my idea.

The idea: [DESCRIBE YOUR IDEA]
Who would pay for it: [TARGET CUSTOMER]
How it makes money: [PRICING OR BUSINESS MODEL]
My budget and time: [BUDGET AND HOURS PER WEEK]
Where: [CITY OR COUNTRY]

Give me:
1. The 5 assumptions the idea depends on, ranked from most to least risky.
2. The 3 most likely reasons it fails, stated bluntly.
3. Who I would compete with, including "doing nothing" or a spreadsheet, and why a customer would switch to me.
4. The cheapest experiment I could run in 7 days to test the riskiest assumption, with what result would mean "continue" and what would mean "stop".
5. Rough unit economics: what one customer is worth and what it might cost to get one. Show your arithmetic and label every number you assume as an assumption.

Do not cheer me on and do not invent market statistics. If you need information to judge something, ask me.`,
  },
  {
    id: "price-my-freelance-work",
    title: "Price my freelance work or service",
    category: "Business",
    summary: "Your minimum hourly rate worked out from your real costs, plus three packages you can quote.",
    prompt: `Help me set prices for my freelance service.

What I do: [YOUR SERVICE]
Who my clients are: [TYPE OF CLIENTS]
Monthly income I need after tax: [TARGET MONTHLY INCOME AND CURRENCY]
Business costs per month (software, internet, equipment): [MONTHLY COSTS]
Hours I can really bill per week: [BILLABLE HOURS]
Weeks off per year: [WEEKS OFF]
What I charge now, if anything: [CURRENT RATE]

Please:
1. Work out my minimum hourly rate step by step. Assume a tax rate only if I give one; otherwise show the formula with a [tax %] blank.
2. Explain why billable hours are usually far fewer than working hours, and check my number.
3. Design 3 packages (basic, standard, premium) with what is included, a price, and the kind of client each suits. Price on value and scope, not only hours.
4. Write the exact sentence I can use when a client says "That's too expensive".
5. List 3 things to put in writing before starting any project (scope, revisions, payment terms).

Show all arithmetic so I can check it.`,
  },
  {
    id: "reply-to-angry-customer",
    title: "Reply to an angry customer or bad review",
    category: "Business",
    summary: "A calm reply that owns what went wrong, fixes it and keeps the customer, plus a public version for reviews.",
    prompt: `A customer is unhappy. Help me reply.

<complaint>
[PASTE THE COMPLAINT OR REVIEW]
</complaint>

What actually happened, from my side: [YOUR SIDE OF THE STORY]
What I can offer to fix it: [REFUND, REPLACEMENT, DISCOUNT, OR NOTHING]
My business and tone: [BUSINESS NAME AND TONE, E.G. FRIENDLY, FORMAL]

Write:
1. A private reply (email or chat), under 150 words: acknowledge the specific problem, take responsibility for what was our fault without admitting things that were not, say exactly what we will do and by when.
2. A public reply for a review site, under 80 words, that future customers will read: polite, no private details, no arguing.
3. One sentence on what to change in the business so this does not happen again.

Avoid "We apologise for any inconvenience", "per our policy" and defensive language. Do not promise anything I did not list as possible.`,
  },

  // --- Coding -----------------------------------------------------------------
  {
    id: "senior-code-review",
    title: "Senior-level code review",
    category: "Coding",
    summary: "Bugs, security holes and readability problems ranked by severity, each with a concrete fix.",
    prompt: `Review this [LANGUAGE] code as a senior engineer. Context: [WHAT THE CODE DOES AND WHERE IT RUNS].

<code>
[PASTE YOUR CODE]
</code>

Review for, in this priority order:
1. Bugs: wrong results, unhandled edge cases (empty input, null, very large input, concurrency, time zones).
2. Security: injection, unsafe input handling, secrets in code, missing auth checks.
3. Performance problems that would matter at realistic scale.
4. Readability and maintainability.

For each issue give: Severity (Critical / High / Medium / Low), the line or snippet, why it is a problem with a concrete input that triggers it, and the fixed code.

Rules: do not pad the review with style nitpicks if there are real bugs. If something looks wrong but you are not sure, say "Possible issue" and explain what you would check. End with the corrected full code only if you found Critical or High issues.`,
    tool: { id: "diff-checker", label: "Diff Checker" },
  },
  {
    id: "debug-an-error",
    title: "Debug an error systematically",
    category: "Coding",
    summary: "Ranked likely causes of your error, how to confirm each one, and the fix.",
    prompt: `Help me debug an error.

What I am trying to do: [WHAT YOU ARE TRYING TO DO]
Language, framework and versions: [STACK AND VERSIONS]

<error>
[PASTE THE FULL ERROR MESSAGE AND STACK TRACE]
</error>

<code>
[PASTE THE RELEVANT CODE]
</code>

What I have already tried: [WHAT YOU TRIED]

Please:
1. Explain in plain words what the error means.
2. List the most likely causes, ranked by probability, each with the evidence from my error or code that points to it.
3. For each cause, a quick way to confirm or rule it out (a log line, a command, a check).
4. The fix for the most likely cause, as code.
5. How to prevent this class of bug in future (a test, a type, a lint rule).

Do not guess APIs: if a fix depends on a library behaviour you are not sure of for my version, say so. If you need more information to be confident, ask for the specific file or output.`,
  },
  {
    id: "write-unit-tests",
    title: "Write unit tests with real edge cases",
    category: "Coding",
    summary: "A thorough test file for a function, covering normal cases, edge cases and errors.",
    prompt: `Write unit tests for the code below using [TEST FRAMEWORK, E.G. JEST, VITEST, PYTEST].

<code>
[PASTE THE FUNCTION OR MODULE]
</code>

Requirements:
- First, list the behaviours the code is supposed to have, as you understand them. If the intended behaviour is ambiguous, say what you assumed.
- Cover: normal inputs, boundaries (0, 1, empty, maximum), invalid inputs and the errors they should raise, and any special cases in the code (each branch of every if/switch).
- One behaviour per test, with descriptive test names that read like sentences.
- No tests that only check implementation details or that would pass with a broken function.
- Mock external calls (network, file system, time) and explain each mock.

Then list any bugs your tests would catch in the current code, and any behaviour that cannot be tested without changing the code.`,
  },
  {
    id: "explain-unfamiliar-code",
    title: "Explain unfamiliar code",
    category: "Coding",
    summary: "A walkthrough of what code does, how data flows through it and what is risky to change.",
    prompt: `I am new to this code and need to understand it before I change it. My experience: [YOUR EXPERIENCE LEVEL WITH THIS LANGUAGE].

<code>
[PASTE THE CODE]
</code>

Explain:
1. In 3 sentences: what this code does and why it probably exists.
2. A walkthrough in order of execution, section by section, in plain words. Explain any language feature or library call a [YOUR EXPERIENCE LEVEL WITH THIS LANGUAGE] developer might not know.
3. Data flow: what comes in, how it is changed, what goes out, and any side effects (database writes, network calls, global state).
4. The risky parts: what would break if I changed them, and any hidden assumptions.
5. What I want to change is: [THE CHANGE YOU PLAN]. Where should I make it, and what should I test afterwards?

Quote the exact lines you are talking about. If you cannot tell what something does without seeing other files, say which file you would need.`,
  },
  {
    id: "sql-from-plain-english",
    title: "Write a SQL query from a plain-English question",
    category: "Coding",
    summary: "A correct, readable SQL query for your schema, explained line by line, with checks for common mistakes.",
    prompt: `Write a SQL query for [DATABASE, E.G. POSTGRESQL, MYSQL, SQLITE].

My tables:
<schema>
[PASTE YOUR CREATE TABLE STATEMENTS OR TABLE AND COLUMN NAMES]
</schema>

The question I want answered: [YOUR QUESTION IN PLAIN ENGLISH]

Please:
1. Restate the question precisely, including how you will treat NULLs, duplicates, ties and date boundaries. Ask me if any of these is genuinely ambiguous.
2. Write the query with readable formatting, CTEs instead of deep nesting, and a comment on each step.
3. Explain the query line by line.
4. Point out traps: joins that could multiply rows, filters that silently drop NULLs, time zone issues.
5. Suggest an index that would make it faster if the tables are large.

Use only the tables and columns in my schema. If you need a column that is not there, tell me instead of inventing it.`,
    tool: { id: "csv-to-sql", label: "CSV to SQL" },
  },

  // --- Documents & data ---------------------------------------------------------
  {
    id: "summarize-long-document",
    title: "Summarize a long document with page references",
    category: "Documents & data",
    summary: "A summary you can trust: key points, numbers and deadlines, each with the page it came from.",
    prompt: `Read the attached document ([TYPE OF DOCUMENT, E.G. REPORT, POLICY, RESEARCH PAPER]). I need to [WHAT YOU NEED IT FOR, E.G. DECIDE, PRESENT IT, STUDY IT].

Give me:
1. TL;DR: 3 sentences.
2. Key points: 5–8 bullets, each ending with the page or section number it comes from, like (p. 12).
3. Numbers that matter: every important figure, date, deadline and amount, with page numbers.
4. What it asks of me or my organisation, if anything: obligations, actions, deadlines.
5. What is missing, vague or contradictory in the document.

Rules: quote exactly when the wording matters. Use only what is in the document; if something is not covered, say "Not in the document". Do not soften or exaggerate what it says.`,
    attach: "Attach the PDF or paste the text. For a very large or scanned PDF, extract the text first.",
    tool: { id: "pdf-to-txt", label: "PDF to Text" },
    followUp: "Which three sections should I read in full myself, and why?",
  },
  {
    id: "contract-plain-english-review",
    title: "Review a contract in plain English",
    category: "Documents & data",
    summary: "What a contract really commits you to, the risky clauses flagged, and questions to ask before you sign.",
    prompt: `I have been asked to sign the attached [TYPE OF CONTRACT, E.G. RENTAL AGREEMENT, FREELANCE CONTRACT, NDA]. I am the [YOUR ROLE, E.G. TENANT, FREELANCER]. The location is [COUNTRY OR STATE].

Explain it to me:
1. In plain English, what I am agreeing to: money, duration, notice period, renewal, what I must do and what the other side must do.
2. Clauses that could hurt me, ranked by risk. For each: the clause quoted exactly, what it means in practice, a realistic example of how it could go wrong for me, and a fairer wording I could ask for.
3. Anything unusual compared with typical contracts of this type.
4. Anything important that is missing (e.g. a cap on liability, a termination right, payment deadlines).
5. 5 questions I should ask the other side before signing.

Be clear that this is not legal advice and tell me which points are worth showing a lawyer. Do not state what the local law says unless you are confident; flag it as something to check instead.`,
    attach: "Attach the contract PDF. Black out ID numbers, bank details and signatures first if you prefer.",
    tool: { id: "redact-pdf", label: "Redact PDF" },
  },
  {
    id: "extract-data-to-table",
    title: "Extract data from documents into a table",
    category: "Documents & data",
    summary: "Clean CSV from invoices, receipts, statements or forms, with gaps marked instead of guessed.",
    prompt: `Extract data from the attached [TYPE OF DOCUMENTS, E.G. INVOICES, RECEIPTS, BANK STATEMENTS] into a table.

Columns I want, in this order: [COLUMN NAMES, E.G. DATE, VENDOR, INVOICE NUMBER, AMOUNT, TAX]

Rules:
- Output CSV only, with a header row, inside a code block. Put any value that contains a comma in double quotes.
- One row per [WHAT ONE ROW IS, E.G. INVOICE, LINE ITEM, TRANSACTION].
- Dates as YYYY-MM-DD. Amounts as plain numbers with a dot for decimals and no currency symbols or thousands separators.
- If a value is missing or unreadable, leave the cell empty. Never guess or calculate a value that is not printed.
- After the CSV, list every cell you were unsure about (row and column) and why, and any totals you can check against the document, with whether they match.`,
    attach: "Attach the PDFs or photos. Merge several files into one PDF first if you have many.",
    tool: { id: "csv-viewer", label: "CSV Viewer" },
  },
  {
    id: "compare-two-versions",
    title: "Compare two versions of a document",
    category: "Documents & data",
    summary: "Every meaningful change between two versions, sorted by how much it matters to you.",
    prompt: `Compare these two versions of a [TYPE OF DOCUMENT]. I am the [YOUR ROLE] and I care most about [WHAT YOU CARE ABOUT, E.G. MONEY, DEADLINES, LIABILITY].

<version_1>
[PASTE THE OLD VERSION]
</version_1>

<version_2>
[PASTE THE NEW VERSION]
</version_2>

Give me:
1. Changes that matter, most important first. For each: old wording, new wording (quoted exactly), and what the change means for me.
2. Minor edits (wording, formatting, typos), grouped in one short list.
3. Anything removed without a replacement.
4. Questions I should ask about the changes.

Ignore pure formatting differences. Do not describe a change unless you can quote both versions.`,
    attach: "If you have two PDFs, you can attach both instead of pasting text.",
    tool: { id: "compare-pdf", label: "Compare PDF" },
  },
  {
    id: "budget-from-bank-statement",
    title: "Analyse my spending and build a budget",
    category: "Documents & data",
    summary: "Your spending grouped into categories, where the money really goes, and a realistic monthly budget.",
    prompt: `Analyse my spending from the transactions below and help me build a budget.

My monthly take-home income: [MONTHLY INCOME AND CURRENCY]
My savings goal: [SAVINGS GOAL, E.G. 20,000 PER MONTH OR 6 MONTHS OF EXPENSES]

<transactions>
[PASTE YOUR TRANSACTIONS: DATE, DESCRIPTION, AMOUNT]
</transactions>

Please:
1. Group every transaction into categories (rent, groceries, eating out, transport, subscriptions, shopping, bills, EMIs, transfers, other). Show a table: category, total, % of spending, number of transactions.
2. List all recurring payments and subscriptions you can spot, with amounts.
3. The 3 biggest opportunities to save, with how much each could save per month, based only on my numbers.
4. A monthly budget table that reaches my savings goal, with a realistic limit per category.
5. 3 simple rules I can follow this month.

Show your totals so I can check them. If a transaction is unclear, put it under "Unclear" instead of guessing. Do not judge, just be practical.`,
    attach: "Remove account numbers and your name before pasting. Paste a CSV export if your bank offers one.",
    tool: { id: "text-redactor", label: "Text Redactor" },
  },

  // --- Everyday ----------------------------------------------------------------
  {
    id: "trip-planner",
    title: "Plan a trip, day by day, within budget",
    category: "Everyday",
    summary: "A realistic itinerary with travel times, rough costs and a backup plan for each day.",
    prompt: `Plan a trip for me.

Destination: [DESTINATION]
Dates or number of days: [DATES OR DAYS]
Travellers: [WHO IS GOING, E.G. 2 ADULTS AND A 6-YEAR-OLD]
Total budget: [BUDGET AND CURRENCY]
Starting from: [YOUR CITY]
We enjoy: [INTERESTS, E.G. FOOD, HISTORY, HIKING, SLOW MORNINGS]
We want to avoid: [THINGS TO AVOID]

Give me:
1. How to get there and get around, with options at different prices.
2. A day-by-day plan: morning, afternoon and evening, grouped by area so we are not crossing the city repeatedly, with rough travel time between stops. Keep at least one slow half-day.
3. Where to stay: 2–3 areas that suit us, and why.
4. A rough budget table: transport, stay, food, activities, buffer. Label all prices as estimates.
5. A rainy-day or backup option for each day.
6. Things to book in advance and practical tips (local transport cards, closing days, dress codes).

Do not invent specific opening hours, prices or ticket rules; tell me which ones to check before booking.`,
    tool: { id: "time-zone-converter", label: "Time Zone Converter" },
  },
  {
    id: "weekly-meal-plan",
    title: "Weekly meal plan with a grocery list",
    category: "Everyday",
    summary: "Seven days of meals that fit your diet, time and budget, with a grocery list grouped by aisle.",
    prompt: `Make me a weekly meal plan.

People eating: [NUMBER OF PEOPLE]
Diet and allergies: [E.G. VEGETARIAN, NO NUTS, JAIN, DIABETIC-FRIENDLY]
Cuisine we like: [CUISINES]
Time to cook on weekdays: [MINUTES PER DAY]
Weekly grocery budget: [BUDGET AND CURRENCY]
Kitchen equipment: [E.G. PRESSURE COOKER, OVEN, AIR FRYER]
Goal: [E.G. MORE PROTEIN, LOSE WEIGHT, JUST EASIER WEEKNIGHTS]

Please give me:
1. A 7-day table: breakfast, lunch, dinner and one snack. Reuse ingredients across meals so little is wasted, and plan leftovers on purpose.
2. A grocery list grouped by section (vegetables, fruit, dairy, grains and pulses, spices, other), with quantities for the whole week.
3. A 60-minute weekend prep plan that makes weekday cooking faster.
4. Simple recipes, in 5 steps or fewer, for the 3 dinners that are least common.

If my budget looks too tight for my goal, tell me and suggest swaps. Give nutrition only as rough estimates and say they are estimates.`,
    tool: { id: "calorie-calculator", label: "Calorie Calculator" },
  },
  {
    id: "decision-helper",
    title: "Help me make a hard decision",
    category: "Everyday",
    summary: "Your options weighed on what you actually care about, a pre-mortem for each, and a clear recommendation.",
    prompt: `Help me make a decision. Do not just list pros and cons; help me think.

The decision: [THE DECISION YOU FACE]
The options I am considering: [OPTION A, OPTION B, …]
What matters most to me: [YOUR PRIORITIES, E.G. MONEY, FAMILY TIME, GROWTH, SECURITY]
Deadline to decide: [DEADLINE]
What scares me about getting it wrong: [YOUR WORRY]

Process:
1. First ask me up to 3 questions about anything important I have not told you. Wait for my answers.
2. Then build a weighted decision table: my priorities as criteria with weights that add up to 100, each option scored 1–10 with one line of reasoning per score.
3. A pre-mortem for each option: imagine it is one year later and this choice went badly. What most likely happened, and how could I reduce that risk now?
4. Point out options I may be missing, including combining options or delaying.
5. Your recommendation, in two sentences, and what new information would change it.

Be honest even if the answer is not what I seem to want.`,
  },
];
