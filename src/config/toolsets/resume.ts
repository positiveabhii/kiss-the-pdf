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
    seoTitle: "Free Resume Maker: ATS Templates, PDF & Word",
    seoDescription: "Free resume maker with 24 ATS-friendly and modern templates, a live preview, resume checks and PDF or Word download. Private: no sign-up and no upload.",
    keywords: ["resume maker", "resume builder free", "cv maker", "ats resume", "resume format for freshers", "resume templates", "resume maker online free", "free resume builder no sign up", "resume pdf download"],
    seoH1: "Free Resume Maker",
    seoH2s: ["How to make a resume", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Make a resume that reads well to recruiters and to applicant tracking systems. Fill in a structured form (contact details, summary, experience, education with CGPA or percentage, skills, projects, certifications, languages and custom sections) and watch the page update beside it, with page breaks shown exactly where they will fall. Choose from 24 original templates: five strict ATS layouts, modern, two-column, creative, executive, academic CV, fresher and Indian corporate formats with personal details and a declaration. Fifteen complete example resumes, from a B.Tech fresher to an operations director, show strong, quantified bullet points you can adapt. The built-in check flags missing contact details, long bullets, achievements without numbers and date mistakes, and compares your resume with a pasted job description. Download a PDF with real, selectable text and clickable links, an editable Word file, plain text or a JSON backup. Optional AI, using your own key, can tailor the resume to a job or draft a cover letter. Everything runs in your browser and autosaves locally.",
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
        question: "Will my resume pass an ATS (applicant tracking system)?",
        answer:
          "Choose a template marked ATS: one column, standard headings and real text, with no text inside images or layout tables. The PDF embeds its fonts with a Unicode map, so parsers read your words exactly. Two-column and creative designs are fine to email but can confuse older systems.",
      },
      {
        question: "Is my data uploaded anywhere?",
        answer:
          "No. The resume is built, previewed and exported in your browser. It autosaves to this browser's local storage, where you can keep several resumes. Download a JSON copy as a backup before clearing your browser data.",
      },
      {
        question: "Can AI help me write my resume?",
        answer:
          "Yes, optionally. Connect your own AI provider key and the AI button can write a summary, rewrite bullets with impact and numbers, tailor the resume to a job description, list missing keywords, draft a cover letter or translate it. Only the resume text and job description are sent, straight to your provider; nothing changes until you click Apply, and Undo reverts it.",
      },
      {
        question: "What is the best resume format for freshers?",
        answer:
          "Put education first with your CGPA or percentage, then internships, projects, skills and achievements, on one page. The Campus and Placement templates and the fresher example follow that order.",
      },
      {
        question: "Should a resume be one page or two?",
        answer:
          "One page suits most people with under about eight years of experience; two pages is normal after that. Set your target in Design and use Fit to page, which tightens spacing and type size. Academic CVs can run longer.",
      },
      {
        question: "Can I edit the resume in Word?",
        answer:
          "Yes. More formats, Word (.docx) gives an editable single-column version with real bullets and headings. To change a PDF you already have, try [PDF to Word](/pdf-to-word).",
      },
    ],
    relatedTools: ["word-counter", "compress-pdf", "pdf-to-word", "merge-pdf", "markdown-editor"],
  },
];
