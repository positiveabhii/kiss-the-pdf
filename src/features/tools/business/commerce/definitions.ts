import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";
import { gstNotice } from "./gst-rates";

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

/** SEO definitions for this group (spread into src/config/toolsets/business.ts). */
export const commerceDefinitions: ToolDefinition[] = [
  {
    id: "gst-calculator",
    name: "GST Calculator",
    description: "Add or remove GST at any slab and see the CGST, SGST or IGST split.",
    category: "Business",
    href: "/gst-calculator",
    icon: "ReceiptIndianRupee",
    status: "implemented",
    seoTitle: "GST Calculator: Add or Remove GST Online",
    seoDescription:
      "Add or remove GST at 5%, 18%, 40%, 12%, 28% or any rate and see the CGST, SGST or IGST split, with sourced rates. Free, in your browser.",
    keywords: ["gst calculator", "gst calculator online", "reverse gst calculator", "gst inclusive calculator", "cgst sgst calculator", "igst calculator", "18% gst calculator", "how to calculate gst"],
    seoH1: "GST Calculator",
    notice: gstNotice(),
    seoH2s: H2("How to Calculate GST"),
    introParagraph:
      "Work out GST in both directions: add it to a price before tax, or pull it out of a price that already includes it. Pick one of the Indian GST rates in force since 22 September 2025 (5%, 18% or 40%, the special 3% for gold and jewellery, 1.5% for cut diamonds and precious stones, 0.25% for rough diamonds, or 0%) or type any custom rate, and the calculator shows the taxable value, the GST amount and the total. 12% and 28% are in the list too, each with a note on when it still applies (some bricks; tobacco until 31 January 2026). Choose whether the sale is within one state or between states and you get the correct split: half as CGST and half as SGST or UTGST for intra-state supplies, or the whole amount as IGST for inter-state supplies, imports and exports. A table compares the same amount at every current slab, downloadable as CSV. Under the calculator you see the date the rates were last checked and links to the official CBIC notifications. Nothing you enter is sent anywhere.",
    howTo: {
      name: "How to Calculate GST",
      description: "Add or remove GST and see the tax split in four steps.",
      steps: [
        { name: "Enter the amount", text: "Type the price and pick the currency." },
        { name: "Choose the direction", text: "Pick Before GST to add tax, or Including GST to remove it from a GST-inclusive price." },
        { name: "Pick the rate", text: "Select a GST rate slab, or Custom rate and type your own." },
        { name: "Pick the supply type", text: "Choose Same state for CGST + SGST or Other state for IGST, then read or copy the results." },
      ],
    },
    faqs: [
      { question: "How do I calculate GST on an amount?", answer: "GST = amount × rate ÷ 100, and the total = amount + GST. For example, 18% GST on ₹10,000 is ₹1,800, so the total is ₹11,800." },
      { question: "How do I remove GST from an inclusive price (reverse GST)?", answer: "Taxable value = inclusive price × 100 ÷ (100 + rate). For ₹11,800 at 18%: 11,800 × 100 ÷ 118 = ₹10,000, so the GST inside it is ₹1,800. Don't just subtract 18% of ₹11,800; that gives the wrong answer." },
      { question: "When is GST split into CGST and SGST?", answer: "When the seller and the place of supply are in the same state or union territory. The tax is shared equally, so 18% GST is 9% CGST plus 9% SGST (or UTGST). For a supply to another state it is charged as 18% IGST instead." },
      { question: "What are the GST rates now?", answer: "Since 22 September 2025 ([CBIC Notification 9/2025-Central Tax (Rate)](https://taxinformation.cbic.gov.in/view-pdf/1010436/ENG/Notifications), after the 56th GST Council meeting) the main rates on goods are 5% and 18%, with 40% for luxury and sin goods; 3% on gold, silver and jewellery, 1.5% on cut and polished diamonds and 0.25% on rough diamonds remain. 12% was not dropped for everything: some bricks and roofing tiles stay at 12% with input tax credit ([Notification 14/2025-Central Tax (Rate)](https://taxinformation.cbic.gov.in/view-pdf/1010441/ENG/Notifications)). Pan masala, tobacco and cigarettes stayed at 28% until 31 January 2026 and are 40% from 1 February 2026, with biris at 18% ([Notification 19/2025-Central Tax (Rate)](https://comtax.wb.gov.in/GST/GST_PPU/GST_Updates_Dec_2025.pdf), Government of West Bengal summary). The rates here were last checked on 4 December 2026." },
      { question: "Which GST rate applies to my product or service?", answer: "It depends on the HSN code for goods or the SAC code for services in the official rate schedule, and some services have conditional rates (for example with or without input tax credit). Rates are revised by the GST Council from time to time, so confirm the rate on [CBIC's tax information portal](https://taxinformation.cbic.gov.in/) or with your accountant before you invoice. Use Custom rate for anything not listed." },
      { question: "What is 18% GST on ₹500?", answer: "₹90, so the total is ₹590. Within one state that is ₹45 CGST plus ₹45 SGST; for a supply to another state it is ₹90 IGST. If ₹500 already includes 18% GST, the GST inside it is ₹76.27 and the taxable value is ₹423.73 (500 × 100 ÷ 118). Choose Before GST or Including GST above to get the same figures for any amount and rate." },
      { question: "Can I make a GST invoice with these figures?", answer: "Yes. The [GST invoice generator](/gst-invoice-generator) adds GSTIN, HSN/SAC codes and the CGST/SGST or IGST split for you and downloads a PDF." },
    ],
    relatedTools: ["invoice-generator", "profit-margin-calculator", "discount-calculator", "amount-in-words"],
  },
  {
    id: "profit-margin-calculator",
    name: "Profit Margin Calculator",
    description: "Gross profit, margin and markup from cost and price, or the price for a target margin.",
    category: "Business",
    href: "/profit-margin-calculator",
    icon: "TrendingUp",
    status: "implemented",
    seoTitle: "Profit Margin Calculator (Margin & Markup)",
    seoDescription:
      "Profit margin calculator: get margin and markup from cost and price, or the price for a target margin, with a margin price table. Free.",
    keywords: ["profit margin calculator", "margin calculator", "gross margin calculator", "how to calculate profit margin", "selling price calculator", "margin vs markup", "profit percentage calculator"],
    seoH1: "Profit Margin Calculator",
    seoH2s: H2("How to Calculate Profit Margin"),
    introParagraph:
      "Find out how much of every sale you actually keep. The calculator works three ways: enter cost and selling price to get gross profit, profit margin and markup; enter cost and a target margin to get the selling price you need; or enter a selling price and margin to see the most an item may cost you. Margin and markup are shown side by side because they are easy to mix up: a 50% markup is only a 33.3% margin, and pricing on the wrong one quietly eats your profit. Add the number of units to see revenue and profit for a batch or a month of sales. A table lists the selling price for common margins from 10% to 60% at your cost, so you can pick a price point quickly and download the table as CSV. Retailers, resellers, makers selling online and service businesses can all use it, in any currency. Everything is calculated locally in your browser.",
    howTo: {
      name: "How to Calculate Profit Margin",
      description: "Get margin, markup and a price in three steps.",
      steps: [
        { name: "Choose what to calculate", text: "Pick Margin from cost and price, Price from cost and margin, or Max cost from price and margin." },
        { name: "Enter the numbers", text: "Type the cost per unit, the selling price or the target margin, and optionally the units sold." },
        { name: "Read the results", text: "See profit, margin and markup, and use the table to compare prices for other margins." },
      ],
    },
    faqs: [
      { question: "What is the profit margin formula?", answer: "Profit margin = (selling price − cost) ÷ selling price × 100. An item that costs 60 and sells for 100 has a profit of 40 and a margin of 40%." },
      { question: "What is the difference between margin and markup?", answer: "Margin is profit as a share of the selling price; markup is profit as a share of cost. With cost 60 and price 100, the margin is 40% but the markup is 66.7%. Markup = margin ÷ (1 − margin)." },
      { question: "How do I find the selling price for a target margin?", answer: "Price = cost ÷ (1 − margin). For a 30% margin on a cost of 70: 70 ÷ 0.7 = 100. Adding 30% to cost (91) would only give a 23% margin." },
      { question: "Is this gross margin or net margin?", answer: "Gross margin: it uses the cost of the item only. Net margin also subtracts overheads such as rent, salaries and ads. Use the [break-even calculator](/break-even-calculator) to see how fixed costs change the picture." },
      { question: "What is a good profit margin?", answer: "It depends on the industry. Grocery and fuel often run on single-digit gross margins, while software, cosmetics and many services run above 50%. Compare against businesses like yours rather than a single rule." },
    ],
    relatedTools: ["markup-calculator", "break-even-calculator", "discount-calculator", "gst-calculator", "invoice-generator"],
  },
  {
    id: "markup-calculator",
    name: "Markup Calculator",
    description: "Selling price from cost and markup, or the markup from cost and price, with the matching margin.",
    category: "Business",
    href: "/markup-calculator",
    icon: "Tags",
    status: "implemented",
    seoTitle: "Markup Calculator: Price From Cost & Markup",
    seoDescription:
      "Markup calculator: get selling price from cost and markup, or markup from cost and price, with the matching gross margin and a table. Free.",
    keywords: ["markup calculator", "markup percentage calculator", "price markup calculator", "how to calculate markup", "markup formula", "markup to margin", "cost plus pricing calculator"],
    seoH1: "Markup Calculator",
    seoH2s: H2("How to Calculate Markup"),
    introParagraph:
      "Markup pricing, also called cost-plus pricing, means adding a percentage to what something costs you. This calculator does it in either direction: enter the cost and a markup to get the selling price, or enter cost and price to find the markup you are already charging. Every result also shows the gross margin, the profit per unit and the price multiplier, because a markup and a margin with the same number are very different things: doubling the cost is a 100% markup but only a 50% margin. A table lists the price, profit and margin for common markups from 10% to 200% on your cost, which is handy for wholesalers setting retail prices, restaurants costing a menu and contractors adding a percentage for materials. Download the table as CSV to keep with your price list. It works in any currency, and nothing is uploaded: the calculation happens in your browser.",
    howTo: {
      name: "How to Calculate Markup",
      description: "Get a selling price or a markup percentage in three steps.",
      steps: [
        { name: "Choose the mode", text: "Pick Price from cost and markup, or Markup from cost and price." },
        { name: "Enter cost and markup or price", text: "Type the cost per unit and either the markup percentage or the selling price." },
        { name: "Check margin and table", text: "Read the selling price, profit and margin, and compare common markups in the table." },
      ],
    },
    faqs: [
      { question: "What is the markup formula?", answer: "Markup % = (price − cost) ÷ cost × 100, and price = cost × (1 + markup ÷ 100). A cost of 400 with a 50% markup gives a price of 600." },
      { question: "How do I convert markup to margin?", answer: "Margin = markup ÷ (1 + markup). A 50% markup is 0.5 ÷ 1.5 = 33.3% margin; a 100% markup is a 50% margin." },
      { question: "Why is my margin lower than my markup?", answer: "Both use the same profit, but markup divides it by the smaller cost and margin divides it by the larger price, so the markup number is always higher. See the [profit margin calculator](/profit-margin-calculator) to price for a target margin." },
      { question: "What markup should I use?", answer: "Common starting points are about 50% for general retail, 100% (keystone) for clothing and gifts, and higher for food service. Check that the price still covers your overheads with the [break-even calculator](/break-even-calculator)." },
    ],
    relatedTools: ["profit-margin-calculator", "break-even-calculator", "gst-calculator", "discount-calculator", "quotation-generator"],
  },
  {
    id: "break-even-calculator",
    name: "Break-Even Calculator",
    description: "Units and sales needed to cover fixed costs, plus the volume for a target profit.",
    category: "Business",
    href: "/break-even-calculator",
    icon: "Scale",
    status: "implemented",
    seoTitle: "Break-Even Calculator: Units & Sales Needed",
    seoDescription:
      "Break-even calculator for units and sales from fixed costs, price and variable cost. Add a target profit, see other volumes. Free, private.",
    keywords: ["break even calculator", "break even point calculator", "break even analysis", "how to calculate break even point", "break even formula", "contribution margin calculator", "break even units"],
    seoH1: "Break-Even Calculator",
    seoH2s: H2("How to Calculate Your Break-Even Point"),
    introParagraph:
      "Before you launch a product, sign a lease or hire someone, it helps to know how many sales it takes just to stop losing money. Enter your fixed costs for a period (rent, salaries, subscriptions, loan payments), the selling price per unit and the variable cost of each unit (materials, packaging, delivery, payment fees). The calculator returns the break-even point in units and in sales value, the contribution each sale makes towards fixed costs, and the contribution margin ratio. Add a target profit to see how many units you need to reach it. A table then shows revenue, total cost and profit or loss at half, three-quarters, one, one and a half, two and three times the break-even volume, so you can see how quickly profit grows once you pass it. If the price does not cover the variable cost, it tells you plainly that break-even is impossible. It runs entirely in your browser.",
    howTo: {
      name: "How to Calculate a Break-Even Point",
      description: "Find the sales you need in three steps.",
      steps: [
        { name: "Enter fixed costs", text: "Type the costs that stay the same each period, such as rent and salaries." },
        { name: "Enter price and variable cost", text: "Add the selling price per unit and the variable cost per unit, and optionally a target profit." },
        { name: "Read the break-even point", text: "See the units and sales needed, the contribution per unit and the profit table." },
      ],
    },
    faqs: [
      { question: "What is the break-even formula?", answer: "Break-even units = fixed costs ÷ (price per unit − variable cost per unit). With fixed costs of 10,000, a price of 50 and a variable cost of 30, you need 10,000 ÷ 20 = 500 units." },
      { question: "What is contribution margin?", answer: "It is what each sale contributes towards fixed costs and then profit: price − variable cost. As a ratio, it is that amount ÷ price. A 40% ratio means 40 of every 100 in sales covers fixed costs." },
      { question: "How do I include a profit target?", answer: "Units for a target = (fixed costs + target profit) ÷ contribution per unit. Enter the target in the optional field to see it." },
      { question: "What if I sell several products?", answer: "Use a weighted average price and variable cost based on your sales mix, or run the calculator once per product with its share of fixed costs." },
      { question: "How can I lower my break-even point?", answer: "Raise the price, cut the variable cost per unit or reduce fixed costs. Use the [profit margin calculator](/profit-margin-calculator) to test price changes." },
    ],
    relatedTools: ["profit-margin-calculator", "markup-calculator", "revenue-projection-calculator", "roi-calculator", "emi-calculator"],
  },
  {
    id: "revenue-projection-calculator",
    name: "Revenue Projection Calculator",
    description: "Project monthly, quarterly or yearly revenue at a steady growth rate, with a period table.",
    category: "Business",
    href: "/revenue-projection-calculator",
    icon: "ChartLine",
    status: "implemented",
    seoTitle: "Revenue Projection Calculator (Growth Rate)",
    seoDescription:
      "Revenue projection calculator using monthly, quarterly or yearly growth. See totals, run rate and a downloadable period-by-period table.",
    keywords: ["revenue projection calculator", "revenue growth calculator", "sales forecast calculator", "monthly revenue projection", "mrr growth calculator", "revenue forecast", "annual run rate calculator"],
    seoH1: "Revenue Projection Calculator",
    seoH2s: H2("How to Project Revenue"),
    introParagraph:
      "Turn a growth assumption into numbers you can plan with. Enter your current revenue for a month, quarter or year, the growth rate you expect each period and how many periods to project, and the calculator compounds it forward. You get the total revenue over the whole projection, the revenue in the final period, how many times larger it is than today, the equivalent yearly growth rate and the annual run rate at the end. A period-by-period table shows each period's revenue, the change from the one before and the running total, and you can download it as CSV for a pitch deck, a budget or a hiring plan. Negative growth works too, for modelling churn or a seasonal dip. Founders tracking monthly recurring revenue, shop owners planning stock and freelancers setting income goals all use this kind of projection. Try a cautious, an expected and an ambitious rate side by side. Nothing leaves your browser.",
    howTo: {
      name: "How to Project Revenue",
      description: "Build a revenue projection in three steps.",
      steps: [
        { name: "Pick the period", text: "Choose Monthly, Quarterly or Yearly and enter the current revenue for one period." },
        { name: "Set growth and length", text: "Enter the growth per period and the number of periods to project." },
        { name: "Review the table", text: "Read the totals and run rate, then download the period table as CSV." },
      ],
    },
    faqs: [
      { question: "How is projected revenue calculated?", answer: "Each period's revenue = starting revenue × (1 + growth rate)^(period − 1). At 10% monthly growth, 1,000 becomes 1,100 in month 2 and 1,210 in month 3." },
      { question: "How do I convert monthly growth to yearly growth?", answer: "Yearly growth = (1 + monthly rate)^12 − 1. 5% a month compounds to about 79.6% a year, not 60%." },
      { question: "What is annual run rate?", answer: "The latest period's revenue scaled to a year: monthly revenue × 12 or quarterly revenue × 4. It shows what a year would look like if revenue stayed at that level." },
      { question: "How accurate is a straight-line growth projection?", answer: "It is a planning tool, not a forecast. Real growth slows as you scale and swings with seasons, so compare several rates and update the projection with actual numbers." },
    ],
    relatedTools: ["break-even-calculator", "cagr-calculator", "roi-calculator", "conversion-rate-calculator", "compound-interest-calculator"],
  },
  {
    id: "commission-calculator",
    name: "Commission Calculator",
    description: "Sales commission at a flat or tiered rate, with base pay and total earnings.",
    category: "Business",
    href: "/commission-calculator",
    icon: "Handshake",
    status: "implemented",
    seoTitle: "Commission Calculator: Flat & Tiered Rates",
    seoDescription:
      "Commission calculator for flat or tiered rates above a target, with base pay and effective rate. Suits sales agents and brokers. Free.",
    keywords: ["commission calculator", "sales commission calculator", "how to calculate commission", "tiered commission calculator", "commission percentage calculator", "real estate commission calculator", "broker commission calculator"],
    seoH1: "Commission Calculator",
    seoH2s: H2("How to Calculate Commission"),
    introParagraph:
      "Check a payslip, compare job offers or work out what to pay your sales team. Enter the sales amount and the commission rate to see the commission earned and the amount the seller keeps. Turn on the tiered option when a higher rate applies above a target: the base rate is paid on sales up to the threshold and the higher rate only on the part above it, which is how most accelerator plans work. Add a fixed base salary to see total pay for the period, and the effective commission rate across all sales. It suits salespeople on base plus commission, property agents and brokers who earn a percentage of a deal, affiliate marketers and businesses paying resellers. Change any number and the results update instantly, in any currency. If a plan pays the higher rate on the whole amount once a target is hit, run it as a flat rate at the higher percentage. All the arithmetic happens in your browser.",
    howTo: {
      name: "How to Calculate Sales Commission",
      description: "Work out commission and total pay in three steps.",
      steps: [
        { name: "Enter sales and rate", text: "Type the sales amount and the commission rate, and any base pay." },
        { name: "Add a tier if needed", text: "Turn on the tiered option and enter the target and the rate above it." },
        { name: "Read your earnings", text: "See the commission, effective rate and total pay including base." },
      ],
    },
    faqs: [
      { question: "How do I calculate commission?", answer: "Commission = sales × rate ÷ 100. A 5% commission on 5,00,000 in sales is 25,000." },
      { question: "How does tiered commission work?", answer: "The base rate applies to sales up to the threshold and the higher rate to the amount above it. At 5% up to 1,00,000 and 8% above, sales of 1,50,000 earn 5,000 + 4,000 = 9,000, an effective 6%." },
      { question: "What is an effective commission rate?", answer: "Total commission ÷ total sales × 100. It shows the single rate that would pay the same amount, which makes tiered plans easy to compare." },
      { question: "Is commission taxed?", answer: "Usually yes, as part of employment or business income. These figures are before tax; check the rules where you work." },
    ],
    relatedTools: ["salary-calculator", "profit-margin-calculator", "freelance-rate-calculator", "invoice-generator", "gst-calculator"],
  },
  {
    id: "salary-calculator",
    name: "Salary Calculator",
    description: "Convert pay between hourly, daily, weekly, monthly and yearly.",
    category: "Business",
    href: "/salary-calculator",
    icon: "Wallet",
    status: "implemented",
    seoTitle: "Salary Calculator: Hourly to Yearly & Back",
    seoDescription:
      "Salary calculator that converts pay between hourly, daily, weekly, monthly and yearly using your own hours and paid weeks. Free, private.",
    keywords: ["salary calculator", "hourly to salary calculator", "salary to hourly calculator", "annual salary to monthly", "monthly salary to hourly", "per hour salary calculator", "yearly income calculator", "ctc to monthly salary"],
    seoH1: "Salary Calculator",
    seoH2s: H2("How to Convert Salary Between Periods"),
    introParagraph:
      "Compare a job offer quoted per year with a contract quoted per day, or find out what your monthly salary is worth per hour. Enter any amount, say whether it is per hour, day, week, month or year, and see all five figures at once. Unlike calculators that assume a fixed 40-hour week, this one uses your own working pattern: hours per day, days per week and paid weeks per year, so a six-day week, a 9-hour day or unpaid time off are all handled correctly. A month is calculated as one twelfth of a year, which is how monthly salaries and CTC are normally divided, rather than four weeks. The total working hours per year are shown too. It is useful for freelancers setting rates, employees comparing offers, part-timers and anyone budgeting from an hourly wage. Results are before tax and deductions and work in any currency. Everything runs locally in your browser.",
    howTo: {
      name: "How to Convert Your Salary",
      description: "See hourly, daily, weekly, monthly and yearly pay in three steps.",
      steps: [
        { name: "Enter your pay", text: "Type the amount and choose whether it is per hour, day, week, month or year." },
        { name: "Set your working pattern", text: "Enter hours per day, days per week and paid weeks per year." },
        { name: "Compare the figures", text: "Read pay for every period and copy any value." },
      ],
    },
    faqs: [
      { question: "How do I convert an hourly wage to a yearly salary?", answer: "Yearly = hourly rate × hours per day × days per week × paid weeks per year. At 25 an hour, 8 hours, 5 days and 52 weeks: 25 × 2,080 = 52,000 a year." },
      { question: "How do I convert a monthly salary to hourly?", answer: "Hourly = monthly × 12 ÷ (hours per day × days per week × weeks per year). 1,00,000 a month at 8 hours, 5 days and 52 weeks is 12,00,000 ÷ 2,080 ≈ 576.92 an hour." },
      { question: "Why isn't a month equal to 4 weeks?", answer: "A year has 52 weeks, so a month averages 52 ÷ 12 ≈ 4.33 weeks. Multiplying weekly pay by 4 understates monthly pay by about 8%." },
      { question: "Are these figures before or after tax?", answer: "Before tax, provident fund and other deductions. They convert gross pay between periods." },
      { question: "What should I enter for paid weeks per year?", answer: "Use 52 if holidays and leave are paid. If you are a contractor who isn't paid for time off, subtract those weeks, for example 52 − 6 = 46." },
    ],
    relatedTools: ["freelance-rate-calculator", "commission-calculator", "inflation-calculator", "sip-calculator", "emi-calculator"],
  },
  {
    id: "freelance-rate-calculator",
    name: "Freelance Rate Calculator",
    description: "The hourly and day rate you need to hit a take-home income after tax and expenses.",
    category: "Business",
    href: "/freelance-rate-calculator",
    icon: "Laptop",
    status: "implemented",
    seoTitle: "Freelance Rate Calculator: Hourly & Day Rate",
    seoDescription:
      "Freelance rate calculator: find the hourly and day rate you need from income goal, expenses, tax, billable hours and time off. Free.",
    keywords: ["freelance rate calculator", "freelance hourly rate calculator", "how much to charge as a freelancer", "consultant rate calculator", "day rate calculator", "contractor rate calculator", "freelancer pricing"],
    seoH1: "Freelance Rate Calculator",
    seoH2s: H2("How to Calculate Your Freelance Rate"),
    introParagraph:
      "Most new freelancers underprice because they divide a salary by 2,080 hours and forget that a freelancer pays their own tax and costs and can't bill every hour. This calculator starts from the take-home income you want and works backwards. Add your yearly business expenses (equipment, software, internet, insurance, an accountant), your effective income tax rate, the hours a week you can realistically invoice and the weeks you'll take off for holidays, sickness and quiet spells. An optional buffer adds a margin for savings and slow months. You get the minimum hourly rate, the day rate for your working day, weekly billing, the revenue you need per month and per year, and a rounded figure to quote. A bar shows how the revenue splits between take-home pay, tax, expenses and buffer. It suits designers, developers, writers, consultants and tutors in any country and currency. The calculation runs in your browser only.",
    howTo: {
      name: "How to Calculate a Freelance Rate",
      description: "Find your minimum rate in four steps.",
      steps: [
        { name: "Set your income goal", text: "Enter the yearly take-home income you want and your business expenses." },
        { name: "Add tax", text: "Enter your effective income tax rate." },
        { name: "Set billable time", text: "Enter billable hours per week, weeks off per year and an optional buffer." },
        { name: "Read your rate", text: "See the minimum hourly rate, day rate and monthly revenue target." },
      ],
    },
    faqs: [
      { question: "How do I calculate my freelance hourly rate?", answer: "Rate = (expenses + take-home ÷ (1 − tax rate)) × (1 + buffer) ÷ (billable hours per week × working weeks). For 60,000 take-home, 10,000 expenses, 25% tax and 25 hours × 46 weeks: (10,000 + 80,000) ÷ 1,150 ≈ 78.26 an hour." },
      { question: "How many billable hours should I assume?", answer: "Fewer than you work. Admin, sales, invoicing and learning take time, so 20–30 billable hours a week is typical for a full-time freelancer." },
      { question: "How do I set a day rate?", answer: "Multiply the hourly rate by the hours in your working day, usually 8. Many freelancers then round up and offer a small discount for weekly bookings." },
      { question: "Should I charge the minimum rate?", answer: "No. It is the floor that meets your goal. Price higher if you have specialist skills or strong demand; check the market for your field." },
      { question: "How do I bill clients?", answer: "Track hours and turn them into an invoice with the [invoice generator](/invoice-generator). Add GST with the [GST calculator](/gst-calculator) if you are registered." },
    ],
    relatedTools: ["salary-calculator", "invoice-generator", "gst-calculator", "profit-margin-calculator", "quotation-generator"],
  },
  {
    id: "roi-calculator",
    name: "ROI Calculator",
    description: "Return on investment, net gain and annualised ROI over any holding period.",
    category: "Business",
    href: "/roi-calculator",
    icon: "BadgePercent",
    status: "implemented",
    seoTitle: "ROI Calculator with Annualized Return",
    seoDescription:
      "ROI calculator with net gain, money multiple and annualized return over any period, from the amount invested and returned. Free, private.",
    keywords: ["roi calculator", "return on investment calculator", "annualized roi calculator", "how to calculate roi", "roi formula", "investment return calculator", "roi percentage"],
    seoH1: "ROI Calculator",
    seoH2s: H2("How to Calculate ROI"),
    introParagraph:
      "Return on investment tells you how much an investment gained or lost relative to what it cost. Enter the amount you put in, including fees, and the amount you got back, including any income such as rent or dividends, and you get the ROI percentage, the net gain or loss and the money multiple. Because a 50% return means something very different over one year than over ten, the calculator also takes the holding period and shows the annualised ROI: the steady yearly rate that would turn your investment into the final amount. That makes it fair to compare a property you held for seven years with a project that paid back in eighteen months, or a marketing campaign with a fixed deposit. Use decimals for part years. It works for shares, property, equipment, business projects and side hustles in any currency. Everything is calculated in your browser and nothing is stored.",
    howTo: {
      name: "How to Calculate ROI",
      description: "Get ROI and annualised ROI in three steps.",
      steps: [
        { name: "Enter the investment", text: "Type the amount invested, including fees and costs." },
        { name: "Enter the return", text: "Type the final value, including any income received along the way." },
        { name: "Add the holding period", text: "Enter how many years you held it to see the annualised ROI." },
      ],
    },
    faqs: [
      { question: "What is the ROI formula?", answer: "ROI = (final value − amount invested) ÷ amount invested × 100. Investing 10,000 and getting back 15,000 is a 50% ROI." },
      { question: "What is annualised ROI?", answer: "The yearly rate that gives the same result: (final ÷ invested)^(1 ÷ years) − 1. 10,000 growing to 15,000 over 3 years is about 14.47% a year, not 16.7%." },
      { question: "Is annualised ROI the same as CAGR?", answer: "Yes, for a single investment with no money added or withdrawn they are the same calculation. See the [CAGR calculator](/cagr-calculator) for growth between two values." },
      { question: "What should I include in the investment cost?", answer: "Everything you paid to make and hold it: purchase price, fees, taxes, repairs and running costs. Leaving costs out overstates ROI." },
      { question: "What is a good ROI?", answer: "Compare it with a safe alternative for the same period, such as a [fixed deposit](/fd-calculator), and with inflation. A return below inflation loses buying power." },
    ],
    relatedTools: ["cagr-calculator", "roas-calculator", "compound-interest-calculator", "break-even-calculator", "inflation-calculator"],
  },
  {
    id: "roas-calculator",
    name: "ROAS Calculator",
    description: "Return on ad spend, ACoS, break-even ROAS and profit after ads.",
    category: "Business",
    href: "/roas-calculator",
    icon: "Megaphone",
    status: "implemented",
    seoTitle: "ROAS Calculator: Return on Ad Spend",
    seoDescription:
      "ROAS calculator with ACoS, break-even ROAS from your margin and profit after ads. For Google, Meta and Amazon campaigns. Free and private.",
    keywords: ["roas calculator", "return on ad spend calculator", "break even roas calculator", "how to calculate roas", "acos calculator", "roas formula", "target roas"],
    seoH1: "ROAS Calculator",
    seoH2s: H2("How to Calculate ROAS"),
    introParagraph:
      "Return on ad spend shows how much revenue each unit of advertising brings back, but a high ROAS can still lose money if your margins are thin. Enter the ad spend and the revenue attributed to the campaign to get ROAS as a ratio and a percentage, plus ACoS (advertising cost of sale), the metric Amazon sellers use. Add your gross margin and the calculator also works out your break-even ROAS, the profit or loss left after paying for the ads, and tells you plainly whether the campaign clears break-even. For example, at a 40% margin you need at least 2.5 : 1 just to cover the ad cost, so a 3 : 1 campaign is only slightly profitable. It is built for performance marketers, store owners and agencies reporting on Google Ads, Meta, Amazon or marketplace campaigns, in any currency. Nothing you type is uploaded; it runs in your browser.",
    howTo: {
      name: "How to Calculate ROAS",
      description: "Check a campaign's return in three steps.",
      steps: [
        { name: "Enter ad spend", text: "Type what the campaign cost in the period." },
        { name: "Enter revenue", text: "Type the revenue attributed to the campaign." },
        { name: "Add your margin", text: "Enter your gross margin to see break-even ROAS and profit after ads." },
      ],
    },
    faqs: [
      { question: "What is the ROAS formula?", answer: "ROAS = revenue from ads ÷ ad spend. 2,00,000 in revenue from 50,000 in spend is a ROAS of 4 : 1, or 400%." },
      { question: "What is break-even ROAS?", answer: "Break-even ROAS = 1 ÷ gross margin. At a 40% margin it is 1 ÷ 0.4 = 2.5, so any ROAS below 2.5 : 1 loses money on those sales." },
      { question: "What is the difference between ROAS and ACoS?", answer: "They are inverses. ACoS = ad spend ÷ revenue × 100. A ROAS of 4 : 1 is an ACoS of 25%." },
      { question: "What is a good ROAS?", answer: "Any ROAS above your break-even is profitable on the first sale. Many e-commerce brands aim for 3 : 1 to 4 : 1, but the right target depends on margin and repeat purchases." },
      { question: "Is ROAS the same as ROI?", answer: "No. ROAS uses revenue; ROI uses profit. Use the [ROI calculator](/roi-calculator) to measure profit against the total cost." },
    ],
    relatedTools: ["cpc-calculator", "cpm-calculator", "conversion-rate-calculator", "roi-calculator", "profit-margin-calculator"],
  },
  {
    id: "conversion-rate-calculator",
    name: "Conversion Rate Calculator",
    description: "Conversion rate, revenue per visitor and the conversions you'd get at a target rate.",
    category: "Business",
    href: "/conversion-rate-calculator",
    icon: "Filter",
    status: "implemented",
    seoTitle: "Conversion Rate Calculator (Free, Online)",
    seoDescription:
      "Conversion rate calculator from visitors and conversions, plus revenue per visitor and extra sales at a higher target rate. Free, private.",
    keywords: ["conversion rate calculator", "how to calculate conversion rate", "conversion rate formula", "ecommerce conversion rate", "website conversion rate", "revenue per visitor", "landing page conversion rate"],
    seoH1: "Conversion Rate Calculator",
    seoH2s: H2("How to Calculate Conversion Rate"),
    introParagraph:
      "Conversion rate is the share of visitors who do what you want: buy, sign up, book a call or fill in a form. Enter the number of visitors, sessions or leads and the number of conversions to get the rate, the number of visitors it takes to win one conversion and how many left without converting. Add your average order value to see revenue and revenue per visitor, the figure that tells you how much you can afford to pay for traffic. Set a target conversion rate and the calculator shows how many conversions, and how much extra revenue, that improvement would bring from the same traffic, which is a quick way to size the payoff of a redesign or a checkout fix before you start. It suits online shops, SaaS sign-up funnels, landing pages, email campaigns and lead forms. It also catches impossible inputs such as more conversions than visitors. The numbers never leave your browser.",
    howTo: {
      name: "How to Calculate a Conversion Rate",
      description: "Measure and model your conversion rate in three steps.",
      steps: [
        { name: "Enter traffic and conversions", text: "Type the visitors (or sessions or leads) and the conversions for the same period." },
        { name: "Add order value", text: "Optionally enter the average order value to see revenue per visitor." },
        { name: "Set a target", text: "Optionally enter a target conversion rate to see the extra conversions and revenue." },
      ],
    },
    faqs: [
      { question: "What is the conversion rate formula?", answer: "Conversion rate = conversions ÷ visitors × 100. 300 orders from 12,000 visitors is a 2.5% conversion rate." },
      { question: "What is a good conversion rate?", answer: "Online stores commonly convert around 1–4% of visitors, while focused landing pages and lead forms can reach 5–15%. Compare with your own history and similar sites." },
      { question: "Should I use visitors or sessions?", answer: "Either, as long as you are consistent. Per-visitor rates are higher than per-session rates because one person can visit several times before buying." },
      { question: "What is revenue per visitor?", answer: "Revenue ÷ visitors, or conversion rate × average order value. It is the most you can spend per visitor before advertising becomes unprofitable." },
      { question: "How do conversion rate and CTR differ?", answer: "CTR measures clicks on an ad or link; conversion rate measures what happens after the click. Use the [CTR calculator](/ctr-calculator) for the first step of the funnel." },
    ],
    relatedTools: ["ctr-calculator", "roas-calculator", "cpc-calculator", "revenue-projection-calculator", "profit-margin-calculator"],
  },
  {
    id: "ctr-calculator",
    name: "CTR Calculator",
    description: "Click-through rate from impressions and clicks, with CPC and CPM if you add the cost.",
    category: "Business",
    href: "/ctr-calculator",
    icon: "MousePointerClick",
    status: "implemented",
    seoTitle: "CTR Calculator: Click-Through Rate Online",
    seoDescription:
      "CTR calculator for ads, emails and search results: click-through rate from impressions and clicks, plus CPC and CPM if you add cost. Free.",
    keywords: ["ctr calculator", "click through rate calculator", "how to calculate ctr", "ctr formula", "email click rate calculator", "ad ctr calculator", "google ads ctr"],
    seoH1: "CTR Calculator",
    seoH2s: H2("How to Calculate CTR"),
    introParagraph:
      "Click-through rate measures how often people who see something click it: an ad, a search result, a social post or a link in an email. Enter the impressions and the clicks for the same period and the calculator shows the CTR, clicks per thousand impressions and how many impressions it takes to earn one click. Add what you spent and it also gives cost per click and cost per thousand impressions, so you can judge an ad on attention and price together. A target CTR field shows how many clicks the same impressions would bring at a better rate, which helps when you are testing new headlines, thumbnails or subject lines. It is useful for search and display advertisers, email marketers, YouTubers and anyone checking Google Search Console data. If the clicks exceed the impressions, it flags the mismatch instead of returning a meaningless percentage. All calculations happen locally in your browser.",
    howTo: {
      name: "How to Calculate Click-Through Rate",
      description: "Get CTR and related costs in three steps.",
      steps: [
        { name: "Enter impressions", text: "Type how many times the ad, result or email was shown or delivered." },
        { name: "Enter clicks", text: "Type the clicks for the same period." },
        { name: "Add cost or a target", text: "Optionally enter the cost for CPC and CPM, or a target CTR." },
      ],
    },
    faqs: [
      { question: "What is the CTR formula?", answer: "CTR = clicks ÷ impressions × 100. 1,600 clicks from 80,000 impressions is a 2% CTR." },
      { question: "What is a good click-through rate?", answer: "It varies by channel: search ads often get 3–6%, display ads usually under 1%, and email click rates of 2–5% are common. Compare against your own campaigns over time." },
      { question: "Does a higher CTR lower my ad costs?", answer: "Often, yes. Ad platforms reward relevant ads, so a higher CTR can lower your cost per click. Check it with the [CPC calculator](/cpc-calculator)." },
      { question: "What is the difference between CTR and conversion rate?", answer: "CTR measures the click; conversion rate measures the sale or sign-up after it. Use the [conversion rate calculator](/conversion-rate-calculator) for that step." },
    ],
    relatedTools: ["cpc-calculator", "cpm-calculator", "conversion-rate-calculator", "roas-calculator"],
  },
  {
    id: "cpm-calculator",
    name: "CPM Calculator",
    description: "Cost per thousand impressions, total cost or impressions: solve for any one.",
    category: "Business",
    href: "/cpm-calculator",
    icon: "Eye",
    status: "implemented",
    seoTitle: "CPM Calculator: Cost per 1,000 Impressions",
    seoDescription:
      "CPM calculator: find CPM from cost and impressions, the budget for an impression goal, or impressions a budget buys. Free and private.",
    keywords: ["cpm calculator", "cost per thousand impressions", "how to calculate cpm", "cpm formula", "ad impressions calculator", "cpm to cost", "media buying calculator"],
    seoH1: "CPM Calculator",
    seoH2s: H2("How to Calculate CPM"),
    introParagraph:
      "CPM (cost per mille) is the price of a thousand ad impressions and the standard way display, video, social and influencer advertising is bought and compared. This calculator solves for whichever of the three numbers you are missing. Know your spend and impressions? Get the CPM. Have a quoted CPM and an impression goal? Get the budget you need. Have a fixed budget and a CPM? See how many impressions it buys. Each result also shows the cost per single impression. Media buyers use it to compare quotes from publishers, creators use it to price sponsored posts and video ads, and founders use it to plan a launch budget. Switch between modes with one click and the inputs change to match, so you never see the number you are solving for as an input. It works in any currency, and the calculation happens entirely in your browser.",
    howTo: {
      name: "How to Calculate CPM",
      description: "Solve for CPM, cost or impressions in three steps.",
      steps: [
        { name: "Choose what to calculate", text: "Pick CPM, Cost or Impressions." },
        { name: "Enter the other two values", text: "Type the campaign cost, impressions or CPM as asked." },
        { name: "Read the result", text: "See the missing value and the cost per impression, and copy any figure." },
      ],
    },
    faqs: [
      { question: "What is the CPM formula?", answer: "CPM = cost ÷ impressions × 1,000. Spending 500 for 1,00,000 impressions is a CPM of 5." },
      { question: "How do I work out the cost from a CPM?", answer: "Cost = CPM × impressions ÷ 1,000. 2,00,000 impressions at a CPM of 50 cost 10,000." },
      { question: "How many impressions will my budget buy?", answer: "Impressions = budget ÷ CPM × 1,000. A budget of 25,000 at a CPM of 50 buys 5,00,000 impressions." },
      { question: "Is CPM or CPC better?", answer: "CPM suits awareness campaigns where being seen matters; CPC suits campaigns where you only value clicks. Compare both with the [CPC calculator](/cpc-calculator) and [CTR calculator](/ctr-calculator)." },
    ],
    relatedTools: ["cpc-calculator", "ctr-calculator", "roas-calculator", "conversion-rate-calculator"],
  },
  {
    id: "cpc-calculator",
    name: "CPC Calculator",
    description: "Cost per click, budget or clicks, plus cost per conversion.",
    category: "Business",
    href: "/cpc-calculator",
    icon: "Coins",
    status: "implemented",
    seoTitle: "CPC Calculator: Cost per Click Online",
    seoDescription:
      "CPC calculator: cost per click from spend and clicks, budget for a click goal or clicks a budget buys, plus cost per acquisition. Free.",
    keywords: ["cpc calculator", "cost per click calculator", "how to calculate cpc", "cpc formula", "ppc budget calculator", "cost per acquisition calculator", "google ads cpc calculator"],
    seoH1: "CPC Calculator",
    seoH2s: H2("How to Calculate Cost per Click"),
    introParagraph:
      "Cost per click is what you pay, on average, each time someone clicks your ad. Use this calculator three ways: enter spend and clicks to get the CPC, enter a CPC and the clicks you want to find the budget you need, or enter a budget and a CPC to see how many clicks it will buy. Add the conversion rate of your landing page and it also works out the number of conversions and the cost per conversion (CPA), which is the number that decides whether pay-per-click advertising is worth it. For example, a CPC of 12.50 with a 4% conversion rate means each customer costs 312.50 in ads, before any other costs. It is useful for planning Google Ads, Microsoft Ads, Meta and marketplace campaigns, checking agency reports and comparing keyword bids. Switch modes with one click. It works in any currency, and nothing you type leaves your browser.",
    howTo: {
      name: "How to Calculate CPC",
      description: "Solve for CPC, budget or clicks in three steps.",
      steps: [
        { name: "Choose what to calculate", text: "Pick CPC, Budget or Clicks." },
        { name: "Enter the known values", text: "Type the ad spend, clicks or cost per click as asked." },
        { name: "Add a conversion rate", text: "Optionally enter your conversion rate to see conversions and cost per conversion." },
      ],
    },
    faqs: [
      { question: "What is the CPC formula?", answer: "CPC = ad spend ÷ clicks. 300 spent for 120 clicks is a CPC of 2.50." },
      { question: "How much budget do I need for a number of clicks?", answer: "Budget = CPC × clicks. 1,000 clicks at a CPC of 12.50 needs a budget of 12,500." },
      { question: "How do I calculate cost per conversion (CPA)?", answer: "CPA = CPC ÷ conversion rate. At a CPC of 12.50 and a 4% conversion rate, CPA = 12.50 ÷ 0.04 = 312.50." },
      { question: "What is a good CPC?", answer: "One that keeps your CPA below the profit from a sale. Compare CPA with your margin using the [profit margin calculator](/profit-margin-calculator) and your return with the [ROAS calculator](/roas-calculator)." },
    ],
    relatedTools: ["cpm-calculator", "ctr-calculator", "roas-calculator", "conversion-rate-calculator"],
  },
];

/** Variant pages for this group (spread into src/config/toolsets/business.variants.ts). */
export const commerceVariants: ToolVariant[] = [
  {
    slug: "vat-calculator",
    baseToolId: "gst-calculator",
    label: "VAT",
    toolProps: { mode: "vat" },
    definition: {
      name: "VAT Calculator",
      description: "Add or remove VAT at UK, EU, UAE and other standard rates, or any custom rate.",
      seoTitle: "VAT Calculator: Add or Remove VAT Online",
      seoDescription:
        "VAT calculator to add or remove VAT at UK 20%, EU, UAE 5% and other standard rates, or a custom rate. Free, runs in your browser.",
      keywords: ["vat calculator", "reverse vat calculator", "remove vat calculator", "add vat calculator", "uk vat calculator", "vat inclusive calculator", "uae vat calculator", "how to calculate vat"],
      seoH1: "VAT Calculator",
      introParagraph:
        "Value added tax is charged in more than 170 countries, and the two jobs people need most are adding VAT to a net price and taking it back out of a gross one. Enter the amount, say whether it excludes or includes VAT, and pick a rate: the list covers standard rates for the United Kingdom, Ireland, Germany, France, Spain, Italy, the Netherlands, the Nordics, the UAE, Saudi Arabia, South Africa and more, and a custom field handles reduced or zero rates. You get the net amount, the VAT, the gross amount and the share of the gross price that is VAT, which for a 20% rate is one sixth. That last figure is the one that trips people up: removing VAT means dividing by 1.2, not subtracting 20%. It is useful for sole traders, small businesses checking supplier invoices and shoppers reclaiming VAT. Rates change, so confirm yours. Everything runs locally in your browser.",
      howTo: {
        name: "How to Calculate VAT",
        description: "Add or remove VAT in three steps.",
        steps: [
          { name: "Enter the amount", text: "Type the price and pick the currency." },
          { name: "Choose the direction", text: "Pick Before VAT to add it or Including VAT to remove it." },
          { name: "Pick the rate", text: "Choose a country rate or Custom rate, then read the net, VAT and gross amounts." },
        ],
      },
      faqs: [
        { question: "How do I add VAT to a price?", answer: "VAT = net price × rate ÷ 100; gross = net + VAT. 100 at 20% VAT is 120." },
        { question: "How do I remove VAT from a gross price?", answer: "Net = gross ÷ (1 + rate ÷ 100). For 120 at 20%: 120 ÷ 1.2 = 100, so the VAT is 20. Subtracting 20% of 120 (24) is wrong." },
        { question: "What fraction of a VAT-inclusive price is VAT?", answer: "rate ÷ (100 + rate). At 20% that is 20/120, one sixth; at 5% it is 5/105, one twenty-first." },
        { question: "Is VAT the same as GST?", answer: "They work the same way: tax is added at each stage and businesses reclaim what they paid. India, Australia and Singapore call it GST. For Indian slabs and the CGST/SGST split, use the [GST calculator](/gst-calculator)." },
        { question: "Can I make a VAT invoice?", answer: "Yes. The [invoice generator](/invoice-generator) can charge VAT on each line and download the invoice as a PDF." },
      ],
    },
  },
  {
    slug: "sales-tax-calculator",
    baseToolId: "gst-calculator",
    label: "Sales tax",
    toolProps: { mode: "sales" },
    definition: {
      name: "Sales Tax Calculator",
      description: "Add or remove US-style sales tax with separate state and local rates.",
      seoTitle: "Sales Tax Calculator: State + Local Rate",
      seoDescription:
        "Sales tax calculator to add tax or find the pre-tax price, using separate state and local rates, with the tax split and combined rate.",
      keywords: ["sales tax calculator", "reverse sales tax calculator", "how to calculate sales tax", "state sales tax calculator", "sales tax formula", "price before tax calculator", "local sales tax calculator"],
      seoH1: "Sales Tax Calculator",
      introParagraph:
        "In the United States, sales tax is added at the till and is made up of a state rate plus any county, city or special district rates, so the same item can cost a different amount a few miles away. Enter the price, the state rate and the combined local rate, and the calculator adds them up and shows the tax, the total and how much goes to the state versus local governments. Switch the direction to work backwards from a receipt total and find the price before tax, which is handy for expense reports, reimbursements and checking that you were charged the right rate. The same calculator works for any other place that adds a single sales tax at checkout, such as Canadian PST, by entering the rate in the state field and zero for local. Rates change and depend on the delivery address, so check the current combined rate. Nothing you enter leaves your browser.",
      howTo: {
        name: "How to Calculate Sales Tax",
        description: "Add or remove sales tax in three steps.",
        steps: [
          { name: "Enter the amount", text: "Type the price, or the receipt total if you are removing tax." },
          { name: "Enter the rates", text: "Type the state rate and the combined local rate (0 if none)." },
          { name: "Read the totals", text: "See the combined rate, the tax split and the total or pre-tax price." },
        ],
      },
      faqs: [
        { question: "How do I calculate sales tax?", answer: "Sales tax = price × combined rate ÷ 100. With a 6.25% state rate and 2% local rate, a 100 item has 8.25 tax and costs 108.25." },
        { question: "How do I find the price before tax from a total?", answer: "Price = total ÷ (1 + rate ÷ 100). A 108.25 total at 8.25% is 108.25 ÷ 1.0825 = 100." },
        { question: "Why does sales tax differ between cities?", answer: "Counties, cities and special districts can add their own rates on top of the state rate, so the combined rate depends on the exact address." },
        { question: "Which states have no sales tax?", answer: "Alaska, Delaware, Montana, New Hampshire and Oregon have no statewide sales tax, though some Alaskan localities charge one." },
        { question: "How is sales tax different from VAT or GST?", answer: "Sales tax is charged once, to the final buyer. VAT and GST are charged at every stage with credits for tax already paid. Use the [VAT calculator](/vat-calculator) or [GST calculator](/gst-calculator) for those." },
      ],
    },
  },
];
