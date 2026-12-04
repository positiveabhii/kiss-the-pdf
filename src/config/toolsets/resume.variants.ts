import type { ToolVariant } from "@/config/tool-variants";

/** Preset pages of the resume maker. Each targets a distinct search and opens the editor in a matching state. */
export const resumeVariants: ToolVariant[] = [
  {
    slug: "resume-builder",
    baseToolId: "resume-maker",
    label: "Resume builder",
    toolProps: { panel: "content" },
    definition: {
      name: "Resume Builder",
      description: "A free online resume builder with a structured editor, live page preview and real-text PDF export.",
      seoTitle: "Resume Builder: Tailor a Version for Every Job",
      seoDescription: "Build one master resume, then duplicate it and reorder or hide sections to tailor a version for each job. Live page preview, PDF and Word. Free, no account.",
      seoH1: "Online Resume Builder for Job-by-Job Versions",
      keywords: ["resume builder", "resume builder online", "free resume builder", "resume builder no sign up", "build a resume", "online cv builder", "resume builder pdf"],
      introParagraph:
        "This resume builder walks you through a resume section by section instead of leaving you to fight a word processor. Contact details, summary, jobs, education, skills, projects and certifications each have their own fields; dates are picked from month and year boxes, and each achievement goes on its own line. The page on the right redraws as you type, so spacing, alignment and the exact point where page two starts are visible before you download anything. Sections can be dragged into a new order, moved with arrow buttons from the keyboard, or hidden without being deleted, which makes it easy to keep one master resume and trim a version for each application. When you are done, download a PDF whose text can be selected and parsed, a Word file you can keep editing, or plain text for application forms. There is no account to create: your resumes autosave in this browser only, and you can keep several side by side and duplicate them.",
      howTo: {
        name: "How to build a resume online",
        description: "Use the guided editor to build and download a resume.",
        steps: [
          { name: "Start blank or from an example", text: "Open My resumes and choose New blank, or pick an example under Templates." },
          { name: "Work through Content", text: "Fill in each section. Use the arrows or drag handles to reorder, and the eye button to hide a section." },
          { name: "Choose a look", text: "Pick a template, then fine-tune font, colour and spacing under Design." },
          { name: "Download", text: "Click Download PDF, or use More formats for Word and plain text." },
        ],
      },
      faqs: [
        { question: "Do I need to create an account?", answer: "No. The builder runs entirely in your browser and saves to its local storage. Nothing is sent to a server." },
        { question: "Can I keep more than one resume?", answer: "Yes. My resumes lists every resume saved in this browser. Duplicate one to make a tailored version for a specific job." },
        { question: "How do I move a section?", answer: "Drag it by the grip on the left of its title, or use the up and down arrows, which also work from the keyboard." },
        { question: "Is the PDF text selectable?", answer: "Yes. Text is real text with embedded fonts, so it can be copied, searched and read by applicant tracking systems. Links are clickable." },
        { question: "Can I work on my resume later?", answer: "It autosaves as you type and reopens next time in the same browser. To move it to another device, download the JSON file and open it there." },
        { question: "How is this different from the Resume Maker?", answer: "It is the same editor, opened on the Content panel for building and managing versions. To start from a template, an example or the ATS check, use the [Resume Maker](/resume-maker); everything you save is shared between the two pages." },
      ],
    },
  },
  {
    slug: "cv-maker",
    baseToolId: "resume-maker",
    label: "CV maker",
    toolProps: { panel: "templates" },
    definition: {
      name: "CV Maker",
      description: "Make a CV online with A4 templates, optional photo, personal details and academic CV layouts.",
      seoTitle: "CV Maker: Free Online CV With A4 Templates",
      seoDescription: "Free CV maker with A4 and Letter templates, optional photo, personal details, an academic CV layout and real-text PDF download. Runs privately in a browser.",
      seoH1: "Free CV Maker",
      keywords: ["cv maker", "cv maker online free", "make a cv", "cv template", "cv format", "academic cv template", "cv with photo", "cv maker free download"],
      introParagraph:
        "In the UK, India, Europe and much of the world a CV and a resume mean the same thing: a concise record of your experience for a job application. This CV maker covers the conventions that differ by country. Pages default to A4 with US Letter one click away. Templates such as Sidebar, Slate and Corporate (India) have a photo spot for markets where photos are expected, and a Personal Details section holds date of birth, nationality or notice period when an employer asks for them. Academic CV and Research layouts put years in the margin, number your publications and stretch comfortably to two or more pages for grants, teaching and service. Every template draws the same content, so you can switch between a two-column design for email and an ATS-safe single column for online portals without retyping. The CV is laid out and saved in your browser; download it as a PDF with selectable text or as a Word document.",
      howTo: {
        name: "How to make a CV",
        description: "Choose a CV layout, fill it in and download it.",
        steps: [
          { name: "Choose a CV template", text: "In Templates, filter by group: ATS-friendly, Two-column, Academic CV or Indian format." },
          { name: "Add your details", text: "Fill in Content. Add a photo or a Personal Details section only if the employer expects them." },
          { name: "Set the page", text: "Under Design choose A4 or US Letter, the font and how many pages you are aiming for." },
          { name: "Save the CV", text: "Click Download PDF, or save a Word copy from More formats." },
        ],
      },
      faqs: [
        { question: "What is the difference between a CV and a resume?", answer: "In most countries none: both are a summary of your experience. In the US and in academia a CV is a longer, complete record of research, teaching and publications. Use the Academic CV template for that." },
        { question: "Should I put a photo on my CV?", answer: "It depends on the country. Photos are common in India, the Gulf and parts of Europe, but are discouraged in the US, UK, Canada and Australia. The photo is optional and can be hidden in Design." },
        { question: "How long should a CV be?", answer: "Two pages is typical for experienced candidates and one for graduates. Academic CVs can be longer. Set the target in Design and use Fit to page." },
        { question: "Is A4 or Letter right for my CV?", answer: "Use A4 everywhere except the US and Canada, which use Letter. Switching keeps all your content and redraws the pages." },
        { question: "Where is my CV saved?", answer: "Only in this browser's local storage. Nothing is uploaded. Download the JSON copy if you want a backup." },
      ],
    },
  },
  {
    slug: "ats-resume-builder",
    baseToolId: "resume-maker",
    label: "ATS resume",
    toolProps: { template: "ats-clean", panel: "check" },
    definition: {
      name: "ATS Resume Builder",
      description: "Build an ATS-friendly resume with single-column templates, a resume check and job description keyword matching.",
      seoTitle: "ATS Resume Builder: Free ATS-Friendly Templates",
      seoDescription: "Build an ATS-friendly resume: single-column templates, real-text PDF, a resume check and keyword matching against a job description. Free and private.",
      seoH1: "ATS-Friendly Resume Builder",
      keywords: ["ats resume builder", "ats friendly resume", "ats resume template", "ats resume checker", "ats resume format", "resume keywords", "applicant tracking system resume"],
      introParagraph:
        "Applicant tracking systems turn your resume into fields: name, contact details, job titles, dates, skills. They struggle with text in images, layout tables, columns read in the wrong order and creative headings. The five ATS-friendly templates here avoid all of that: one column, standard section names, dates in a consistent format and every word drawn as real text. The exported PDF embeds its fonts with a Unicode map and is tested by extracting its text, so what a parser reads matches what you wrote. The Check panel scores your resume and lists fixes: missing email or phone, bullets that are too long, achievements without numbers, inconsistent or impossible dates, non-standard headings and a photo where it may hurt. Paste a job description and it shows which of its key terms you already mention, so you can add the ones you genuinely have. Everything runs in your browser.",
      howTo: {
        name: "How to make an ATS-friendly resume",
        description: "Use an ATS template and the built-in check.",
        steps: [
          { name: "Keep an ATS template", text: "This page starts with Clean. Templates marked ATS in the gallery are all safe to choose." },
          { name: "Fill in Content", text: "Use plain section names and include month and year for every job." },
          { name: "Run Check", text: "Fix each suggestion, then paste the job description under Match a job description and add the missing terms you really have." },
          { name: "Download the PDF", text: "Click Download PDF and upload that file to the job portal." },
        ],
      },
      faqs: [
        { question: "What makes a resume ATS-friendly?", answer: "One column, standard headings (Experience, Education, Skills), real text rather than images, consistent dates and common fonts. Avoid text boxes, tables used for layout and graphics carrying information." },
        { question: "Is a PDF or a Word file better for an ATS?", answer: "Modern systems read both. A text-based PDF keeps your layout; some older portals prefer .docx. This tool gives you both from the same content." },
        { question: "How accurate is the ATS score?", answer: "It is a checklist score, not a prediction from any specific vendor. It rewards the things all systems need: contact details, standard sections, dates and clear, quantified bullets." },
        { question: "Can AI find missing keywords?", answer: "Yes, optionally. With your own AI key, the AI button's Missing keywords action compares your resume with a job description and ranks the gaps. Without a key, the Check panel's keyword match runs on your device." },
        { question: "Do two-column resumes fail ATS checks?", answer: "Not always, but some parsers read across both columns and mix up lines. For online applications, a single-column ATS template is the safe choice." },
      ],
    },
  },
  {
    slug: "fresher-resume-maker",
    baseToolId: "resume-maker",
    label: "Fresher resume",
    toolProps: { example: "fresher" },
    definition: {
      name: "Fresher Resume Maker",
      description: "Make a fresher resume with education first, CGPA, projects and internships, starting from a complete B.Tech example.",
      seoTitle: "Fresher Resume Maker With Sample Format",
      seoDescription: "Make a resume as a fresher: education first with CGPA, projects, internships and achievements, starting from a full B.Tech example. Free, private, PDF ready.",
      seoH1: "Resume Maker for Freshers",
      keywords: ["fresher resume", "resume format for freshers", "fresher resume maker", "resume for freshers pdf", "b tech fresher resume", "student resume", "first job resume", "campus placement resume"],
      introParagraph:
        "A first resume has a different job from an experienced one: it has to prove potential with education, projects and evidence of initiative. This page opens a complete example for a final-year computer science student so you can see the structure campus recruiters expect and overwrite it with your own details. Education comes first, with CGPA or percentage for your degree, Class XII and Class X. A one-line objective says what role you want. Internships go under their own heading, each project names the tools used and the result, and positions of responsibility, hackathons and coding ratings fill the space experience would take. The Campus template is ATS-safe for placement portals; First Job and Placement offer a little more design. The resume check warns about long bullets, missing numbers and date slips, and Fit to page keeps it to one page. It all runs in your browser, with nothing uploaded.",
      howTo: {
        name: "How to make a resume as a fresher",
        description: "Adapt the fresher example into your own resume.",
        steps: [
          { name: "Replace the example", text: "Edit each section of the B.Tech example in Content with your own degree, scores, projects and internships." },
          { name: "Quantify your projects", text: "Add users, accuracy, time saved or ranks to each project and internship bullet." },
          { name: "Keep it to one page", text: "Leave the target at one page and use Fit to page in Design if needed." },
          { name: "Download", text: "Click Download PDF for placement portals and email applications." },
        ],
      },
      faqs: [
        { question: "What should a fresher put on a resume?", answer: "Education with scores, internships, academic and personal projects, technical skills, certifications, achievements such as hackathons or ranks, and positions of responsibility. Keep it to one page." },
        { question: "Should freshers write an objective or a summary?", answer: "A short objective of one or two lines naming the role you want and your strongest skills works well. Avoid generic lines about a challenging environment." },
        { question: "Should I include Class X and XII marks?", answer: "Many Indian campus recruiters ask for them, so include them under Education. For jobs abroad, your degree alone is usually enough." },
        { question: "How do I write projects with no experience?", answer: "Name the project, the tools, your role and a measurable result: users, accuracy, speed or a competition placing. Link to the code or demo if you can." },
      ],
    },
  },
  {
    slug: "resume-templates",
    baseToolId: "resume-maker",
    label: "Resume templates",
    toolProps: { panel: "templates" },
    definition: {
      name: "Resume Templates",
      description: "24 free resume templates in eight styles, each editable online and downloadable as PDF or Word.",
      seoTitle: "Free Resume Templates: 24 Editable Designs",
      seoDescription: "Browse 24 free resume templates: ATS-friendly, modern, two-column, creative, executive, academic, fresher and Indian formats. Edit online and download a PDF.",
      seoH1: "Free Resume Templates",
      keywords: ["resume templates", "free resume templates", "resume template download", "modern resume template", "simple resume template", "two column resume template", "creative resume template"],
      introParagraph:
        "These resume templates are not static files to download and fight with. Each one is a layout that the editor fills with your own content, so the gallery thumbnails show your resume, not a stranger's, and switching templates never loses a word. There are 24 original designs in eight groups. ATS-friendly layouts keep to one column for online portals. Modern designs add a colour stripe, a header band or a dated timeline. Two-column templates put skills and languages in a sidebar or rail, with optional photo. Creative ones use a monogram, skill tags or a bold display name; Executive layouts use Garamond and Baskerville; Academic CV templates handle publications; Fresher and Indian formats lead with education, scores, personal details and a declaration. Choosing a template applies its font and colour, which you can change in Design. Download the finished resume as a PDF with real text or as a Word file.",
      howTo: {
        name: "How to use a resume template",
        description: "Pick a design and fill it with your details.",
        steps: [
          { name: "Browse the gallery", text: "Filter by group or search by style, such as photo, timeline or serif." },
          { name: "Select a template", text: "Click a thumbnail. Your content moves into it instantly." },
          { name: "Fill in Content", text: "Replace the sample text with your own details, or start blank from My resumes." },
          { name: "Download", text: "Click Download PDF, or choose Word under More formats." },
        ],
      },
      faqs: [
        { question: "Are these resume templates free?", answer: "Yes. All 24 templates, every export and the resume check are free, with no watermark and no account." },
        { question: "Which template should I choose?", answer: "For online applications choose one marked ATS. For emailing a hiring manager or printing, a modern or two-column design is fine. Executive suits senior roles and Academic CV suits research posts." },
        { question: "Can I change the colours and fonts?", answer: "Yes. In Design pick any of 12 accent colours or your own, one of 20 fonts, a heading font, spacing and page size." },
        { question: "Will switching templates lose my content?", answer: "No. Content and design are separate, so every template draws the same sections. Undo reverts a template change." },
        { question: "Can I download the template as a Word file?", answer: "Yes, under More formats. The Word version is a clean single-column document that stays easy to edit." },
      ],
    },
  },
  {
    slug: "software-engineer-resume",
    baseToolId: "resume-maker",
    label: "Software engineer",
    toolProps: { example: "software-engineer" },
    definition: {
      name: "Software Engineer Resume",
      description: "A complete software engineer resume example you can edit online, with quantified bullets and an ATS-friendly layout.",
      seoTitle: "Software Engineer Resume Example & Builder",
      seoDescription: "Edit a complete software engineer resume example: quantified bullets, grouped tech skills, projects and an ATS-safe layout. Download it as a PDF, free.",
      seoH1: "Software Engineer Resume Example",
      keywords: ["software engineer resume", "software engineer resume example", "software developer resume", "backend developer resume", "senior software engineer resume", "it resume format", "developer resume template"],
      introParagraph:
        "This page opens a full resume for a fictional senior backend engineer in Bengaluru with six years at product companies, written the way engineering managers like to read: what you built, at what scale and what changed because of it. Each bullet pairs an action with a measured result, such as latency cut from 820 ms to 190 ms, failed orders down 37% or deploys up from weekly to 25 a week, and the skills section is grouped into languages, systems, cloud and practices so a recruiter can match the job's stack at a glance. An open-source project with a GitHub link shows work beyond the day job. The Sharp template is ATS-safe, with real text a parser can read and clickable links in the PDF. Replace the details with yours, use Check to catch long or number-free bullets, or switch to a two-column template for email. Everything stays in your browser.",
      howTo: {
        name: "How to write a software engineer resume",
        description: "Adapt the example to your own experience.",
        steps: [
          { name: "Swap in your roles", text: "Edit each job in Content: title, company, dates and three or four results with numbers." },
          { name: "Match the stack", text: "Group your skills and mirror the job description's tools you genuinely use." },
          { name: "Show your code", text: "Add a GitHub link and one or two projects with what they do and who uses them." },
          { name: "Download", text: "Click Download PDF, or Word under More formats for referrals and recruiters." },
        ],
      },
      faqs: [
        { question: "How long should a software engineer resume be?", answer: "One page up to about eight years of experience, two pages beyond that. Cut older roles to one or two bullets rather than shrinking the text." },
        { question: "What numbers should a developer include?", answer: "Latency, throughput, uptime, cost saved, users or requests served, deploy frequency, test coverage and team size. Approximate but honest figures are better than none." },
        { question: "Should I list every technology I know?", answer: "No. List what you can discuss in an interview and what the job asks for, grouped by type. A long list dilutes the strong ones." },
        { question: "Can AI tailor this resume to a job?", answer: "Optionally, with your own AI key: Tailor to a job suggests bullet edits, a summary and skills for a pasted job description, and you apply each one you agree with." },
      ],
    },
  },
  {
    slug: "data-analyst-resume",
    baseToolId: "resume-maker",
    label: "Data analyst",
    toolProps: { example: "data-analyst" },
    definition: {
      name: "Data Analyst Resume",
      description: "An editable data analyst resume example with SQL, Python and BI skills, measurable impact and a clean two-column layout.",
      seoTitle: "Data Analyst Resume Example: Edit Online Free",
      seoDescription: "Start from a complete data analyst resume example: SQL, Python and Power BI skills, business impact in numbers and certifications. Edit it and download a PDF.",
      seoH1: "Data Analyst Resume Example",
      keywords: ["data analyst resume", "data analyst resume example", "data analyst resume for freshers", "business analyst resume", "power bi resume", "sql resume", "analytics resume template"],
      introParagraph:
        "Hiring managers for analyst roles look for two things on a resume: the tools you use and the decisions your analysis changed. This example, for a fictional analyst in Hyderabad with four years in retail and fintech, shows both. Bullets tie dashboards, A/B tests and SQL models to outcomes: stock-outs cut by 22%, an estimated ₹3.8 crore in margin from pricing tests, 11 hours a week saved by automation. The skills rail separates analysis methods, BI tools and the data stack, and the Microsoft and Google certifications sit where they are easy to find. The Right Rail template keeps experience wide on the left and credentials on the right, and an ATS template is one click away for portal uploads. Edit the example in place, paste a job description into Check to compare keywords, and download a real-text PDF. Your data stays in this browser.",
      howTo: {
        name: "How to write a data analyst resume",
        description: "Turn the example into your own resume.",
        steps: [
          { name: "Replace the example", text: "Edit the jobs, projects and education in Content with your own." },
          { name: "Lead with impact", text: "Start each bullet with what you built or found, then the decision or number it changed." },
          { name: "Compare with a job", text: "In Check, paste a job description to see which tools and terms you haven't mentioned." },
          { name: "Download", text: "Use Download PDF, or switch to an ATS template first for online portals." },
        ],
      },
      faqs: [
        { question: "What skills should a data analyst resume include?", answer: "SQL, a spreadsheet tool, a BI tool such as Power BI or Tableau, and Python or R, plus statistics and experimentation if you use them. Group them so they scan quickly." },
        { question: "How do I show impact as a data analyst?", answer: "Connect your work to a business result: revenue, cost, time saved, error rates or adoption. If you can't share exact figures, give honest ranges or percentages." },
        { question: "Should I add a portfolio link?", answer: "Yes, if it shows real analysis. Link a GitHub repository, a dashboard or a short write-up in the projects section." },
        { question: "Can a fresher use this example?", answer: "Yes. Move Education to the top, replace jobs with internships and projects, and keep the same impact-first bullet style." },
      ],
    },
  },
  {
    slug: "product-manager-resume",
    baseToolId: "resume-maker",
    label: "Product manager",
    toolProps: { example: "product-manager" },
    definition: {
      name: "Product Manager Resume",
      description: "A senior product manager resume example focused on outcomes, ready to edit and download as PDF.",
      seoTitle: "Product Manager Resume Example & Template",
      seoDescription: "Edit a senior product manager resume example built on outcomes: activation, retention and revenue results, discovery skills and a clean layout. Free PDF.",
      seoH1: "Product Manager Resume Example",
      keywords: ["product manager resume", "product manager resume example", "senior product manager resume", "associate product manager resume", "pm resume template", "product owner resume"],
      introParagraph:
        "Product manager resumes often read like job descriptions: owned the roadmap, worked with engineering, ran ceremonies. The strongest ones describe outcomes instead. This example, for a fictional senior PM in London with eight years in B2B SaaS, shows the difference: activation lifted from 31% to 46%, net revenue retention from 104% to 117% after a pricing change, an integrations marketplace that now influences 28% of enterprise deals. Earlier roles are shorter, as recruiters expect, and the progression from business analyst to senior PM is easy to follow. The Minimal template puts section names in a quiet left column with generous margins, which suits a resume with a lot of results to read. Replace the details with yours, check for missing numbers and long bullets, and download a PDF with selectable text and a clickable LinkedIn link. Your resume is stored only in this browser.",
      howTo: {
        name: "How to write a product manager resume",
        description: "Adapt the example to your product work.",
        steps: [
          { name: "Edit each role", text: "In Content, replace the jobs with yours and keep three or four outcomes for the latest role." },
          { name: "Show metrics", text: "Name the metric, the before and after, and what you did to move it." },
          { name: "Trim older roles", text: "Give early roles one or two bullets; hide anything that doesn't help this application." },
          { name: "Download", text: "Click Download PDF, or pick an ATS template first for portals." },
        ],
      },
      faqs: [
        { question: "What should a product manager put on a resume?", answer: "Products and problems you owned, outcomes with metrics, how you worked (discovery, experimentation, prioritisation) and the size of the team you led. Tools are secondary." },
        { question: "How do I show impact without exact numbers?", answer: "Use honest ranges or relative change, such as roughly doubled activation, or name the business result, like a top-three feature by usage within six months." },
        { question: "Should a PM resume include a summary?", answer: "A short one helps: your product area, years of experience and one or two signature results. Keep it under four lines." },
        { question: "Is one page enough for a senior PM?", answer: "Two pages is acceptable after about eight years. Keep the first page strongest, since many readers stop there." },
      ],
    },
  },
];
