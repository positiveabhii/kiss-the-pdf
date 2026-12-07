import type { ToolDefinition } from "@/types";

/** Prompt tools (category "Prompts"). The prompts themselves live in src/features/tools/prompts/prompt-library-data.ts. */
export const promptTools: ToolDefinition[] = [
  {
    id: "claude-prompts",
    name: "Claude Prompt Library",
    description: "29 detailed, ready-to-use Claude prompts for work, writing, study, business, coding and documents. Fill in the blanks, then copy.",
    category: "Prompts",
    href: "/claude-prompts",
    icon: "MessageSquareText",
    status: "implemented",
    seoTitle: "Claude Prompts: 29 Free, Ready-to-Use Prompts",
    seoDescription: "Copy detailed Claude prompts for resumes, emails, study plans, code review, contracts and budgets. Fill in the blanks, then paste. Free.",
    keywords: [
      "claude prompts",
      "best claude prompts",
      "claude ai prompts",
      "prompt library",
      "ai prompts for work",
      "resume prompt for claude",
      "chatgpt prompts alternative",
      "prompt templates",
      "copy paste ai prompts",
    ],
    seoH1: "Claude Prompt Library",
    seoH2s: ["How to Use a Claude Prompt", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A library of detailed prompts for Claude that get something useful done on the first try, not one-line ideas. Each prompt gives Claude a role, the context it needs, the exact format to answer in, and a rule not to invent facts you did not provide. There are 29 of them across seven areas: work and career (tailor a resume to a job, mock interviews, salary negotiation, meeting notes), writing (line editing that keeps your voice, LinkedIn posts, article outlines), study (study plans, a tutor that does not give away answers, flashcards you can import into Anki), business (stress-test an idea, price freelance work, reply to an angry customer), coding (code review, debugging, unit tests, SQL), documents and data (summaries with page references, contract review, extracting tables, budgets) and everyday life. Search or filter, fill in the blanks on the page, then copy the finished prompt or open it straight in Claude. Your answers stay in your browser and are never stored or sent anywhere.",
    howTo: {
      name: "How to Use a Prompt from the Claude Prompt Library",
      description: "Find a prompt, fill in your details and send it to Claude.",
      steps: [
        { name: "Find a prompt", text: "Search for what you want to do (resume, SQL, budget) or pick a category such as Study or Coding." },
        { name: "Fill in the blanks", text: "Type your details into the fields. Anything you leave empty stays highlighted as a [BLANK] you can fill in later." },
        { name: "Copy or open in Claude", text: "Click Copy prompt and paste it into a new Claude chat, or click Open in Claude to start a chat with the prompt already typed." },
        { name: "Follow up", text: "Attach any file the prompt mentions, then use the suggested follow-up or ask Claude to adjust the answer." },
      ],
    },
    faqs: [
      { question: "Do these prompts only work with Claude?", answer: "They are written for Claude and use its habits, such as wrapping pasted material in tags like <notes>…</notes>, but they work in most modern AI assistants too." },
      { question: "Is anything I type on this page sent anywhere?", answer: "No. The fields only fill in the prompt text inside your browser, and nothing is stored or uploaded. The text goes to Claude only when you paste it there or click Open in Claude. Remove account numbers and other private details before pasting statements or documents; [Text Redactor](/text-redactor) can help." },
      { question: "Why are the prompts so long?", answer: "Short prompts get generic answers. These say who Claude should act as, what you will give it, what to produce and in what format, and what not to do (such as inventing numbers). That detail is what makes the first answer usable." },
      { question: "Why doesn't Open in Claude appear for some prompts?", answer: "A chat link can only carry a limited amount of text. When a filled-in prompt is too long, usually because of pasted material, copy it and paste it into a new chat instead." },
      { question: "Can Claude read my PDF for these prompts?", answer: "Yes: attach the PDF in Claude. For a very large or scanned file, convert it to text first with [PDF to Text](/pdf-to-txt) or [OCR PDF](/ocr-pdf), and use [Redact PDF](/redact-pdf) to black out private details before sharing it." },
    ],
    relatedTools: ["summarize-pdf", "chat-with-pdf", "resume-maker", "text-redactor", "word-counter", "pdf-to-txt"],
  },
];
