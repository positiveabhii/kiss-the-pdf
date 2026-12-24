/**
 * Markdown document templates for the Markdown Editor. Original copy with
 * [Bracketed placeholders] to replace; every template uses only Markdown the
 * editor renders (headings, lists, task lists, tables, quotes, code).
 */

import { msg } from "@/i18n/msg";

export type DocTemplate = {
  id: string;
  name: string;
  group: string;
  description: string;
  tags?: string[];
  body: string;
};

export const DOC_TEMPLATES: DocTemplate[] = [
  {
    id: "readme",
    name: "Project README",
    group: msg("Developer"),
    description: "Front page for a code repository: install, usage, config, licence.",
    tags: ["github", "open source", "library"],
    body: `# [Project name]

[One sentence on what the project does and who it is for.]

## Features

- [Main feature, in plain words]
- [Second feature]
- [What makes it different]

## Installation

\`\`\`bash
[npm install project-name]
\`\`\`

## Quick start

\`\`\`js
import { [mainFunction] } from "[project-name]";
import { msg } from "@/i18n/msg";

const result = [mainFunction]({ [option]: true });
console.log(result);
\`\`\`

## Configuration

| Option | Type | Default | Description |
|:-------|:-----|:--------|:------------|
| \`[option]\` | boolean | \`false\` | [What it changes] |
| \`[limit]\` | number | \`10\` | [What it limits] |

## Roadmap

- [x] [Shipped item]
- [ ] [Next item]
- [ ] [Later item]

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start.

## Licence

[MIT] © [Year] [Your name]
`,
  },
  {
    id: "contributing",
    name: "Contributing guide",
    group: msg("Developer"),
    description: "How outsiders report bugs, set up the project and open pull requests.",
    tags: ["contributing", "open source", "pull request"],
    body: `# Contributing to [Project name]

Thanks for taking the time to help. This guide explains how to report problems, propose changes and get a pull request merged.

## Reporting a bug

1. Search the existing issues first.
2. Open a new issue with:
   - what you did,
   - what you expected,
   - what happened instead (logs or screenshots help),
   - your version and operating system.

## Setting up locally

\`\`\`bash
git clone [repository-url]
cd [project-folder]
[install command]
[test command]
\`\`\`

## Making a change

- Create a branch named \`fix/[short-description]\` or \`feature/[short-description]\`.
- Keep each pull request focused on one change.
- Add or update tests for the behaviour you change.
- Run \`[lint command]\` and \`[test command]\` before you push.

## Commit messages

Use the imperative mood: "Add export option", not "Added export option".

## Review

A maintainer replies within [number] working days. We may ask for changes; that is normal and not a rejection.

## Code of conduct

Be kind and assume good intent. Report problems privately to [contact email].
`,
  },
  {
    id: "api-docs",
    name: "API endpoint docs",
    group: msg("Developer"),
    description: "Reference page for one REST endpoint: auth, parameters, examples, errors.",
    tags: ["api", "rest", "reference"],
    body: `# [Resource] API

Base URL: \`https://[api.example.com]/v1\`

## Authentication

Send your key in the \`Authorization\` header:

\`\`\`http
Authorization: Bearer [YOUR_API_KEY]
\`\`\`

## List [resources]

\`GET /[resources]\`

### Query parameters

| Name | Type | Required | Description |
|:-----|:-----|:--------:|:------------|
| \`limit\` | integer | No | Items per page, 1–100. Default 20. |
| \`cursor\` | string | No | Cursor from the previous response. |
| \`status\` | string | No | Filter: \`active\` or \`archived\`. |

### Example request

\`\`\`bash
curl "https://[api.example.com]/v1/[resources]?limit=2" \\
  -H "Authorization: Bearer [YOUR_API_KEY]"
\`\`\`

### Example response

\`\`\`json
{
  "data": [{ "id": "[res_123]", "name": "[Example]", "status": "active" }],
  "next_cursor": "[abc123]"
}
\`\`\`

## Errors

| Status | Code | Meaning |
|:------:|:-----|:--------|
| 400 | \`invalid_parameter\` | A parameter is missing or malformed. |
| 401 | \`unauthorized\` | The key is missing or revoked. |
| 429 | \`rate_limited\` | Too many requests; retry after the \`Retry-After\` seconds. |
`,
  },
  {
    id: "changelog",
    name: "Changelog",
    group: msg("Product"),
    description: "Running history of versions with Added, Changed and Fixed sections.",
    tags: ["versions", "history", "semver"],
    body: `# Changelog

All notable changes to [Project name] are listed here. Versions follow semantic versioning.

## [Unreleased]

### Added
- [New capability, written for users]

## [1.2.0] - [YYYY-MM-DD]

### Added
- [Feature] so you can [benefit].

### Changed
- [Behaviour that now works differently, and why].

### Fixed
- [Bug] when [situation].

## [1.1.0] - [YYYY-MM-DD]

### Added
- [Feature]

### Deprecated
- [Option] will be removed in 2.0. Use [replacement] instead.

## [1.0.0] - [YYYY-MM-DD]

- First stable release.
`,
  },
  {
    id: "release-notes",
    name: "Release notes",
    group: msg("Product"),
    description: "Customer-facing announcement of what is new in a release.",
    tags: ["launch", "update", "what's new"],
    body: `# What's new in [Product] [version]

*Released [date]*

[Two sentences on the theme of this release and who benefits most.]

## Highlights

### [Headline feature]
[What it does, in one short paragraph. Mention where to find it.]

### [Second feature]
[What changes for the reader and why it matters.]

## Improvements

- [Faster / clearer / easier thing], [by how much if you measured it]
- [Small quality-of-life change]
- [Accessibility or language improvement]

## Fixes

- Fixed [problem] that happened when [situation].
- Fixed [problem] on [platform].

## Before you upgrade

> [Anything that needs action: a changed setting, a removed option, a migration step.]

Questions? Reply to this note or write to [support contact].
`,
  },
  {
    id: "prd",
    name: "Product requirements (PRD)",
    group: msg("Product"),
    description: "Problem, goals, users, requirements and launch plan for a feature.",
    tags: ["product spec", "requirements", "feature"],
    body: `# PRD: [Feature name]

| | |
|:--|:--|
| **Owner** | [Name] |
| **Status** | Draft |
| **Last updated** | [Date] |
| **Target release** | [Quarter or date] |

## Problem

[Who has the problem, how often, and what it costs them today. Link evidence: support tickets, interviews, data.]

## Goals

1. [Measurable outcome, e.g. cut setup time from 15 to 5 minutes]
2. [Second outcome]

### Non-goals

- [What this project will deliberately not do]

## Users and scenarios

- **[Persona]** wants to [job to be done] so that [result].
- **[Persona]** wants to [job] when [situation].

## Requirements

| # | Requirement | Priority | Notes |
|:-:|:------------|:--------:|:------|
| 1 | [The system must…] | Must | |
| 2 | [Users can…] | Should | |
| 3 | [Nice to have…] | Could | |

## Success metrics

- [Metric]: from [baseline] to [target] within [time].

## Open questions

- [ ] [Question] (owner: [name])
- [ ] [Question] (owner: [name])

## Launch plan

1. Internal beta: [date]
2. [Percentage]% rollout: [date]
3. General availability: [date]
`,
  },
  {
    id: "design-doc",
    name: "Technical design doc",
    group: msg("Product"),
    description: "RFC-style proposal: context, options considered, decision, risks.",
    tags: ["rfc", "architecture", "proposal"],
    body: `# Design: [Short title]

**Author:** [Name] · **Reviewers:** [Names] · **Status:** In review

## Context

[What exists today and why it is no longer good enough. Keep it to the facts a reviewer needs.]

## Proposal

[The change in two or three paragraphs. Include a diagram link or a short sequence of steps.]

\`\`\`text
[client] -> [service A] -> [queue] -> [worker] -> [store]
\`\`\`

## Alternatives considered

| Option | Pros | Cons |
|:-------|:-----|:-----|
| [A: proposed] | [Pro] | [Con] |
| [B] | [Pro] | [Con] |
| Do nothing | No work | [Cost of staying] |

## Data and API changes

- [New table, field or endpoint]
- [Migration plan and backfill]

## Risks and mitigations

- **[Risk]**: [How we reduce it or detect it early].

## Rollout

1. [Feature flag off by default]
2. [Shadow traffic or canary]
3. [Full rollout and clean-up]

## Decision

[Filled in after review: what was agreed and by whom.]
`,
  },
  {
    id: "meeting-notes",
    name: "Meeting notes",
    group: msg("Work"),
    description: "Attendees, agenda, decisions and action items with owners.",
    tags: ["minutes", "action items", "standup"],
    body: `# [Meeting name]: [Date]

**Attendees:** [Name], [Name], [Name]
**Facilitator:** [Name] · **Notes:** [Name]

## Agenda

1. [Topic] ([minutes] min)
2. [Topic] ([minutes] min)
3. Any other business

## Discussion

### [Topic 1]
- [Key point raised]
- [Concern or data shared]

### [Topic 2]
- [Key point]

## Decisions

- [Decision], agreed by [who].
- [Decision].

## Action items

- [ ] [Action] - **[Owner]**, due [date]
- [ ] [Action] - **[Owner]**, due [date]
- [ ] [Action] - **[Owner]**, due [date]

## Next meeting

[Date and time] · [Topics to carry over]
`,
  },
  {
    id: "project-brief",
    name: "Project brief",
    group: msg("Work"),
    description: "One-page brief: objective, scope, audience, timeline, budget.",
    tags: ["kickoff", "creative brief", "scope"],
    body: `# Project brief: [Project name]

## Objective

[In one or two sentences: what this project must achieve and by when.]

## Background

[Why now. What triggered the project and what has been tried.]

## Audience

- **Primary:** [Who, and what they need]
- **Secondary:** [Who]

## Scope

**In scope**
- [Deliverable]
- [Deliverable]

**Out of scope**
- [Thing people might assume is included]

## Key message

> [The one thing the audience should remember.]

## Timeline

| Milestone | Date | Owner |
|:----------|:-----|:------|
| Kickoff | [Date] | [Name] |
| First draft | [Date] | [Name] |
| Review | [Date] | [Name] |
| Launch | [Date] | [Name] |

## Budget and resources

[Amount, team members, tools.]

## Approval

- [ ] [Sponsor name]
- [ ] [Stakeholder name]
`,
  },
  {
    id: "weekly-report",
    name: "Weekly status report",
    group: msg("Work"),
    description: "Progress, metrics, risks and next week's plan for a team or project.",
    tags: ["status update", "progress", "team"],
    body: `# Weekly report: [Team or project]

**Week of [date]** · Overall status: **On track**

## Summary

[Three sentences: the most important progress, the biggest risk and what you need from readers.]

## Done this week

- [Completed item and its impact]
- [Completed item]
- [Completed item]

## Metrics

| Metric | Last week | This week | Target |
|:-------|----------:|----------:|-------:|
| [Metric] | [0] | [0] | [0] |
| [Metric] | [0] | [0] | [0] |

## Risks and blockers

- **[Risk]**: [impact], [what we are doing about it]. Needs: [decision or help].

## Next week

1. [Priority]
2. [Priority]
3. [Priority]
`,
  },
  {
    id: "okrs",
    name: "OKRs",
    group: msg("Work"),
    description: "Quarterly objectives with measurable key results and owners.",
    tags: ["goals", "objectives", "key results", "quarter"],
    body: `# [Team] OKRs: [Quarter Year]

## Objective 1: [Inspiring, qualitative goal]

| Key result | Baseline | Target | Owner | Confidence |
|:-----------|---------:|-------:|:------|:----------:|
| [Increase X from A to B] | [A] | [B] | [Name] | 7/10 |
| [Reduce Y from A to B] | [A] | [B] | [Name] | 5/10 |
| [Launch Z to N users] | 0 | [N] | [Name] | 6/10 |

**Key initiatives:** [Project], [project].

## Objective 2: [Goal]

| Key result | Baseline | Target | Owner | Confidence |
|:-----------|---------:|-------:|:------|:----------:|
| [Key result] | [A] | [B] | [Name] | 6/10 |
| [Key result] | [A] | [B] | [Name] | 6/10 |

## Not this quarter

- [Tempting work we are consciously postponing]

## Check-ins

Scores are updated every [other Monday]. 0.7 is a good result; 1.0 means the target was too safe.
`,
  },
  {
    id: "sop",
    name: "Standard operating procedure",
    group: msg("Work"),
    description: "Step-by-step SOP with purpose, roles, procedure and checks.",
    tags: ["process", "procedure", "checklist", "how-to"],
    body: `# SOP: [Process name]

| | |
|:--|:--|
| **SOP number** | [SOP-000] |
| **Version** | 1.0 |
| **Owner** | [Role] |
| **Review date** | [Date] |

## Purpose

[Why this procedure exists and what goes wrong without it.]

## Scope

Applies to [teams, locations or situations]. Does not cover [exceptions].

## Roles

- **[Role]**: [responsibility]
- **[Role]**: [responsibility]

## What you need

- [Tool, form or access]
- [Tool]

## Procedure

1. [Action, starting with a verb]. Expected result: [what you should see].
2. [Action].
3. [Action]. If [condition], go to step [n].
4. [Action].
5. Record [what] in [where].

## Quality checks

- [ ] [Check]
- [ ] [Check]

## If something goes wrong

Stop, note what happened and contact [role or contact].

## Change history

| Version | Date | Change | By |
|:-------:|:-----|:-------|:---|
| 1.0 | [Date] | First issue | [Name] |
`,
  },
  {
    id: "postmortem",
    name: "Incident postmortem",
    group: msg("Work"),
    description: "Blameless review: impact, timeline, root cause, follow-ups.",
    tags: ["incident report", "outage", "retrospective"],
    body: `# Postmortem: [Short incident title]

**Date:** [Date] · **Severity:** [SEV-2] · **Status:** Resolved · **Author:** [Name]

## Summary

[Two or three sentences: what broke, for whom, for how long, and how it was fixed.]

## Impact

- [Number or percentage] of users could not [action] for [duration].
- [Orders, requests or data affected].

## Timeline (all times [time zone])

| Time | Event |
|:-----|:------|
| [10:02] | [Change deployed] |
| [10:09] | [Alert fired] |
| [10:15] | [Incident declared; on-call joined] |
| [10:41] | [Mitigation applied] |
| [11:05] | [Fully resolved] |

## Root cause

[What actually caused it, explained so a new team member understands. Focus on systems, not people.]

## What went well

- [Thing]

## What could be better

- [Thing]

## Follow-up actions

- [ ] [Action to prevent recurrence] - [Owner], [date]
- [ ] [Action to detect it sooner] - [Owner], [date]
- [ ] [Action to reduce impact] - [Owner], [date]
`,
  },
  {
    id: "resume",
    name: "Resume",
    group: msg("Career"),
    description: "One-page resume: summary, experience with results, skills, education.",
    tags: ["cv", "job application"],
    body: `# [Your Name]

[City, Country] · [email@example.com] · [phone] · [portfolio or profile link]

## Summary

[Role] with [number] years of experience in [field]. Known for [strength] and [strength]. Looking for [type of role].

## Experience

### [Job title], [Company]
*[Month Year] - Present · [City or Remote]*

- [Result-first bullet: Cut X by Y% by doing Z]
- [Led / built / launched something, with a number]
- [Collaboration or leadership example]

### [Job title], [Company]
*[Month Year] - [Month Year]*

- [Achievement with a measurable outcome]
- [Achievement]

## Skills

**[Category]:** [Skill], [Skill], [Skill]
**[Category]:** [Skill], [Skill]
**Languages:** [Language] (native), [Language] (professional)

## Education

**[Degree], [Institution]** · [Year]

## Certifications

- [Certification], [Issuer], [Year]
`,
  },
  {
    id: "cover-letter",
    name: "Cover letter",
    group: msg("Career"),
    description: "Four-paragraph cover letter tailored to one role.",
    tags: ["job application", "letter"],
    body: `[Your Name]
[City] · [email@example.com] · [phone]

[Date]

[Hiring manager's name]
[Company]

Dear [Hiring manager's name],

I am applying for the **[Job title]** role at [Company]. [One sentence on why this company and this role specifically interest you.]

In my current role at [Current company], I [achievement with a number that matches the job's top requirement]. Before that, I [second relevant achievement]. Both taught me [skill the job description emphasises].

What draws me to [Company] is [specific product, value or recent news]. I would bring [two strengths] and would be glad to start by [concrete contribution in the first months].

Thank you for your time. I would welcome the chance to talk about how I can help [team or goal].

Kind regards,

[Your Name]
`,
  },
  {
    id: "job-description",
    name: "Job description",
    group: msg("Career"),
    description: "Hiring post: the role, responsibilities, requirements, benefits.",
    tags: ["hiring", "job post", "recruiting"],
    body: `# [Job title]

**[Company]** · [Location or Remote] · [Full-time] · [Salary range]

## About us

[Two sentences on what the company does and why it matters.]

## The role

[What this person will own, who they will work with and what success looks like after six months.]

## What you will do

- [Responsibility]
- [Responsibility]
- [Responsibility]
- [Responsibility]

## What you bring

- [Must-have skill or experience]
- [Must-have]
- [Must-have]

### Nice to have

- [Bonus skill]

## What we offer

- [Benefit]
- [Benefit]
- [Learning budget, leave, flexibility]

## How to apply

Send [CV and a short note] to [contact] by [date]. We reply to every application within [number] days.

*[Company] is an equal-opportunity employer. We welcome applicants of every background.*
`,
  },
  {
    id: "blog-post",
    name: "Blog post",
    group: msg("Writing"),
    description: "How-to article: hook, numbered steps, tips, conclusion with a call to action.",
    tags: ["article", "how-to", "seo"],
    body: `# How to [achieve result] in [time or steps]

*[Author] · [Date] · [number] min read*

[Opening hook: a relatable problem or a surprising fact in two sentences.] In this guide you will learn [what the reader gets].

## Why [topic] matters

[One short paragraph with a reason or a number.]

## Step 1: [Action]

[Explain the step. Keep paragraphs to three or four lines.]

## Step 2: [Action]

[Explain.] For example:

- [Example]
- [Example]

## Step 3: [Action]

[Explain.]

> **Tip:** [A shortcut or common mistake to avoid.]

## Common questions

**[Question]?**
[Short answer.]

**[Question]?**
[Short answer.]

## Wrapping up

[Summarise the steps in one sentence.] [Call to action: try it, subscribe, share.]
`,
  },
  {
    id: "press-release",
    name: "Press release",
    group: msg("Writing"),
    description: "News release with headline, dateline, quote and media contact.",
    tags: ["pr", "announcement", "media"],
    body: `**FOR IMMEDIATE RELEASE**

# [Company] [announces / launches] [news in one line]

## [Subheadline adding the main benefit or number]

**[City], [Date]** - [Company], [short description of the company], today [announced / launched] [what], which helps [audience] [benefit].

[Second paragraph: the most important details. Who, what, when, where, why, with one figure.]

> "[Quote that adds opinion or vision, not facts already stated]," said [Name], [Title] at [Company].

[Third paragraph: availability, pricing, partners or how to try it.]

> "[Optional customer or partner quote]," said [Name], [Title] at [Organisation].

### About [Company]

[Two or three sentences: what the company does, where it is based, a proof point.]

### Media contact

[Name] · [Email] · [Phone]

**###**
`,
  },
  {
    id: "newsletter",
    name: "Newsletter issue",
    group: msg("Writing"),
    description: "Email newsletter: intro, main story, quick links, call to action.",
    tags: ["email", "digest", "update"],
    body: `# [Newsletter name] · Issue [number]

Hi [first name],

[Two friendly sentences: what is in this issue and why it is worth reading.]

## The main story: [Title]

[Three short paragraphs. One idea, one example, one takeaway.]

## Quick reads

- **[Title]**: [one-line summary]
- **[Title]**: [one-line summary]
- **[Title]**: [one-line summary]

## Tip of the week

> [A practical tip readers can use today.]

## What's coming

[Upcoming event, launch or next issue's topic.]

Thanks for reading,
[Your name]

*You get this because you subscribed at [where]. Reply any time; I read every message.*
`,
  },
  {
    id: "lesson-plan",
    name: "Lesson plan",
    group: msg("Education"),
    description: "Objectives, materials, timed activities and assessment for one lesson.",
    tags: ["teacher", "class", "school"],
    body: `# Lesson plan: [Topic]

| | |
|:--|:--|
| **Subject** | [Subject] |
| **Class / level** | [Grade or level] |
| **Duration** | [60] minutes |
| **Date** | [Date] |

## Learning objectives

By the end of the lesson, students will be able to:

1. [Observable skill, starting with a verb such as explain, solve or compare]
2. [Skill]

## Materials

- [Slides, handout, worksheet]
- [Equipment]

## Lesson flow

| Time | Activity | Teacher | Students |
|:-----|:---------|:--------|:---------|
| 0-5 min | Warm-up | [Question or hook] | [Respond in pairs] |
| 5-20 min | Teach | [Explain and model] | [Take notes, ask] |
| 20-45 min | Practise | [Circulate and support] | [Worksheet in groups] |
| 45-55 min | Share | [Pick groups to present] | [Present and compare] |
| 55-60 min | Exit ticket | [Hand out question] | [Answer individually] |

## Differentiation

- **Support:** [Scaffold for students who need it]
- **Stretch:** [Challenge for fast finishers]

## Assessment

[How you will know the objectives were met.]

## Homework

[Task and due date.]
`,
  },
  {
    id: "study-notes",
    name: "Study notes",
    group: msg("Education"),
    description: "Cornell-style notes: key terms, explanations, summary and review questions.",
    tags: ["revision", "student", "exam"],
    body: `# [Course]: [Topic]

*[Date] · Source: [lecture, chapter or video]*

## Key terms

| Term | Meaning |
|:-----|:--------|
| **[Term]** | [Definition in your own words] |
| **[Term]** | [Definition] |
| **[Term]** | [Definition] |

## Notes

### [Subtopic 1]
- [Main idea]
  - [Detail or example]
- [Main idea]

### [Subtopic 2]
- [Main idea]
- [Formula or rule]: \`[a² + b² = c²]\`

## Summary

[Three or four sentences that explain the whole topic without looking at the notes.]

## Review questions

1. [Question that tests understanding, not memory]
2. [Question]
3. [Question]

## Still unclear

- [ ] [Thing to ask the teacher or look up]
`,
  },
  {
    id: "event-agenda",
    name: "Event agenda",
    group: msg("Events"),
    description: "Run of show for a workshop, offsite or conference day.",
    tags: ["schedule", "conference", "workshop", "offsite"],
    body: `# [Event name]

**[Date]** · [Venue or online link] · Host: [Name]

## Purpose

[What attendees should leave with, in one sentence.]

## Schedule

| Time | Session | Speaker | Room |
|:-----|:--------|:--------|:-----|
| 09:00 | Arrival and coffee | | [Lobby] |
| 09:30 | Welcome and goals | [Name] | [Main hall] |
| 10:00 | [Session title] | [Name] | [Main hall] |
| 11:00 | Break | | |
| 11:15 | [Workshop title] | [Name] | [Room] |
| 12:30 | Lunch | | [Venue] |
| 13:30 | [Panel or session] | [Names] | [Main hall] |
| 15:00 | Wrap-up and next steps | [Name] | [Main hall] |

## Before you come

- [ ] [Read or prepare something]
- [ ] [Bring a laptop / ID]

## Practical details

- **Getting there:** [Transport, parking]
- **Wi-Fi:** [Network] / [password shared on the day]
- **Contact on the day:** [Name], [phone]
`,
  },
  {
    id: "travel-itinerary",
    name: "Travel itinerary",
    group: msg("Personal"),
    description: "Day-by-day trip plan with bookings, budget and packing list.",
    tags: ["trip", "holiday", "vacation", "plan"],
    body: `# [Destination] trip: [Dates]

**Travellers:** [Names] · **Budget:** [Amount]

## Bookings

| What | Details | Reference |
|:-----|:--------|:----------|
| Flight out | [Airline, number, time] | [Code] |
| Stay | [Hotel or host, address] | [Code] |
| Flight back | [Airline, number, time] | [Code] |

## Day by day

### Day 1 · [Date]: Arrive
- [Time]: Land, [transport] to [stay]
- Evening: [Dinner spot]

### Day 2 · [Date]: [Theme]
- Morning: [Activity]
- Afternoon: [Activity]
- Evening: [Activity]

### Day 3 · [Date]: [Theme]
- [Activity]
- [Activity]

## Budget

| Item | Estimate | Actual |
|:-----|---------:|-------:|
| Transport | [0] | |
| Stay | [0] | |
| Food | [0] | |
| Activities | [0] | |

## Packing list

- [ ] Passport / ID
- [ ] Chargers and adapter
- [ ] [Item]

## Emergency contacts

[Name, phone] · Local emergency number: [number]
`,
  },
  {
    id: "payment-request",
    name: "Payment request note",
    group: msg("Personal"),
    description: "Simple invoice-style note for freelance work or shared costs.",
    tags: ["invoice", "freelance", "bill"],
    body: `# Payment request [#0001]

**From:** [Your name or business] · [email]
**To:** [Client name] · [Company]
**Date:** [Date] · **Due:** [Date]

## Work completed

| Description | Qty | Rate | Amount |
|:------------|----:|-----:|-------:|
| [Service or deliverable] | [1] | [0.00] | [0.00] |
| [Service] | [2] | [0.00] | [0.00] |
| [Expense, receipt attached] | [1] | [0.00] | [0.00] |
| | | **Total** | **[0.00]** |

## How to pay

- **Bank transfer:** [Account name], [bank], [account or IBAN]
- **Reference:** [#0001]

## Notes

[Thank-you line, late-payment terms or project reference.]

*For a full invoice with tax lines and your logo, use an invoice generator.*
`,
  },
  {
    id: "one-on-one",
    name: "1:1 meeting notes",
    group: msg("Work"),
    description: "Shared running notes for manager and report check-ins.",
    tags: ["one on one", "manager", "feedback"],
    body: `# 1:1: [Name] and [Name]

## [Date]

### Wins since last time
- [Win]

### Topics from [report]
- [Topic or question]

### Topics from [manager]
- [Topic]

### Feedback
- **Keep doing:** [Specific behaviour]
- **Try:** [Specific suggestion]

### Growth
[Progress on development goal, next learning step.]

### Actions
- [ ] [Action] - [Owner]
- [ ] [Action] - [Owner]

---

## [Previous date]

[Earlier notes stay below, newest first.]
`,
  },
];

export const DOC_TEMPLATE_BY_ID = Object.fromEntries(DOC_TEMPLATES.map((t) => [t.id, t])) as Record<string, DocTemplate>;

/** True when replacing `current` would lose the user's own writing (not empty, not the sample, not an untouched template). */
export function hasOwnWriting(current: string, sample: string): boolean {
  const t = current.trim();
  if (!t || t === sample.trim()) return false;
  return !DOC_TEMPLATES.some((d) => d.body.trim() === t);
}

/** Count of [placeholders] left to fill. */
export const placeholderCount = (md: string) => (md.match(/\[[^\]\n]{2,60}\](?!\()/g) ?? []).length;
