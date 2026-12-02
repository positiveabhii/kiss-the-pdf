import type { BlogPost } from "./types";

export const everydayPosts: BlogPost[] = [
  // ------------------------------------------------------------------
  // 1. CGPA to percentage
  // ------------------------------------------------------------------
  {
    slug: "how-to-convert-cgpa-to-percentage",
    category: "How-To",
    title: "How to Convert CGPA to Percentage (CBSE and University Formulas)",
    seoTitle: "How to Convert CGPA to Percentage (CBSE & Universities)",
    description:
      "Convert CGPA to percentage the right way: the CBSE × 9.5 rule, the × 10 and (CGPA − 0.75) × 10 university rules, worked examples and when to use each one.",
    summary:
      "For CBSE's old Class 10 CGPA grading, multiply your CGPA by 9.5: 8.4 × 9.5 = 79.8%. Universities do not share that rule. Many use CGPA × 10, some (such as VTU) use (CGPA − 0.75) × 10, and others publish their own table. The only correct conversion is the one printed on your mark sheet or in your university's ordinance.",
    coverLine: "CBSE × 9.5, university rules and when to use which",
    tags: ["students", "india", "calculators", "free-tools"],
    keywords: [
      "cgpa to percentage",
      "how to convert cgpa to percentage",
      "cgpa to percentage cbse",
      "cgpa to percentage formula",
      "sgpa to percentage",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "The quick answer: CGPA × 9.5 for CBSE",
        blocks: [
          {
            type: "p",
            text: "If your CGPA comes from CBSE Class 10 under the old continuous and comprehensive evaluation (CCE) system, which CBSE used for roughly 2010 to 2017, the indicative percentage is **CGPA × 9.5**. CBSE published this rule with its results and explained it simply: students in the top grade band (91 to 100 marks) averaged about 95, so a perfect 10 maps to 95%, not 100%.",
          },
          {
            type: "list",
            items: [
              "CGPA 8.4 → 8.4 × 9.5 = **79.8%**",
              "CGPA 9.0 → 9.0 × 9.5 = **85.5%**",
              "CGPA 7.2 → 7.2 × 9.5 = **68.4%**",
              "CGPA 10 → 10 × 9.5 = **95%**",
            ],
          },
          {
            type: "p",
            text: "CBSE described the figure as indicative. It is an estimate of your average marks, not a recalculation of your actual papers, so a form that asks for a percentage is really asking for this equivalent.",
          },
        ],
      },
      {
        heading: "CGPA to percentage for university and college grades",
        blocks: [
          {
            type: "p",
            text: "Colleges and universities set their own rules, and the same CGPA can give quite different percentages depending on which one applies. The most common approaches in India are:",
          },
          {
            type: "list",
            items: [
              "**CGPA × 10**, the simplest rule, used by many universities that follow a 10-point scale.",
              "**(CGPA − 0.75) × 10**, used by VTU and some other universities. It subtracts a fixed amount before scaling, so it gives a lower figure.",
              "**A published conversion table or a piecewise formula** that uses different multipliers for different CGPA bands.",
              "**No conversion at all.** Some institutions say the CGPA is the only official figure and decline to give a percentage.",
            ],
          },
          {
            type: "table",
            caption: "The same CGPA under three common rules",
            headers: ["CGPA", "× 9.5 (CBSE)", "× 10", "(CGPA − 0.75) × 10"],
            rows: [
              ["6.0", "57%", "60%", "52.5%"],
              ["7.0", "66.5%", "70%", "62.5%"],
              ["7.5", "71.25%", "75%", "67.5%"],
              ["8.0", "76%", "80%", "72.5%"],
              ["8.5", "80.75%", "85%", "77.5%"],
              ["9.0", "85.5%", "90%", "82.5%"],
              ["10.0", "95%", "100%", "92.5%"],
            ],
          },
          {
            type: "tip",
            text: "Look at the back of your grade card or the examination ordinance before you fill in an application. If a formula is printed there, that is the number recruiters and admission offices will check against.",
          },
        ],
      },
      {
        heading: "How to convert CGPA to percentage step by step",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Find your CGPA",
                text: "Use the final cumulative figure on your latest mark sheet, not a single semester's SGPA, unless the form asks for one semester.",
              },
              {
                title: "Find the rule",
                text: "Check the grade card, the university website or the ordinance for a conversion formula. For CBSE Class 10 under CCE, it is × 9.5.",
              },
              {
                title: "Apply it",
                text: "Open the [CGPA to Percentage Calculator](/cgpa-to-percentage-calculator), type your CGPA and pick the rule: CBSE × 9.5, × 10, (CGPA − 0.75) × 10, or a custom multiplier from your grade card.",
              },
              {
                title: "Note the rule you used",
                text: "The result shows the working and the same CGPA under the other rules. If a form has a remarks box, mention the formula, for example \"8.4 CGPA, 79.8% as per CBSE × 9.5\".",
              },
            ],
          },
          {
            type: "p",
            text: "Everything runs in your browser, so your marks are never sent anywhere. If you still need the CGPA itself, work it out from your subject grades and credits with the [GPA Calculator](/gpa-calculator); our guide on [how to calculate GPA](/blog/how-to-calculate-gpa) walks through the maths.",
          },
        ],
      },
      {
        heading: "How to convert percentage back to CGPA",
        blocks: [
          {
            type: "p",
            text: "Some forms ask the other way round. Divide by the same multiplier: under the CBSE rule, 76% ÷ 9.5 = 8.0 CGPA, and 85.5% ÷ 9.5 = 9.0. Under (CGPA − 0.75) × 10, reverse it as percentage ÷ 10 + 0.75, so 72.5% becomes 8.0. The [Percentage to CGPA Calculator](/percentage-to-cgpa-calculator) does this for each rule.",
          },
          {
            type: "p",
            text: "Converting a percentage you earned under a marks system into a CGPA is only an estimate. Grade points are bands, so two students with 81% and 89% might both have received the same grade in a subject.",
          },
        ],
      },
      {
        heading: "What to write on job, exam and admission forms",
        blocks: [
          {
            type: "p",
            text: "Recruiters, government exam portals and admission forms vary in what they want, so read the instructions before converting anything:",
          },
          {
            type: "list",
            items: [
              "**The form gives a formula.** Use it, even if it differs from your university's. Many recruitment notices say how CGPA should be converted for eligibility, and that rule decides whether you meet a cut-off such as 60%.",
              "**The form asks for CGPA and scale.** Enter the CGPA as printed, for example 8.4 out of 10, and do not convert it at all.",
              "**The form asks only for a percentage.** Use your university's official conversion. If it has none, many applicants use × 10 or the rule their university's certificate cites, and attach or keep the grade card handy in case anyone asks how the figure was reached.",
              "**Applying abroad.** Universities outside India usually ask for your transcript and may request a credential evaluation. Send the CGPA and the grading scale rather than a self-made percentage or a converted 4.0 GPA.",
            ],
          },
          {
            type: "p",
            text: "Some universities issue a separate conversion certificate on request. If a big application depends on the figure, it is worth asking your exam section for one.",
          },
        ],
      },
      {
        heading: "Common mistakes when converting CGPA",
        blocks: [
          {
            type: "list",
            items: [
              "**Using × 9.5 for a university CGPA.** The 9.5 factor is CBSE's rule for its own Class 10 grading. It has no special standing for a B.Tech or B.Com CGPA.",
              "**Averaging SGPAs instead of using CGPA.** A simple average of semester SGPAs ignores that semesters can carry different credits. Use the CGPA printed on the mark sheet, or a credit-weighted average.",
              "**Converting to a US 4.0 GPA with a straight formula.** There is no official linear conversion from a 10-point CGPA to a 4.0 GPA. Universities abroad usually ask for your transcript or a credential evaluation instead.",
              "**Rounding too early.** Keep two decimals until the end. 8.45 × 9.5 = 80.275%, which rounds to 80.28%, while rounding the CGPA to 8.5 first gives 80.75%.",
            ],
          },
          {
            type: "p",
            text: "For general percentage questions, such as marks out of a total or the change between two scores, see [how to calculate percentage](/blog/how-to-calculate-percentage) or use the [Percentage Calculator](/percentage-calculator).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the formula to convert CGPA to percentage for CBSE?",
        answer:
          "Multiply the CGPA by 9.5. A CGPA of 8.6 equals 8.6 × 9.5 = 81.7%. CBSE gave this as an indicative equivalent for its Class 10 CGPA grading, based on the average marks of students in the top grade band.",
      },
      {
        question: "Is 9.5 the right multiplier for my university CGPA?",
        answer:
          "Usually not. Universities set their own rules: many use CGPA × 10, some use (CGPA − 0.75) × 10, and some publish a table. Check your grade card or your university's examination ordinance for the official method.",
      },
      {
        question: "What is 8 CGPA in percentage?",
        answer:
          "Under the CBSE rule, 8 CGPA is 8 × 9.5 = 76%. Under a × 10 rule it is 80%, and under (CGPA − 0.75) × 10 it is 72.5%. Use the rule your board or university prescribes.",
      },
      {
        question: "How do I convert SGPA to percentage?",
        answer:
          "Apply the same rule your university uses for CGPA to the SGPA of that semester. Most forms want the CGPA rather than a single semester's SGPA, so check which one is asked for.",
      },
    ],
    relatedTools: ["cgpa-to-percentage-calculator", "gpa-calculator", "percentage-calculator", "grade-calculator"],
    relatedPosts: ["how-to-calculate-gpa", "how-to-calculate-percentage", "free-tools-for-students"],
  },

  // ------------------------------------------------------------------
  // 2. Free tools for students
  // ------------------------------------------------------------------
  {
    slug: "free-tools-for-students",
    category: "Tools & Privacy",
    title: "Free Tools for Students: 20 Browser Tools for Assignments, Grades and Focus",
    seoTitle: "Free Tools for Students: Grades, PDFs, Focus",
    description:
      "Free browser tools for students: GPA and CGPA calculators, word counter, PDF merge and compress, JPG to PDF, timers and more. No sign-up and nothing uploaded.",
    summary:
      "The free tools most students actually use are a GPA or CGPA calculator, a word counter, PDF tools to merge, compress and convert photos into a PDF for submission, a phone scanner, a scientific calculator, a unit converter and a Pomodoro timer. All of these run free in the browser on KissThePDF, with no account and no file uploads.",
    coverLine: "Grades, assignments, PDFs and focus, all free",
    tags: ["students", "free-tools", "privacy", "productivity", "calculators"],
    keywords: [
      "free tools for students",
      "free online tools for students",
      "best free study tools",
      "student tools online",
      "free apps for college students",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "Why browser tools suit students",
        blocks: [
          {
            type: "p",
            text: "Most student tasks are small and urgent: check a word count at midnight, squeeze a PDF under a portal's upload limit, turn phone photos of handwritten work into one file. Installing an app or creating yet another account for each job is overkill. Every tool below opens in a browser on a laptop, a Chromebook or a phone, is free with no sign-up, and processes files and text on your own device. Nothing you type or upload is sent to a server, which matters for transcripts, ID scans and unpublished coursework.",
          },
        ],
      },
      {
        heading: "Grade and GPA calculators",
        blocks: [
          {
            type: "list",
            items: [
              "[GPA Calculator](/gpa-calculator): credit-weighted GPA or SGPA for a term on a 4.0 scale or India's 10-point UGC scale, plus your new cumulative figure. See [how to calculate GPA](/blog/how-to-calculate-gpa).",
              "[CGPA to Percentage Calculator](/cgpa-to-percentage-calculator): the CBSE × 9.5 rule, × 10, (CGPA − 0.75) × 10 or your university's own multiplier. Background in [how to convert CGPA to percentage](/blog/how-to-convert-cgpa-to-percentage).",
              "[Grade Calculator](/grade-calculator): the score you need on the final exam to reach a target grade, and test points as a percentage and letter.",
              "[Weighted Average Calculator](/weighted-average-calculator): combine assignment, quiz and exam scores by their weights.",
              "[Percentage Calculator](/percentage-calculator): marks out of a total, percentage change and reverse percentages.",
            ],
          },
        ],
      },
      {
        heading: "Writing and assignment tools",
        blocks: [
          {
            type: "list",
            items: [
              "[Word Counter](/word-counter): words, characters, sentences, paragraphs and reading time, with a selection count for a single section. Handy with our [1,000 words to pages](/blog/how-many-pages-is-1000-words) guide.",
              "[Character Counter](/character-counter): characters with and without spaces, for application forms and abstracts with strict limits.",
              "[Summarize PDF](/summarize-pdf) and [Chat with PDF](/chat-with-pdf): a brief, detailed or executive summary of a reading, or questions answered with page citations. Both use your own AI provider key, so check your course's rules on AI use before relying on them.",
              "[OCR PDF](/ocr-pdf): make a scanned handout searchable so you can find and copy quotes.",
            ],
          },
        ],
      },
      {
        heading: "PDF tools for submitting work",
        blocks: [
          {
            type: "p",
            text: "Online portals often want a single PDF under a size limit. These cover nearly every case:",
          },
          {
            type: "list",
            items: [
              "[JPG to PDF](/jpg-to-pdf): turn photos of handwritten answers or diagrams into one PDF, in the order you choose.",
              "[Merge PDF](/merge-pdf): join a cover page, the main answer and appendices into a single file.",
              "[Compress PDF](/compress-pdf): shrink a file for upload limits, with presets such as [compress PDF to 200 KB](/compress-pdf-to-200kb).",
              "[Page Numbers](/page-numbers): number the pages before you submit.",
              "[PDF to Word](/pdf-to-word): get editable text back out of a PDF.",
            ],
          },
          {
            type: "tip",
            text: "No scanner? Our guide on [how to scan documents to PDF with your phone](/blog/how-to-scan-documents-to-pdf-with-your-phone) covers the built-in scanners on iPhone and Android, which straighten and clean up pages better than plain photos.",
          },
        ],
      },
      {
        heading: "Maths and science helpers",
        blocks: [
          {
            type: "list",
            items: [
              "[Scientific Calculator](/scientific-calculator): trig in degrees or radians, logs, powers, factorials, memory and keyboard input.",
              "[Unit Converter](/unit-converter): length, mass, temperature, area, volume, speed, data and more with exact factors.",
              "[Fraction Calculator](/fraction-calculator) and [Quadratic Equation Solver](/quadratic-equation-solver) for checking homework working.",
              "[Statistics Calculator](/statistics-calculator) and [Average Calculator](/average-calculator): mean, median, mode, range and standard deviation for lab data.",
            ],
          },
          {
            type: "p",
            text: "These are for checking answers. Exams usually require a physical calculator, and teachers want the working, not just the result.",
          },
        ],
      },
      {
        heading: "Focus, timers and planning",
        blocks: [
          {
            type: "list",
            items: [
              "[Pomodoro Timer](/pomodoro-timer): 25-minute focus blocks and short breaks with a long break after four, all adjustable. Read [the Pomodoro Technique explained](/blog/pomodoro-technique-explained) for how to use it well.",
              "[White Noise Generator](/white-noise-generator): white, pink or brown noise to mask a noisy hostel or library.",
              "[Countdown to Date](/countdown-to-date): a live countdown to an exam or submission deadline.",
              "[Working Days Calculator](/working-days-calculator) and [Date Difference Calculator](/date-difference-calculator): how many days you really have before a deadline.",
              "[Time Zone Converter](/time-zone-converter): for group projects or interviews with people in other countries.",
            ],
          },
        ],
      },
      {
        heading: "A typical assignment, start to finish",
        blocks: [
          {
            type: "p",
            text: "Here is how the tools fit together for a common job: a handwritten maths assignment plus a typed reflection, submitted as one PDF on a portal with a 2 MB limit.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Check the written part",
                text: "Paste the reflection into the [Word Counter](/word-counter) to confirm it is inside the word limit, and select a single section if only part of it counts.",
              },
              {
                title: "Capture the handwritten pages",
                text: "Scan them with your phone's built-in document scanner, or take straight, well-lit photos and turn them into a PDF with [JPG to PDF](/jpg-to-pdf).",
              },
              {
                title: "Combine everything",
                text: "Export the typed part as a PDF from Word or Google Docs, then use [Merge PDF](/merge-pdf) to put the cover page, the reflection and the scanned pages in order.",
              },
              {
                title: "Fit the upload limit",
                text: "If the file is over 2 MB, run it through [Compress PDF](/compress-pdf) and check that the handwriting is still readable before you submit.",
              },
            ],
          },
          {
            type: "p",
            text: "None of these steps sends the files anywhere, so the same routine is safe for documents such as fee receipts, ID cards and mark sheets that scholarship and admission forms ask for.",
          },
        ],
      },
      {
        heading: "What these tools don't do",
        blocks: [
          {
            type: "p",
            text: "To be clear about the limits: there is no flashcard or spaced-repetition app here (Anki is the long-standing free choice for that), no reference manager (Zotero is free and excellent), and no shared note-taking. For group editing, Google Docs or Microsoft 365 through your institution are better. KissThePDF is for the quick, private, one-off jobs around them. The full list of about 370 tools is on the [tools page](/tools).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Are these student tools really free?",
        answer:
          "Yes. The calculators, timers, counters and PDF tools on KissThePDF are free with no account, no watermark and no trial limit. The AI tools are also free to use but need your own API key from an AI provider, which that provider may charge for.",
      },
      {
        question: "Are my files uploaded when I merge or compress a PDF?",
        answer:
          "No. KissThePDF processes PDFs and images in your browser on your own device. The file is not sent to a server, so transcripts, ID scans and coursework stay private.",
      },
      {
        question: "Do these tools work on a phone or Chromebook?",
        answer:
          "Yes. They run in any modern browser, including Chrome on Chromebooks and Android and Safari on iPhone. Large PDF jobs are faster on a laptop because they use your device's memory and processor.",
      },
    ],
    relatedTools: ["gpa-calculator", "word-counter", "compress-pdf", "jpg-to-pdf", "pomodoro-timer", "scientific-calculator"],
    relatedPosts: ["how-to-calculate-gpa", "pomodoro-technique-explained", "how-to-scan-documents-to-pdf-with-your-phone"],
  },

  // ------------------------------------------------------------------
  // 3. How many pages is 1000 words
  // ------------------------------------------------------------------
  {
    slug: "how-many-pages-is-1000-words",
    category: "Explainers",
    title: "How Many Pages Is 1,000 Words? Single and Double Spaced",
    seoTitle: "How Many Pages Is 1,000 Words? (Single vs Double)",
    description:
      "1,000 words is about 2 pages single-spaced or 4 pages double-spaced in 12 pt Times New Roman. See a words-to-pages table and what changes the page count.",
    summary:
      "1,000 words is about 2 pages single-spaced or 4 pages double-spaced, assuming a 12 pt font such as Times New Roman, 1-inch margins and plain paragraphs. That works out to roughly 500 words per single-spaced page and 250 per double-spaced page. A larger font such as Arial, wide margins, headings or short dialogue lines all push the count up.",
    coverLine: "Words to pages, single and double spaced",
    tags: ["students", "productivity", "free-tools"],
    keywords: [
      "how many pages is 1000 words",
      "1000 words is how many pages",
      "words to pages",
      "how many words per page",
      "1000 words double spaced",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "1,000 words in pages: the short answer",
        blocks: [
          {
            type: "p",
            text: "On A4 or US Letter paper with 1-inch (2.54 cm) margins and 12 pt Times New Roman, a page of ordinary prose holds about **500 words single-spaced** and about **250 words double-spaced**. So 1,000 words is roughly **2 pages single-spaced** or **4 pages double-spaced**. A4 is slightly taller and narrower than Letter, but the difference in words per page is small.",
          },
          {
            type: "p",
            text: "Treat these as typical estimates, not rules. The real count depends on the font, the size, the margins, the line spacing and how often you start a new paragraph.",
          },
        ],
      },
      {
        heading: "Words to pages table",
        blocks: [
          {
            type: "table",
            caption: "Typical page counts, 12 pt Times New Roman, 1-inch margins",
            headers: ["Words", "Single-spaced", "Double-spaced"],
            rows: [
              ["250", "½ page", "1 page"],
              ["500", "1 page", "2 pages"],
              ["750", "1½ pages", "3 pages"],
              ["1,000", "2 pages", "4 pages"],
              ["1,500", "3 pages", "6 pages"],
              ["2,000", "4 pages", "8 pages"],
              ["2,500", "5 pages", "10 pages"],
              ["3,000", "6 pages", "12 pages"],
              ["5,000", "10 pages", "20 pages"],
              ["10,000", "20 pages", "40 pages"],
            ],
          },
          {
            type: "p",
            text: "1.5 line spacing, common in Indian universities and many offices, sits in between: about 330 to 350 words per page, so 1,000 words fills roughly 3 pages.",
          },
        ],
      },
      {
        heading: "What changes the number of pages",
        blocks: [
          {
            type: "list",
            items: [
              "**Font.** Fonts set at the same point size are not the same width. Arial and Verdana at 12 pt take noticeably more room than Times New Roman, so the same essay runs longer. Courier, a monospaced font, is wider still.",
              "**Font size.** Moving from 12 pt to 11 pt fits more on a page; 14 pt fits much less.",
              "**Margins.** Wider margins mean shorter lines. A 1.25-inch left and right margin noticeably reduces words per page.",
              "**Paragraphs and dialogue.** Each new paragraph leaves part of a line empty. Fiction with lots of short dialogue lines uses more pages than an essay.",
              "**Headings, lists, tables and images.** They take space without adding many words.",
              "**Title page and references.** Many assignments do not count these toward the word limit, but they add pages.",
            ],
          },
          {
            type: "tip",
            text: "If a teacher gives both a page and a word limit, the word limit is the one to trust. Page counts are easy to stretch with formatting, which is exactly why word limits exist.",
          },
        ],
      },
      {
        heading: "How long are common assignments in pages?",
        blocks: [
          {
            type: "table",
            caption: "Typical lengths, 12 pt Times New Roman, 1-inch margins",
            headers: ["Piece of writing", "Typical words", "Double-spaced pages"],
            rows: [
              ["Short reflection or response paper", "500", "About 2"],
              ["College application essay", "500–650", "About 2–3"],
              ["Standard school or college essay", "1,000–1,500", "About 4–6"],
              ["Term paper", "2,500–5,000", "About 10–20"],
              ["Undergraduate dissertation", "8,000–12,000", "About 32–48"],
            ],
          },
          {
            type: "p",
            text: "These are common ranges, not rules; your syllabus or the application's instructions always win. Many application portals set a limit in words or characters and ignore pages entirely, because what you type into a web form has no page layout at all.",
          },
        ],
      },
      {
        heading: "How long does it take to write, read or say 1,000 words?",
        blocks: [
          {
            type: "p",
            text: "At an average adult silent reading speed of about 238 words per minute, 1,000 words takes around 4 minutes to read. Spoken aloud at a comfortable 130 to 150 words per minute, it takes about 7 minutes, which is useful if you are writing a speech or a presentation script. Writing time varies far more: a rough first draft of 1,000 words might take an hour, while a researched essay with references can take several. Breaking the writing into timed blocks with a [Pomodoro Timer](/pomodoro-timer) makes long assignments easier to start; see [the Pomodoro Technique explained](/blog/pomodoro-technique-explained).",
          },
          {
            type: "p",
            text: "Handwritten pages hold far fewer words, often 200 to 300 on ruled A4 depending on handwriting size, so a 1,000-word handwritten answer usually fills 4 or 5 sides.",
          },
        ],
      },
      {
        heading: "How to check your own word and page count",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Count the words",
                text: "Paste your text into the [Word Counter](/word-counter). It counts words the way Microsoft Word and Google Docs do, with hyphenated words and contractions counted once, and shows reading and speaking time.",
              },
              {
                title: "Count a section only",
                text: "Select part of the text to count just that selection, which is useful when a limit applies to the body but not the abstract or references.",
              },
              {
                title: "Check character limits",
                text: "For application forms and abstracts measured in characters, use the [Character Counter](/character-counter), which shows counts with and without spaces.",
              },
              {
                title: "Check the real page count",
                text: "Set the required font, size, spacing and margins in your word processor and look at the page count it reports. That is the only page count that matches what you submit.",
              },
            ],
          },
          {
            type: "p",
            text: "The counter runs in your browser and never uploads your draft, which matters for unpublished coursework. It keeps a local copy only in your browser so a refresh does not lose your text. If you need to submit the finished essay as a PDF, our roundup of [free tools for students](/blog/free-tools-for-students) covers merging, compressing and converting.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How many pages is 1,000 words double-spaced?",
        answer:
          "About 4 pages in 12 pt Times New Roman with 1-inch margins, at roughly 250 words per double-spaced page. A wider font such as Arial or extra headings can push it to 5 pages.",
      },
      {
        question: "How many words are on one page?",
        answer:
          "Roughly 500 words on a single-spaced page and 250 on a double-spaced page, using 12 pt Times New Roman and 1-inch margins. Different fonts, sizes, margins and paragraph lengths change this noticeably.",
      },
      {
        question: "How many paragraphs is 1,000 words?",
        answer:
          "Usually 5 to 10 paragraphs. Academic paragraphs often run 100 to 200 words, so a 1,000-word essay might have an introduction, three to six body paragraphs and a conclusion.",
      },
      {
        question: "How long does it take to read 1,000 words?",
        answer:
          "About 4 minutes silently at an average reading speed of around 238 words per minute, and about 7 minutes aloud at a comfortable speaking pace of 130 to 150 words per minute.",
      },
      {
        question: "How many pages is 1,000 words in Arial 12 pt?",
        answer:
          "Usually a little more than in Times New Roman, because Arial's letters are wider: often around 2.5 pages single-spaced and about 4.5 to 5 pages double-spaced with 1-inch margins. Check the page count in your word processor for the exact figure.",
      },
    ],
    relatedTools: ["word-counter", "pdf-to-txt", "summarize-pdf", "pomodoro-timer"],
    relatedPosts: ["free-tools-for-students", "pomodoro-technique-explained"],
  },

  // ------------------------------------------------------------------
  // 4. How to calculate GPA
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-gpa",
    category: "How-To",
    title: "How to Calculate GPA: 4.0 Scale, SGPA and CGPA with Examples",
    seoTitle: "How to Calculate GPA (4.0 Scale, SGPA and CGPA)",
    description:
      "Calculate GPA by weighting each course's grade points by its credits. Worked examples for the US 4.0 scale and India's 10-point SGPA and CGPA, step by step.",
    summary:
      "To calculate GPA, multiply each course's grade points by its credit hours, add those products, and divide by the total credits. A 4-credit A (4.0) and a 3-credit B (3.0) give (16 + 9) ÷ 7 = 3.57. Indian SGPA works the same way on a 10-point scale, and CGPA combines every semester's grade points over all credits taken.",
    coverLine: "Credit-weighted GPA, SGPA and CGPA, worked out",
    tags: ["students", "calculators", "india", "free-tools"],
    keywords: [
      "how to calculate gpa",
      "gpa calculation formula",
      "how to calculate sgpa",
      "how to calculate cgpa",
      "cumulative gpa calculation",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "The GPA formula",
        blocks: [
          {
            type: "p",
            text: "Grade point average is a **credit-weighted average** of your grade points:",
          },
          {
            type: "p",
            text: "**GPA = Σ (credits × grade points) ÷ Σ credits**",
          },
          {
            type: "p",
            text: "Each course's credits times its grade points is called its quality points (or credit points). Courses with more credits count for more, which is why a bad grade in a 4-credit core subject hurts more than one in a 1-credit lab. The same formula works for a US 4.0 scale, India's 10-point scale under the UGC choice-based credit system, or any other scale your institution uses.",
          },
        ],
      },
      {
        heading: "How to calculate GPA on a 4.0 scale (US example)",
        blocks: [
          {
            type: "p",
            text: "Most US colleges use A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, B− = 2.7, C+ = 2.3, C = 2.0, D = 1.0 and F = 0. Some give an A+ 4.3, so check your school's table.",
          },
          {
            type: "table",
            caption: "One semester on a 4.0 scale",
            headers: ["Course", "Credits", "Grade", "Grade points", "Quality points"],
            rows: [
              ["Calculus", "4", "A", "4.0", "16.0"],
              ["English Composition", "3", "B+", "3.3", "9.9"],
              ["Chemistry", "4", "B", "3.0", "12.0"],
              ["Physical Education", "1", "A−", "3.7", "3.7"],
              ["Total", "12", "", "", "41.6"],
            ],
          },
          {
            type: "p",
            text: "GPA = 41.6 ÷ 12 = **3.47**. A plain average of the four grade points would give (4.0 + 3.3 + 3.0 + 3.7) ÷ 4 = 3.50, which overstates the result because the 1-credit A− counts as much as the 4-credit B. Always weight by credits.",
          },
        ],
      },
      {
        heading: "How to calculate SGPA on a 10-point scale (India)",
        blocks: [
          {
            type: "p",
            text: "Under the UGC choice-based credit system, a common grade table is O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5, P = 4 and F = 0. Universities can modify it, so use the one in your ordinance.",
          },
          {
            type: "table",
            caption: "One semester on the 10-point scale",
            headers: ["Subject", "Credits", "Grade", "Grade points", "Credit points"],
            rows: [
              ["Mathematics", "4", "O", "10", "40"],
              ["Physics", "4", "A+", "9", "36"],
              ["Programming", "3", "A", "8", "24"],
              ["Electronics", "3", "B+", "7", "21"],
              ["Physics Lab", "2", "A+", "9", "18"],
              ["Total", "16", "", "", "139"],
            ],
          },
          {
            type: "p",
            text: "SGPA = 139 ÷ 16 = **8.69** (8.6875 before rounding). Most universities round SGPA and CGPA to two decimal places, but some truncate instead, so check the rule if you are near a cut-off.",
          },
        ],
      },
      {
        heading: "How to calculate CGPA or cumulative GPA",
        blocks: [
          {
            type: "p",
            text: "CGPA combines all semesters, again weighted by credits. Add up the credit points from every semester and divide by the total credits. If a semester's SGPA and credits are all you have, multiply them to recover its credit points.",
          },
          {
            type: "p",
            text: "Continuing the example: semester 1 had SGPA 8.69 over 16 credits (139 credit points). Semester 2 had SGPA 7.90 over 20 credits, which is 7.90 × 20 = 158 credit points. CGPA = (139 + 158) ÷ (16 + 20) = 297 ÷ 36 = **8.25**.",
          },
          {
            type: "tip",
            text: "Do not average the SGPAs directly when semesters have different credits. (8.69 + 7.90) ÷ 2 = 8.30, which is higher than the correct 8.25 because it gives the lighter semester too much weight.",
          },
          {
            type: "p",
            text: "Failed or repeated courses are handled differently between institutions: some replace the old grade, some keep both. Your official transcript always takes precedence over a self-calculated figure.",
          },
        ],
      },
      {
        heading: "Weighted vs unweighted GPA",
        blocks: [
          {
            type: "p",
            text: "In US high schools you will also meet the terms weighted and unweighted GPA. They mean something different from credit weighting:",
          },
          {
            type: "list",
            items: [
              "**Unweighted GPA** uses the standard 4.0 scale for every class, so an A is 4.0 whether the class is regular or advanced.",
              "**Weighted GPA** adds a bonus for harder classes, commonly 0.5 for honors and 1.0 for AP or IB, so an A in an AP class may count as 5.0. Weighted GPAs can therefore go above 4.0.",
            ],
          },
          {
            type: "p",
            text: "Schools differ in the bonus they give and in which classes qualify, and many colleges recalculate GPAs their own way when they review applications. To calculate a weighted GPA, add the bonus to each class's grade points and then apply the usual credit-weighted formula; the Grade points scale in the calculator lets you enter custom values such as 5.0.",
          },
          {
            type: "p",
            text: "Indian universities do not use this kind of bonus. Their SGPA and CGPA are credit-weighted only, with the grade-point table set by the university.",
          },
        ],
      },
      {
        heading: "Calculate your GPA without the spreadsheet",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Pick the scale",
                text: "Open the [GPA Calculator](/gpa-calculator) and choose 4.0 letter grades, 10-point (UGC) or plain grade points.",
              },
              {
                title: "Add your courses",
                text: "Enter each course's credits and grade. Add rows with + Course.",
              },
              {
                title: "Add earlier terms",
                text: "Type your current CGPA and the credits completed so far to get your new cumulative GPA.",
              },
              {
                title: "Plan ahead",
                text: "Use the [Grade Calculator](/grade-calculator) to see what you need on a final exam, or the [Weighted Average Calculator](/weighted-average-calculator) to combine coursework categories.",
              },
            ],
          },
          {
            type: "p",
            text: "Nothing you enter is saved or uploaded. If a form then asks for a percentage, see [how to convert CGPA to percentage](/blog/how-to-convert-cgpa-to-percentage), since that depends on your board or university.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do you calculate GPA with credit hours?",
        answer:
          "Multiply each course's grade points by its credit hours, add the results, and divide by the total credit hours. A 4-credit A (4.0), a 3-credit B (3.0) and a 1-credit C (2.0) give (16 + 9 + 2) ÷ 8 = 3.375.",
      },
      {
        question: "What is the difference between SGPA and CGPA?",
        answer:
          "SGPA is the grade point average for a single semester. CGPA is the cumulative average across all semesters completed so far, calculated by dividing total credit points by total credits.",
      },
      {
        question: "Can I average my semester GPAs to get my cumulative GPA?",
        answer:
          "Only if every semester has the same number of credits. Otherwise multiply each semester GPA by its credits, add those totals, and divide by the total credits.",
      },
      {
        question: "Is a 3.5 GPA good?",
        answer:
          "On a 4.0 scale a 3.5 is a B+ to A− average and is generally considered strong. Whether it is enough depends on the specific scholarship, graduate programme or employer, so check their stated requirements.",
      },
      {
        question: "How do I calculate GPA in Excel or Google Sheets?",
        answer:
          "Put credits in one column and grade points in the next, then use =SUMPRODUCT(credits, points) / SUM(credits). For example, =SUMPRODUCT(B2:B6, C2:C6) / SUM(B2:B6) gives the credit-weighted GPA for rows 2 to 6.",
      },
    ],
    relatedTools: ["gpa-calculator", "grade-calculator", "weighted-average-calculator", "cgpa-to-percentage-calculator"],
    relatedPosts: ["how-to-convert-cgpa-to-percentage", "free-tools-for-students"],
  },

  // ------------------------------------------------------------------
  // 5. How to calculate EMI
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-emi",
    category: "Explainers",
    title: "How to Calculate EMI: Formula, Worked Example and Prepayment",
    seoTitle: "How to Calculate EMI: Formula and Worked Example",
    description:
      "Calculate EMI with P × r × (1 + r)^n ÷ ((1 + r)^n − 1). Worked examples for a ₹1 lakh and a ₹20 lakh loan, why early EMIs are mostly interest, and prepayment.",
    summary:
      "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the number of months. A ₹20 lakh home loan at 8.5% for 20 years has an EMI of about ₹17,356, and you repay about ₹41.66 lakh in total.",
    coverLine: "The EMI formula, worked out with real numbers",
    tags: ["finance", "calculators", "india"],
    keywords: [
      "how to calculate emi",
      "emi formula",
      "emi calculation formula",
      "home loan emi calculation",
      "how is emi calculated",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "The EMI formula",
        blocks: [
          {
            type: "p",
            text: "An EMI (equated monthly instalment) is a fixed monthly payment that covers that month's interest plus part of the principal. Banks in India and most lenders worldwide use the reducing-balance formula:",
          },
          {
            type: "p",
            text: "**EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)**",
          },
          {
            type: "list",
            items: [
              "**P** is the principal, the amount you borrow.",
              "**r** is the monthly interest rate as a decimal: annual rate ÷ 12 ÷ 100. For 12% a year, r = 0.01.",
              "**n** is the number of monthly instalments: years × 12.",
            ],
          },
          {
            type: "p",
            text: "The common mistake is plugging in the annual rate. Always convert it to a monthly rate first.",
          },
        ],
      },
      {
        heading: "Worked example: ₹1 lakh at 12% for 1 year",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Monthly rate",
                text: "r = 12 ÷ 12 ÷ 100 = 0.01, and n = 12 months.",
              },
              {
                title: "Compound factor",
                text: "(1 + r)^n = 1.01^12 ≈ 1.126825.",
              },
              {
                title: "Plug in",
                text: "EMI = 1,00,000 × 0.01 × 1.126825 ÷ (1.126825 − 1) = 1,126.825 ÷ 0.126825 ≈ **₹8,885**.",
              },
              {
                title: "Total cost",
                text: "12 × ₹8,884.88 ≈ ₹1,06,619, so the interest is about ₹6,619.",
              },
            ],
          },
          {
            type: "p",
            text: "Notice the interest is about 6.6% of the loan, not 12%. You only pay 12% a year on the balance still outstanding, and that balance falls every month.",
          },
        ],
      },
      {
        heading: "Home loan example: ₹20 lakh at 8.5% for 20 years",
        blocks: [
          {
            type: "p",
            text: "Here P = 20,00,000, r = 8.5 ÷ 12 ÷ 100 ≈ 0.0070833 and n = 240. The formula gives an EMI of about **₹17,356**.",
          },
          {
            type: "table",
            caption: "₹20 lakh at 8.5% a year, reducing balance (rounded)",
            headers: ["Item", "20-year tenure", "15-year tenure"],
            rows: [
              ["Monthly EMI", "₹17,356", "₹19,695"],
              ["Number of EMIs", "240", "180"],
              ["Total repaid", "₹41,65,552", "₹35,45,062"],
              ["Total interest", "₹21,65,552", "₹15,45,062"],
            ],
          },
          {
            type: "p",
            text: "Choosing 15 years instead of 20 raises the EMI by about ₹2,339 a month but saves about ₹6.2 lakh in interest. A longer tenure always makes each EMI smaller and the loan more expensive overall.",
          },
        ],
      },
      {
        heading: "Why your early EMIs are mostly interest",
        blocks: [
          {
            type: "p",
            text: "Each month the lender first charges interest on the outstanding balance, and whatever is left of the EMI reduces the principal. In month 1 of the ₹20 lakh loan, interest is 20,00,000 × 0.0070833 ≈ ₹14,167, so only about ₹3,190 of the ₹17,356 EMI reduces the loan.",
          },
          {
            type: "list",
            items: [
              "Over the first year you pay about ₹2,08,278 in EMIs, of which roughly ₹1,68,473 is interest and only ₹39,805 is principal.",
              "After 10 years, half the tenure, the balance is still about ₹14 lakh.",
              "In the final years the split reverses and almost the whole EMI goes to principal.",
            ],
          },
          {
            type: "p",
            text: "This pattern is called amortization. The [EMI Calculator](/emi-calculator) shows a year-by-year schedule of principal, interest and balance that you can download as CSV, and the [Loan Calculator](/loan-calculator) shows a full monthly schedule with prepayments.",
          },
        ],
      },
      {
        heading: "How prepayment changes your loan",
        blocks: [
          {
            type: "p",
            text: "Because interest is charged on the outstanding balance, any extra payment cuts all future interest on that amount. In the ₹20 lakh example, a single ₹1 lakh prepayment at the end of the first year, keeping the EMI the same, closes the loan in about 214 months instead of 240 and cuts total interest from about ₹21.66 lakh to about ₹18.09 lakh, a saving of roughly ₹3.57 lakh.",
          },
          {
            type: "list",
            items: [
              "**Reduce tenure, keep EMI:** saves the most interest.",
              "**Reduce EMI, keep tenure:** eases monthly cash flow but saves less.",
              "**Prepay early:** a rupee prepaid in year 2 saves far more than one prepaid in year 18.",
            ],
          },
          {
            type: "tip",
            text: "Check your loan agreement for prepayment charges. In India, the RBI has barred prepayment penalties on floating-rate loans to individual borrowers, but fixed-rate loans and business loans may carry them.",
          },
          {
            type: "p",
            text: "Whether to prepay or invest the money instead is a separate question. Our [EMI vs SIP explainer](/blog/emi-vs-sip-explained) compares the two. For a US-style home loan with property tax and insurance in the payment, use the [Mortgage Calculator](/mortgage-calculator), and for the percentage maths behind rates see [how to calculate percentage](/blog/how-to-calculate-percentage).",
          },
        ],
      },
      {
        heading: "How the interest rate changes your EMI",
        blocks: [
          {
            type: "p",
            text: "Small rate differences add up over a long loan. Here is the same ₹20 lakh, 20-year loan at different rates:",
          },
          {
            type: "table",
            caption: "₹20 lakh over 20 years (rounded)",
            headers: ["Annual rate", "Monthly EMI", "Total interest"],
            rows: [
              ["8.0%", "₹16,729", "₹20,14,912"],
              ["8.5%", "₹17,356", "₹21,65,552"],
              ["9.0%", "₹17,995", "₹23,18,685"],
              ["9.5%", "₹18,643", "₹24,74,230"],
              ["10.0%", "₹19,300", "₹26,32,104"],
            ],
          },
          {
            type: "p",
            text: "Each half a percentage point adds about ₹625 to ₹660 to the EMI and about ₹1.5 lakh to the total interest. That is why it is worth comparing offers carefully and asking your lender about a lower rate when market rates fall.",
          },
          {
            type: "h3",
            text: "Flat rate vs reducing balance",
          },
          {
            type: "p",
            text: "Some consumer and vehicle loans quote a flat rate, where interest is charged on the full original amount for the whole tenure. ₹1 lakh at 12% flat for a year means ₹12,000 of interest and an EMI of about ₹9,333, compared with ₹8,885 and about ₹6,619 of interest at 12% reducing balance. A flat rate looks lower than it really is, so always ask for the reducing-balance rate or the annual percentage rate before comparing.",
          },
        ],
      },
      {
        heading: "Why the bank's figure may differ",
        blocks: [
          {
            type: "list",
            items: [
              "Rounding: banks round each EMI, often up to the nearest rupee.",
              "Broken-period interest for the days between disbursement and the first EMI date.",
              "Processing fees, insurance or other charges added to the loan amount.",
              "Floating rates: when the rate changes, the bank adjusts the EMI or, more often, the tenure.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the formula for EMI?",
        answer:
          "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the number of monthly instalments.",
      },
      {
        question: "What is the EMI for a ₹10 lakh loan at 9% for 10 years?",
        answer:
          "About ₹12,668 a month. Here r = 0.0075 and n = 120. Over 10 years you repay about ₹15.2 lakh, so the interest is about ₹5.2 lakh.",
      },
      {
        question: "Does a longer tenure reduce the total cost of a loan?",
        answer:
          "No. A longer tenure lowers each EMI but increases the total interest. A ₹20 lakh loan at 8.5% costs about ₹15.45 lakh in interest over 15 years and about ₹21.66 lakh over 20 years.",
      },
      {
        question: "How do I calculate EMI in Excel?",
        answer:
          "Use =PMT(rate/12, months, -principal). For ₹20 lakh at 8.5% for 20 years, =PMT(8.5%/12, 240, -2000000) returns about 17,356.",
      },
      {
        question: "Is it better to prepay a loan early or late in the tenure?",
        answer:
          "Early. Interest is charged on the outstanding balance, and the balance is highest at the start, so a prepayment made in the first few years removes far more future interest than the same amount paid near the end.",
      },
    ],
    relatedTools: ["emi-calculator", "loan-calculator", "mortgage-calculator", "percentage-calculator"],
    relatedPosts: ["emi-vs-sip-explained", "how-to-calculate-percentage"],
  },

  // ------------------------------------------------------------------
  // 6. Scheduling meetings across time zones
  // ------------------------------------------------------------------
  {
    slug: "how-to-schedule-meetings-across-time-zones",
    category: "How-To",
    title: "How to Schedule Meetings Across Time Zones (and Avoid DST Mistakes)",
    seoTitle: "How to Schedule Meetings Across Time Zones",
    description:
      "Schedule meetings across time zones: find overlapping work hours, handle daylight saving switches and convert IST, GMT, EST and PST without mistakes.",
    summary:
      "To schedule a meeting across time zones, list each person's city, convert one proposed time into every local time for the actual meeting date, and pick a slot inside everyone's working hours. Watch daylight saving: the US and Europe change clocks on different dates, while India stays on IST (UTC+5:30) all year. Send invites from a calendar so each person sees their local time.",
    coverLine: "Overlapping hours, DST traps and IST offsets",
    tags: ["productivity", "free-tools", "india"],
    keywords: [
      "time zone converter for meetings",
      "schedule meeting across time zones",
      "meeting planner time zones",
      "ist to est meeting time",
      "best time for meeting us and india",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "The quick method",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Use cities, not abbreviations",
                text: "Write down where each person is: Bengaluru, London, New York. Abbreviations like CST are ambiguous (US Central or China Standard) and hide daylight-saving changes.",
              },
              {
                title: "Convert on the actual date",
                text: "Open the [Time Zone Converter](/time-zone-converter), set the date of the meeting, not today, and add every city. Offsets depend on the date.",
              },
              {
                title: "Find the overlap",
                text: "Use the meeting planner grid, which highlights 9:00 to 17:00 in each zone, and click an hour that suits everyone. Copy all the times to paste into a message.",
              },
              {
                title: "Send a calendar invite",
                text: "Google Calendar, Outlook and Apple Calendar store the meeting in UTC and show each guest their own local time, including after clocks change.",
              },
            ],
          },
        ],
      },
      {
        heading: "Why daylight saving time causes missed meetings",
        blocks: [
          {
            type: "p",
            text: "Most of the US and Canada start daylight saving on the second Sunday of March and end it on the first Sunday of November. The UK and EU start on the last Sunday of March and end on the last Sunday of October. For a few weeks each spring and autumn, the gap between New York and London is four hours instead of five. India, China, Japan and most of Africa and South America do not use daylight saving at all, so their offset to the US and Europe shifts twice a year.",
          },
          {
            type: "table",
            caption: "A 9:00 AM New York meeting through 2027",
            headers: ["Period (2027)", "New York", "London", "India (IST)"],
            rows: [
              ["1 Jan – 13 Mar", "9:00 EST (UTC−5)", "14:00 GMT", "19:30"],
              ["14 Mar – 27 Mar", "9:00 EDT (UTC−4)", "13:00 GMT", "18:30"],
              ["28 Mar – 30 Oct", "9:00 EDT (UTC−4)", "14:00 BST", "18:30"],
              ["31 Oct – 6 Nov", "9:00 EDT (UTC−4)", "13:00 GMT", "18:30"],
              ["7 Nov – 31 Dec", "9:00 EST (UTC−5)", "14:00 GMT", "19:30"],
            ],
          },
          {
            type: "p",
            text: "A recurring 9:00 New York call moves by an hour for colleagues in India twice a year, and for London it shifts during the two mismatched windows. Southern-hemisphere zones such as Sydney change in the opposite direction (forward in October, back in April), which widens or narrows gaps further. A converter that reads your browser's time-zone database handles all of this for the date you pick.",
          },
        ],
      },
      {
        heading: "Good meeting times for common city pairs",
        blocks: [
          {
            type: "list",
            items: [
              "**India and UK:** 13:30 to 17:30 IST is 8:00 to 12:00 in London in winter and 9:00 to 13:00 in summer. Mid-afternoon in India works year-round.",
              "**India and US East Coast:** the overlap is thin. 19:30 to 21:30 IST is 9:00 to 11:00 EST in winter and 10:00 to 12:00 EDT in summer. Alternatively, 8:00 to 9:00 IST is the previous evening in New York.",
              "**India and US West Coast:** almost no working-hours overlap. 21:30 IST is 8:00 PST in winter; someone has to start early or stay late.",
              "**UK and US East Coast:** 14:00 to 17:00 UK is 9:00 to 12:00 in New York for most of the year.",
              "**India and Singapore or Dubai:** easy. Singapore is 2.5 hours ahead of IST and Dubai 1.5 hours behind, neither uses daylight saving.",
            ],
          },
          {
            type: "tip",
            text: "Rotate inconvenient slots on recurring calls so the same team is not always joining at 22:00. A shared [World Clock](/world-clock) with everyone's cities makes it easy to check who is in their evening.",
          },
        ],
      },
      {
        heading: "Writing the time in invites and emails",
        blocks: [
          {
            type: "list",
            items: [
              "Include at least two zones: \"Tuesday 9 March, 10:00 New York / 20:30 India\".",
              "Use 24-hour time or add AM and PM; \"7:30\" alone is ambiguous.",
              "Give the date for each side when the meeting crosses midnight for someone. In winter, 22:00 in San Francisco on Monday is 11:30 on Tuesday in India.",
              "Write UTC offsets when precision matters, such as for a launch: \"14:00 UTC\".",
              "Avoid \"EST\" in summer. In July New York is on EDT; writing EST suggests UTC−5 when the real offset is UTC−4.",
            ],
          },
          {
            type: "p",
            text: "For a countdown to a launch or webinar across zones, [Countdown to Date](/countdown-to-date) creates a shareable link that shows the time remaining wherever the viewer is. To work out a call's length or a deadline in hours, use the [Duration Calculator](/duration-calculator). If the deadline is counted in business days, see [how to calculate working days between dates](/blog/how-to-calculate-working-days-between-dates).",
          },
        ],
      },
      {
        heading: "Time zone facts worth knowing",
        blocks: [
          {
            type: "list",
            items: [
              "India uses one zone, IST, at UTC+5:30 with no daylight saving.",
              "Nepal is UTC+5:45, and parts of Australia use half-hour offsets.",
              "GMT and UTC show the same time; the UK switches to BST (UTC+1) in summer.",
              "Arizona (apart from the Navajo Nation) does not observe daylight saving, so it matches California in summer and Denver in winter.",
              "Time zone rules change by law from time to time, which is why tools that use the IANA time-zone database, updated with browsers and operating systems, are more reliable than a fixed offset table.",
            ],
          },
          {
            type: "p",
            text: "The converter on KissThePDF runs in your browser, uses its built-in IANA data and remembers your list of cities only in that browser.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the best time for a meeting between India and the US?",
        answer:
          "For the US East Coast, 19:30 to 21:30 IST is 9:00 to 11:00 in New York in winter and 10:00 to 12:00 in summer. For the West Coast there is little overlap, so one side usually joins early morning or late evening.",
      },
      {
        question: "Does India have daylight saving time?",
        answer:
          "No. India uses India Standard Time, UTC+5:30, all year. Its difference from the US, UK and Europe changes by an hour when those regions switch clocks.",
      },
      {
        question: "When do the US and Europe change clocks?",
        answer:
          "Most of the US and Canada move clocks forward on the second Sunday of March and back on the first Sunday of November. The UK and EU switch on the last Sundays of March and October, so the gaps differ for a few weeks each year.",
      },
      {
        question: "How do I avoid time zone mistakes in calendar invites?",
        answer:
          "Create the event in a calendar app with your own time zone set correctly and invite people from there. Each guest sees the meeting in their local time, and recurring meetings adjust automatically when clocks change.",
      },
    ],
    relatedTools: ["time-zone-converter", "world-clock", "duration-calculator", "countdown-to-date"],
    relatedPosts: ["how-to-calculate-working-days-between-dates", "pomodoro-technique-explained"],
  },

  // ------------------------------------------------------------------
  // 7. Pomodoro technique
  // ------------------------------------------------------------------
  {
    slug: "pomodoro-technique-explained",
    category: "Explainers",
    title: "The Pomodoro Technique Explained: How It Works and How to Use It",
    seoTitle: "Pomodoro Technique Explained: 25/5 and How to Use It",
    description:
      "The Pomodoro Technique: 25 minutes of focused work, a 5-minute break and a longer break after four rounds. How it works, its origins and when to change it.",
    summary:
      "The Pomodoro Technique is a time-management method created by Francesco Cirillo in the late 1980s. You pick one task, work on it for 25 minutes without interruption, take a 5-minute break, and after four rounds take a longer break of 15 to 30 minutes. Each 25-minute block is a pomodoro, Italian for tomato, after his tomato-shaped kitchen timer.",
    coverLine: "25 minutes on, 5 off, and why it works",
    tags: ["productivity", "students", "free-tools"],
    keywords: [
      "pomodoro technique",
      "what is the pomodoro technique",
      "pomodoro method",
      "pomodoro timer 25 5",
      "how to use pomodoro technique",
    ],
    published: "2026-11-27",
    sections: [
      {
        heading: "What is the Pomodoro Technique?",
        blocks: [
          {
            type: "p",
            text: "Francesco Cirillo came up with the method as a university student in Italy in the late 1980s, timing short bursts of study with a kitchen timer shaped like a tomato (pomodoro in Italian). He later wrote it up as a book, and it has since become one of the best-known productivity methods for students, writers and programmers.",
          },
          {
            type: "p",
            text: "The idea is simple: big tasks feel easier when you only commit to the next 25 minutes, and regular short breaks keep you fresh for longer than a single marathon session. The timer also makes interruptions visible, because you notice each time you are tempted to break a pomodoro.",
          },
        ],
      },
      {
        heading: "How the Pomodoro Technique works, step by step",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Choose one task",
                text: "Pick something specific, such as \"draft the introduction\" rather than \"work on essay\".",
              },
              {
                title: "Set a timer for 25 minutes",
                text: "Work only on that task until it rings. No email, no phone, no switching.",
              },
              {
                title: "Handle interruptions",
                text: "If a thought or request comes up, jot it down and return to the task. If you truly must stop, the pomodoro is abandoned and you start a fresh one later.",
              },
              {
                title: "Take a 5-minute break",
                text: "Stand up, stretch, get water. Avoid starting anything absorbing, such as scrolling social media.",
              },
              {
                title: "After four pomodoros, take a long break",
                text: "Rest for 15 to 30 minutes before the next set.",
              },
            ],
          },
          {
            type: "table",
            caption: "One full Pomodoro cycle",
            headers: ["Block", "Length", "What to do"],
            rows: [
              ["Pomodoro 1", "25 min", "Focused work"],
              ["Short break", "5 min", "Move, rest your eyes"],
              ["Pomodoro 2", "25 min", "Focused work"],
              ["Short break", "5 min", "Move, rest your eyes"],
              ["Pomodoro 3", "25 min", "Focused work"],
              ["Short break", "5 min", "Move, rest your eyes"],
              ["Pomodoro 4", "25 min", "Focused work"],
              ["Long break", "15–30 min", "Proper rest, a snack, a walk"],
            ],
          },
          {
            type: "p",
            text: "One full cycle takes about 2 hours 10 minutes to 2 hours 25 minutes, with 100 minutes of focused work.",
          },
        ],
      },
      {
        heading: "Does it work, and who is it for?",
        blocks: [
          {
            type: "p",
            text: "The honest answer is that the exact 25/5 split is a convention, not a proven optimum. What helps most people is the structure: a clear single task, a fixed end point, and breaks that are planned rather than taken out of guilt or exhaustion. It tends to suit:",
          },
          {
            type: "list",
            items: [
              "Students revising for exams or working through problem sets.",
              "Writers and anyone who procrastinates on starting.",
              "Work made of many small tasks, such as email, admin or code reviews.",
            ],
          },
          {
            type: "p",
            text: "It suits less well when the work needs long uninterrupted flow, such as complex programming or design, or when your day is driven by meetings and calls you cannot pause. In those cases, longer blocks or simply protecting a few hours of focus time may work better.",
          },
        ],
      },
      {
        heading: "Changing the 25/5 rule",
        blocks: [
          {
            type: "p",
            text: "Treat 25/5 as a starting point and adjust after a week of trying it:",
          },
          {
            type: "list",
            items: [
              "**50/10** for deep work, when 25 minutes ends just as you get going.",
              "**15/5** for younger students or when a task feels impossible to start.",
              "**Long break after three** if you tire before the fourth round.",
              "**Skip the long break** occasionally if you are in flow, but do not skip it every time.",
            ],
          },
          {
            type: "tip",
            text: "Plan your day in pomodoros: estimate how many each task will take, then compare with how many it actually took. After a week your estimates get much more realistic.",
          },
        ],
      },
      {
        heading: "Common Pomodoro mistakes",
        blocks: [
          {
            type: "list",
            items: [
              "**Vague tasks.** \"Study biology\" is hard to start. \"Make notes on chapter 4, sections 1 to 3\" fits into a pomodoro or two.",
              "**Breaks that turn into an hour.** A five-minute break on a phone rarely stays five minutes. Set the break on the timer as well, and do something away from the screen.",
              "**Ignoring the long break.** The longer rest after four rounds is part of the method. Skipping it every time tends to leave you drained by mid-afternoon.",
              "**Keeping notifications on.** A pomodoro with a phone buzzing beside you is not a focused block. Put the phone in another room or turn on a focus mode.",
              "**Treating it as a rule.** If you are deep in a problem when the timer rings, it is fine to finish the thought first. The method serves the work, not the other way round.",
            ],
          },
        ],
      },
      {
        heading: "Using a Pomodoro timer online",
        blocks: [
          {
            type: "p",
            text: "Any timer works, but a dedicated one saves you from resetting it by hand. The free [Pomodoro Timer](/pomodoro-timer) runs the full cycle, plays a sound at the end of each phase, switches to a short or long break automatically if you want, and logs each finished session with the task name you typed. Lengths are adjustable, desktop notifications are optional, and the countdown shows in the browser tab.",
          },
          {
            type: "list",
            items: [
              "For a single block with no cycle, use the [Countdown Timer](/countdown-timer).",
              "To measure how long a task really takes, use the [Stopwatch](/stopwatch) with laps.",
              "To mask background noise, run the [White Noise Generator](/white-noise-generator) alongside, with brown noise for a deeper sound.",
            ],
          },
          {
            type: "p",
            text: "All of these run in your browser, with no account. Our list of [free tools for students](/blog/free-tools-for-students) covers the rest of the study kit, and if your team spans continents, see [how to schedule meetings across time zones](/blog/how-to-schedule-meetings-across-time-zones).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Who invented the Pomodoro Technique?",
        answer:
          "Francesco Cirillo, an Italian who developed it as a university student in the late 1980s. He named it after the tomato-shaped kitchen timer he used; pomodoro means tomato in Italian.",
      },
      {
        question: "Why is a pomodoro 25 minutes?",
        answer:
          "Twenty-five minutes is the length Cirillo settled on as long enough to make progress and short enough to start without resistance. It is a convention rather than a scientific constant, and many people use 50/10 or other lengths.",
      },
      {
        question: "What should I do during a Pomodoro break?",
        answer:
          "Something restful and short: stand up, stretch, drink water, look away from the screen. Avoid starting something absorbing, such as social media or email, that makes it hard to return to work.",
      },
      {
        question: "How many pomodoros should I do in a day?",
        answer:
          "There is no fixed number. Many people manage 8 to 12 focused pomodoros in a working day, which is roughly 3.5 to 5 hours of deep work, alongside meetings and other tasks.",
      },
    ],
    relatedTools: ["pomodoro-timer", "countdown-timer", "stopwatch", "white-noise-generator"],
    relatedPosts: ["free-tools-for-students", "how-to-schedule-meetings-across-time-zones"],
  },

  // ------------------------------------------------------------------
  // 8. How to calculate percentage
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-percentage",
    category: "How-To",
    title: "How to Calculate Percentage: Formulas and Examples for Every Case",
    seoTitle: "How to Calculate Percentage (With Examples)",
    description:
      "How to calculate percentage: part ÷ whole × 100, percentage of a number, percentage change, percentage points and reverse percentages, with worked examples.",
    summary:
      "To calculate a percentage, divide the part by the whole and multiply by 100: 42 out of 50 is 42 ÷ 50 × 100 = 84%. To find a percentage of a number, multiply by the percent ÷ 100: 18% of 2,500 is 450. Percentage change is (new − old) ÷ old × 100, and to reverse a percentage you divide rather than subtract.",
    coverLine: "Percent of, percent change and reverse percentages",
    tags: ["calculators", "students", "finance", "free-tools"],
    keywords: [
      "how to calculate percentage",
      "percentage formula",
      "how to calculate percentage of marks",
      "percentage change formula",
      "reverse percentage",
    ],
    published: "2026-11-28",
    sections: [
      {
        heading: "The basic percentage formula",
        blocks: [
          {
            type: "p",
            text: "Percent means \"per hundred\". Every percentage question is a version of one formula:",
          },
          {
            type: "p",
            text: "**Percentage = part ÷ whole × 100**",
          },
          {
            type: "table",
            caption: "The three common forms",
            headers: ["Question", "Formula", "Example"],
            rows: [
              ["What percent is X of Y?", "X ÷ Y × 100", "42 of 50 = 84%"],
              ["What is P% of Y?", "P ÷ 100 × Y", "18% of 2,500 = 450"],
              ["X is P% of what?", "X ÷ (P ÷ 100)", "450 is 18% of 2,500"],
            ],
          },
          {
            type: "p",
            text: "The [Percentage Calculator](/percentage-calculator) has a tab for each of these and shows the formula filled in with your numbers.",
          },
        ],
      },
      {
        heading: "How to calculate percentage of marks",
        blocks: [
          {
            type: "p",
            text: "Add up the marks you scored, divide by the total maximum marks, and multiply by 100. If you scored 412 out of 500, your percentage is 412 ÷ 500 × 100 = **82.4%**.",
          },
          {
            type: "p",
            text: "When subjects have different maximum marks, add the marks first rather than averaging the subject percentages. Suppose you scored 45/50, 70/100 and 80/100:",
          },
          {
            type: "list",
            items: [
              "Correct: (45 + 70 + 80) ÷ (50 + 100 + 100) × 100 = 195 ÷ 250 × 100 = **78%**.",
              "Wrong: averaging 90%, 70% and 80% gives 80%, because it treats the 50-mark paper as if it were worth as much as the 100-mark ones.",
            ],
          },
          {
            type: "p",
            text: "If your board or university uses CGPA instead of marks, the conversion is different; see [how to convert CGPA to percentage](/blog/how-to-convert-cgpa-to-percentage).",
          },
        ],
      },
      {
        heading: "How to calculate percentage increase or decrease",
        blocks: [
          {
            type: "p",
            text: "**Percentage change = (new − old) ÷ old × 100**. A positive result is an increase and a negative one is a decrease.",
          },
          {
            type: "list",
            items: [
              "Rent rises from ₹20,000 to ₹23,000: (23,000 − 20,000) ÷ 20,000 × 100 = **+15%**.",
              "A price falls from 100 to 80: (80 − 100) ÷ 100 × 100 = **−20%**.",
              "It then goes back from 80 to 100: (100 − 80) ÷ 80 × 100 = **+25%**.",
            ],
          },
          {
            type: "p",
            text: "The last two show why percentages are not symmetric: a 20% fall needs a 25% rise to recover, because the base has shrunk. Likewise, adding 20% to 100 gives 120, but taking 20% off 120 gives 96, not 100. The [Percentage Change Calculator](/percentage-change-calculator) also shows the change needed to get back.",
          },
        ],
      },
      {
        heading: "Percent vs percentage points",
        blocks: [
          {
            type: "p",
            text: "When the thing being measured is already a percentage, \"up 2%\" is ambiguous. If an interest rate goes from 6% to 8%:",
          },
          {
            type: "list",
            items: [
              "It rose by **2 percentage points** (8 − 6).",
              "It rose by **33.3%** in relative terms ((8 − 6) ÷ 6 × 100).",
            ],
          },
          {
            type: "p",
            text: "News reports and loan offers sometimes mix the two. Use percentage points for the difference between two percentages, and percent for relative change. A small rate change can matter a lot on a loan; see [how to calculate EMI](/blog/how-to-calculate-emi) for how it flows into the monthly payment.",
          },
        ],
      },
      {
        heading: "How to reverse a percentage",
        blocks: [
          {
            type: "p",
            text: "To find the original amount before a percentage was added or removed, divide by the multiplier. Never subtract the same percentage from the final figure.",
          },
          {
            type: "list",
            items: [
              "**Before tax:** a bill of ₹1,180 includes 18% GST. The multiplier is 1.18, so the base is 1,180 ÷ 1.18 = **₹1,000** and the GST is ₹180. Subtracting 18% of 1,180 would wrongly give ₹967.60.",
              "**Before a discount:** you paid ₹800 after 20% off, which is 80% of the original. The original price was 800 ÷ 0.80 = **₹1,000**.",
              "**Before a raise:** a salary of ₹55,000 after a 10% raise was 55,000 ÷ 1.10 = **₹50,000** before.",
            ],
          },
          {
            type: "tip",
            text: "Quick mental maths: 10% of a number is the number with the decimal point moved one place left. 5% is half of that, and 15% is the two added. So 15% of 640 is 64 + 32 = 96.",
          },
        ],
      },
      {
        heading: "Successive percentages: discounts and growth",
        blocks: [
          {
            type: "p",
            text: "When one percentage is applied after another, multiply the multipliers instead of adding the percentages:",
          },
          {
            type: "list",
            items: [
              "**Two discounts.** 20% off and then a further 10% off is 0.80 × 0.90 = 0.72 of the price, so the total discount is **28%**, not 30%. On a ₹2,000 item you pay ₹1,440.",
              "**Growth over several years.** Growing 10% a year for three years is 1.10 × 1.10 × 1.10 = 1.331, a total increase of **33.1%**, not 30%.",
              "**A rise then a fall.** Up 50% and then down 50% leaves you at 1.5 × 0.5 = 0.75, a **25% loss** overall.",
            ],
          },
          {
            type: "p",
            text: "The same compounding idea is behind loan interest and investment returns, which is why small differences in rates grow large over long periods.",
          },
        ],
      },
      {
        heading: "Ratios, fractions and percentages",
        blocks: [
          {
            type: "p",
            text: "A ratio of 3 : 1 means 3 parts out of 4, which is 75% and 25%. To split ₹12,000 in the ratio 3 : 1, the shares are ₹9,000 and ₹3,000. The [Ratio Calculator](/ratio-calculator) divides a total in any ratio, simplifies ratios and solves A : B = C : ?. A fraction converts the same way: 3/8 = 3 ÷ 8 × 100 = 37.5%.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the formula to calculate percentage?",
        answer:
          "Percentage = part ÷ whole × 100. For example, 42 out of 50 is 42 ÷ 50 × 100 = 84%. To find a percentage of a number, multiply the number by the percentage and divide by 100.",
      },
      {
        question: "How do I calculate percentage of marks?",
        answer:
          "Divide the total marks obtained by the total maximum marks and multiply by 100. 412 out of 500 is 82.4%. When subjects have different maximum marks, add the marks first instead of averaging subject percentages.",
      },
      {
        question: "How do I calculate percentage increase?",
        answer:
          "Subtract the old value from the new value, divide by the old value, and multiply by 100. Going from 20,000 to 23,000 is 3,000 ÷ 20,000 × 100 = a 15% increase.",
      },
      {
        question: "How do I remove 18% GST from a total?",
        answer:
          "Divide the total by 1.18. A total of ₹1,180 has a base price of ₹1,000 and ₹180 of GST. Subtracting 18% of the total gives the wrong answer.",
      },
      {
        question: "What is the difference between percent and percentage points?",
        answer:
          "Percentage points measure the plain difference between two percentages, while percent measures relative change. A rate rising from 6% to 8% is up 2 percentage points, which is a 33.3% relative increase.",
      },
    ],
    relatedTools: ["percentage-calculator", "ratio-calculator", "fraction-calculator", "cgpa-to-percentage-calculator"],
    relatedPosts: ["how-to-convert-cgpa-to-percentage", "how-to-calculate-gst-from-total-amount", "how-to-calculate-emi"],
  },

  // ------------------------------------------------------------------
  // 9. Wi-Fi QR code
  // ------------------------------------------------------------------
  {
    slug: "how-to-make-a-wifi-qr-code",
    category: "How-To",
    title: "How to Make a Wi-Fi QR Code Guests Can Scan to Connect",
    seoTitle: "How to Make a WiFi QR Code (Free, No Upload)",
    description:
      "Make a Wi-Fi QR code that iPhone and Android cameras join in one tap: the WIFI: format, escaping special characters, hidden networks and the security risk.",
    summary:
      "A Wi-Fi QR code stores your network name, password and security type as text in the form WIFI:T:WPA;S:NetworkName;P:Password;; and phone cameras on iPhone and Android offer to join when they scan it. Make one with a generator that escapes special characters, test it on two phones, and remember that anyone who can see the code can get the password.",
    coverLine: "One scan to join, without spelling the password",
    tags: ["qr-codes", "privacy", "free-tools", "mobile", "security"],
    keywords: [
      "wifi qr code",
      "wifi qr code generator",
      "how to make a wifi qr code",
      "share wifi password qr code",
      "wifi qr code format",
    ],
    published: "2026-11-29",
    sections: [
      {
        heading: "How to make a Wi-Fi QR code in a minute",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Open the generator",
                text: "Go to the [Wi-Fi QR Code Generator](/wifi-qr-code-generator), or the [QR Code Generator](/qr-code-generator) and choose Wi-Fi.",
              },
              {
                title: "Enter the network name",
                text: "Type the SSID exactly as your phone shows it, including capitals, spaces and punctuation.",
              },
              {
                title: "Add the password and security",
                text: "Choose WPA/WPA2/WPA3 for almost every modern router, WEP only for very old equipment, or No password for an open network. Tick Hidden network if the name is not broadcast.",
              },
              {
                title: "Style and download",
                text: "Optionally add a caption such as \"Scan for Wi-Fi\" and pick colours, then download a PNG for printing or an SVG for a poster.",
              },
              {
                title: "Test before printing",
                text: "Scan the code with an iPhone and an Android phone and check that both join.",
              },
            ],
          },
          {
            type: "p",
            text: "The code is generated in your browser. Your Wi-Fi password is never sent to a server, which is worth checking with any generator you use: the password is the whole point of the code.",
          },
        ],
      },
      {
        heading: "The Wi-Fi QR code format",
        blocks: [
          {
            type: "p",
            text: "Phones recognise a plain-text convention that began with the ZXing barcode project and is now read natively by iOS and Android cameras:",
          },
          {
            type: "p",
            text: "**WIFI:T:WPA;S:CafeGuest;P:sunflower2026;;**",
          },
          {
            type: "table",
            caption: "Fields in a Wi-Fi QR payload",
            headers: ["Field", "Meaning", "Values"],
            rows: [
              ["T:", "Security type", "WPA (covers WPA, WPA2 and WPA3 personal), WEP, or nopass"],
              ["S:", "Network name (SSID)", "Exactly as broadcast, case-sensitive"],
              ["P:", "Password", "Left out for open networks"],
              ["H:", "Hidden network", "true if the SSID is not broadcast"],
            ],
          },
          {
            type: "p",
            text: "The payload ends with two semicolons. Because there is no web link involved, the code works without internet access and never expires, but it stops working the moment you change the password.",
          },
        ],
      },
      {
        heading: "Special characters, hidden networks and other gotchas",
        blocks: [
          {
            type: "list",
            items: [
              "**Escaping.** Semicolons, colons, commas, double quotes and backslashes have special meaning in the format and must be preceded by a backslash. A password like pa:ss;word must be written as pa\\:ss\\;word inside the code. Many quick generators skip this and produce a code that scans but fails to join. KissThePDF escapes these characters automatically.",
              "**Hidden networks.** Add H:true so the phone knows to probe for the network instead of waiting to see it broadcast. Support for hidden networks is less consistent across phones, so test carefully.",
              "**WPA password length.** WPA, WPA2 and WPA3 passwords must be 8 to 63 characters. The generator warns you if the password is too short.",
              "**Enterprise Wi-Fi.** Office or campus networks that ask for a username and password (WPA2-Enterprise, 802.1X) are not covered by this simple format.",
              "**Same name on two bands.** If your router has separate 2.4 GHz and 5 GHz names, make a code for the one you want guests on.",
            ],
          },
        ],
      },
      {
        heading: "Which phones can scan a Wi-Fi QR code?",
        blocks: [
          {
            type: "p",
            text: "iPhones running iOS 11 or later recognise Wi-Fi codes in the built-in Camera app and show a prompt to join the network. Android 10 and later can scan them from the camera on most phones, Google Lens, or the QR icon on the Wi-Fi settings screen. Older Android versions need a separate scanner app.",
          },
          {
            type: "p",
            text: "Android can also show a QR code for the network you are already on: open Wi-Fi settings, tap the connected network and choose Share. iPhones can share a password with nearby Apple devices but do not show a QR code. To read a code from a screenshot or photo on a laptop, use the [QR Code Scanner](/qr-code-scanner), which shows the network name and password it contains.",
          },
        ],
      },
      {
        heading: "Printing and placing the code",
        blocks: [
          {
            type: "list",
            items: [
              "**Size.** A common rule is that the code should be at least a tenth as wide as the scanning distance. About 3 to 4 cm works on a table card read from arm's length; a sign on a wall read from 2 metres needs 20 cm or more.",
              "**Contrast.** Dark code on a light background scans best. The generator warns you if your colours are too similar. Avoid glossy laminate where reflections cover the code.",
              "**Margin.** Keep the white border (quiet zone) around the code. Cropping it tight is a common reason printed codes fail.",
              "**Caption.** Print the network name, and optionally the password, under the code for laptops and older phones that cannot scan.",
              "**Format.** Use PNG for documents and quick prints, or SVG when a print shop needs to scale the code without blurring.",
            ],
          },
        ],
      },
      {
        heading: "Is it safe to put your Wi-Fi password in a QR code?",
        blocks: [
          {
            type: "p",
            text: "A Wi-Fi QR code is exactly as secret as the password written on a card, because that is what it is. Anyone who can photograph it can join and read the password from it. Sensible precautions:",
          },
          {
            type: "list",
            items: [
              "Use your router's **guest network** for the code, so visitors are kept apart from your own computers, printers and cameras.",
              "Place printed codes where only guests see them, not in a shop window or on a public listing photo.",
              "Change the guest password from time to time, and reprint the code when you do.",
              "Use a long random password; since nobody has to type it, length costs nothing. A [password generator](/password-generator) helps.",
            ],
          },
          {
            type: "tip",
            text: "Need other kinds of code? The same generator makes codes for links, contact cards and UPI payments. For payments, see [how to create a UPI QR code](/blog/how-to-create-a-upi-qr-code).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the format of a Wi-Fi QR code?",
        answer:
          "It is plain text in the form WIFI:T:WPA;S:NetworkName;P:Password;; where T is the security type (WPA, WEP or nopass), S is the network name, P is the password and an optional H:true marks a hidden network.",
      },
      {
        question: "Do Wi-Fi QR codes expire?",
        answer:
          "No. The network name and password are stored in the code itself, so it keeps working until you change the password or the network name. After that you need a new code.",
      },
      {
        question: "Can I make a Wi-Fi QR code without sharing my password online?",
        answer:
          "Yes. Use a generator that creates the code in your browser, such as the KissThePDF Wi-Fi QR Code Generator, so the password is never sent to a server.",
      },
      {
        question: "Why does my Wi-Fi QR code scan but not connect?",
        answer:
          "The usual causes are a mistyped or wrongly capitalised network name, a wrong security type, or special characters such as semicolons or colons that were not escaped with a backslash. Regenerate it and test on two phones.",
      },
    ],
    relatedTools: ["qr-code-generator", "qr-code-scanner", "password-generator", "barcode-generator"],
    relatedPosts: ["how-to-create-a-upi-qr-code", "how-to-create-a-strong-password"],
  },

  // ------------------------------------------------------------------
  // 10. Working days between two dates
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-working-days-between-dates",
    category: "How-To",
    title: "How to Calculate Working Days Between Two Dates (With Holidays)",
    seoTitle: "How to Calculate Working Days Between Two Dates",
    description:
      "Count working days between two dates: include or exclude the end date, handle weekends and public holidays, and compare with Excel NETWORKDAYS. With examples.",
    summary:
      "To count working days between two dates, count every day in the range, including both the start and end dates, then subtract weekend days and public holidays that fall on weekdays. For example, 1 to 31 December 2026 has 23 Monday-to-Friday days, or 22 after Christmas Day. Excel's NETWORKDAYS uses the same inclusive rule.",
    coverLine: "Weekends, holidays and the inclusive-count trap",
    tags: ["productivity", "calculators", "business", "india", "free-tools"],
    keywords: [
      "working days between two dates",
      "how to calculate working days",
      "business days between dates",
      "working days excluding holidays",
      "networkdays excel",
    ],
    published: "2026-12-01",
    sections: [
      {
        heading: "The short method",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Decide whether both ends count",
                text: "For working days, the usual convention is to include both the start and end date if they are working days.",
              },
              {
                title: "Count the weekdays",
                text: "Count the days in the range that are not weekend days for your organisation.",
              },
              {
                title: "Subtract holidays",
                text: "Remove public or company holidays that fall on those working days. A holiday on a Sunday is already excluded, so do not subtract it twice.",
              },
            ],
          },
          {
            type: "p",
            text: "The [Working Days Calculator](/working-days-calculator) does all three: pick the dates, choose the weekend, paste a holiday list, and it shows the total, the weekend days and holidays skipped, and a list of the working dates you can download as CSV.",
          },
        ],
      },
      {
        heading: "Inclusive vs exclusive counting",
        blocks: [
          {
            type: "p",
            text: "Most counting mistakes come from not deciding whether the end date is included. Two different questions have two different answers:",
          },
          {
            type: "list",
            items: [
              "**Elapsed days (exclusive):** from 1 December to 31 December 2026 is 30 days. This is how far apart the dates are, and how the [Date Difference Calculator](/date-difference-calculator) counts by default.",
              "**Days on which something happens (inclusive):** the same range contains 31 calendar days. Leave from Monday 7 December to Friday 11 December 2026 is 5 working days, not 4.",
            ],
          },
          {
            type: "p",
            text: "Working-day counts are nearly always inclusive. Excel, Google Sheets and the KissThePDF calculator all count both ends. If a contract says \"within 10 working days of\" a date, the day of the event itself is usually not counted, so read the clause and, when money depends on it, check with the other party.",
          },
        ],
      },
      {
        heading: "Weekends are not the same everywhere",
        blocks: [
          {
            type: "p",
            text: "A Saturday-Sunday weekend is the most common, but not universal. Many Gulf countries use Friday-Saturday, some workplaces in India work six days a week with only Sunday off, and Indian banks close on the second and fourth Saturdays plus every Sunday. The difference adds up quickly:",
          },
          {
            type: "table",
            caption: "Working days in January 2027 with 26 January (Republic Day) as a holiday",
            headers: ["Weekend rule", "Working days", "How it is counted"],
            rows: [
              ["Saturday and Sunday", "20", "21 weekdays minus Republic Day"],
              ["Sunday only", "25", "26 non-Sundays minus Republic Day"],
              ["Sunday plus 2nd and 4th Saturday", "23", "25 minus 9 and 23 January"],
            ],
          },
          {
            type: "p",
            text: "The calculator has presets for each of these, plus Friday only, no weekend, and individual day toggles.",
          },
        ],
      },
      {
        heading: "Adding public holidays",
        blocks: [
          {
            type: "p",
            text: "Holiday lists differ by country, state and employer. In India, the central government publishes a list of gazetted holidays, but states add their own and banks follow state lists under the Negotiable Instruments Act. In the US, federal holidays apply to government offices while private employers choose their own. Use the list that actually applies to the people doing the work.",
          },
          {
            type: "list",
            items: [
              "Paste holidays one per line in almost any date format, such as 2026-12-25 or 25 Dec 2026, with an optional name after the date.",
              "If a holiday falls on a weekend and your employer gives a substitute day off, add the substitute date as well.",
              "For half-days, decide in advance whether they count as working days, because no calculator can guess.",
            ],
          },
          {
            type: "tip",
            text: "Working the other way round, such as \"what date is 15 business days from today?\", use [Add or Subtract Days](/add-subtract-days) with business days turned on.",
          },
        ],
      },
      {
        heading: "Working days vs calendar days in notices and deadlines",
        blocks: [
          {
            type: "p",
            text: "Many deadlines are written in one unit and quietly read in the other. A notice period of \"30 days\" usually means calendar days; \"15 working days\" excludes weekends and holidays and can stretch over three calendar weeks or more. Delivery estimates, refund windows, statutory response times and service-level agreements each define their own unit, so check the wording before you count.",
          },
          {
            type: "p",
            text: "A quick sanity check: with a Saturday-Sunday weekend, five working days is one calendar week, so 20 working days is about four weeks and slightly more when a public holiday falls in the range. If your count is far from that, look for a mistake in the weekend setting or the holiday list.",
          },
        ],
      },
      {
        heading: "Excel NETWORKDAYS compared",
        blocks: [
          {
            type: "p",
            text: "If you already work in a spreadsheet, Excel and Google Sheets do this well:",
          },
          {
            type: "list",
            items: [
              "**=NETWORKDAYS(start, end, holidays)** counts Monday to Friday, both ends inclusive, minus a range of holiday dates. For 1 to 31 December 2026 with 25 December as a holiday, it returns 22.",
              "**=NETWORKDAYS.INTL(start, end, weekend, holidays)** lets you choose the weekend: 7 for Friday-Saturday, 11 for Sunday only, or a seven-character string such as \"0000011\" where 1 marks a non-working day starting from Monday.",
              "**=WORKDAY(start, days, holidays)** goes the other way and returns the date a number of working days later.",
            ],
          },
          {
            type: "p",
            text: "To be fair, spreadsheets are the better choice when the count feeds a payroll sheet or project plan, because the formula updates when the dates change. What they cannot express directly is a rule like \"second and fourth Saturdays off\", which needs a helper formula. A browser calculator is faster for a one-off answer, accepts pasted holidays in loose formats, and lists exactly which dates were counted, which is useful when two people disagree about a deadline.",
          },
          {
            type: "p",
            text: "For deadlines that cross countries, combine this with [how to schedule meetings across time zones](/blog/how-to-schedule-meetings-across-time-zones), since a business day in Mumbai ends before one in New York begins.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How many working days are there between two dates?",
        answer:
          "Count every Monday-to-Friday date in the range, including both the start and end dates, then subtract public holidays that fall on those days. 1 to 31 December 2026 has 23 weekdays, or 22 after Christmas Day.",
      },
      {
        question: "Does NETWORKDAYS include the start date?",
        answer:
          "Yes. Excel's NETWORKDAYS counts both the start and end dates if they are working days. NETWORKDAYS for a single Monday returns 1, not 0.",
      },
      {
        question: "How many working days are in a year?",
        answer:
          "With a Saturday-Sunday weekend, a year has 260 or 261 weekdays, or 262 in some leap years. 2027 has 261. Subtract your public holidays, typically 8 to 15, to get the working days.",
      },
      {
        question: "Should a holiday on a weekend be subtracted?",
        answer:
          "No. It is already excluded as a weekend day. If your employer gives a substitute weekday off, add that substitute date to your holiday list instead.",
      },
    ],
    relatedTools: ["working-days-calculator", "date-difference-calculator", "add-subtract-days", "duration-calculator"],
    relatedPosts: ["how-to-schedule-meetings-across-time-zones", "free-tools-for-students"],
  },
];
