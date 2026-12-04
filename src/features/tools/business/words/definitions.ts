import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** SEO definitions for the words tools (spread into src/config/toolsets/business.ts). */
export const wordsDefinitions: ToolDefinition[] = [
  {
    id: "amount-in-words",
    name: "Amount in Words",
    description: "Write any amount in words for cheques and invoices: rupees and paise, lakh and crore, or million and billion.",
    category: "Business",
    href: "/amount-in-words",
    icon: "PenLine",
    status: "implemented",
    seoTitle: "Amount in Words: Cheque Writer (₹, $, €, £)",
    seoDescription:
      "Convert an amount to words for a cheque or invoice: Rupees with paise in lakh and crore, or dollars and cents in millions. Title case, capitals and Only. Free.",
    keywords: ["amount in words", "number to words in rupees", "cheque amount in words", "rupees in words", "amount in words converter", "lakh in words", "dollar amount in words", "cheque writer"],
    seoH1: "Amount in Words Converter",
    seoH2s: ["How to Write an Amount in Words", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Writing a cheque, a rent receipt or the total line of an invoice means spelling the amount out, and it is easy to slip on large numbers. Type the figure and this converter writes it the way banks expect: \"Rupees One Lakh Twenty Five Thousand and Fifty Paise Only\" in the Indian system, or \"One Hundred Twenty-Five Thousand Dollars and Fifty Cents\" in the international one. More than twenty currencies use their proper unit names (rupees and paise, dollars and cents, pounds and pence, dirhams and fils, yen with no sub-unit), and the system follows the currency automatically but can be switched. Choose Title Case, UPPER CASE or sentence case, add Only at the end, use British \"and\", or write the cents as a US-style cheque fraction (and 50/100). A cheque preview shows the words next to the figure with the right digit grouping. Decimals are rounded exactly to the currency's smallest unit, with no floating-point surprises. Nothing you type leaves your browser.",
    howTo: {
      name: "How to Convert an Amount to Words",
      description: "Get cheque-ready words in three steps.",
      steps: [
        { name: "Enter the amount", text: "Type the amount in figures, with or without commas." },
        { name: "Pick currency and style", text: "Choose the currency, Indian or International system, letter case and whether to end with Only." },
        { name: "Copy", text: "Copy the words, check them against the cheque preview and write or paste them." },
      ],
    },
    faqs: [
      { question: "How do I write ₹1,50,000 in words on a cheque?", answer: "Rupees One Lakh Fifty Thousand Only. In the Indian system 1,00,000 is one lakh and 1,00,00,000 is one crore. Start at the left edge of the line and end with Only so nothing can be added." },
      { question: "How do I write paise on a cheque?", answer: "Add them after \"and\": ₹2,500.75 is Rupees Two Thousand Five Hundred and Seventy Five Paise Only. Write the figure as 2,500.75 in the box." },
      { question: "What is the difference between the Indian and international systems?", answer: "After thousands, the Indian system groups by two digits: lakh (1,00,000) and crore (1,00,00,000). The international system groups by three: million (1,000,000) and billion (1,000,000,000). So 10 lakh = 1 million and 1 crore = 10 million." },
      { question: "How do US cheques write cents?", answer: "As a fraction of 100 after the dollars: $1,234.56 is One thousand two hundred thirty-four and 56/100 dollars. Tick Cheque fraction to get this format." },
      { question: "Should I write Only at the end?", answer: "Yes on cheques. It stops anyone from adding words after the amount. Invoices often use it too, for example in the Amount in words line of the [Invoice Generator](/invoice-generator)." },
    ],
    relatedTools: ["number-to-words", "invoice-generator", "receipt-generator", "gst-calculator"],
  },
  {
    id: "number-to-words",
    name: "Number to Words",
    description: "Spell out any number in English words: cardinal or ordinal, Indian or international system, one or many at once.",
    category: "Business",
    href: "/number-to-words",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Number to Words Converter (Ordinal Too)",
    seoDescription:
      "Convert numbers to English words: cardinal (twenty-one) or ordinal (twenty-first), Indian lakh and crore or million and billion. Convert whole lists. Free.",
    keywords: ["number to words", "numbers to words converter", "convert number to words", "spell number", "ordinal numbers in words", "number to words indian system", "how to write numbers in words", "number in words"],
    seoH1: "Number to Words Converter",
    seoH2s: ["How to Convert Numbers to Words", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Spell out any number in plain English, from 0 up to 36 digits. Type 1234567 and get \"one million two hundred thirty-four thousand five hundred sixty-seven\", or switch to the Indian system for \"twelve lakh thirty-four thousand five hundred sixty-seven\". The Ordinal option turns numbers into positions such as twenty-first, one hundred third or one millionth, and the numeric form (21st, 103rd) is shown alongside. Decimals are read digit by digit (three point one four), negatives get \"minus\", and you can choose British \"and\" (one hundred and five), hyphens, and sentence, title, upper or lower case. Paste a column of numbers, one per line, to convert a whole list at once and download it as CSV for a spreadsheet. Useful for writing legal documents, cheques, forms, teaching materials and accessible text. The conversion is exact for very large numbers because it works on the digits, not on floating-point maths, and it runs in your browser.",
    howTo: {
      name: "How to Convert a Number to Words",
      description: "Spell out numbers in three steps.",
      steps: [
        { name: "Type or paste numbers", text: "Enter one number, or paste a list with one number per line." },
        { name: "Choose the format", text: "Pick Cardinal or Ordinal, the number system and the letter case." },
        { name: "Copy or download", text: "Copy the words, or for a list, download the table as CSV." },
      ],
    },
    faqs: [
      { question: "How do you write 1,00,000 in words?", answer: "One lakh in the Indian system, or one hundred thousand in the international system. 10,00,000 is ten lakh (one million) and 1,00,00,000 is one crore (ten million)." },
      { question: "What is the difference between cardinal and ordinal numbers?", answer: "Cardinal numbers count (one, two, twenty-one). Ordinal numbers give a position (first, second, twenty-first). Most ordinals add -th; the exceptions are first, second, third, fifth, eighth, ninth, twelfth and tens ending in -ieth (twentieth)." },
      { question: "Should I use hyphens in numbers?", answer: "Yes for compound numbers from twenty-one to ninety-nine (forty-two, seventy-six) in standard English. Indian cheques often leave them out, so the option can be switched off." },
      { question: "Do you say \"and\" in numbers?", answer: "British and Indian English usually do (one hundred and five); American English usually doesn't (one hundred five). Choose either style." },
      { question: "How do I write money amounts?", answer: "Use [Amount in Words](/amount-in-words), which adds the currency (rupees and paise, dollars and cents) and the word Only for cheques." },
    ],
    relatedTools: ["amount-in-words", "roman-numeral-converter", "number-base-converter", "percentage-calculator"],
  },
];

export const wordsVariants: ToolVariant[] = [];
