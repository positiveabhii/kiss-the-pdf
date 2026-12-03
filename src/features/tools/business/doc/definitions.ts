import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** SEO definitions for the document builders (spread into src/config/toolsets/business.ts). */

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

export const docDefinitions: ToolDefinition[] = [
  {
    id: "invoice-generator",
    name: "Invoice Generator",
    description: "Create a professional invoice with tax, logo and payment details, then download it as a PDF.",
    category: "Business",
    href: "/invoice-generator",
    icon: "ReceiptText",
    status: "implemented",
    seoTitle: "Free Invoice Generator: Create PDF Invoices",
    seoDescription:
      "Make a professional invoice in minutes: logo, line items, GST, VAT or sales tax, bank and UPI details, 26 templates. Free PDF download, no sign-up or upload.",
    keywords: ["invoice generator", "free invoice generator", "invoice maker", "create invoice online", "invoice template pdf", "online invoice generator no sign up", "invoice format", "bill invoice maker"],
    seoH1: "Free Invoice Generator",
    seoH2s: H2("How to Create an Invoice"),
    introParagraph:
      "Fill in a short form on the left and watch a real PDF invoice build itself on the right. Add your logo, your business and client details, and as many line items as you need, each with its own quantity, rate, discount and tax rate. The totals work themselves out: subtotal, discount, tax lines, shipping, rounding, amount paid and balance due, plus the total written in words. Tax can be GST with an automatic CGST + SGST or IGST split, VAT, US-style sales tax or none, and prices can be entered with or without tax. Choose from 26 templates, from a Rule 46 GST tax invoice and a boxed ledger to clinic, export, freelancer and SaaS layouts, set an accent colour and A4 or Letter, then download or print. Save your business details once and every new invoice starts filled in; drafts, Duplicate and New keep a numbered series going. Everything, including your client list and drafts, stays in this browser. Nothing is uploaded and there is no watermark. Optional AI assist drafts line items, notes and payment terms from a plain description of the work, using your own AI key.",
    howTo: {
      name: "How to Create an Invoice Online",
      description: "Make and download a PDF invoice in four steps.",
      steps: [
        { name: "Add your details", text: "Fill in Your business, add a logo, and click Save my details so future invoices start filled in." },
        { name: "Add the client and items", text: "Enter the Bill to details, then add items with quantity, rate, discount and tax rate." },
        { name: "Choose tax and look", text: "Pick GST, VAT, Sales tax or No tax, then click Templates to choose a layout, and set the accent colour and page size." },
        { name: "Download or print", text: "Check the live preview and click Download PDF or Print. Use Duplicate for the next invoice." },
      ],
    },
    faqs: [
      { question: "What must an invoice include?", answer: "At minimum: the word Invoice, a unique invoice number, the invoice date, your name and address, the customer's name and address, a description of each item with quantity and price, the tax charged and the total due. Many countries also require your tax number (GSTIN, VAT number) and a due date or payment terms." },
      { question: "How are the totals calculated?", answer: "Each line is quantity × rate, minus its discount. Tax is then added per line (line amount × tax rate ÷ 100) and rounded to two decimals. Total = taxable amount + tax + shipping ± rounding, and balance due = total − amount paid." },
      { question: "Can I make a GST invoice for India?", answer: "Yes. Choose GST, enter GSTINs and states, and add HSN/SAC codes. The tool checks the GSTIN check digit, splits tax into CGST + SGST or IGST from the place of supply and adds a rate-wise GST summary. See the [GST Invoice Generator](/gst-invoice-generator) for details." },
      { question: "Are my invoices stored anywhere?", answer: "Only in this browser. Your working invoice, drafts and saved business details are kept in localStorage on this device. Nothing is sent to a server, so clearing browser data removes them. Download the PDF to keep a permanent copy." },
      { question: "Which invoice template should I use?", answer: "Click Templates above the preview to see all 26, filtered by group or searched by trade. For Indian GST, GST Tax Invoice shows every CGST Rule 46 field with per-line CGST/SGST or IGST, and Boxed Ledger gives the ruled grid of accounting software. Use-case templates add their own fields: patient details for clinics, IEC, LUT and ports for exports, LR and vehicle numbers for transporters. Switching keeps everything you typed, and Fill sample shows each one with data for its trade." },
      { question: "Can AI help me fill in an invoice?", answer: "Yes, optionally. Click Draft with AI, describe the work (\"logo design 15,000, three templates at 2,000\") and review the suggested items and terms before adding them. Only that description and the current items are sent, straight from your browser to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it. The generator itself stays free, with no sign-up or watermark, and works fully without AI." },
    ],
    relatedTools: ["quotation-generator", "receipt-generator", "gst-calculator", "amount-in-words", "upload-signature"],
  },
  {
    id: "receipt-generator",
    name: "Receipt Generator",
    description: "Create a payment receipt with amount received, payment method and a PAID stamp, as a PDF.",
    category: "Business",
    href: "/receipt-generator",
    icon: "Receipt",
    status: "implemented",
    seoTitle: "Receipt Generator: Free Payment Receipt PDF",
    seoDescription:
      "Create a payment receipt in seconds: items, amount received, payment method, transaction ID and a PAID stamp. Download a clean PDF free. Private, no sign-up.",
    keywords: ["receipt generator", "receipt maker", "payment receipt", "cash receipt format", "rent receipt", "create receipt online free", "money receipt pdf", "online receipt generator"],
    seoH1: "Receipt Generator",
    seoH2s: H2("How to Make a Receipt"),
    introParagraph:
      "A receipt is the customer's proof that they paid you. This generator turns what you received into a tidy one-page PDF: your business at the top, the person or company it was received from, what the payment was for, and the amount received. Add the payment method (cash, UPI, card, bank transfer, cheque) and a transaction or cheque number, and link it to an invoice number if it settles one. When the amount received covers the total, the receipt gets a PAID stamp; a part-payment shows the balance still due instead. The total is also written out in words, which matters for cash and rent receipts. Taxes are optional, so it works for a freelancer's payment, a shop sale, a deposit or monthly rent. Pick one of 27 templates, including 80 mm and 58 mm thermal till rolls and rent, fee and donation receipts, then print or download in one click. It all runs in your browser and nothing you type leaves your device. If you like, optional AI assist turns a short description of the sale into line items and a note, using your own AI key.",
    howTo: {
      name: "How to Make a Payment Receipt",
      description: "Issue a receipt in three steps.",
      steps: [
        { name: "Fill in the payment", text: "Enter the receipt number, date, payment method and the Received from details." },
        { name: "Describe what was paid for", text: "Add one or more items with amounts. The amount received fills in as paid in full; change it for a part-payment." },
        { name: "Download", text: "Pick a template and click Download PDF or Print. The PDF shows a PAID stamp when fully settled." },
      ],
    },
    faqs: [
      { question: "What is the difference between an invoice and a receipt?", answer: "An invoice asks for payment; a receipt confirms that payment was received. You usually send an invoice first and issue a receipt once the money arrives. Use the [Invoice Generator](/invoice-generator) for the request." },
      { question: "What should a receipt include?", answer: "A receipt number, the date, who paid and who received, what the payment was for, the amount (often also in words), the payment method and, for card or online payments, a transaction reference." },
      { question: "Can I make a rent receipt?", answer: "Yes. Put the landlord under Received by, the tenant under Received from, add a line such as \"Rent for December 2026\" with the amount, and choose Cash, UPI or Bank transfer as the payment method." },
      { question: "Can a receipt show a part-payment?", answer: "Yes. Enter the actual amount received; the receipt then shows the balance due and leaves off the PAID stamp." },
      { question: "Can I print a receipt on a thermal printer?", answer: "Yes. Choose the Thermal 80 mm or Thermal 58 mm template: the PDF becomes a continuous roll that width, with a centred shop header, item lines, tax summary and a thank-you line, and its height grows with the items. Other templates cover rent, fee, clinic and donation receipts (with an optional 80G note). Everything is made in your browser and nothing is uploaded." },
      { question: "Can AI help me write a receipt?", answer: "Optionally. Draft with AI turns a description such as \"2 hours tutoring at 800 and a workbook 350\" into items, and can write the note. You review everything before it is added. Only your description and the current items are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["invoice-generator", "bill-generator", "amount-in-words", "qr-code-generator"],
  },
  {
    id: "quotation-generator",
    name: "Quotation Generator",
    description: "Create a price quotation or estimate with a validity date and customer acceptance line, as a PDF.",
    category: "Business",
    href: "/quotation-generator",
    icon: "FileSignature",
    status: "implemented",
    seoTitle: "Quotation Generator: Free Quote & Estimate PDF",
    seoDescription:
      "Make a professional quotation or estimate with line items, discounts, tax, a valid-until date and a customer acceptance line. Download the PDF free. No sign-up.",
    keywords: ["quotation generator", "quotation format", "estimate generator", "quote maker", "price quotation template", "create quotation online", "free estimate template", "quotation pdf"],
    seoH1: "Quotation Generator",
    seoH2s: H2("How to Make a Quotation"),
    introParagraph:
      "Send a clear price before the work starts. This quotation generator, which also works as an estimate maker, lays out what you will supply, at what price and until when the offer stands. Add your logo and details, the customer you are quoting for, and line items with quantity, rate, discount and tax. A Valid until date is set 30 days ahead by default, and the PDF ends with a Customer acceptance line so the client can sign and return it, next to your own signatory. Terms come pre-filled and editable, and 24 templates cover contractor estimates, fee proposals, catering and freight quotes. Totals include tax in your chosen system (GST, VAT or sales tax) and the estimated total in words. When the customer says yes, raise the bill with the [Invoice Generator](/invoice-generator) and your quote number as the reference. Everything is created in your browser; quotes, prices and client names are never uploaded. Optional AI assist can draft the line items, scope notes and terms (validity, advance, delivery) from a project description, using your own AI key.",
    howTo: {
      name: "How to Create a Quotation",
      description: "Prepare and send a quote in three steps.",
      steps: [
        { name: "Set the quote details", text: "Enter the quote number, date and Valid until date, plus a project name if you like." },
        { name: "Add items and tax", text: "Fill in Quote for, add each product or service with quantity, rate and discount, and pick a tax option." },
        { name: "Review and send", text: "Adjust the terms, choose a template and click Download PDF to send it for acceptance." },
      ],
    },
    faqs: [
      { question: "What is the difference between a quotation and an estimate?", answer: "A quotation is a fixed price offer that is binding once accepted, usually for a set period. An estimate is an approximate price that may change as the work becomes clearer. The layout is the same; change the document title to Estimate if that is what you are sending." },
      { question: "How long should a quotation be valid?", answer: "Commonly 15 to 30 days, shorter when material prices move quickly. The Valid until date makes the deadline explicit." },
      { question: "Is a quotation legally binding?", answer: "Once the customer accepts it (for example by signing the acceptance line), it generally forms the basis of a contract at the quoted price, subject to the terms you wrote. It is not a demand for payment." },
      { question: "Can I add GST or VAT to a quote?", answer: "Yes. Choose GST, VAT or Sales tax and set the rate per line. The quote shows each tax line and the estimated total including tax." },
      { question: "Are there quotation templates for my trade?", answer: "Yes, 24. Construction shows the site and work order, Consulting turns the quote into a fee proposal, Restaurant gives a catering quote with event date and guests, Transport a freight quote with the route, and Export adds Incoterms and port of loading. Switching templates keeps your items and prices. Quotes and drafts are saved only in this browser." },
      { question: "Can AI help me write a quotation?", answer: "Yes, optionally. Describe the project and Draft with AI suggests line items; Write notes & terms drafts validity, advance and delivery terms. Prices are only filled when your description gives them. Only the description and current items are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["invoice-generator", "proforma-invoice-generator", "discount-calculator", "profit-margin-calculator"],
  },
  {
    id: "bill-generator",
    name: "Bill Generator",
    description: "Make a quick bill for a shop, service or customer with tax, payment mode and total in words.",
    category: "Business",
    href: "/bill-generator",
    icon: "ScrollText",
    status: "implemented",
    seoTitle: "Bill Generator: Make a Bill Online Free",
    seoDescription:
      "Create a bill for your shop or service in seconds: items, tax, discount, payment mode, round-off and total in words. Print or download a PDF. Free, no sign-up.",
    keywords: ["bill generator", "bill maker", "bill format", "online bill maker", "cash bill format", "shop bill", "create bill online free", "bill book format pdf"],
    seoH1: "Bill Generator",
    seoH2s: H2("How to Make a Bill"),
    introParagraph:
      "For a quick sale at the counter or a service you have just finished, a bill is simpler than a full invoice: no due date, just what was sold, the total and how it was paid. This bill generator gives you a printable bill in the style of a bill book, but neater. Add the customer's name if you have it, then each item with quantity and rate; discounts and tax are optional, and prices can already include tax, which suits shops that print MRP. Round-off to the nearest rupee or dollar is one tick away, the total appears in words, and the default footer line reads \"Goods once sold will not be taken back\", which you can change. Record the payment mode (cash, UPI, card) and the amount paid so the bill shows any balance. Pick from 23 templates, including thermal 80 mm and 58 mm rolls, then print or download a PDF to share on WhatsApp or email. Nothing is uploaded, and your shop details can be saved in this browser for the next bill. Optional AI assist turns a description of the purchase into bill lines, using your own AI key.",
    howTo: {
      name: "How to Make a Bill Online",
      description: "Print or download a bill in three steps.",
      steps: [
        { name: "Add your shop details", text: "Fill in Your business once and click Save my details." },
        { name: "Enter the sale", text: "Add the customer, items, quantities and rates. Tick Rates already include tax if your prices are tax-inclusive." },
        { name: "Print or download", text: "Set the payment mode, then click Print or Download PDF." },
      ],
    },
    faqs: [
      { question: "Is a bill the same as an invoice?", answer: "In everyday use they overlap. A bill usually means a document handed over at the point of sale and paid immediately; an invoice is sent for payment later and has a due date. For a GST tax invoice use the [GST Invoice Generator](/gst-invoice-generator)." },
      { question: "How do tax-inclusive prices work?", answer: "When the rate already includes tax, the tool works backwards: taxable value = price ÷ (1 + tax rate ÷ 100), and tax = price − taxable value. The total stays equal to the prices you entered." },
      { question: "What does round off mean on a bill?", answer: "The total is rounded to the nearest whole unit (for example ₹1,061.99 becomes ₹1,062.00) and the difference is shown as a Round off line, as most shops do." },
      { question: "Can I print on A4 or Letter paper?", answer: "Yes. Choose A4 or Letter above the preview; Print uses the same page size." },
      { question: "Which bill template suits a shop?", answer: "Retail / Shop gives a compact A4 or Letter bill with a boxed total and return policy, Boxed Ledger the ruled GST grid, and the Thermal 80 mm and 58 mm templates print a till roll for receipt printers. Restaurant, clinic, tuition and freight bills have their own fields too. No account or sign-up is needed." },
      { question: "Can AI help me make a bill?", answer: "Optionally. Type what was sold, such as \"5 kg rice at 60, 2 L oil at 180\", click Draft with AI and review the lines before adding them. Only that text and the current items are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["receipt-generator", "invoice-generator", "gst-calculator", "discount-calculator"],
  },
  {
    id: "proforma-invoice-generator",
    name: "Proforma Invoice Generator",
    description: "Create a proforma invoice for advance payment, customs or a buyer's approval, as a PDF.",
    category: "Business",
    href: "/proforma-invoice-generator",
    icon: "FileClock",
    status: "implemented",
    seoTitle: "Proforma Invoice Generator: Free PDF",
    seoDescription:
      "Create a proforma invoice for advance payments, import paperwork or buyer approval, with ship-to address, delivery terms, tax and validity. Free PDF, no signup.",
    keywords: ["proforma invoice", "proforma invoice generator", "proforma invoice format", "pro forma invoice template", "proforma invoice pdf", "proforma invoice for advance payment", "what is a proforma invoice"],
    seoH1: "Proforma Invoice Generator",
    seoH2s: H2("How to Create a Proforma Invoice"),
    introParagraph:
      "A proforma invoice is a preliminary bill sent before goods are shipped or work is done. Buyers use it to arrange an advance payment, open a letter of credit, apply for an import licence or get internal approval, and it is often what a bank or customs broker asks for before the deal is final. This generator makes one that looks like your real invoice but is clearly labelled Proforma Invoice and carries a valid-until date. Add the buyer, a separate ship-to address, delivery terms such as FOB or CIF, HSN codes and line items with tax, and the note at the bottom states that it is not a demand for payment or a tax invoice. Payment details can be included, and the 22 templates include an export layout with IEC, ports and Incoterms. When the order is confirmed, issue the final invoice with the [Invoice Generator](/invoice-generator) using the same items. All of it runs locally in your browser. Optional AI assist drafts the item lines, notes and advance-payment terms from a description of the order, using your own AI key.",
    howTo: {
      name: "How to Make a Proforma Invoice",
      description: "Prepare a proforma invoice in three steps.",
      steps: [
        { name: "Enter the deal", text: "Fill in the proforma number, date, Valid until date, buyer and, if different, the Ship to address." },
        { name: "Add goods and terms", text: "Add items with HSN codes, quantities and prices, choose the tax and enter Delivery terms such as FOB or CIF." },
        { name: "Send for approval", text: "Download the PDF and send it to the buyer for advance payment or approval." },
      ],
    },
    faqs: [
      { question: "What is a proforma invoice used for?", answer: "To give a buyer a binding description and price of goods before delivery, so they can pay an advance, arrange finance or a letter of credit, or complete import formalities." },
      { question: "Is a proforma invoice a tax invoice?", answer: "No. It is not recorded as a sale and you cannot claim input tax credit on it. Once goods are supplied, a regular (tax) invoice must be issued." },
      { question: "What is the difference between a proforma invoice and a quotation?", answer: "A quotation offers a price; a proforma invoice is sent once the buyer intends to order and sets out the exact terms of the sale ahead of the final invoice." },
      { question: "Can I add shipping terms like FOB or CIF?", answer: "Yes. Use the Delivery terms field; it is printed with the document details." },
      { question: "Is there a proforma template for exports?", answer: "Yes. The Export template prints IEC, LUT, ports of loading and discharge, Incoterms, country of origin and final destination in a ruled grid, with the currency of your choice. Use Ship to for the consignee, and when the order is confirmed issue the final invoice with the [Invoice Generator](/invoice-generator) in the same template." },
      { question: "Can AI help me draft a proforma invoice?", answer: "Optionally. Describe the order and Draft with AI suggests lines with quantities and prices you stated; Write notes & terms drafts the advance and dispatch wording. You review it all before applying. Only your description and current items go to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["invoice-generator", "quotation-generator", "purchase-order-generator", "amount-in-words"],
  },
  {
    id: "purchase-order-generator",
    name: "Purchase Order Generator",
    description: "Create a purchase order for a vendor with delivery date, ship-to address and terms, as a PDF.",
    category: "Business",
    href: "/purchase-order-generator",
    icon: "ClipboardList",
    status: "implemented",
    seoTitle: "Purchase Order Generator: Free PO PDF",
    seoDescription:
      "Create a purchase order with vendor, ship-to address, delivery date, items, tax and payment terms, plus a vendor acceptance line. Download the PO as a free PDF.",
    keywords: ["purchase order generator", "purchase order template", "po generator", "purchase order format", "create purchase order online", "po template pdf", "free purchase order form"],
    seoH1: "Purchase Order Generator",
    seoH2s: H2("How to Create a Purchase Order"),
    introParagraph:
      "A purchase order (PO) is the buyer's side of the deal: you tell a vendor exactly what you want, how many, at what price, where to deliver it and by when. This generator lays that out on one clean page. Your company appears as the Buyer, the supplier as the Vendor, and a separate Ship to address is on by default for deliveries to a warehouse or site. Add a PO number, a Delivery by date, a quote reference, the shipping method and the payment terms, then list each item with quantity, agreed rate and tax. The totals show tax and the order total, and the PDF ends with a Vendor acceptance line next to your authorised signatory, so the supplier can sign and return it. Standard terms ask the vendor to quote your PO number on their invoice, which makes matching bills easier later. Pick one of 21 templates; drafts and company details stay in this browser and nothing is uploaded. Optional AI assist turns a description of what you are ordering into PO lines and drafts delivery and payment terms, using your own AI key.",
    howTo: {
      name: "How to Make a Purchase Order",
      description: "Raise a PO in three steps.",
      steps: [
        { name: "Set up the order", text: "Enter the PO number, PO date, Delivery by date, shipping method and payment terms." },
        { name: "Add the vendor and items", text: "Fill in the Vendor and Ship to addresses, then add each item with quantity, rate and tax." },
        { name: "Send it", text: "Add your signature, then Download PDF and send it to the vendor for acceptance." },
      ],
    },
    faqs: [
      { question: "What is a purchase order?", answer: "A document a buyer sends to a seller listing the goods or services, quantities, agreed prices and delivery terms. When the seller accepts it, it becomes a binding order." },
      { question: "What is the difference between a purchase order and an invoice?", answer: "The buyer issues the purchase order to place an order; the seller issues the invoice to request payment after delivering. The invoice should quote the PO number." },
      { question: "What should a PO number look like?", answer: "Any unique sequence works, for example PO-2026-001. Use New or Duplicate to move to the next number automatically." },
      { question: "Can I include tax on a purchase order?", answer: "Yes. Choose GST, VAT or Sales tax and enter the rate for each line so the order total matches the vendor's invoice." },
      { question: "Are there purchase order templates?", answer: "Yes, 21: formal Corporate and Boxed Ledger layouts, a GST format, and trade templates such as Construction (site and work order), Export (Incoterms and ports), Restaurant supplier orders and SaaS purchases. Your choice is saved with each draft, and the data stays private in this browser." },
      { question: "Can AI help me write a purchase order?", answer: "Optionally. Describe what you need (\"50 reams A4 at 280, 10 boxes of pens at 150\"), click Draft with AI and review the lines; it can also draft delivery and payment terms. Only your description and the current lines are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["proforma-invoice-generator", "invoice-generator", "packing-slip-generator", "gst-calculator"],
  },
  {
    id: "credit-note-generator",
    name: "Credit Note Generator",
    description: "Issue a credit note against an invoice for returns, discounts or corrections, as a PDF.",
    category: "Business",
    href: "/credit-note-generator",
    icon: "FileMinus",
    status: "implemented",
    seoTitle: "Credit Note Generator: Free Credit Memo PDF",
    seoDescription:
      "Issue a credit note against an invoice for returns, overcharges or discounts, with the original invoice number, reason and tax. Free PDF, made in your browser.",
    keywords: ["credit note", "credit note generator", "credit note format", "credit memo template", "credit note in gst", "credit note against invoice", "create credit note online"],
    seoH1: "Credit Note Generator",
    seoH2s: H2("How to Issue a Credit Note"),
    introParagraph:
      "When goods come back, a price was overcharged or you agree a discount after invoicing, you don't edit the old invoice; you issue a credit note. It reduces what the customer owes by a stated amount and points back to the original invoice. This generator makes one in the same style as your invoices: enter the credit note number, the original invoice number and a short reason (returned goods, rate difference, post-sale discount), then list the items or amounts being credited with the same tax rates used on the invoice, so the tax is reversed correctly. For GST, the CGST, SGST or IGST split follows the same states as the original sale and a rate-wise summary is included. The total credit appears in figures and words, and a note explains that it will be adjusted or refunded. Choose one of 24 templates to match your invoices, then download or print it. Your data never leaves this browser. Optional AI assist can draft the credited lines, the reason and the note from a short description, using your own AI key.",
    howTo: {
      name: "How to Create a Credit Note",
      description: "Issue a credit note in three steps.",
      steps: [
        { name: "Link it to the invoice", text: "Enter the credit note number, date, Original invoice no. and the Reason." },
        { name: "List what is credited", text: "Add the returned items or adjustment amounts with the same tax rate as the original invoice." },
        { name: "Download", text: "Check the total credit in the preview, then Download PDF and send it to the customer." },
      ],
    },
    faqs: [
      { question: "When do I need a credit note?", answer: "When an invoice already issued overstated what the customer owes: goods returned, a lower agreed price, a post-sale discount, damaged goods or a billing mistake." },
      { question: "What is the difference between a credit note and a debit note?", answer: "A seller's credit note reduces the amount the buyer owes. A debit note increases it (or, from a buyer, asks the seller to reduce the bill). Both refer to an original invoice." },
      { question: "Does a credit note reverse GST?", answer: "Yes. Credit the taxable value with the same GST rate as the original invoice and the tax is reduced accordingly. Report it in the GST return for the period in which you issue it, within the time limits of the GST rules." },
      { question: "Can I refund instead of adjusting?", answer: "Yes. Edit the note at the bottom to say the amount will be refunded, and by what method." },
      { question: "Can the credit note match my invoice design?", answer: "Yes. All 24 templates are shared with the invoice tools, so pick the same one you used for the invoice, such as GST Tax Invoice, Boxed Ledger or E-commerce (titled Return Credit Note). The generator is free, with no sign-up or watermark." },
      { question: "Can AI help me write a credit note?", answer: "Optionally. Describe what is being credited and why; Draft with AI suggests the lines and Write notes & terms drafts the reason and how the credit is applied. You review it before applying. Only your description and current lines are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["invoice-generator", "receipt-generator", "gst-calculator", "quotation-generator"],
  },
  {
    id: "packing-slip-generator",
    name: "Packing Slip Generator",
    description: "Create a packing slip (delivery note) with items, SKUs and quantities, without prices.",
    category: "Business",
    href: "/packing-slip-generator",
    icon: "PackageCheck",
    status: "implemented",
    seoTitle: "Packing Slip Generator: Free Delivery Note PDF",
    seoDescription:
      "Make a packing slip or delivery note with SKUs, quantities, order number, shipping method and tracking number. No prices shown. Free PDF, private, no sign-up.",
    keywords: ["packing slip", "packing slip generator", "packing list template", "delivery note template", "delivery challan format", "packing slip template pdf", "shipping packing slip"],
    seoH1: "Packing Slip Generator",
    seoH2s: H2("How to Make a Packing Slip"),
    introParagraph:
      "A packing slip travels inside the box. It tells the person unpacking exactly what should be there, without showing prices, which matters when the parcel is a gift or goes to a warehouse. This generator lists each item with its SKU, quantity and unit, plus an empty Packed tick-box column your team can check off while packing. The header carries the order number, ship date, shipping method and tracking number, with Ship from and Ship to addresses, and the totals show the number of lines and the total quantity so a short shipment is easy to spot. At the bottom there is a Received in good condition by line for the recipient to sign, and a note asking them to report anything missing within seven days, which you can edit. Its 21 templates cover online orders, pick lists, gift slips, export packing lists and GST delivery challans. Everything is created in your browser; nothing is uploaded. Optional AI assist turns a description of the shipment into an item list with quantities, using your own AI key.",
    howTo: {
      name: "How to Create a Packing Slip",
      description: "Make a packing slip in three steps.",
      steps: [
        { name: "Enter the shipment", text: "Fill in the packing slip number, ship date, order number, shipping method and tracking number." },
        { name: "Add addresses and items", text: "Fill in Ship from and Ship to, then add each item with its SKU, quantity and unit." },
        { name: "Print it", text: "Click Print or Download PDF and put the slip in the parcel." },
      ],
    },
    faqs: [
      { question: "What is a packing slip?", answer: "A document included in a shipment that lists the items and quantities in the package, so the recipient can check the delivery. Unlike an invoice it normally shows no prices." },
      { question: "Is a packing slip the same as a packing list?", answer: "They are close. A packing slip is a simple item and quantity list for the customer; a packing list for exports also adds weights, dimensions and package numbers for carriers and customs." },
      { question: "Should a packing slip show prices?", answer: "Usually not, especially for gifts or drop-shipping. This generator leaves prices off. If you need prices, use the [Invoice Generator](/invoice-generator)." },
      { question: "Can I use it as a delivery challan?", answer: "Yes, for a simple delivery note. Change the document title to Delivery Challan. GST rules may require extra fields for some movements of goods, so check what applies to your case." },
      { question: "Which packing slip template should I use?", answer: "Pick and Pack List adds a bin column and Picked and Packed boxes for warehouses, Parcel Slip prints a large cut-out delivery address, Gift Packing Slip shows a personal message and no prices, Export prints a packing list with package count and weights, and Delivery Challan follows GST Rule 55 for goods moved without a sale. Nothing is uploaded." },
      { question: "Can AI help me list the items?", answer: "Optionally. Paste or type what is in the shipment (\"24 bottles, 12 lids, 6 gift boxes\") and Draft with AI turns it into lines with quantities and units for you to review. Only that text is sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["purchase-order-generator", "invoice-generator", "add-qr-code", "qr-code-generator"],
  },
  {
    id: "expense-report-generator",
    name: "Expense Report Generator",
    description: "List expenses by date and category, subtract any advance and download a reimbursement report.",
    category: "Business",
    href: "/expense-report-generator",
    icon: "Wallet",
    status: "implemented",
    seoTitle: "Expense Report Generator: Free PDF Template",
    seoDescription:
      "Build an expense report for reimbursement: date, category and amount for each receipt, totals by category, advance deducted and amount due. Free PDF, no upload.",
    keywords: ["expense report", "expense report template", "expense report generator", "travel expense report", "reimbursement form", "expense claim form", "business expense report pdf"],
    seoH1: "Expense Report Generator",
    seoH2s: H2("How to Make an Expense Report"),
    introParagraph:
      "Claiming back money you spent for work is easier when the report adds itself up. Enter each expense with its date, a category (travel, lodging, meals, fuel or mileage, office supplies and more) and the amount, and this generator produces a reimbursement report your manager or finance team can approve at a glance. The PDF lists every expense in date order as entered, totals them, breaks the total down by category, subtracts any advance you were given and shows the amount to reimburse, or what you owe back if the advance was larger. Add the reporting period, your department and the business purpose, the bank account the money should go to, your signature, and an Approved by line for the approver. Its 21 templates cover travel claims, mileage, petty cash vouchers and company card statements, in any currency. Receipts themselves aren't attached here; combine them afterwards with [Merge PDF](/merge-pdf). Nothing you enter leaves your browser. Optional AI assist turns pasted trip notes or receipt text into dated, categorised expense rows, using your own AI key.",
    howTo: {
      name: "How to Create an Expense Report",
      description: "Prepare a reimbursement claim in four steps.",
      steps: [
        { name: "Fill in the report", text: "Enter the report number, date, period, department and purpose, and your details under Employee." },
        { name: "Add each expense", text: "For every receipt, add the date, category, description and amount." },
        { name: "Deduct any advance", text: "Enter the advance you received under Less advance and add the account for reimbursement." },
        { name: "Sign and download", text: "Upload your signature, then Download PDF and attach your receipts." },
      ],
    },
    faqs: [
      { question: "What should an expense report include?", answer: "Your name and department, the period and purpose, each expense with date, category, description and amount, the total, any advance received, the amount to reimburse, and your signature with space for an approver." },
      { question: "How is the amount to reimburse worked out?", answer: "Amount to reimburse = total expenses − advance received. A negative figure means you owe the difference back to the company." },
      { question: "How do I attach receipts?", answer: "Download the report PDF, turn photos of receipts into a PDF with [JPG to PDF](/jpg-to-pdf), then combine everything with [Merge PDF](/merge-pdf)." },
      { question: "Can I claim mileage?", answer: "Yes. Use the Fuel / Mileage category and enter distance × your company's per-km or per-mile rate as the amount, noting the trip in the description." },
      { question: "Are there templates for travel and mileage claims?", answer: "Yes. Travel Claim adds the trip and cost centre, Mileage Claim the vehicle, distance and rate per km, Petty Cash Voucher a cash book reference in a boxed layout, and Company Card Report the card ending and statement period. Reports and drafts are stored only in this browser." },
      { question: "Can AI turn my notes into expense rows?", answer: "Yes, optionally. Click Fill with AI, paste notes such as \"3 Dec cab 640, hotel 2 nights 7,800\" and review the dated rows with categories and amounts before adding them. Only the pasted text and current rows are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["merge-pdf", "jpg-to-pdf", "receipt-generator", "fuel-cost-calculator"],
  },
  {
    id: "timesheet-to-invoice",
    name: "Timesheet to Invoice",
    description: "Turn logged hours and an hourly rate into an itemised invoice with total hours, as a PDF.",
    category: "Business",
    href: "/timesheet-to-invoice",
    icon: "Timer",
    status: "implemented",
    seoTitle: "Timesheet to Invoice: Bill Your Hours Free",
    seoDescription:
      "Turn time entries into an invoice: date, work done, hours and rate for each entry, total hours, tax and amount due. Free PDF for freelancers, no upload.",
    keywords: ["timesheet invoice", "hourly invoice template", "timesheet to invoice", "freelance invoice hours", "invoice for hours worked", "consulting invoice template", "hourly billing invoice"],
    seoH1: "Timesheet to Invoice",
    seoH2s: H2("How to Invoice Hours Worked"),
    introParagraph:
      "Freelancers, consultants and contractors who bill by the hour need an invoice that shows where the time went. Set your hourly rate once, then add each time entry with its date, what you worked on and the hours; quarter hours work as decimals (1.25 is 1 hour 15 minutes). Every entry becomes a line on the invoice with hours × rate, and the totals show total hours, the subtotal, any GST, VAT or sales tax, and the balance due. Different rates for different tasks are fine, since each entry keeps its own rate, and Apply to all entries updates them in one go when your rate changes. Add the project name and billing period, your payment details or UPI ID, and a signature, then download a PDF in one of 21 templates, such as a weekly timesheet, a retainer or a developer sprint log. The same numbered series, drafts and saved business details as the [Invoice Generator](/invoice-generator) are available, and all of it stays in your browser. Optional AI assist turns rough time notes or a calendar export into dated entries with decimal hours, using your own AI key.",
    howTo: {
      name: "How to Turn a Timesheet into an Invoice",
      description: "Bill your hours in three steps.",
      steps: [
        { name: "Set your rate", text: "Enter your Hourly rate. New time entries use it automatically." },
        { name: "Log the time", text: "Add each time entry with its date, work done and hours (decimals for part hours)." },
        { name: "Invoice it", text: "Fill in Bill to, the project and period, choose the tax, then Download PDF." },
      ],
    },
    faqs: [
      { question: "How do I convert minutes to decimal hours?", answer: "Divide the minutes by 60: 15 min = 0.25, 30 min = 0.5, 45 min = 0.75, 20 min ≈ 0.33. So 2 hours 45 minutes is 2.75 hours." },
      { question: "How is the invoice total calculated?", answer: "Each entry is hours × hourly rate. The subtotal is the sum of all entries; tax, if any, is added on top, and the amount paid is subtracted to give the balance due." },
      { question: "Can I bill different rates?", answer: "Yes. Each entry keeps its own rate, so you can bill meetings, design and development at different prices on the same invoice." },
      { question: "How should I set my hourly rate?", answer: "Work back from the income you need, your costs and your billable hours. The [Freelance Rate Calculator](/freelance-rate-calculator) does this for you." },
      { question: "Which timesheet invoice template should I use?", answer: "Weekly Timesheet shows day-by-day hours with week ending and approver, Retainer shows the hours included each month, and Developer Sprint adds a ticket column for issue numbers. Consulting, Legal, Education and others fit hourly professional work. Your time entries are never uploaded." },
      { question: "Can AI turn my time notes into entries?", answer: "Yes, optionally. Click Fill with AI, paste notes like \"Mon 9 to 12:30 API work, Tue 2h15m testing\" and review the entries (hours as decimals, your hourly rate applied) before adding them. Only the pasted text and current entries are sent to your AI provider. Uses your own AI key (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), set once in AI settings; KissThePDF never sees it." },
    ],
    relatedTools: ["invoice-generator", "freelance-rate-calculator", "time-calculator", "salary-calculator"],
  },
];

export const docVariants: ToolVariant[] = [
  {
    slug: "gst-invoice-generator",
    baseToolId: "invoice-generator",
    label: "GST",
    toolProps: { taxMode: "gst" },
    definition: {
      name: "GST Invoice Generator",
      description: "Create a GST tax invoice with GSTIN check, HSN/SAC codes, CGST/SGST or IGST and a GST summary.",
      seoTitle: "GST Invoice Generator: Free Tax Invoice PDF",
      seoDescription:
        "Create a GST tax invoice with GSTIN validation, HSN/SAC codes, automatic CGST + SGST or IGST, place of supply and a rate-wise summary. Free PDF, no sign-up.",
      keywords: ["gst invoice generator", "gst invoice format", "tax invoice format", "gst bill format", "gst invoice maker online free", "cgst sgst invoice", "igst invoice format", "gst invoice pdf"],
      seoH1: "GST Invoice Generator",
      introParagraph:
        "Make a GST-compliant tax invoice without accounting software. Enter your GSTIN and the customer's, and the tool checks each one, including its check digit, and reads the state code from the first two digits. The place of supply decides the tax: when your state and the customer's (or the ship-to) state match, each line's GST is split into CGST and SGST at half the rate; when they differ, it becomes IGST. You can override the choice if you know better. Each item takes an HSN or SAC code, quantity, rate, discount and a GST slab (0, 0.25, 3, 5, 12, 18 or 28 percent, or any custom rate), and tax-inclusive prices are worked backwards correctly. The invoice prints as Tax Invoice with the place of supply, a rate-wise GST summary, round-off to the nearest rupee, the amount in words in lakh and crore, bank and UPI details and an authorised signatory. Everything runs in your browser.",
      howTo: {
        name: "How to Make a GST Invoice",
        description: "Create a GST tax invoice in four steps.",
        steps: [
          { name: "Enter both GSTINs", text: "Fill in Your business and Bill to with GSTINs and states. Invalid GSTINs are flagged." },
          { name: "Add items with HSN/SAC", text: "Add each item with its HSN or SAC code, quantity, rate and GST %. Use Set every line to for one slab." },
          { name: "Check the tax split", text: "Under Tax and totals, GST type shows whether CGST + SGST or IGST applies; change it if needed." },
          { name: "Download", text: "Review the GST summary in the preview and click Download PDF or Print." },
        ],
      },
      faqs: [
        { question: "What are the mandatory fields on a GST invoice?", answer: "Supplier name, address and GSTIN; a unique serial number (up to 16 characters) and date; recipient name, address and GSTIN if registered; place of supply with state; HSN or SAC code; description, quantity and unit; taxable value; GST rate and amount split into CGST, SGST or IGST; the total; and the supplier's signature." },
        { question: "When do I charge CGST + SGST and when IGST?", answer: "If the supplier's state and the place of supply are the same, it is an intra-state supply: charge CGST and SGST, each at half the GST rate (for 18%, 9% + 9%). If they are different states, it is inter-state: charge IGST at the full rate." },
        { question: "How is GST calculated on an invoice?", answer: "GST = taxable value × rate ÷ 100, per line. For prices that include GST, taxable value = price × 100 ÷ (100 + rate). Check any figure with the [GST Calculator](/gst-calculator)." },
        { question: "How does the GSTIN check work?", answer: "A GSTIN has 15 characters: a 2-digit state code, the 10-character PAN, an entity number, the letter Z and a check digit. The tool recomputes the check digit with the official mod-36 method, so most typos are caught." },
        { question: "Is HSN code mandatory?", answer: "Businesses with turnover up to ₹5 crore must show at least 4-digit HSN codes on B2B invoices, and those above ₹5 crore 6 digits. Services use SAC codes. Rules change, so confirm the current requirement for your business." },
        { question: "Is my GST data uploaded?", answer: "No. The invoice is built in your browser and saved only in this browser's local storage." },
      ],
    },
  },
];
