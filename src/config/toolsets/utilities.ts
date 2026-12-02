import type { ToolDefinition } from "@/types";

/** Tool definitions (SEO copy included) for this category. See src/features/tools/kit/README.md. */
export const utilitiesTools: ToolDefinition[] = [
  {
    id: "emi-calculator",
    name: "EMI Calculator",
    description: "Monthly EMI, total interest and a yearly repayment schedule for any loan.",
    category: "Utilities",
    href: "/emi-calculator",
    icon: "Landmark",
    status: "implemented",
    seoTitle: "EMI Calculator: Home, Car & Personal Loan",
    seoDescription:
      "Calculate your loan EMI, total interest and total payment instantly. See a year-by-year repayment schedule and download it as CSV. Free, private, no sign-up.",
    keywords: ["emi calculator", "loan emi calculator", "home loan emi calculator", "car loan emi calculator", "personal loan emi calculator", "emi calculation formula", "loan repayment schedule"],
    seoH1: "EMI Calculator",
    seoH2s: ["How to Calculate Your EMI", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "An EMI (equated monthly instalment) is the fixed amount you pay every month on a home loan, car loan or personal loan until it is repaid. Enter the loan amount, the yearly interest rate and the tenure in years or months, and the calculator shows your monthly EMI, the total interest you will pay over the life of the loan and the total amount repaid. A bar shows how much of what you pay goes to interest, which is the quickest way to see how a longer tenure or a slightly higher rate changes the real cost of borrowing. Below it, a year-by-year schedule shows how much principal and interest you pay each year and the balance that remains, and you can download it as a CSV for Excel or Google Sheets. It uses the standard reducing-balance formula that banks use, works in any currency, and runs entirely in your browser.",
    howTo: {
      name: "How to Calculate a Loan EMI",
      description: "Get your monthly instalment and full schedule in three steps.",
      steps: [
        { name: "Enter the loan", text: "Type the loan amount and pick your currency." },
        { name: "Add rate and tenure", text: "Enter the yearly interest rate and the tenure, in years or months." },
        { name: "Read the results", text: "See your EMI, total interest and the yearly schedule, and download the schedule as CSV if you need it." },
      ],
    },
    faqs: [
      { question: "What formula is used to calculate EMI?", answer: "EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate (yearly rate ÷ 12 ÷ 100) and n is the number of monthly payments. This is the reducing-balance method used by banks." },
      { question: "Does a longer tenure reduce my total cost?", answer: "No. A longer tenure lowers the monthly EMI but increases the total interest you pay, often by a lot. Compare the interest share for two tenures to see the difference." },
      { question: "Is the result exactly what my bank will charge?", answer: "It matches the standard formula. Your bank's figure can differ slightly because of processing fees, insurance, rounding or a different first-month calculation, so treat this as a close estimate." },
      { question: "Can I use it for a 0% interest loan?", answer: "Yes. With a 0% rate the EMI is simply the loan amount divided by the number of months." },
      { question: "Is my information stored?", answer: "No. The calculation runs in your browser and nothing you type is sent or saved." },
    ],
    relatedTools: ["json-formatter", "password-generator", "gradient-generator"],
  },
];
