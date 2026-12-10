import type { ToolDefinition } from "@/types";

/** Resume maker definitions (category "Business"). See src/features/tools/kit/README.md. */
export const resumeTools: ToolDefinition[] = [
  {
    id: "resume-maker",
    name: "Resume Maker",
    description: "Build an ATS-friendly resume from 24 templates or 15 examples, check it, and download a real-text PDF or Word file.",
    category: "Business",
    href: "/resume-maker",
    icon: "FileUser",
    status: "implemented",
    seoTitle: "Free Resume Maker, No Watermark or Sign-Up",
    seoDescription: "Free resume maker: 24 templates (5 ATS-safe), PDF and Word download. No account, no watermark, and your data never leaves the browser.",
    // Near-synonyms (builder, CV, ATS, fresher, templates) belong to the preset pages in resume.variants.ts, so they aren't repeated here.
    keywords: ["resume maker", "resume maker online free", "make a resume", "free resume maker no watermark", "resume maker no sign up", "resume pdf download", "resume in word format"],
    seoH1: "Free Resume Maker",
    seoH2s: ["How to make a resume", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This resume maker is free from start to finish: pick one of 24 templates, fill in a guided form and download a real-text PDF or an editable Word file, with no account, no paywall at download and no watermark. The form covers contact details, summary, experience, education with CGPA or percentage, skills, projects, certifications, languages and custom sections, and the page beside it updates as you type, with page breaks shown where they will fall. The templates include five strict ATS layouts plus modern, two-column, creative, executive, academic CV, fresher and Indian corporate formats with personal details and a declaration. Fifteen example resumes, from a B.Tech fresher to an operations director, show quantified bullet points you can adapt. The built-in Check flags missing contact details, long bullets, achievements without numbers and date mistakes, and compares your resume with a pasted job description. Optional AI, using your own key, can tailor it to a job or draft a cover letter. Everything runs in your browser and autosaves locally; nothing is uploaded.",
    howTo: {
      name: "How to make a resume",
      description: "Build, check and download a resume in your browser.",
      steps: [
        { name: "Pick a template or an example", text: "Open Templates and choose a layout, or start from one of the example resumes and replace its text with yours." },
        { name: "Fill in Content", text: "Add your contact details, summary, experience and education. Write one achievement per line in the bullet boxes, and reorder or hide sections as you go." },
        { name: "Adjust Design and run Check", text: "Set the font, colour, spacing and page size, use Fit to page if it runs long, and work through the suggestions in Check." },
        { name: "Download", text: "Click Download PDF, or use More formats for Word, plain text, a JSON backup or Print." },
      ],
    },
    faqs: [
      {
        question: "How do I make a resume for free?",
        answer:
          "Pick a template, fill in the guided form for contact details, summary, experience, education and skills, and click Download PDF or save a Word file. It costs nothing, with no account and no watermark, and the resume is built in your browser. Use the built-in Check to fix weak bullets before you send it. To browse designs first, see the [Resume Templates](/resume-templates).",
      },
      {
        question: "Will my resume pass an ATS (applicant tracking system)?",
        answer:
          "Choose a template marked ATS: one column, standard headings and real text, with no text inside images or layout tables. The PDF embeds its fonts with a Unicode map, so parsers read your words exactly. Two-column and creative designs are fine to email but can confuse older systems. The [ATS Resume Builder](/ats-resume-builder) opens with the ATS layouts.",
      },
      {
        question: "Is it really free? Is there a watermark or a paywall at download?",
        answer:
          "Yes, it's free: PDF, Word (.docx), plain text and JSON downloads are all free, with no watermark and no account. The resume is built and exported in your browser and autosaves to this browser's local storage, so nothing is uploaded. Download a JSON copy as a backup before clearing your browser data.",
      },
      {
        question: "Can AI help me write my resume?",
        answer:
          "Yes, optionally. Connect your own AI provider key and the AI button can write a summary, rewrite bullets with impact and numbers, tailor the resume to a job description, list missing keywords, draft a cover letter or translate it. Only the resume text and job description are sent, straight to your provider; nothing changes until you click Apply, and Undo reverts it.",
      },
      {
        question: "What is the best resume format for freshers?",
        answer:
          "Put education first with your CGPA or percentage, then internships, projects, skills and achievements, on one page. The Campus and Placement templates and the fresher example follow that order; the [Fresher Resume Maker](/fresher-resume-maker) starts from them.",
      },
      {
        question: "Should a resume be one page or two?",
        answer:
          "One page suits most people with under roughly 8 to 10 years of experience; two pages is normal after that. Set your target in Design and use Fit to page, which tightens spacing and type size. Academic CVs can run longer; see the [CV Maker](/cv-maker).",
      },
      {
        question: "Chronological or functional: which resume format should I use?",
        answer:
          "Reverse-chronological, latest job first, is what most recruiters and applicant tracking systems expect, and the templates here are laid out for it. A functional resume groups experience by skill instead of by job; people use it to soften a career gap or a change of field, but many recruiters read it as hiding something. A combination puts a short skills section above a chronological history, which you can do here by moving Skills above Experience.",
      },
      {
        question: "How far back should my resume go?",
        answer:
          "Usually the last 10 to 15 years. Older roles can shrink to a single line with the employer and title, or go entirely unless they matter for the job. Freshers should list everything relevant from college: internships, projects and positions of responsibility.",
      },
      {
        question: "Does it work on my phone?",
        answer:
          "It runs in a modern mobile browser and saves to that phone's browser storage, though a long resume is easier to edit on a larger screen. To move a resume between devices, download the JSON backup and open it with My resumes, Open JSON on the other device.",
      },
      {
        question: "Can I edit it in Word, or import my old resume?",
        answer:
          "Choose More formats, then Word (.docx), for an editable single-column version with real bullets and headings. Importing an old PDF or Word resume isn't supported: copy its text into the form, or convert it first with [PDF to Word](/pdf-to-word) to copy from. Resumes saved from this tool can be reopened with My resumes, Open JSON.",
      },
    ],
    relatedTools: ["readability-checker", "bio-generator", "word-counter", "pdf-to-word", "compress-pdf"],
  },
];
