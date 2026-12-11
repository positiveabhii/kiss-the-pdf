import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

export const extraFinanceDefinitions: ToolDefinition[] = [
  {
    id: "loan-payoff-calculator",
    name: "Loan Payoff Calculator",
    description: "See how extra monthly payments or a lump sum shorten your loan and cut total interest.",
    category: "Business",
    href: "/loan-payoff-calculator",
    icon: "Landmark",
    status: "implemented",
    seoTitle: "Loan Payoff Calculator: Extra Payment Savings",
    seoDescription:
      "Calculate how extra monthly payments or a one-time lump sum reduce your loan payoff timeline and save total interest. Includes CSV schedule.",
    keywords: ["loan payoff calculator", "early loan payoff", "extra payment loan calculator", "loan prepayment calculator", "pay off loan faster", "loan interest savings calculator"],
    seoH1: "Loan Payoff Calculator",
    seoH2s: H2("How to Calculate Loan Payoff Savings"),
    introParagraph:
      "Paying even a modest extra amount toward loan principal each month accelerates debt freedom disproportionately because every rupee or dollar knocked off principal stops compounding interest across all remaining years of the note. Enter your remaining balance, annual interest rate (APR), months left on the current schedule, any recurring extra monthly payment toward principal, and an optional one-time lump sum applied upfront on month one. The calculator compares your original baseline payoff schedule side by side against the accelerated plan, highlighting total interest saved, exact months shaved off the repayment horizon, your new monthly outlay, a breakdown chart showing principal versus interest saved, and a full month-by-month amortization schedule downloadable as CSV for tracking mortgages, auto loans, student loans, equipment financing, or personal debt. Nothing you enter is ever stored or transmitted anywhere.",
    howTo: {
      name: "How to Calculate Early Loan Payoff",
      description: "Compare baseline and extra-payment schedules in three steps.",
      steps: [
        { name: "Enter remaining loan terms", text: "Enter balance, interest rate (APR), and months remaining." },
        { name: "Add extra payments", text: "Set an extra monthly payment and optional one-time lump sum." },
        { name: "Review interest saved", text: "See months shaved off, total interest saved, and export the CSV schedule." },
      ],
    },
    faqs: [
      { question: "Should I pay a lump sum early or add monthly extra payments?", answer: "Paying a lump sum earlier removes principal immediately so less interest accrues every month afterward. Consistent monthly prepayments compound similarly over time." },
      { question: "Does extra payment reduce the minimum required EMI?", answer: "Usually no: regular scheduled payments stay fixed until the smaller principal pays off sooner." },
      { question: "Are prepayment penalties included?", answer: "No. Check your lender agreement for prepayment fees on fixed-rate loans." },
      { question: "Can I model a fresh loan EMI from scratch?", answer: "Yes, use the [Loan Calculator](/loan-calculator) or [Mortgage Calculator](/mortgage-calculator) to estimate regular payments first." },
    ],
    relatedTools: ["loan-calculator", "mortgage-calculator", "credit-card-payoff-calculator", "simple-interest-calculator"],
  },
  {
    id: "credit-card-payoff-calculator",
    name: "Credit Card Payoff Calculator",
    description: "Calculate months to pay off credit card debt and total interest under fixed or minimum payments.",
    category: "Business",
    href: "/credit-card-payoff-calculator",
    icon: "CreditCard",
    status: "implemented",
    seoTitle: "Credit Card Payoff Calculator (APR & Schedule)",
    seoDescription:
      "Calculate how many months and how much total interest it takes to pay off a credit card under fixed or minimum monthly payments. Free.",
    keywords: ["credit card payoff calculator", "credit card interest calculator", "minimum payment calculator", "debt payoff calculator", "card apr calculator", "credit card monthly payment"],
    seoH1: "Credit Card Payoff Calculator",
    seoH2s: H2("How to Calculate Credit Card Payoff"),
    introParagraph:
      "High revolving credit card APRs allow low minimum payments to trap balances for years while recurring interest quietly outpaces principal paydowns every billing cycle. Enter your current statement card balance, annual percentage rate (APR), and choose either a fixed monthly payoff target or standard minimum-payment simulation (such as 2.5% of remaining balance with a currency minimum floor). The calculator warns immediately whenever a chosen payment fails to cover first-month interest accrual, computes exact payoff duration in months and years, totals cumulative interest cost alongside initial principal, visualizes the cost split cleanly, and outputs a complete month-by-month payoff balance schedule you can export directly to CSV. All debt modeling calculations, balance projections, and amortization tables execute strictly locally in browser memory with zero remote storage, cloud syncing, or annoying email account sign-up gates.",
    howTo: {
      name: "How to Calculate Credit Card Payoff",
      description: "Estimate debt-free date and card interest in three steps.",
      steps: [
        { name: "Enter balance & APR", text: "Input your statement balance and annual percentage rate." },
        { name: "Pick payment plan", text: "Choose Fixed monthly payment or Minimum payment simulation." },
        { name: "Review payoff timeline", text: "Check payoff months, cumulative interest, and monthly CSV breakdown." },
      ],
    },
    faqs: [
      { question: "Why does the minimum payment take so long?", answer: "Minimum payments shrink as balance drops, keeping small amounts carrying compounding APR interest for many years." },
      { question: "What happens if my payment is below monthly interest?", answer: "Your balance grows rather than shrinking, so the calculator warns you with the exact first-month interest threshold." },
      { question: "Should I check fixed-term personal loan alternatives?", answer: "Compare fixed-term payoff rates in our [Loan Payoff Calculator](/loan-payoff-calculator)." },
      { question: "Is my financial info stored?", answer: "No. Nothing leaves your device." },
    ],
    relatedTools: ["loan-payoff-calculator", "loan-calculator", "compound-interest-calculator", "simple-interest-calculator"],
  },
  {
    id: "depreciation-calculator",
    name: "Depreciation Calculator",
    description: "Calculate asset depreciation schedules with Straight-Line, Double Declining Balance, or SYD.",
    category: "Business",
    href: "/depreciation-calculator",
    icon: "TrendingDown",
    status: "implemented",
    seoTitle: "Depreciation Calculator (SL, DDB, SYD Table)",
    seoDescription:
      "Calculate annual asset depreciation with Straight-Line, Double Declining Balance, and Sum-of-Years-Digits schedules plus CSV export.",
    keywords: ["depreciation calculator", "straight line depreciation", "double declining balance calculator", "asset depreciation schedule", "syd depreciation", "book value depreciation"],
    seoH1: "Asset Depreciation Calculator",
    seoH2s: H2("How to Calculate Depreciation"),
    introParagraph:
      "Track clearly how business equipment, fleet vehicles, commercial machinery, computers, or office fixtures lose accounting book value across their estimated useful life. Enter the initial asset purchase cost, expected salvage residual value at retirement, and useful service life in years, then select Straight-Line for equal yearly write-offs, Double Declining Balance (200% accelerated) for larger early-year accounting/tax deductions bounded cleanly by salvage value, or Sum-of-Years'-Digits (SYD) for stepped front-loaded expense recovery. You immediately get Year 1 depreciation charge, total depreciable cost basis, average annual depreciation, ending book value, and a complete year-by-year accumulated depreciation schedule ready to download as CSV for accounting audit workpapers, annual tax preparation sheets, quarterly bookkeeping entries, or internal fixed-asset tracking registers—computed strictly offline locally in your web browser without uploading confidential business balance sheets to external bookkeeping providers.",
    howTo: {
      name: "How to Build a Depreciation Schedule",
      description: "Compare annual book value and expense in three steps.",
      steps: [
        { name: "Choose method", text: "Pick Straight-Line, Double Declining Balance, or Sum of Years' Digits." },
        { name: "Enter asset values", text: "Input purchase cost, residual salvage value, and useful life in years." },
        { name: "Export schedule", text: "Review Year 1 to end book values and download the table as CSV." },
      ],
    },
    faqs: [
      { question: "Which method gives equal yearly expense?", answer: "Straight-Line divides (Cost − Salvage) evenly across every year of useful life." },
      { question: "Does Double Declining Balance drop below salvage value?", answer: "No. Accounting rules cap the final year expense so ending book value stops at salvage value." },
      { question: "When is Sum-of-Years'-Digits used?", answer: "SYD front-loads higher expenses early on when assets lose more economic utility in initial years." },
      { question: "Can I analyze investment growth instead?", answer: "Use our [CAGR Calculator](/cagr-calculator) or [ROI Calculator](/roi-calculator) for return metrics." },
    ],
    relatedTools: ["cagr-calculator", "roi-calculator", "profit-margin-calculator", "break-even-calculator"],
  },
  {
    id: "overtime-calculator",
    name: "Overtime Pay Calculator",
    description: "Calculate regular, 1.5x overtime, and double-time gross pay plus effective hourly rate.",
    category: "Business",
    href: "/overtime-calculator",
    icon: "Clock",
    status: "implemented",
    seoTitle: "Overtime Calculator: 1.5x & Double-Time Pay",
    seoDescription:
      "Calculate regular pay, time-and-a-half overtime, holiday double-time wages, total gross paycheck, and effective blended hourly rate.",
    keywords: ["overtime calculator", "overtime pay calculator", "time and a half calculator", "double time pay calculator", "hourly overtime pay", "gross overtime wage calculator"],
    seoH1: "Overtime Pay Calculator",
    seoH2s: H2("How to Calculate Overtime Pay"),
    introParagraph:
      "Quickly estimate your total gross paycheck whenever shifts run beyond standard weekly caps or land on weekend and holiday premium tiers. Pick your currency, enter your regular base hourly wage, standard hours worked, overtime hours alongside your overtime multiplier (defaulting to 1.5× time-and-a-half and customizable to any contract multiple), and optional holiday double-time hours (default 2×). The calculator splits regular wage earnings, overtime compensation, double-time holiday pay, total combined hours worked, visual pay breakdown between regular and extra hours, gross total before withholdings, and your true blended effective hourly wage across the full workweek—running strictly privately inside your browser so sensitive wage numbers, shift logs, and gross payroll estimates never leave your own device or touch remote analytics servers or third-party cloud payroll providers while planning staffing budgets or verifying paystubs quickly.",
    howTo: {
      name: "How to Calculate Overtime Earnings",
      description: "Break down regular, 1.5x, and 2x pay in three steps.",
      steps: [
        { name: "Enter base hourly rate", text: "Pick currency and enter your standard hourly wage." },
        { name: "Enter hours & multipliers", text: "Type regular, overtime (1.5×), and double-time (2×) hours." },
        { name: "Review breakdown", text: "See itemized gross pay and blended effective hourly rate." },
      ],
    },
    faqs: [
      { question: "How do you calculate time-and-a-half overtime?", answer: "Multiply your regular hourly wage by 1.5, then multiply by the number of overtime hours worked." },
      { question: "Need to track daily clock-in and clock-out shifts first?", answer: "Log daily start times, end times, and breaks in the [Work Hours Calculator](/work-hours-calculator)." },
      { question: "Does it convert annual salaries to hourly?", answer: "Use the [Hourly to Annual Salary](/hourly-to-annual-salary) tool or [Salary Calculator](/salary-calculator)." },
      { question: "Are payroll taxes deducted?", answer: "No, figures represent gross pay before taxes and deductions." },
    ],
    relatedTools: ["work-hours-calculator", "salary-calculator", "freelance-rate-calculator", "time-calculator"],
  },
  {
    id: "work-hours-calculator",
    name: "Work Hours & Timesheet Calculator",
    description: "Calculate weekly net hours from daily start, end, and break times with overtime and gross pay.",
    category: "Business",
    href: "/work-hours-calculator",
    icon: "CalendarClock",
    status: "implemented",
    seoTitle: "Work Hours Calculator & Weekly Timesheet",
    seoDescription:
      "Log Monday–Sunday start times, end times, and unpaid breaks to compute net hours, overtime hours, and gross weekly pay. Copy timesheet.",
    keywords: ["work hours calculator", "timesheet calculator", "hours worked calculator", "weekly hours calculator", "payroll hours calculator", "daily shift clock calculator"],
    seoH1: "Work Hours & Timesheet Calculator",
    seoH2s: H2("How to Calculate Weekly Work Hours"),
    introParagraph:
      "Turn clock-in and clock-out timestamps across an entire Monday–Sunday workweek into verified payable decimal hours without manual 60-minute arithmetic mistakes. Enter shift start time, end time, and unpaid meal or break minutes for each day of the week—including overnight shifts that cross midnight cleanly—and the weekly timesheet deducts unpaid breaks per day automatically. Configure your hourly pay rate, weekly overtime threshold (40 hours by default), and overtime multiplier (such as 1.5×) to calculate regular hours, overtime hours, decimal hours alongside hh:mm summaries, estimated weekly gross earnings, and a clean tab-separated timesheet log ready to copy straight into spreadsheets or invoices locally without uploading private hourly pay rates, contractor shifts, or employee schedules to any third-party time-tracking server or paid third-party timesheet platforms, giving freelancers, hourly staff, and managers reliable weekly totals instantly in seconds.",
    howTo: {
      name: "How to Calculate Weekly Timesheet Hours",
      description: "Sum daily net hours and gross pay in three steps.",
      steps: [
        { name: "Enter daily shifts", text: "Set start time, end time, and unpaid break minutes for each working day." },
        { name: "Configure pay rules", text: "Set hourly rate, overtime threshold (e.g. 40 hrs), and overtime multiplier." },
        { name: "Copy timesheet", text: "Read total hours and gross earnings or click Copy timesheet." },
      ],
    },
    faqs: [
      { question: "Do overnight shifts past midnight calculate properly?", answer: "Yes. When end time is earlier than start time (e.g. 22:00 to 06:30), the tool rolls cleanly across midnight." },
      { question: "How do decimal hours work for payroll?", answer: "30 minutes equals 0.50 decimal hours and 45 minutes equals 0.75 decimal hours, both shown alongside HH:MM totals." },
      { question: "Can I compute single-day time additions too?", answer: "Yes, check our [Time Calculator](/time-calculator) or [Duration Calculator](/duration-calculator)." },
      { question: "Is my timesheet saved on a server?", answer: "No. Entries live only in your browser." },
    ],
    relatedTools: ["overtime-calculator", "salary-calculator", "time-calculator", "invoice-generator"],
  },
];

export const extraFinanceVariants: ToolVariant[] = [
  {
    slug: "reverse-gst-calculator",
    baseToolId: "gst-calculator",
    label: "Reverse GST",
    toolProps: { mode: "gst", direction: "remove" },
    definition: {
      name: "Reverse GST Calculator",
      description: "Remove GST from an inclusive price to get the base taxable value and CGST/SGST or IGST tax.",
      seoTitle: "Reverse GST Calculator (Remove GST Online)",
      seoDescription:
        "Remove 5%, 12%, 18%, 28% or 40% GST from an inclusive bill amount to find the exact base price and CGST/SGST split. Free.",
      keywords: ["reverse gst calculator", "remove gst calculator", "gst exclusive calculator", "gst back calculation", "extract gst from total"],
      seoH1: "Reverse GST Calculator (Remove GST)",
      introParagraph:
        "When an invoice, retail receipt, or MRP label already includes GST, subtracting the tax rate percentage straight from the gross total produces the wrong base value because GST was originally added on top of 100% of the net taxable amount. This Reverse GST Calculator opens directly in Including GST (remove GST) mode applying the exact legal formula Taxable Value = Total × 100 ÷ (100 + Rate). Type the final GST-inclusive bill amount, select standard CBIC GST slabs (5%, 18%, 40%, jewellery 3%, legacy 12%/28%, or any custom tax rate), and choose intra-state supply (CGST + SGST/UTGST split 50/50) or inter-state supply (IGST) to inspect base taxable price, GST embedded inside the total, and a downloadable CSV multi-slab reference comparison sheet locally in your browser—saving businesses and taxpayers from common reverse-percentage subtraction errors on GST bills.",
      howTo: {
        name: "How to Reverse Calculate GST",
        description: "Extract taxable base price from a GST-inclusive total in three steps.",
        steps: [
          { name: "Enter inclusive total", text: "Type the final GST-inclusive bill price in Amount." },
          { name: "Pick the GST slab", text: "Choose the applied tax slab (e.g. 18%) or enter a custom rate." },
          { name: "Read base value & tax", text: "View the taxable value before tax and exact CGST/SGST or IGST split." },
        ],
      },
      faqs: [
        { question: "Why shouldn't I multiply by 0.18 to remove 18% GST?", answer: "On ₹118 (including 18% GST), 18% of 118 is ₹21.24, which leaves ₹96.76—wrong because ₹100 + 18% = ₹118. Always divide by 1.18." },
        { question: "Does it handle 3% gold and custom slabs?", answer: "Yes, all active CBIC slabs plus custom percentages are supported." },
        { question: "Can I add GST to a base price too?", answer: "Switch Amount is back to Before GST, or visit the [GST Calculator](/gst-calculator)." },
        { question: "Are numbers sent anywhere?", answer: "No, calculations execute locally in your browser." },
      ],
    },
  },
  {
    slug: "profit-calculator",
    baseToolId: "profit-margin-calculator",
    label: "Profit",
    toolProps: { mode: "cost-price" },
    definition: {
      name: "Profit Calculator",
      description: "Calculate gross profit, profit margin, markup, and multi-unit revenue from cost and selling price.",
      seoTitle: "Profit Calculator: Margin, Markup & Net Profit",
      seoDescription:
        "Calculate unit profit, profit percentage, gross margin, markup and total batch earnings from cost, selling price and quantity. Free.",
      keywords: ["profit calculator", "gross profit calculator", "selling profit calculator", "cost vs selling price profit", "markup profit calculator"],
      seoH1: "Profit Calculator",
      introParagraph:
        "Verify quickly whether a product SKU, handmade order, or wholesale batch clears healthy net profit before committing to packaging, marketplace fees, or paid advertising spend. Enter unit cost, selling price per unit, and optional units sold to compute gross profit per unit, profit margin percentage of selling revenue, markup percentage on cost, total batch revenue, and total batch gross profit side by side with visual cost-versus-profit proportions. Need to work backward instead? Switch tabs in seconds to compute the exact selling price needed for a target profit margin percentage or the maximum allowable unit cost at a fixed retail price, and export a quick-reference CSV table mapping prices across common 10%–60% margins cleanly in one click, giving online sellers, retail shopkeepers, and D2C brands fast offline margin modeling right inside their browser.",
      howTo: {
        name: "How to Calculate Profit",
        description: "Find profit per unit, batch profit, and margin in three steps.",
        steps: [
          { name: "Enter cost & selling price", text: "Input what the item costs you and your selling price." },
          { name: "Optional unit count", text: "Add Units sold to compute batch revenue and total profit." },
          { name: "Review metrics", text: "See gross profit, profit margin %, markup %, and reference pricing table." },
        ],
      },
      faqs: [
        { question: "How do I calculate profit per unit?", answer: "Gross profit = Selling Price − Cost Price. Divide profit by selling price for margin % or by cost price for markup %." },
        { question: "Does it show losses when cost exceeds price?", answer: "Yes, negative profit displays clearly as a loss margin." },
        { question: "Need to factor fixed overheads into break-even?", answer: "Use our [Break-Even Calculator](/break-even-calculator) for fixed + variable unit analysis." },
        { question: "Is currency data transmitted anywhere?", answer: "No. Everything runs locally on your device." },
      ],
    },
  },
  {
    slug: "hourly-to-annual-salary",
    baseToolId: "salary-calculator",
    label: "Hourly to Annual",
    toolProps: { period: "hour" },
    definition: {
      name: "Hourly to Annual Salary Calculator",
      description: "Convert an hourly wage into annual, monthly, weekly, and daily salary before taxes.",
      seoTitle: "Hourly to Annual Salary Calculator Online",
      seoDescription:
        "Convert hourly pay to annual, monthly, weekly and daily salary based on custom hours/day, days/week, and paid weeks/year. Free.",
      keywords: ["hourly to annual salary", "hourly wage to yearly salary", "hourly to yearly calculator", "hourly pay converter", "salary breakdown"],
      seoH1: "Hourly to Annual Salary Calculator",
      introParagraph:
        "Comparing an hourly freelance contract, shift role, or part-time gig against a full-time salaried job offer requires converting your hourly rate using realistic daily shifts and paid workweeks. Keep Pay is set to Per hour, select your preferred currency, enter your hourly wage, and adjust daily working hours, days per week, and total paid weeks per year (52 weeks when vacation and public holidays are paid, or lower such as 48 weeks for unpaid time off). The calculator displays annualized gross pay alongside monthly, weekly, and daily salary figures plus total working hours per year—remembering cleanly that a calendar month divides the annual figure by 12 rather than treating a month as just four weeks—all processed privately locally inside your browser without storing confidential pay rates or job offer compensation benchmarks on external servers.",
      howTo: {
        name: "How to Convert Hourly Pay to Yearly Salary",
        description: "Translate hourly wage across all pay periods in three steps.",
        steps: [
          { name: "Enter hourly rate", text: "Keep Pay is set to Per hour and type your hourly rate." },
          { name: "Adjust schedule", text: "Set hours/day, days/week, and paid weeks per year." },
          { name: "Read annual pay", text: "See annual, monthly, weekly, and daily salary totals immediately." },
        ],
      },
      faqs: [
        { question: "What is $25/hour in annual salary?", answer: "At 8 hours/day, 5 days/week, and 52 weeks (2,080 hours), $25/hour equals $52,000 per year before tax." },
        { question: "How do unpaid holidays change annual income?", answer: "Lower Paid weeks per year (for example to 48 or 50 weeks) to exclude unpaid vacation weeks." },
        { question: "Need overtime hours added too?", answer: "Check our [Overtime Pay Calculator](/overtime-calculator) for 1.5x or 2x shifts." },
        { question: "Are figures before taxes?", answer: "Yes, outputs show gross pre-tax compensation." },
      ],
    },
  },
  {
    slug: "annual-to-monthly-salary",
    baseToolId: "salary-calculator",
    label: "Annual to Monthly",
    toolProps: { period: "year" },
    definition: {
      name: "Annual to Monthly Salary Calculator",
      description: "Break down an annual CTC or yearly salary into monthly, weekly, daily, and hourly pay.",
      seoTitle: "Annual to Monthly Salary Calculator Online",
      seoDescription:
        "Convert yearly salary into monthly, weekly, daily and hourly pay equivalents using exact working hours per year. Free, in-browser.",
      keywords: ["annual to monthly salary", "yearly salary to monthly pay", "ctc to monthly salary calculator", "salary per month calculator", "annual pay converter"],
      seoH1: "Annual to Monthly Salary Calculator",
      introParagraph:
        "Employment offer letters typically quote annual salary or annual Cost to Company (CTC), leaving you to divide out what lands per calendar month, week, workday, or hour worked. Starting directly in Per year mode, pick your currency, enter your yearly salary, and refine hours per day, working days per week, and paid weeks per year whenever your schedule differs from a standard 40-hour schedule. The breakdown computes monthly salary (annual ÷ 12 rather than 4 weeks), weekly earnings, daily pay rate, effective hourly rate, and annual working hours total side by side—making it straightforward to compare full-time salaried compensation against freelance day rates or hourly contract compensation offers offline inside your own browser without transmitting confidential offer numbers or salary expectations anywhere online to third-party recruiters, analytics dashboards, or external servers.",
      howTo: {
        name: "How to Convert Yearly Salary to Monthly",
        description: "Break yearly pay into monthly and hourly equivalents in three steps.",
        steps: [
          { name: "Enter annual pay", text: "Pick your currency and type your yearly salary." },
          { name: "Check work schedule", text: "Adjust hours per day, days per week, and paid weeks if non-standard." },
          { name: "Read monthly pay", text: "See monthly, weekly, daily, and hourly gross rates instantly." },
        ],
      },
      faqs: [
        { question: "Does monthly salary divide by 12 or 4 weeks?", answer: "A calendar month is Annual ÷ 12 (about 4.33 weeks), not 4 weeks." },
        { question: "Can I convert hourly back to yearly here?", answer: "Switch Pay is to Per hour or open [Hourly to Annual Salary](/hourly-to-annual-salary)." },
        { question: "Are statutory taxes or PF subtracted?", answer: "No, figures show gross earnings before tax or benefits deductions." },
        { question: "Does it save salary data?", answer: "No. Everything runs locally in your browser." },
      ],
    },
  },
];
