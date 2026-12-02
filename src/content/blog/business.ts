import type { BlogPost } from "./types";

export const businessPosts: BlogPost[] = [
  // ------------------------------------------------------------------
  // 1. How to make a GST invoice for free
  // ------------------------------------------------------------------
  {
    slug: "how-to-make-a-gst-invoice-for-free",
    category: "How-To",
    title: "How to Make a GST Invoice for Free: Fields, Format and Steps",
    seoTitle: "How to Make a GST Invoice for Free (Step by Step)",
    description:
      "Make a GST tax invoice for free: the mandatory fields, invoice number rules, HSN/SAC codes, place of supply and the CGST + SGST or IGST split, step by step.",
    summary:
      "To make a GST invoice for free, open a GST invoice generator, enter your GSTIN and the buyer's, add each item with its HSN or SAC code, quantity, rate and GST slab, and let the place of supply decide between CGST + SGST and IGST. Give it a unique serial number, check the totals and download the PDF. No accounting software is needed.",
    coverLine: "Every mandatory field, no software to buy",
    tags: ["gst", "invoicing", "india", "business", "free-tools"],
    keywords: [
      "how to make gst invoice free",
      "gst invoice format",
      "gst tax invoice mandatory fields",
      "free gst invoice generator",
      "cgst sgst igst invoice",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "What a GST tax invoice must include",
        blocks: [
          {
            type: "p",
            text: "If you are registered under GST and sell taxable goods or services, the invoice you issue is a legal document: your buyer uses it to claim input tax credit, and you report it in your returns. The contents are set by the GST invoice rules, so a free tool is fine as long as every field is there. Here is the checklist.",
          },
          {
            type: "table",
            caption: "Mandatory fields on a GST tax invoice",
            headers: ["Field", "What to enter", "Notes"],
            rows: [
              ["Supplier details", "Your legal name, address and GSTIN", "The GSTIN is 15 characters and starts with your state code"],
              ["Invoice number and date", "A unique serial number and the issue date", "Up to 16 characters, one series per financial year"],
              ["Recipient details", "Buyer's name, address and GSTIN if registered", "For unregistered buyers, name and address are needed above ₹50,000"],
              ["Place of supply", "The state (and state code) where the supply is made", "Decides CGST + SGST or IGST"],
              ["HSN or SAC code", "HSN for goods, SAC for services", "Number of digits depends on your turnover"],
              ["Description, quantity, unit", "What was supplied and how much", "Use a unit such as Nos, Kg or Hrs"],
              ["Taxable value", "Price after any discount, before GST", "Per line"],
              ["Rate and amount of tax", "GST rate and the CGST, SGST/UTGST or IGST amounts", "Shown separately for each tax"],
              ["Total", "Invoice value including tax", "Often also written in words"],
              ["Reverse charge", "Whether tax is payable on reverse charge", "Usually \"No\" for normal sales"],
              ["Signature", "Signature or digital signature of the supplier", "Or of an authorised person"],
            ],
          },
          {
            type: "tip",
            text: "Registered under the composition scheme? You issue a **bill of supply**, not a tax invoice, and you do not charge GST to the buyer. The fields above are for regular taxpayers.",
          },
        ],
      },
      {
        heading: "GST invoice number rules",
        blocks: [
          {
            type: "p",
            text: "The invoice number trips up more small businesses than the tax maths. The rules are simple once you know them:",
          },
          {
            type: "list",
            items: [
              "**Unique and consecutive.** Each number is used once, in one continuous series, for a financial year (April to March).",
              "**Up to 16 characters.** Letters, digits, the hyphen and the slash are allowed, so INV/26-27/001 or 2627-0001 both work.",
              "**Separate series are allowed.** Many businesses run one series per branch or per document type, such as INV for invoices and CN for credit notes.",
              "**Never edit a sent invoice.** If the amount was wrong, issue a [credit note](/credit-note-generator) (to reduce it) or a debit note (to increase it) that refers to the original number.",
            ],
          },
        ],
      },
      {
        heading: "CGST + SGST or IGST: how place of supply decides",
        blocks: [
          {
            type: "p",
            text: "GST is one tax, but it is collected in two ways. When your registered state and the place of supply are the same, the supply is **intra-state** and you charge CGST and SGST (or UTGST in a union territory), each at half the rate. When they are different, it is **inter-state** and you charge IGST at the full rate.",
          },
          {
            type: "table",
            caption: "The same ₹10,000 sale at 18% GST",
            headers: ["Situation", "Tax lines", "Total"],
            rows: [
              ["Seller in Maharashtra, buyer in Maharashtra", "CGST 9% ₹900 + SGST 9% ₹900", "₹11,800"],
              ["Seller in Maharashtra, buyer in Karnataka", "IGST 18% ₹1,800", "₹11,800"],
            ],
          },
          {
            type: "p",
            text: "The buyer pays the same either way; what changes is which government receives the tax. For goods, the place of supply is usually where the goods are delivered, which can differ from the billing address. For services the rules vary by service type. To check the numbers on any line, use the [GST Calculator](/gst-calculator), and if you only have a tax-inclusive price, see [how to calculate GST from the total amount](/blog/how-to-calculate-gst-from-total-amount).",
          },
        ],
      },
      {
        heading: "How to make a GST invoice for free, step by step",
        blocks: [
          {
            type: "p",
            text: "KissThePDF's [GST Invoice Generator](/gst-invoice-generator) is the [Invoice Generator](/invoice-generator) with GST switched on. It runs in your browser: the PDF is built on your device and nothing you type is sent to a server.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Fill in your business once",
                text: "Under **Your business**, enter your name, address, state and GSTIN, add a logo and bank or UPI details, then click **Save my details** so the next invoice starts filled in. The tool checks the GSTIN's check digit, so most typos are flagged.",
              },
              {
                title: "Add the buyer",
                text: "Under **Bill to**, enter the customer's name, address, state and GSTIN. Add a ship-to address if the goods go somewhere else.",
              },
              {
                title: "Add items with HSN or SAC codes",
                text: "For each line, enter the description, HSN or SAC code, quantity, rate, any discount and the GST rate. **Set every line to** applies one slab to all lines.",
              },
              {
                title: "Check the tax split",
                text: "Under **Tax and totals**, **GST type** shows CGST + SGST or IGST, worked out from the states. Override it if you know the place of supply is different.",
              },
              {
                title: "Download",
                text: "Check the rate-wise GST summary and the total in words in the live preview, then click **Download PDF** or **Print**. Use **Duplicate** for the next invoice and the number moves on automatically.",
              },
            ],
          },
          {
            type: "p",
            text: "Drafts and saved details stay in your browser's local storage, so clearing site data removes them. Keep the downloaded PDFs in a folder per financial year; they are your record.",
          },
        ],
      },
      {
        heading: "Do you need e-invoicing (IRN)?",
        blocks: [
          {
            type: "p",
            text: "E-invoicing means reporting each B2B invoice to the government's Invoice Registration Portal, which returns an Invoice Reference Number (IRN) and a signed QR code that must appear on the invoice. It applies only to businesses whose aggregate turnover is above a threshold notified by the government. That threshold has been lowered in steps since 2020, so check the current limit on the [GST portal](https://www.gst.gov.in) rather than relying on an old article.",
          },
          {
            type: "p",
            text: "A free PDF generator, including ours, cannot generate an IRN. If you are inside the e-invoicing limit, use software connected to the IRP. If you are below it, a properly filled PDF invoice is all you need.",
          },
        ],
      },
      {
        heading: "Common GST invoice mistakes to avoid",
        blocks: [
          {
            type: "list",
            items: [
              "**Wrong tax type.** Charging IGST on a local sale (or CGST + SGST on an inter-state one) means the buyer's credit may be blocked and you have to correct it.",
              "**Missing buyer GSTIN.** Without it, the buyer cannot claim input tax credit on your invoice.",
              "**Out-of-date GST rate.** Rates are revised by the GST Council. Confirm the rate for your HSN or SAC code before you invoice.",
              "**Reusing or skipping numbers.** Gaps and duplicates are hard to explain at audit time.",
              "**Treating a proforma as a tax invoice.** A proforma is not a record of sale. See [proforma invoice vs tax invoice](/blog/proforma-invoice-vs-tax-invoice).",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Can I make a GST invoice without accounting software?",
        answer:
          "Yes. GST law sets what an invoice must contain, not which software makes it. Any invoice with all the mandatory fields is valid, unless your turnover puts you under e-invoicing, which needs an IRN from the government portal.",
      },
      {
        question: "Is a handwritten or PDF GST invoice valid?",
        answer:
          "Yes, a handwritten, printed or PDF invoice is valid if it contains all the required details, is numbered correctly and is signed. Businesses covered by e-invoicing must also report B2B invoices to the Invoice Registration Portal.",
      },
      {
        question: "How many HSN digits must I show?",
        answer:
          "It depends on your aggregate turnover in the previous financial year. Businesses up to ₹5 crore must show at least 4 digits on B2B invoices, and those above ₹5 crore must show 6 digits. Services use SAC codes. Check the current notification, as these limits can change.",
      },
      {
        question: "Do I need a signature on a GST invoice?",
        answer:
          "Yes. A tax invoice must carry the signature or digital signature of the supplier or an authorised representative. Invoices issued through e-invoicing are signed digitally by the portal.",
      },
    ],
    relatedTools: ["invoice-generator", "gst-calculator", "credit-note-generator", "amount-in-words", "proforma-invoice-generator"],
    relatedPosts: ["proforma-invoice-vs-tax-invoice", "how-to-calculate-gst-from-total-amount", "best-free-invoice-generators"],
  },

  // ------------------------------------------------------------------
  // 2. Best free invoice generators
  // ------------------------------------------------------------------
  {
    slug: "best-free-invoice-generators",
    category: "Comparisons",
    title: "Best Free Invoice Generators in 2026: An Honest Comparison",
    seoTitle: "Best Free Invoice Generators in 2026, Compared",
    description:
      "Compare free invoice generators: KissThePDF, Zoho Invoice, Wave, Google Docs and Sheets templates and invoice apps, on cost, sign-up, data storage and GST.",
    summary:
      "The best free invoice generator depends on what you need. For a quick, private PDF with GST and no sign-up, a browser tool such as KissThePDF is fastest. For tracking payments, reminders and recurring invoices, a free account with Zoho Invoice or Wave does more. Google Docs and Sheets templates work if you are happy to do the maths yourself.",
    coverLine: "Five ways to invoice for free, side by side",
    tags: ["invoicing", "comparison", "free-tools", "business", "gst", "privacy"],
    keywords: [
      "best free invoice generator",
      "free invoice generator no sign up",
      "free invoice software",
      "zoho invoice alternative",
      "free gst invoice maker",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "Quick comparison of free invoice generators",
        blocks: [
          {
            type: "p",
            text: "\"Free invoice generator\" covers two different products. Some are document makers: you fill in a form and download a PDF. Others are invoicing systems: they keep your clients and invoices in an online account and track who has paid. Neither is better in general; they solve different problems.",
          },
          {
            type: "table",
            caption: "How the common free options compare",
            headers: ["Option", "Cost", "Sign-up", "Where your data lives", "GST support"],
            rows: [
              ["KissThePDF Invoice Generator", "Free, no watermark", "None", "Your browser only", "GSTIN check, HSN/SAC, CGST + SGST or IGST"],
              ["Zoho Invoice", "Free (Zoho's paid Books adds accounting)", "Zoho account", "Zoho's cloud", "Yes, built for Indian GST"],
              ["Wave", "Free invoicing, paid add-ons", "Wave account", "Wave's cloud", "Aimed at US and Canada, not Indian GST"],
              ["Google Docs or Sheets template", "Free", "Google account", "Your Google Drive", "Only what you type or build with formulas"],
              ["Mobile invoice apps", "Free trial or limited free use, then paid plans", "Usually required", "The app's cloud", "Varies by app"],
            ],
          },
          {
            type: "tip",
            text: "Plans change often. Check the vendor's current pricing page before you commit your client list to any service.",
          },
        ],
      },
      {
        heading: "What to look for in a free invoice generator",
        blocks: [
          {
            type: "list",
            items: [
              "**No watermark on the PDF.** Some free tiers stamp their logo on your invoice, which looks unprofessional.",
              "**Correct tax handling.** For India that means GSTIN, HSN or SAC codes and the right CGST + SGST or IGST split. Elsewhere, VAT or sales tax.",
              "**Your numbering, your data.** You should be able to export or download every invoice and keep a continuous number series.",
              "**Where the data goes.** Client names, addresses, GSTINs and amounts are business data. Know whether they are stored on a server, and whose.",
              "**What happens when you grow.** Payment tracking, reminders, reports and e-invoicing need a proper system eventually.",
            ],
          },
        ],
      },
      {
        heading: "KissThePDF: fastest for a one-off or private invoice",
        blocks: [
          {
            type: "p",
            text: "The [Invoice Generator](/invoice-generator) is a form on the left and a live PDF on the right. Each line takes its own quantity, rate, discount and tax rate; tax can be GST, VAT, US sales tax or none. The [GST Invoice Generator](/gst-invoice-generator) preset checks GSTINs, splits tax by place of supply and adds a rate-wise summary. There are Classic, Modern and Minimal templates, A4 or Letter pages, and the total is written out in words. Everything runs in the browser, so the invoice is never uploaded.",
          },
          {
            type: "proscons",
            title: "KissThePDF Invoice Generator",
            pros: [
              "No account, no watermark, no limit on invoices",
              "Proper GST fields and tax split",
              "Data stays on your device",
              "Same builder makes quotations, proformas, receipts and credit notes",
            ],
            cons: [
              "No payment tracking, reminders or reports",
              "Drafts live in one browser; clearing site data removes them",
              "Cannot generate an e-invoice IRN",
            ],
          },
        ],
      },
      {
        heading: "Zoho Invoice and Wave: best for tracking payments",
        blocks: [
          {
            type: "p",
            text: "If you send many invoices a month, an invoicing system earns its sign-up. **Zoho Invoice** is offered free by Zoho and is built with Indian GST in mind: it stores clients and items, sends invoices by email, records payments, sends reminders and handles recurring invoices. **Wave** offers free invoicing and accounting for small businesses with paid add-ons such as online payments, but it is designed mainly for the US and Canada, so it is a poor fit for GST invoices.",
          },
          {
            type: "proscons",
            title: "Online invoicing accounts (Zoho Invoice, Wave)",
            pros: [
              "Client list, payment status, reminders and recurring invoices",
              "Works across devices once you sign in",
              "Reports for your accountant",
            ],
            cons: [
              "Account required; your business data sits on their servers",
              "Feature limits and plans can change",
              "Moving away later means exporting everything",
            ],
          },
        ],
      },
      {
        heading: "Google Docs, Sheets and mobile invoice apps",
        blocks: [
          {
            type: "p",
            text: "**Google Docs and Sheets** both offer invoice templates. They are free and familiar, and Sheets can add up totals with formulas. The catch is that nothing checks your work: GST splits, rounding and numbering are all manual, and one wrong cell reference goes straight to the client. They suit people who already live in Google Workspace and send a few simple invoices.",
          },
          {
            type: "p",
            text: "**Excel and Word templates** are the offline version of the same idea. Microsoft offers invoice templates, and Excel's formulas are more capable than most people need. You keep full control of the file. You also keep full responsibility for numbering, tax rates and making sure last month's client name is not still on this month's invoice.",
          },
          {
            type: "p",
            text: "**Mobile invoice apps** let you invoice from a phone and often take card payments. Most offer a free trial or a small number of free invoices, then a subscription. Read what the free tier actually includes before you build your client list inside one.",
          },
        ],
      },
      {
        heading: "Which free invoice generator should you use?",
        blocks: [
          {
            type: "list",
            items: [
              "**Freelancer sending a handful of invoices a month:** a browser generator such as [Invoice Generator](/invoice-generator), with [Timesheet to Invoice](/timesheet-to-invoice) if you bill by the hour.",
              "**GST-registered shop or agency, low volume:** the [GST Invoice Generator](/gst-invoice-generator), plus the [Bill Generator](/bill-generator) for counter sales.",
              "**Growing business chasing many payments:** Zoho Invoice or a similar system with payment tracking.",
              "**Above the e-invoicing threshold:** software connected to the government's Invoice Registration Portal. See [how to make a GST invoice](/blog/how-to-make-a-gst-invoice-for-free) for what that means.",
            ],
          },
          {
            type: "p",
            text: "You can also mix them: draft quotes and proformas in the browser, and keep invoicing in your accounting system. Every document builder on KissThePDF is listed under [Business tools](/tools/business).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is there a truly free invoice generator with no sign-up?",
        answer:
          "Yes. KissThePDF's Invoice Generator needs no account, adds no watermark and has no invoice limit. The PDF is created in your browser and drafts are saved only on your device.",
      },
      {
        question: "Which free invoice generator supports Indian GST?",
        answer:
          "KissThePDF's GST Invoice Generator and Zoho Invoice both handle GSTIN, HSN or SAC codes and the CGST + SGST or IGST split. Generic templates and US-focused tools such as Wave do not do this for you.",
      },
      {
        question: "Are online invoice generators safe for client data?",
        answer:
          "It depends on where the data goes. Account-based services store it on their servers under their privacy policy. Browser-based generators that build the PDF locally never send the data anywhere.",
      },
      {
        question: "Do free invoice generators add a watermark?",
        answer:
          "Some free tiers do. KissThePDF and your own Google Docs, Sheets, Excel or Word templates produce invoices without a third-party watermark. With any other service, check the downloaded PDF before sending it to a client.",
      },
      {
        question: "Can I use a Google Sheets template for GST invoices?",
        answer:
          "You can, if you add every mandatory GST field and build the tax formulas yourself. Nothing checks the GSTIN, the tax split or the numbering, so errors are easier to make.",
      },
    ],
    relatedTools: ["invoice-generator", "bill-generator", "receipt-generator", "timesheet-to-invoice", "gst-calculator"],
    relatedPosts: ["how-to-make-a-gst-invoice-for-free", "free-tools-for-freelancers-in-india", "how-to-make-a-quotation-for-clients"],
  },

  // ------------------------------------------------------------------
  // 3. How to make a quotation
  // ------------------------------------------------------------------
  {
    slug: "how-to-make-a-quotation-for-clients",
    category: "How-To",
    title: "How to Make a Quotation for Clients (Format, Example and Free Tool)",
    seoTitle: "How to Make a Quotation for Clients (Free Format)",
    description:
      "Learn how to make a quotation clients accept: what to include, validity, payment terms, a worked example, and how to turn it into a proforma and invoice.",
    summary:
      "To make a quotation, list your business and the client's details, give it a quote number and date, describe each item or service with quantity, rate and tax, add a valid-until date and your payment terms, and end with an acceptance line for the client to sign. A free quotation generator lays this out and downloads it as a PDF.",
    coverLine: "From price offer to signed acceptance",
    tags: ["business", "invoicing", "freelancers", "free-tools", "india"],
    keywords: [
      "how to make a quotation",
      "quotation format",
      "how to write a quotation for a client",
      "quotation template free",
      "quotation vs invoice",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "What a quotation should include",
        blocks: [
          {
            type: "p",
            text: "A quotation is a written price offer. It tells the client what you will supply, at what price and until when the offer stands. A good one leaves nothing to argue about later. Include:",
          },
          {
            type: "list",
            items: [
              "**Your details:** business name, address, contact, logo and tax number (GSTIN if registered).",
              "**Client details:** the person or company you are quoting for.",
              "**Quote number and date:** a simple series such as QT-001 so you can refer to it.",
              "**Line items:** each product or service with quantity, unit, rate and any discount.",
              "**Tax:** GST, VAT or sales tax shown per line, so the client sees the full cost.",
              "**Valid until:** the date the price expires, commonly 15 to 30 days.",
              "**Terms:** payment schedule (for example 50% advance, 50% on delivery), delivery time, what is excluded.",
              "**Acceptance line:** space for the client to sign and date.",
            ],
          },
        ],
      },
      {
        heading: "How to make a quotation step by step",
        blocks: [
          {
            type: "p",
            text: "The [Quotation Generator](/quotation-generator) on KissThePDF builds the PDF in your browser as you type, so you see exactly what the client will see.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Set the quote details",
                text: "Enter the quote number and date. **Valid until** is set 30 days ahead by default; change it if your prices move faster. Add a project name if it helps the client.",
              },
              {
                title: "Add the client and items",
                text: "Fill in **Quote for**, then add each product or service with quantity, rate and discount. Pick GST, VAT, Sales tax or No tax and set the rate per line.",
              },
              {
                title: "Edit the terms",
                text: "The terms come pre-filled with a common advance-and-balance arrangement. Rewrite them to match how you work: milestones, revision rounds, delivery dates.",
              },
              {
                title: "Download and send",
                text: "Choose a template and accent colour, then click **Download PDF**. The PDF ends with a **Customer acceptance** line next to your own signatory.",
              },
            ],
          },
          {
            type: "tip",
            text: "Click **Save my details** in your business section once. The same details are used by the invoice, proforma and receipt generators, so you never retype them.",
          },
        ],
      },
      {
        heading: "Quotation example for a freelance project",
        blocks: [
          {
            type: "p",
            text: "Say a designer in Pune quotes a Mumbai client for a website refresh. Both are in Maharashtra, so GST at 18% splits into 9% CGST and 9% SGST.",
          },
          {
            type: "table",
            caption: "Sample quotation lines",
            headers: ["Item", "Qty", "Rate", "Amount"],
            rows: [
              ["Homepage and 4 inner page designs", "1", "₹40,000", "₹40,000"],
              ["Logo refresh (2 concepts, 2 revisions)", "1", "₹15,000", "₹15,000"],
              ["Developer handover files", "1", "₹5,000", "₹5,000"],
              ["Subtotal", "", "", "₹60,000"],
              ["CGST 9% + SGST 9%", "", "", "₹10,800"],
              ["Total", "", "", "₹70,800"],
            ],
          },
          {
            type: "p",
            text: "Notice the scope in brackets: two concepts, two revisions. That single line prevents most \"just one more change\" disputes. If you are not sure what to charge, work it out first with [how to calculate your freelance hourly rate](/blog/how-to-calculate-freelance-hourly-rate), and check the margin on product quotes with the [Profit Margin Calculator](/profit-margin-calculator).",
          },
        ],
      },
      {
        heading: "Quotation vs estimate vs proforma vs invoice",
        blocks: [
          {
            type: "table",
            headers: ["Document", "When you send it", "What it does"],
            rows: [
              ["Estimate", "Early, when scope is unclear", "Approximate price that may change"],
              ["Quotation", "Before the client decides", "Fixed price offer, valid for a set period"],
              ["Proforma invoice", "After the client agrees, before supply", "Sets exact terms; used for advance payment or approvals"],
              ["Tax invoice", "When you supply the goods or service", "Demands payment and records the sale for tax"],
            ],
          },
          {
            type: "p",
            text: "The layout of a quotation and an estimate is the same, so if your figure is rough, change the document title to Estimate. The difference between the last two is covered in [proforma invoice vs tax invoice](/blog/proforma-invoice-vs-tax-invoice).",
          },
        ],
      },
      {
        heading: "Tips for writing a quotation clients accept",
        blocks: [
          {
            type: "list",
            items: [
              "**Describe outcomes, not just tasks.** \"Five-page responsive website, ready to publish\" reads better than \"40 hours of design\".",
              "**Spell out what is excluded.** Hosting, stock photos, printing, travel and extra revision rounds are the usual sources of disputes.",
              "**Offer options when budgets are unclear.** A basic and a full version on the same quote lets the client choose instead of walking away.",
              "**State inclusive or exclusive of tax.** \"₹60,000 + GST\" and \"₹60,000 including GST\" are very different numbers for a small business.",
              "**Put the payment schedule in writing.** An advance protects you if the project is cancelled halfway.",
              "**Follow up before the validity date.** A short reminder a few days before expiry often gets a decision.",
            ],
          },
          {
            type: "p",
            text: "For products, check the margin you are quoting rather than adding a fixed percentage to cost: a 25% markup is only a 20% margin. [Profit margin vs markup](/blog/profit-margin-vs-markup) explains the difference, and the [Discount Calculator](/discount-calculator) shows what a negotiated discount does to the final price.",
          },
        ],
      },
      {
        heading: "Turning an accepted quote into a proforma and an invoice",
        blocks: [
          {
            type: "p",
            text: "Once the client signs, the paperwork moves along a simple chain. If you need an advance, or the client's finance team needs a document to approve payment, send a proforma first. When you deliver, issue the real invoice.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Make the proforma",
                text: "Open the [Proforma Invoice Generator](/proforma-invoice-generator) and enter the same items and prices as the accepted quote, with a reference to the quote number. Add delivery terms and a valid-until date.",
              },
              {
                title: "Collect the advance",
                text: "Send the proforma with your bank or UPI details. When the money arrives, give a receipt from the [Receipt Generator](/receipt-generator).",
              },
              {
                title: "Issue the invoice",
                text: "On delivery, create the tax invoice in the [Invoice Generator](/invoice-generator), or the [GST Invoice Generator](/gst-invoice-generator) if you are registered, and show the advance under amount paid so the balance due is right.",
              },
            ],
          },
          {
            type: "p",
            text: "There is no one-click conversion between documents: each generator keeps its own drafts, so you re-enter the line items. Your saved business details, logo and bank details carry across automatically.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is a quotation legally binding?",
        answer:
          "A quotation is an offer. Once the client accepts it, for example by signing the acceptance line, it generally forms the basis of a contract at the quoted price and terms. It is not a demand for payment.",
      },
      {
        question: "How long should a quotation be valid?",
        answer:
          "Fifteen to thirty days is common. Use a shorter period when your material or supplier prices change quickly, and always state the valid-until date on the quote.",
      },
      {
        question: "Should a quotation include GST?",
        answer:
          "If you are GST-registered, show the GST rate and amount on the quote so the client knows the full cost. Write whether prices are inclusive or exclusive of GST to avoid disputes later.",
      },
      {
        question: "What is the difference between a quotation and an invoice?",
        answer:
          "A quotation is sent before the work, to offer a price the client can accept. An invoice is sent after the goods or services are supplied, to request payment. A GST tax invoice also records the sale for tax.",
      },
      {
        question: "Can I make a quotation for free?",
        answer:
          "Yes. KissThePDF's Quotation Generator is free, needs no sign-up, adds no watermark and creates the PDF in your browser without uploading anything.",
      },
    ],
    relatedTools: ["quotation-generator", "proforma-invoice-generator", "invoice-generator", "receipt-generator", "profit-margin-calculator"],
    relatedPosts: ["proforma-invoice-vs-tax-invoice", "how-to-calculate-freelance-hourly-rate", "how-to-make-a-gst-invoice-for-free"],
  },

  // ------------------------------------------------------------------
  // 4. Proforma invoice vs tax invoice
  // ------------------------------------------------------------------
  {
    slug: "proforma-invoice-vs-tax-invoice",
    category: "Explainers",
    title: "Proforma Invoice vs Tax Invoice: Differences, GST Rules and When to Use Each",
    seoTitle: "Proforma Invoice vs Tax Invoice: Key Differences",
    description:
      "Proforma invoice vs tax invoice: what each is for, which one records the sale for GST, whether you can claim credit, and when to send each. With a table.",
    summary:
      "A proforma invoice is a preliminary bill sent before goods or services are supplied, so the buyer can approve the deal, pay an advance or arrange import paperwork. A tax invoice is issued when the supply happens; it records the sale, demands payment and lets a GST-registered buyer claim input tax credit. A proforma is not reported in GST returns.",
    coverLine: "One asks for approval, one records the sale",
    tags: ["invoicing", "gst", "business", "india"],
    keywords: [
      "proforma invoice vs tax invoice",
      "difference between proforma invoice and tax invoice",
      "what is a proforma invoice",
      "proforma invoice in gst",
      "is proforma invoice a bill",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "Proforma invoice vs tax invoice at a glance",
        blocks: [
          {
            type: "table",
            headers: ["", "Proforma invoice", "Tax invoice"],
            rows: [
              ["Purpose", "Confirm terms before supply; request an advance", "Record a completed supply and demand payment"],
              ["When issued", "Before goods are shipped or work is done", "At or before supply of goods; for services, within the time the rules allow"],
              ["Records a sale?", "No", "Yes"],
              ["In GST returns?", "No", "Yes"],
              ["Buyer can claim input tax credit?", "No", "Yes, if all conditions are met"],
              ["Numbering", "Its own series, if any", "Unique consecutive series per financial year"],
              ["Can it change?", "Yes, it can be revised freely", "No; corrections need a credit or debit note"],
              ["Typical use", "Advance payments, letters of credit, import licences, internal approvals", "Every taxable sale by a registered supplier"],
            ],
          },
        ],
      },
      {
        heading: "What is a proforma invoice?",
        blocks: [
          {
            type: "p",
            text: "\"Pro forma\" means \"as a matter of form\". A proforma invoice looks like the final invoice, with your details, the buyer, items, prices and tax, but it is clearly labelled Proforma Invoice and is a commitment to supply on those terms, not a bill for something already delivered.",
          },
          {
            type: "p",
            text: "Buyers ask for one when they need a document before paying: a finance team approving a purchase order, a bank opening a letter of credit, an importer applying for a licence, or a client who pays in advance. Exporters send them so the overseas buyer and customs broker know the exact value and terms, such as FOB or CIF.",
          },
        ],
      },
      {
        heading: "What is a tax invoice under GST?",
        blocks: [
          {
            type: "p",
            text: "A tax invoice is the document a GST-registered supplier must issue for a taxable supply. It carries mandatory fields: GSTINs, a serial number, HSN or SAC codes, place of supply, taxable value and the CGST, SGST or IGST amounts. You report it in your GST return, and your buyer uses it to claim input tax credit. The full checklist is in [how to make a GST invoice for free](/blog/how-to-make-a-gst-invoice-for-free).",
          },
          {
            type: "p",
            text: "Timing matters. For goods, the tax invoice is issued at or before removal or delivery. For services, the rules give a short window after the service is supplied. Once issued, it cannot be quietly edited; a mistake is fixed with a [credit note](/credit-note-generator) or a debit note.",
          },
        ],
      },
      {
        heading: "What to include on a proforma invoice",
        blocks: [
          {
            type: "p",
            text: "There is no statutory format for a proforma, but buyers, banks and customs brokers expect it to match the final invoice closely. Include:",
          },
          {
            type: "list",
            items: [
              "The words **Proforma Invoice** at the top, so nobody books it as a bill.",
              "A proforma number and date, and a **valid until** date.",
              "Seller and buyer details, with GSTINs where relevant, and a separate ship-to address if goods go elsewhere.",
              "Items with HSN or SAC codes, quantities, unit prices, discounts and tax.",
              "Delivery terms (for exports, an Incoterm such as FOB or CIF), expected dispatch date and payment terms.",
              "Your bank details for the advance, and a note that it is not a demand for payment of a completed supply.",
            ],
          },
          {
            type: "p",
            text: "The [Proforma Invoice Generator](/proforma-invoice-generator) has fields for all of these and prints the not-a-tax-invoice note for you. For exports you can choose the buyer's currency and No tax where the supply is zero-rated.",
          },
        ],
      },
      {
        heading: "Does GST apply to a proforma invoice?",
        blocks: [
          {
            type: "p",
            text: "A proforma shows GST so the buyer knows the full cost, but issuing it does not create a GST liability and it is not reported in your returns. The tax becomes due on the tax invoice, or earlier in some cases when you receive an advance.",
          },
          {
            type: "list",
            items: [
              "**Advance for services:** GST is generally payable when the advance is received, and you issue a receipt voucher for it. The advance is then adjusted on the final invoice.",
              "**Advance for goods:** GST on advances for goods has been exempted for most taxpayers since a 2017 notification, so tax is paid when the invoice is issued.",
            ],
          },
          {
            type: "tip",
            text: "Advance rules have changed before and have exceptions. If advances are a large part of your business, confirm the current position with your accountant or on the [GST portal](https://www.gst.gov.in).",
          },
        ],
      },
      {
        heading: "When to send a proforma, and when not to",
        blocks: [
          {
            type: "p",
            text: "Send a proforma when the buyer has agreed to the deal and needs a document to act on: to pay an advance, to get approval or to clear paperwork. If the buyer is still deciding, send a [quotation](/quotation-generator) instead; see [how to make a quotation](/blog/how-to-make-a-quotation-for-clients). If you have already supplied the goods or finished the work, skip the proforma and send the tax invoice.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Quotation",
                text: "The client compares prices and accepts.",
              },
              {
                title: "Proforma invoice",
                text: "Made with the [Proforma Invoice Generator](/proforma-invoice-generator): exact items, prices, ship-to address, delivery terms and a valid-until date.",
              },
              {
                title: "Advance and receipt",
                text: "The client pays; you confirm with a receipt.",
              },
              {
                title: "Tax invoice",
                text: "On supply, issue the invoice from the [GST Invoice Generator](/gst-invoice-generator), showing the advance already received.",
              },
            ],
          },
        ],
      },
      {
        heading: "Mistakes people make with proforma invoices",
        blocks: [
          {
            type: "list",
            items: [
              "**Booking a proforma as a sale.** It inflates turnover and the tax you report. Only tax invoices go into sales.",
              "**Claiming input credit on a proforma.** Buyers cannot; they need the supplier's tax invoice.",
              "**Using the invoice number series.** Give proformas their own series, such as PI-001, so your tax invoice numbers stay continuous.",
              "**Leaving out a validity date.** Prices and exchange rates move; state how long the proforma holds.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is a proforma invoice a valid bill?",
        answer:
          "No. A proforma invoice is a preliminary document that sets out the terms of a sale before it happens. It does not record a sale, cannot be used to claim input tax credit and is not a demand for payment of a completed supply.",
      },
      {
        question: "Can I pay against a proforma invoice?",
        answer:
          "Yes. Paying an advance against a proforma is one of its main uses. The seller should then issue a receipt and, on supply, a tax invoice that shows the advance already paid.",
      },
      {
        question: "Does a proforma invoice need a GSTIN?",
        answer:
          "It is good practice to show the seller's and buyer's GSTINs so the buyer can check the details, but a proforma is not a GST document and is not reported in GST returns.",
      },
      {
        question: "Who issues a proforma invoice, the buyer or the seller?",
        answer:
          "The seller issues it, usually at the buyer's request. The buyer's own document for placing an order is a purchase order, which the seller's proforma or invoice should then refer to.",
      },
      {
        question: "Can a proforma invoice be cancelled?",
        answer:
          "Yes. Because it does not record a sale, a proforma can be revised or withdrawn without a credit note. A tax invoice, by contrast, can only be corrected with a credit or debit note.",
      },
    ],
    relatedTools: ["proforma-invoice-generator", "invoice-generator", "quotation-generator", "credit-note-generator", "receipt-generator"],
    relatedPosts: ["how-to-make-a-quotation-for-clients", "how-to-make-a-gst-invoice-for-free", "best-free-invoice-generators"],
  },

  // ------------------------------------------------------------------
  // 5. EMI vs SIP
  // ------------------------------------------------------------------
  {
    slug: "emi-vs-sip-explained",
    category: "Explainers",
    title: "EMI vs SIP Explained: Formulas, Examples and How They Differ",
    seoTitle: "EMI vs SIP: Formulas, Examples and Differences",
    description:
      "EMI vs SIP explained: an EMI repays a loan with interest, a SIP invests a fixed sum every month. See both formulas, worked examples and how to compare them.",
    summary:
      "An EMI is a fixed monthly payment that repays a loan plus interest at a known rate. A SIP is a fixed monthly investment, usually in a mutual fund, with growth that is not guaranteed. EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1); SIP value = P × ((1 + i)^n − 1) ÷ i × (1 + i).",
    coverLine: "One repays a loan, one builds savings",
    tags: ["finance", "calculators", "india"],
    keywords: [
      "emi vs sip",
      "difference between emi and sip",
      "emi formula",
      "sip formula",
      "prepay loan or invest in sip",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "EMI vs SIP: the difference in one table",
        blocks: [
          {
            type: "p",
            text: "Both are fixed amounts that leave your account every month, which is why they get compared. But money flows in opposite directions: an EMI pays back money you borrowed, and a SIP puts money aside that may grow.",
          },
          {
            type: "table",
            headers: ["", "EMI", "SIP"],
            rows: [
              ["Stands for", "Equated monthly instalment", "Systematic investment plan"],
              ["What it does", "Repays a loan and its interest", "Invests a fixed sum regularly, usually in a mutual fund"],
              ["Rate", "Interest rate set by the lender (fixed or floating)", "Market return, which varies and can be negative"],
              ["Certainty", "Known schedule until the loan ends", "No guaranteed outcome"],
              ["Can you stop?", "Missing an EMI hurts your credit and adds charges", "You can usually pause or stop"],
              ["Calculator", "[EMI Calculator](/emi-calculator)", "[SIP Calculator](/sip-calculator)"],
            ],
          },
        ],
      },
      {
        heading: "How EMI is calculated",
        blocks: [
          {
            type: "p",
            text: "Banks use the reducing-balance method. Each month, interest is charged on the outstanding balance, and the rest of the EMI reduces the principal. Early EMIs are mostly interest; later ones are mostly principal.",
          },
          {
            type: "tip",
            text: "**EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)**, where P is the loan amount, r the monthly rate (yearly rate ÷ 12 ÷ 100) and n the number of months.",
          },
          {
            type: "p",
            text: "Example: a ₹20,00,000 home loan at 9% a year for 20 years (240 months). The monthly rate is 0.75%, and the EMI works out to about **₹17,995**. Over 20 years you repay about ₹43.19 lakh, so roughly ₹23.19 lakh is interest. The [EMI Calculator](/emi-calculator) shows the yearly split, and the [Loan Calculator](/loan-calculator) adds a month-by-month schedule with prepayments. A step-by-step walk-through is in [how to calculate EMI](/blog/how-to-calculate-emi).",
          },
          {
            type: "table",
            caption: "₹20,00,000 at 9%: how tenure changes the cost",
            headers: ["Tenure", "Monthly EMI", "Total interest"],
            rows: [
              ["15 years", "≈ ₹20,285", "≈ ₹16.51 lakh"],
              ["20 years", "≈ ₹17,995", "≈ ₹23.19 lakh"],
              ["25 years", "≈ ₹16,784", "≈ ₹30.35 lakh"],
            ],
          },
          {
            type: "p",
            text: "Stretching the loan from 15 to 25 years lowers the EMI by about ₹3,500 a month but adds roughly ₹13.8 lakh of interest. A lower EMI is not the same as a cheaper loan.",
          },
        ],
      },
      {
        heading: "How SIP returns are calculated",
        blocks: [
          {
            type: "p",
            text: "A SIP calculator assumes a constant average return and compounds each instalment monthly. Indian fund houses and apps conventionally treat each instalment as invested at the start of the month, which is why the formula has an extra (1 + i).",
          },
          {
            type: "tip",
            text: "**FV = P × ((1 + i)^n − 1) ÷ i × (1 + i)**, where P is the monthly instalment, i the monthly return (yearly return ÷ 12 ÷ 100) and n the number of months.",
          },
          {
            type: "p",
            text: "Example: ₹10,000 a month for 10 years at an assumed 12% a year. You invest ₹12,00,000 and the formula gives about **₹23,23,391**, so around ₹11.23 lakh is estimated growth. At an assumed 10% the same SIP gives about ₹20,65,520. That gap is why you should try more than one rate. The [SIP Calculator](/sip-calculator) also models a yearly step-up.",
          },
          {
            type: "p",
            text: "For money you invest once rather than monthly, the formula is simpler: FV = P × (1 + r)^t. ₹1,00,000 at an assumed 12% for 10 years is about ₹3,10,585. The [Lumpsum Calculator](/lumpsum-calculator) compares this with a SIP of the same total.",
          },
        ],
      },
      {
        heading: "Why the two numbers are not really comparable",
        blocks: [
          {
            type: "list",
            items: [
              "**Certainty.** The loan interest rate is a contract (floating rates can change, but are published). A SIP return is an assumption; real returns go up and down every year and can be negative over short periods.",
              "**Tax.** Home loan interest and principal can carry tax deductions under some regimes; mutual fund gains can attract capital gains tax. Both depend on current tax law and the regime you choose.",
              "**Fees.** Loans can have processing fees and prepayment charges; funds have expense ratios. Calculators usually leave these out.",
              "**Liquidity.** Money prepaid into a loan is hard to get back; units in an open-ended fund can usually be redeemed.",
            ],
          },
        ],
      },
      {
        heading: "Prepay your loan or start a SIP? How to think about it",
        blocks: [
          {
            type: "p",
            text: "This is not investment advice, and the right answer depends on your situation. What we can do is show how people usually frame the comparison:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Find your loan's real cost",
                text: "Prepaying a 9% loan is like earning a guaranteed 9% (before tax effects) on that money, because it is interest you no longer pay. The [Loan Calculator](/loan-calculator) shows the interest saved and how many months sooner the loan ends.",
              },
              {
                title: "Compare with a cautious return assumption",
                text: "Use a conservative rate in the [SIP Calculator](/sip-calculator), not the best recent year. Remember that it is an estimate, not a promise.",
              },
              {
                title: "Factor in risk and access",
                text: "An emergency fund usually comes before either. Many people split extra money between prepaying and investing rather than choosing one.",
              },
            ],
          },
          {
            type: "p",
            text: "If you are unsure, a SEBI-registered investment adviser or a qualified financial planner can look at your whole picture. All KissThePDF calculators run in your browser and do not store what you type, so you can try scenarios privately. More are under [Utilities](/tools/utilities) and [Business](/tools/business).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the main difference between EMI and SIP?",
        answer:
          "An EMI is a fixed monthly payment that repays a loan with interest. A SIP is a fixed monthly investment, usually into a mutual fund, whose value depends on market returns. An EMI is a cost with a known schedule; a SIP is an investment with no guaranteed outcome.",
      },
      {
        question: "Are SIP returns guaranteed?",
        answer:
          "No. Mutual fund returns change with the market and can be negative. SIP calculators assume a constant average return, so their results are estimates for comparing scenarios, not promises.",
      },
      {
        question: "Can I run a SIP alongside a loan EMI?",
        answer:
          "Yes, many people do both. Whether it makes sense depends on your loan interest rate, your emergency savings, your tax position and how much risk you can take.",
      },
      {
        question: "Why does my bank's EMI differ slightly from the calculator?",
        answer:
          "The formula is standard, but banks may add processing fees or insurance, round differently, or calculate a broken first month. Treat a calculator's EMI as a close estimate and check your loan agreement.",
      },
    ],
    relatedTools: ["emi-calculator", "sip-calculator", "lumpsum-calculator", "loan-calculator", "compound-interest-calculator"],
    relatedPosts: ["how-to-calculate-emi", "how-to-calculate-freelance-hourly-rate", "free-tools-for-freelancers-in-india"],
  },
  // ------------------------------------------------------------------
  // 6. Profit margin vs markup
  // ------------------------------------------------------------------
  {
    slug: "profit-margin-vs-markup",
    category: "Explainers",
    title: "Profit Margin vs Markup: Formulas, Examples and a Conversion Table",
    seoTitle: "Profit Margin vs Markup: Formulas and Examples",
    description:
      "Profit margin vs markup: margin divides profit by price, markup divides it by cost. See both formulas, worked examples, a conversion table and pricing tips.",
    summary:
      "Profit margin and markup use the same profit but divide it by different numbers. Margin = (price − cost) ÷ price × 100; markup = (price − cost) ÷ cost × 100. An item that costs ₹600 and sells for ₹1,000 has a 40% margin but a 66.7% markup. Markup is always the bigger number, so pricing on the wrong one shrinks your profit.",
    coverLine: "Same profit, two very different percentages",
    tags: ["business", "calculators", "finance", "freelancers"],
    keywords: [
      "profit margin vs markup",
      "difference between margin and markup",
      "markup formula",
      "profit margin formula",
      "convert markup to margin",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "Margin vs markup: the two formulas",
        blocks: [
          {
            type: "p",
            text: "Both percentages start from the same gross profit per unit: selling price minus cost. The only difference is what you divide by.",
          },
          {
            type: "list",
            items: [
              "**Profit margin = (price − cost) ÷ price × 100.** It answers: of every rupee the customer pays, how much do I keep?",
              "**Markup = (price − cost) ÷ cost × 100.** It answers: how much did I add on top of what it cost me?",
            ],
          },
          {
            type: "table",
            caption: "One product, both views",
            headers: ["", "Value"],
            rows: [
              ["Cost", "₹600"],
              ["Selling price", "₹1,000"],
              ["Gross profit", "₹400"],
              ["Profit margin", "400 ÷ 1,000 = 40%"],
              ["Markup", "400 ÷ 600 = 66.7%"],
            ],
          },
          {
            type: "p",
            text: "Because cost is always smaller than price (when you make a profit), markup is always the larger percentage. Retailers and wholesalers tend to talk in markup; accountants, investors and most business reports use margin.",
          },
        ],
      },
      {
        heading: "How to convert markup to margin (and back)",
        blocks: [
          {
            type: "p",
            text: "Write both as decimals and use these two formulas: **margin = markup ÷ (1 + markup)** and **markup = margin ÷ (1 − margin)**.",
          },
          {
            type: "table",
            caption: "Common conversions",
            headers: ["Markup", "Equals margin", "Margin", "Equals markup"],
            rows: [
              ["25%", "20%", "20%", "25%"],
              ["50%", "33.3%", "30%", "42.9%"],
              ["100% (keystone)", "50%", "40%", "66.7%"],
              ["200%", "66.7%", "50%", "100%"],
            ],
          },
          {
            type: "p",
            text: "A margin can never reach 100% (that would mean a cost of zero), but a markup can be any size. That is another quick way to tell which number someone is quoting.",
          },
        ],
      },
      {
        heading: "How to price for a target margin",
        blocks: [
          {
            type: "p",
            text: "This is where the mix-up costs money. Say an item costs ₹750 and you want a 25% margin. Adding 25% to cost gives ₹937.50, which is a 25% markup but only a 20% margin. The right formula is:",
          },
          {
            type: "tip",
            text: "**Price = cost ÷ (1 − target margin).** For a 25% margin on ₹750: 750 ÷ 0.75 = ₹1,000. Profit is ₹250, and 250 ÷ 1,000 = 25%.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Get the full cost per unit",
                text: "Include purchase price, packaging, shipping in and payment fees. Leave GST out of both cost and price if you claim input tax credit.",
              },
              {
                title: "Pick the target margin",
                text: "Use the margin your overheads need, not a round number from habit.",
              },
              {
                title: "Calculate and round",
                text: "In the [Profit Margin Calculator](/profit-margin-calculator), choose **Price from cost and margin**. A table lists prices for margins from 10% to 60% at your cost. If you think in markup, the [Markup Calculator](/markup-calculator) shows the matching margin for every price.",
              },
            ],
          },
        ],
      },
      {
        heading: "How discounts eat into margin",
        blocks: [
          {
            type: "p",
            text: "A discount comes straight out of profit, not out of cost, so its effect on margin is larger than the percentage suggests. Take the ₹600 item selling at ₹1,000 and offer 10% off:",
          },
          {
            type: "table",
            headers: ["", "Full price", "10% off"],
            rows: [
              ["Selling price", "₹1,000", "₹900"],
              ["Cost", "₹600", "₹600"],
              ["Profit per unit", "₹400", "₹300"],
              ["Margin", "40%", "33.3%"],
            ],
          },
          {
            type: "p",
            text: "Profit per unit falls by a quarter, so you need to sell about 33% more units (400 ÷ 300) just to earn the same total profit. Run the numbers in the [Discount Calculator](/discount-calculator) before a sale, and remember stacked discounts compound: 20% plus 10% is 28% off, not 30%.",
          },
        ],
      },
      {
        heading: "Gross margin vs net margin",
        blocks: [
          {
            type: "p",
            text: "Everything above is **gross** margin: it compares the selling price with the direct cost of the item. **Net** margin also subtracts overheads such as rent, salaries, software, marketing, interest and tax, and divides what is left by total revenue. A shop can have a healthy 40% gross margin and a thin 5% net margin once the rent is paid.",
          },
          {
            type: "list",
            items: [
              "**Use gross margin** to set prices and compare products.",
              "**Use net margin** to judge whether the business as a whole is working.",
              "**Use markup** when you want a quick multiplier on cost, as long as you know the margin it implies.",
            ],
          },
        ],
      },
      {
        heading: "Margin, markup and break-even",
        blocks: [
          {
            type: "p",
            text: "Gross margin only covers the cost of each item. Rent, salaries, software and ads have to come out of that profit too. The [Break-Even Calculator](/break-even-calculator) shows how many units it takes to cover them: with fixed costs of ₹50,000 a month, a price of ₹1,000 and a variable cost of ₹600, each sale contributes ₹400, so you break even at 50,000 ÷ 400 = 125 units.",
          },
          {
            type: "p",
            text: "Service businesses can use the same thinking. If you are a freelancer, your hours are the product: see [how to calculate your freelance hourly rate](/blog/how-to-calculate-freelance-hourly-rate). For percentages in general, [how to calculate percentage](/blog/how-to-calculate-percentage) covers the basics. All these calculators run in your browser and nothing you type is stored or sent.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the difference between margin and markup?",
        answer:
          "Margin is profit as a percentage of the selling price; markup is profit as a percentage of cost. With a cost of 600 and a price of 1,000, the margin is 40% and the markup is 66.7%.",
      },
      {
        question: "Is a 50% markup the same as a 50% margin?",
        answer:
          "No. A 50% markup on a cost of 100 gives a price of 150 and a margin of 33.3%. A 50% margin needs a price of 200, which is a 100% markup.",
      },
      {
        question: "Should I include GST when calculating margin?",
        answer:
          "If you are GST-registered and claim input tax credit, leave GST out of both cost and price, because the tax passes through to the government. If you cannot claim credit, the GST you pay is part of your cost.",
      },
      {
        question: "How do I calculate the selling price from cost and markup?",
        answer:
          "Selling price = cost × (1 + markup ÷ 100). A cost of 400 with a 50% markup gives 400 × 1.5 = 600. The margin on that price is 200 ÷ 600 = 33.3%.",
      },
      {
        question: "What is a good profit margin?",
        answer:
          "It depends on the industry. Grocery and fuel often run on single-digit gross margins, while software and many services run far higher. Compare yourself with similar businesses and check that the margin covers your fixed costs.",
      },
    ],
    relatedTools: ["profit-margin-calculator", "markup-calculator", "break-even-calculator", "discount-calculator", "gst-calculator"],
    relatedPosts: ["how-to-calculate-freelance-hourly-rate", "how-to-make-a-quotation-for-clients", "how-to-calculate-percentage"],
  },

  // ------------------------------------------------------------------
  // 7. Freelance hourly rate
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-freelance-hourly-rate",
    category: "How-To",
    title: "How to Calculate Your Freelance Hourly Rate (With a Worked Example)",
    seoTitle: "How to Calculate Your Freelance Hourly Rate",
    description:
      "Work out your freelance hourly rate from the income you want, your expenses, tax and realistic billable hours, with a worked Indian example and a calculator.",
    summary:
      "To calculate a freelance hourly rate, start with the take-home income you want, gross it up for income tax, add your yearly business expenses and a buffer, then divide by the hours you can actually bill in a year. For ₹12 lakh take-home, ₹1.5 lakh expenses, 15% tax, a 10% buffer and 1,150 billable hours, that is about ₹1,500 an hour.",
    coverLine: "Work back from the income you actually need",
    tags: ["freelancers", "calculators", "business", "india", "finance"],
    keywords: [
      "how to calculate freelance hourly rate",
      "freelance hourly rate calculator",
      "how much to charge as a freelancer",
      "freelance day rate",
      "billable hours per year",
    ],
    published: "2026-11-27",
    sections: [
      {
        heading: "Why dividing a salary by 2,080 hours underprices you",
        blocks: [
          {
            type: "p",
            text: "The common shortcut is to take a salary and divide by 2,080, the hours in a 40-hour, 52-week year. ₹12 lakh a year becomes about ₹577 an hour. That number ignores three things an employer used to pay for: your tools and costs, paid time off, and the hours you spend on work nobody pays for, such as sales, admin, invoicing and learning. A freelancer who charges ₹577 an hour will earn far less than ₹12 lakh.",
          },
          {
            type: "p",
            text: "The fix is to work backwards from the money you need to the hours you can really sell.",
          },
        ],
      },
      {
        heading: "The freelance hourly rate formula",
        blocks: [
          {
            type: "tip",
            text: "**Rate = (expenses + take-home ÷ (1 − tax rate)) × (1 + buffer) ÷ (billable hours per week × working weeks per year)**",
          },
          {
            type: "list",
            items: [
              "**Take-home:** what you want to keep after tax for a year.",
              "**Tax rate:** your effective rate (total tax ÷ taxable income), not your top slab.",
              "**Expenses:** laptop and phone (spread over their life), software, internet, co-working, insurance, accountant fees.",
              "**Buffer:** a margin for slow months, late payers and savings, often 10 to 20%.",
              "**Billable hours:** the hours you invoice, typically 20 to 30 a week for a full-time freelancer.",
              "**Working weeks:** 52 minus holidays, sick days and quiet spells. Six weeks off leaves 46.",
            ],
          },
        ],
      },
      {
        heading: "Worked example: a freelancer in India",
        blocks: [
          {
            type: "table",
            headers: ["Input", "Value"],
            rows: [
              ["Take-home income wanted", "₹12,00,000 a year"],
              ["Effective income tax", "15%"],
              ["Business expenses", "₹1,50,000 a year"],
              ["Buffer", "10%"],
              ["Billable hours", "25 a week × 46 weeks = 1,150"],
            ],
          },
          {
            type: "steps",
            items: [
              {
                title: "Gross up for tax",
                text: "₹12,00,000 ÷ 0.85 ≈ ₹14,11,765 of profit before tax.",
              },
              {
                title: "Add expenses",
                text: "₹14,11,765 + ₹1,50,000 = ₹15,61,765.",
              },
              {
                title: "Add the buffer",
                text: "₹15,61,765 × 1.10 ≈ ₹17,17,941 of revenue needed a year, or about ₹1,43,162 a month.",
              },
              {
                title: "Divide by billable hours",
                text: "₹17,17,941 ÷ 1,150 ≈ **₹1,494 an hour**. Round it to ₹1,500, and an 8-hour day rate becomes ₹12,000.",
              },
            ],
          },
          {
            type: "p",
            text: "That is about 2.6 times the naive ₹577. The [Freelance Rate Calculator](/freelance-rate-calculator) does these steps for you, shows a rounded rate to quote, and draws a bar of how revenue splits between take-home pay, tax, expenses and buffer. It runs in your browser, so your income figures are never sent anywhere.",
          },
        ],
      },
      {
        heading: "Sanity-check your rate against the market",
        blocks: [
          {
            type: "p",
            text: "The formula gives your **floor**, the least you can charge and still meet your goal. The market sets the ceiling. Before you publish a rate:",
          },
          {
            type: "list",
            items: [
              "Compare it with what clients pay for similar work. Platforms, peers and job posts in your niche give a range.",
              "Convert salaried offers to an hourly figure with the [Salary Calculator](/salary-calculator) to see what employers pay for the same skill, then remember you carry costs they would.",
              "If your floor is above the market, cut expenses, raise billable hours carefully or move to a niche that pays more. Do not just charge less and hope.",
              "If you have scarce skills or a track record, price above the floor. The minimum is not the goal.",
            ],
          },
        ],
      },
      {
        heading: "Hourly, daily or per project?",
        blocks: [
          {
            type: "p",
            text: "Your hourly rate is a planning tool; you do not have to quote it. For well-defined work, many freelancers quote a project price: estimate the hours, multiply by the rate and add 15 to 20% for unknowns. Write the scope and revision rounds into the quote; [how to make a quotation](/blog/how-to-make-a-quotation-for-clients) shows a format. For open-ended work such as consulting or retainers, billing by the hour or day is fairer to both sides.",
          },
          {
            type: "p",
            text: "When you bill by the hour, log time as you go. [Timesheet to Invoice](/timesheet-to-invoice) turns dated entries into an itemised invoice with total hours, and each entry can carry its own rate. Use the [Time Calculator](/time-calculator) to total hours and minutes.",
          },
        ],
      },
      {
        heading: "Common mistakes when setting a freelance rate",
        blocks: [
          {
            type: "list",
            items: [
              "**Counting every working hour as billable.** Emails, proposals, calls that do not convert and bookkeeping are real work that no client pays for directly.",
              "**Forgetting time off.** Without paid leave, every holiday and sick day has to be funded by the weeks you do work.",
              "**Leaving out irregular costs.** A new laptop every three or four years, annual software renewals and professional fees add up; spread them over the year.",
              "**Ignoring late payments.** Clients who pay in 60 days leave a cash gap. The buffer is there for that.",
              "**Quoting in a hurry.** Have your floor rate ready before the call so you are not guessing under pressure.",
            ],
          },
        ],
      },
      {
        heading: "GST and your freelance rate",
        blocks: [
          {
            type: "p",
            text: "Your rate is before GST. If you are registered, GST is added on top of the invoice and passed to the government, so do not include it in the calculation. Service providers generally must register once aggregate turnover crosses ₹20 lakh in a financial year (₹10 lakh in some special category states), though you can register voluntarily earlier. Exports of services can be zero-rated under a letter of undertaking. Rules change, so confirm on the [GST portal](https://www.gst.gov.in). When you invoice, the [GST Invoice Generator](/gst-invoice-generator) or the plain [Invoice Generator](/invoice-generator) handle the rest.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How many billable hours should a freelancer assume?",
        answer:
          "Fewer than you work. Admin, sales, invoicing and learning take a large share of the week, so 20 to 30 billable hours a week is a realistic range for a full-time freelancer.",
      },
      {
        question: "How do I convert an hourly rate to a day rate?",
        answer:
          "Multiply the hourly rate by the hours in your working day, usually 8. At ₹1,500 an hour, the day rate is ₹12,000. Some freelancers offer a small discount for weekly or monthly bookings.",
      },
      {
        question: "Should my rate include GST?",
        answer:
          "No. Calculate your rate before GST. If you are GST-registered, add GST on the invoice at the applicable rate; it is collected for the government, not income.",
      },
      {
        question: "What tax rate should I use in the calculation?",
        answer:
          "Use your effective rate: the total income tax you expect to pay divided by your taxable income. It is lower than your highest slab rate. An accountant can estimate it under the tax regime you choose.",
      },
      {
        question: "How often should I raise my freelance rate?",
        answer:
          "Review it at least once a year, and whenever your expenses, tax or demand change. Many freelancers raise rates for new clients first and give existing clients notice.",
      },
    ],
    relatedTools: ["freelance-rate-calculator", "salary-calculator", "timesheet-to-invoice", "invoice-generator", "time-calculator"],
    relatedPosts: ["free-tools-for-freelancers-in-india", "how-to-make-a-quotation-for-clients", "profit-margin-vs-markup"],
  },

  // ------------------------------------------------------------------
  // 8. Free tools for freelancers in India
  // ------------------------------------------------------------------
  {
    slug: "free-tools-for-freelancers-in-india",
    category: "Tools & Privacy",
    title: "15 Free Tools Every Freelancer in India Needs",
    seoTitle: "15 Free Tools Every Freelancer in India Needs",
    description:
      "15 free browser tools for freelancers in India: GST invoices, quotes, receipts, UPI QR codes, rate and GST calculators, PDF signing and more. No sign-up.",
    summary:
      "Freelancers in India can cover most paperwork with free browser tools: an invoice and GST invoice generator, quotations, receipts, a UPI QR code, a GST calculator, a freelance rate calculator, timesheet invoicing, amount in words, and PDF tools to compress, merge, sign and password-protect files. KissThePDF's versions need no sign-up and keep your data on your device.",
    coverLine: "Invoices, payments, PDFs and pricing, free",
    tags: ["freelancers", "india", "free-tools", "invoicing", "privacy", "productivity"],
    keywords: [
      "free tools for freelancers in india",
      "free invoice tools for freelancers",
      "freelancer tools india",
      "best free apps for freelancers",
      "freelance business tools free",
    ],
    published: "2026-11-28",
    sections: [
      {
        heading: "Why browser tools suit Indian freelancers",
        blocks: [
          {
            type: "p",
            text: "Most freelancers do not need an accounting suite in year one. They need to send a clean invoice, get paid over UPI or bank transfer, sign the odd contract and keep files small enough to email. Every tool below is free, needs no account and runs in your browser: the PDF or result is created on your device and nothing you type or upload is sent to a server. The trade-off is that there is no cloud sync, so keep your downloaded PDFs organised.",
          },
        ],
      },
      {
        heading: "Invoicing and getting paid (tools 1 to 6)",
        blocks: [
          {
            type: "list",
            items: [
              "**1. [Invoice Generator](/invoice-generator) and [GST Invoice Generator](/gst-invoice-generator).** Line items, discounts, logo, bank and UPI details and a total in words. The GST version checks GSTINs, takes HSN or SAC codes and splits CGST + SGST or IGST. See [how to make a GST invoice for free](/blog/how-to-make-a-gst-invoice-for-free).",
              "**2. [Quotation Generator](/quotation-generator).** A price offer with a valid-until date, terms and a customer acceptance line. Useful before any project starts.",
              "**3. [Receipt Generator](/receipt-generator).** Confirms a payment with method, transaction ID and a PAID stamp, or shows the balance on a part-payment.",
              "**4. [UPI QR Code Generator](/upi-qr-code-generator).** A printable QR from your UPI ID, with an optional fixed amount and note. Money goes straight to your bank. Details in [how to create a UPI QR code](/blog/how-to-create-a-upi-qr-code).",
              "**5. [Timesheet to Invoice](/timesheet-to-invoice).** Turns dated time entries into an itemised invoice with total hours; each entry can have its own rate.",
              "**6. [Amount in Words](/amount-in-words).** Writes ₹1,25,000.50 as \"Rupees One Lakh Twenty Five Thousand and Fifty Paise Only\" for cheques and invoices.",
            ],
          },
          {
            type: "tip",
            text: "Click **Save my details** in any document generator once. Your name, address, GSTIN, logo and bank details then fill in automatically on invoices, quotes and receipts in the same browser.",
          },
        ],
      },
      {
        heading: "Pricing and tax (tools 7 and 8)",
        blocks: [
          {
            type: "list",
            items: [
              "**7. [GST Calculator](/gst-calculator).** Adds GST to a price or removes it from an inclusive one, and shows the CGST, SGST or IGST split. The maths is in [how to calculate GST from the total amount](/blog/how-to-calculate-gst-from-total-amount).",
              "**8. [Freelance Rate Calculator](/freelance-rate-calculator).** Works back from your take-home goal, expenses, tax and billable hours to a minimum hourly and day rate. Walk-through in [how to calculate your freelance hourly rate](/blog/how-to-calculate-freelance-hourly-rate).",
            ],
          },
        ],
      },
      {
        heading: "PDF tools for contracts and documents (tools 9 to 12)",
        blocks: [
          {
            type: "list",
            items: [
              "**9. [Compress PDF](/compress-pdf).** Shrinks portfolios and scanned documents for email or for upload limits on government and bank portals.",
              "**10. [Merge PDF](/merge-pdf).** Combines an invoice with supporting documents, or a contract with its annexures, into one file.",
              "**11. [Draw Signature](/draw-signature).** Draw your signature on an on-screen pad and place it on a PDF page. It adds a visible signature image, not a certificate-based digital signature, which is fine for most everyday agreements.",
              "**12. [Protect PDF](/protect-pdf).** Adds a password before you email anything containing PAN, Aadhaar or bank details.",
            ],
          },
          {
            type: "p",
            text: "Need more detail? See [how to sign a PDF on any device](/blog/how-to-sign-a-pdf-on-iphone-android-pc) and [how to compress a PDF for email](/blog/how-to-compress-pdf-for-email).",
          },
        ],
      },
      {
        heading: "Everyday work tools (tools 13 to 15)",
        blocks: [
          {
            type: "list",
            items: [
              "**13. [Word Counter](/word-counter).** Words, characters, reading time and limits, for writers billing per word or fitting a proposal into a form field.",
              "**14. [Time Zone Converter](/time-zone-converter).** Converts times between cities with daylight saving handled, plus a meeting planner for clients in the US, UK or Australia.",
              "**15. [Password Generator](/password-generator).** Strong random passwords with a strength estimate, for the many client portals and tools you will sign up to.",
            ],
          },
          {
            type: "p",
            text: "Everything else, from EMI and SIP calculators to break-even and margin calculators, is in the [Business](/tools/business) and [Utilities](/tools/utilities) hubs.",
          },
        ],
      },
      {
        heading: "A simple client workflow using these tools",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Price the job",
                text: "Check your floor with the Freelance Rate Calculator and estimate the hours.",
              },
              {
                title: "Send a quotation",
                text: "List the scope, revision rounds, payment terms and a valid-until date. Sign it with Draw Signature if the client wants a signed copy.",
              },
              {
                title: "Collect an advance",
                text: "Share your UPI QR code or bank details, then send a receipt when the money arrives.",
              },
              {
                title: "Invoice on delivery",
                text: "Bill fixed work with the Invoice Generator or hours with Timesheet to Invoice, show the advance as already paid, and add GST if you are registered.",
              },
              {
                title: "File it",
                text: "Merge the invoice with any supporting documents, compress the PDF if needed, and save it in a folder per financial year for your accountant.",
              },
            ],
          },
        ],
      },
      {
        heading: "What these tools do not do",
        blocks: [
          {
            type: "p",
            text: "Being honest about the limits helps you decide when to move on:",
          },
          {
            type: "list",
            items: [
              "**No accounting.** There is no ledger, payment tracking, reminders or GST return filing. When you have many clients, a system such as Zoho Invoice or an accountant's software makes sense; see [the best free invoice generators](/blog/best-free-invoice-generators).",
              "**No e-invoicing IRN.** If your turnover crosses the e-invoicing threshold, you need software connected to the government portal.",
              "**Drafts stay in one browser.** Saved details and drafts live in local storage. Clearing site data or switching devices means starting fresh, so keep the PDFs.",
              "**Not tax advice.** The calculators do the maths; your chartered accountant decides what applies to you.",
            ],
          },
          {
            type: "p",
            text: "How the privacy side works is explained on the [privacy page](/docs/privacy).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Are these freelancer tools really free?",
        answer:
          "Yes. KissThePDF's invoice, quotation, receipt, UPI QR, calculator and PDF tools are free, need no sign-up and add no watermark to the documents you download.",
      },
      {
        question: "Is my client data uploaded anywhere?",
        answer:
          "No. The tools run in your browser. Documents are created on your device, and saved details or drafts are kept in that browser's local storage only.",
      },
      {
        question: "Do freelancers in India need to register for GST?",
        answer:
          "Service providers generally must register once aggregate turnover crosses ₹20 lakh in a financial year, or ₹10 lakh in some special category states, and can register voluntarily earlier. Some situations require registration regardless of turnover, so check the current rules or ask an accountant.",
      },
      {
        question: "Can I use these tools on my phone?",
        answer:
          "Yes. They run in any modern mobile browser, though the document generators are easier to fill in on a larger screen. Downloaded PDFs can be shared straight from the phone.",
      },
      {
        question: "Can I accept UPI payments as a freelancer without a merchant account?",
        answer:
          "You can share a UPI QR code made from your personal UPI ID, and payments go straight to your bank. Some banks limit business receipts on personal accounts, so check your bank's terms if you receive many payments.",
      },
    ],
    relatedTools: ["invoice-generator", "quotation-generator", "receipt-generator", "freelance-rate-calculator", "timesheet-to-invoice", "gst-calculator"],
    relatedPosts: ["how-to-calculate-freelance-hourly-rate", "best-free-invoice-generators", "how-to-create-a-upi-qr-code"],
  },

  // ------------------------------------------------------------------
  // 9. How to create a UPI QR code
  // ------------------------------------------------------------------
  {
    slug: "how-to-create-a-upi-qr-code",
    category: "How-To",
    title: "How to Create a UPI QR Code for Payments (Free, Any UPI App)",
    seoTitle: "How to Create a UPI QR Code for Payments (Free)",
    description:
      "Create a UPI QR code from your UPI ID for GPay, PhonePe, Paytm or BHIM: what the upi://pay link holds, fixed vs open amounts and how to test before printing.",
    summary:
      "To create a UPI QR code, enter your UPI ID (VPA) and the name on your bank account into a UPI QR generator, optionally add a fixed amount and a note, then download the PNG or SVG. The code holds a standard upi://pay link that any UPI app can scan. Test it with a ₹1 payment to yourself before you print it.",
    coverLine: "Your UPI ID, a printable code, money direct",
    tags: ["qr-codes", "india", "business", "freelancers", "free-tools"],
    keywords: [
      "how to create upi qr code",
      "upi qr code generator",
      "upi qr code with amount",
      "create upi qr code for shop",
      "upi payment link format",
    ],
    published: "2026-11-29",
    sections: [
      {
        heading: "How to create a UPI QR code in three steps",
        blocks: [
          {
            type: "p",
            text: "You need only your UPI ID, which looks like name@bank (for example asha@okicici or 98xxxxxxxx@ybl). Find it in your UPI app under your profile or bank account.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Enter your UPI ID and name",
                text: "Open the [UPI QR Code Generator](/upi-qr-code-generator) and type your UPI ID and the payee name exactly as it appears on the bank account.",
              },
              {
                title: "Add an amount and note (optional)",
                text: "Fill in a fixed amount in rupees for a specific bill, or leave it empty so the payer types the amount. Add a short note such as an invoice number.",
              },
              {
                title: "Download and test",
                text: "Add a caption like \"Scan to pay\" or your logo if you want, download a PNG for printing or an SVG for large signs, then scan it with a UPI app and pay yourself ₹1.",
              },
            ],
          },
          {
            type: "p",
            text: "The code is generated in your browser. The site never sees a payment: money moves from the payer's bank to yours through UPI, with no gateway and no commission in between.",
          },
        ],
      },
      {
        heading: "What is inside a UPI QR code?",
        blocks: [
          {
            type: "p",
            text: "A UPI QR code is an ordinary QR code that holds a link in the format defined by NPCI, the body that runs UPI. When a UPI app scans it, it opens a payment screen with the details filled in. For example:",
          },
          {
            type: "tip",
            text: "upi://pay?pa=asha.stores@okicici&pn=Asha%20Stores&am=150.00&cu=INR&tn=Order%2042",
          },
          {
            type: "table",
            caption: "Fields in a basic UPI payment link",
            headers: ["Field", "Meaning", "Required?"],
            rows: [
              ["pa", "Payee address: your UPI ID (VPA)", "Yes"],
              ["pn", "Payee name, shown to the payer", "Yes, in practice"],
              ["am", "Amount in rupees, with two decimals", "No; leave out for an open amount"],
              ["cu", "Currency, always INR", "Usually included"],
              ["tn", "Transaction note shown in the payer's app", "No"],
            ],
          },
          {
            type: "p",
            text: "Spaces and special characters are URL-encoded, which is why Asha Stores appears as Asha%20Stores. Merchant codes issued by banks can carry extra fields, such as a merchant category code or a transaction reference for automatic reconciliation. A basic code needs none of them. Nothing in the code is secret: it holds the same details you would read out to someone paying you.",
          },
        ],
      },
      {
        heading: "Fixed amount or open amount?",
        blocks: [
          {
            type: "table",
            headers: ["", "Fixed amount", "Open amount"],
            rows: [
              ["Best for", "One invoice, an event ticket, a set fee", "Shop counter, donations, tuition, general use"],
              ["What the payer sees", "Amount pre-filled; many apps lock it", "An empty amount box"],
              ["Reusable?", "Only for that same amount", "Yes, for any amount"],
              ["Risk of wrong amount", "Low", "Payer may type the wrong figure"],
            ],
          },
          {
            type: "p",
            text: "Freelancers often put a fixed-amount code on each invoice, with the invoice number as the note, so the payment is easy to match. The [Invoice Generator](/invoice-generator) prints your UPI ID in the payment details; download the QR separately and share it with the PDF.",
          },
        ],
      },
      {
        heading: "Test your UPI QR code before you print it",
        blocks: [
          {
            type: "list",
            items: [
              "**Scan it with two different apps,** for example Google Pay and PhonePe. Both should show your name as registered with the bank.",
              "**Pay ₹1 to yourself** and confirm it lands in the right account.",
              "**Check the name the payer sees.** If it differs from your shop name, customers may hesitate; put your shop name in the caption too.",
              "**Print a test copy** at the final size and scan it from arm's length in normal light.",
            ],
          },
        ],
      },
      {
        heading: "Static vs dynamic UPI QR codes",
        blocks: [
          {
            type: "p",
            text: "The code you make from your UPI ID is a **static** QR: the same code every time, which you can print once and reuse. Payment gateways and billing systems create **dynamic** QR codes instead, a new one for each bill with the exact amount and a unique transaction reference, so every payment is matched to its order automatically.",
          },
          {
            type: "list",
            items: [
              "**Static:** free, works today, no sign-up. You match payments yourself using the note or your bank statement.",
              "**Dynamic:** needs a merchant account with a bank or payment provider, which may charge fees, but reconciliation is automatic.",
            ],
          },
          {
            type: "p",
            text: "For a tutor, freelancer, small shop or a fundraiser, static is usually enough. When you are matching dozens of payments a day, a provider's dynamic codes save time.",
          },
        ],
      },
      {
        heading: "Printing and safety tips",
        blocks: [
          {
            type: "list",
            items: [
              "**Size:** a few centimetres wide is enough for a code someone holds; a counter or wall sign should be larger. Keep the white margin around the code.",
              "**Contrast:** dark code on a light background. Light-on-dark or low-contrast colours scan poorly on older phones.",
              "**Protect it:** laminate printed codes and check them now and then. A common fraud is pasting a different QR sticker over a shop's code.",
              "**Know the scam pattern:** you never need to scan a QR or enter your UPI PIN to receive money. Anyone asking you to do that is trying to take money, not send it.",
            ],
          },
          {
            type: "p",
            text: "For lots of payments, a merchant QR from your bank or a payment provider adds features such as settlement reports and payment alerts. A self-made code is ideal for freelancers, tutors, small sellers and personal use. For other kinds of QR codes, the [QR Code Generator](/qr-code-generator) makes links, contacts and Wi-Fi codes; see [how to make a Wi-Fi QR code](/blog/how-to-make-a-wifi-qr-code).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Does a UPI QR code work with every UPI app?",
        answer:
          "Yes. A code that holds a standard upi://pay link can be scanned by Google Pay, PhonePe, Paytm, BHIM, Amazon Pay and bank UPI apps, because they all follow the same NPCI format.",
      },
      {
        question: "Is it safe to share my UPI QR code?",
        answer:
          "Yes. It contains only your UPI ID, name, an optional amount and a note. Nobody can take money from you with it; payers still have to approve each payment with their own UPI PIN.",
      },
      {
        question: "Can I change the amount on a UPI QR code later?",
        answer:
          "Not on a printed code, because the amount is stored inside it. Make a new code for a different fixed amount, or use an open-amount code that lets the payer type any figure.",
      },
      {
        question: "Are there charges for receiving money through a UPI QR code?",
        answer:
          "Making the code is free, and person-to-person UPI payments between bank accounts are free for customers in India. Any charges for merchant accounts depend on your bank or payment provider, not on the code itself.",
      },
      {
        question: "Does a UPI QR code expire?",
        answer:
          "A static code like this does not expire. It keeps working as long as your UPI ID stays linked to the bank account. If you change or delete the UPI ID, make a new code.",
      },
    ],
    relatedTools: ["qr-code-generator", "invoice-generator", "receipt-generator", "amount-in-words"],
    relatedPosts: ["free-tools-for-freelancers-in-india", "how-to-make-a-wifi-qr-code", "how-to-make-a-gst-invoice-for-free"],
  },

  // ------------------------------------------------------------------
  // 10. How to calculate GST from total amount
  // ------------------------------------------------------------------
  {
    slug: "how-to-calculate-gst-from-total-amount",
    category: "How-To",
    title: "How to Calculate GST From the Total Amount (Inclusive vs Exclusive)",
    seoTitle: "How to Calculate GST From the Total Amount",
    description:
      "Calculate GST from a total that already includes tax: the reverse GST formula, worked examples at 5%, 12%, 18%, 28% and 40%, the CGST/SGST split and mistakes.",
    summary:
      "To calculate GST from a total that already includes it, use GST = total × rate ÷ (100 + rate). The taxable value is total × 100 ÷ (100 + rate). For ₹11,800 at 18%: GST = 11,800 × 18 ÷ 118 = ₹1,800, and the taxable value is ₹10,000. Do not take 18% of the total; that overstates the tax.",
    coverLine: "Pull the tax out of any GST-inclusive price",
    tags: ["gst", "calculators", "india", "business", "finance"],
    keywords: [
      "how to calculate gst from total amount",
      "reverse gst calculation",
      "gst inclusive formula",
      "how to remove gst from total",
      "gst exclusive vs inclusive",
    ],
    published: "2026-11-30",
    sections: [
      {
        heading: "The formula to calculate GST from a total amount",
        blocks: [
          {
            type: "p",
            text: "A GST-inclusive total is the taxable value plus GST, so it equals taxable value × (100 + rate) ÷ 100. Working backwards gives two formulas:",
          },
          {
            type: "list",
            items: [
              "**GST amount = total × rate ÷ (100 + rate)**",
              "**Taxable value = total × 100 ÷ (100 + rate)**, or simply total ÷ (1 + rate ÷ 100)",
            ],
          },
          {
            type: "p",
            text: "Check: taxable value + GST should equal the total you started with. The formulas work for any rate, which matters because rates change.",
          },
        ],
      },
      {
        heading: "Worked examples at 5%, 12%, 18%, 28% and 40%",
        blocks: [
          {
            type: "table",
            caption: "Reverse GST on round totals",
            headers: ["Rate", "Total incl. GST", "GST = total × rate ÷ (100 + rate)", "Taxable value"],
            rows: [
              ["5%", "₹2,100", "2,100 × 5 ÷ 105 = ₹100", "₹2,000"],
              ["12%", "₹5,600", "5,600 × 12 ÷ 112 = ₹600", "₹5,000"],
              ["18%", "₹11,800", "11,800 × 18 ÷ 118 = ₹1,800", "₹10,000"],
              ["28%", "₹6,400", "6,400 × 28 ÷ 128 = ₹1,400", "₹5,000"],
              ["40%", "₹14,000", "14,000 × 40 ÷ 140 = ₹4,000", "₹10,000"],
            ],
          },
          {
            type: "p",
            text: "Real prices are rarely that tidy. Here is the GST inside a ₹1,000 inclusive price at each rate, rounded to the paisa:",
          },
          {
            type: "table",
            caption: "GST inside ₹1,000",
            headers: ["Rate", "Divide by", "Taxable value", "GST"],
            rows: [
              ["5%", "1.05", "₹952.38", "₹47.62"],
              ["12%", "1.12", "₹892.86", "₹107.14"],
              ["18%", "1.18", "₹847.46", "₹152.54"],
              ["28%", "1.28", "₹781.25", "₹218.75"],
              ["40%", "1.40", "₹714.29", "₹285.71"],
            ],
          },
          {
            type: "tip",
            text: "Shortcut: divide the total by 1 plus the rate as a decimal (1.18 for 18%) to get the taxable value, then subtract it from the total to get the GST.",
          },
        ],
      },
      {
        heading: "GST inclusive vs exclusive: what is the difference?",
        blocks: [
          {
            type: "table",
            headers: ["", "GST exclusive", "GST inclusive"],
            rows: [
              ["Price you start with", "Before tax", "Already includes tax"],
              ["GST formula", "amount × rate ÷ 100", "total × rate ÷ (100 + rate)"],
              ["₹10,000 at 18%", "GST ₹1,800, total ₹11,800", "GST ₹1,525.42, taxable ₹8,474.58"],
              ["Typical use", "B2B quotes and invoices (\"₹10,000 + GST\")", "Retail MRP, menu prices, many online prices"],
            ],
          },
          {
            type: "p",
            text: "In India, MRP on packaged goods includes all taxes, so finding the GST in an MRP uses the inclusive formula. When a supplier quotes \"plus GST\", use the exclusive one. If a quote does not say which, ask; the two readings differ by the whole tax amount. For percentages in general, see [how to calculate percentage](/blog/how-to-calculate-percentage).",
          },
        ],
      },
      {
        heading: "Splitting GST into CGST and SGST or IGST",
        blocks: [
          {
            type: "p",
            text: "Once you have the GST amount, the split depends on the place of supply. For a sale within your state, half is CGST and half is SGST (or UTGST): ₹152.54 becomes ₹76.27 + ₹76.27. For a sale to another state, the whole ₹152.54 is IGST. The tax amount is the same either way; only the label and the government receiving it change. [How to make a GST invoice for free](/blog/how-to-make-a-gst-invoice-for-free) explains how place of supply is decided.",
          },
        ],
      },
      {
        heading: "Calculating GST on a bill with more than one rate",
        blocks: [
          {
            type: "p",
            text: "Many bills mix items at different rates. Work out each line separately, then add up. Say a GST-inclusive bill has one item at ₹1,050 taxed at 5% and another at ₹2,360 taxed at 18%:",
          },
          {
            type: "table",
            headers: ["Line", "Inclusive price", "Taxable value", "GST"],
            rows: [
              ["Item at 5%", "₹1,050", "₹1,000", "₹50"],
              ["Item at 18%", "₹2,360", "₹2,000", "₹360"],
              ["Total", "₹3,410", "₹3,000", "₹410"],
            ],
          },
          {
            type: "p",
            text: "Applying a single 18% to the ₹3,410 total would give ₹520.17 of GST, which is wrong. A GST invoice shows a rate-wise summary for exactly this reason, so each rate's taxable value and tax can be checked on its own.",
          },
        ],
      },
      {
        heading: "Mistakes to avoid when removing GST",
        blocks: [
          {
            type: "list",
            items: [
              "**Taking the rate of the total.** 18% of ₹11,800 is ₹2,124, not ₹1,800. That method overstates GST by ₹324 here and the error grows with the rate.",
              "**Subtracting the rate from the total.** ₹11,800 × 0.82 = ₹9,676 is not the taxable value. Divide by 1.18 instead.",
              "**Rounding too early.** Keep full precision until the end, then round each line to two decimals, as invoicing software does.",
              "**Using an old rate.** Check the current rate for the HSN or SAC code before you calculate.",
            ],
          },
        ],
      },
      {
        heading: "GST rates changed in 2025: check the current rate",
        blocks: [
          {
            type: "p",
            text: "In September 2025 the GST Council restructured the slabs, often called GST 2.0. Most goods and services moved into the 5% and 18% slabs, a higher 40% rate was introduced for a small set of luxury and sin goods, and special rates such as 3% for gold continue. You will still see 12% and 28% on invoices from before the change, which is why the examples above include them. The formulas never change; only the rate you plug in does.",
          },
          {
            type: "p",
            text: "Confirm the rate for your item's HSN or SAC code on the official [CBIC GST site](https://cbic-gst.gov.in) or the [GST portal](https://www.gst.gov.in). Then use the [GST Calculator](/gst-calculator): choose **Including GST**, pick a slab or enter a **Custom rate** (for example 40%), and it shows the taxable value, the GST and the CGST/SGST or IGST split. It runs in your browser and stores nothing. To turn the figures into a bill, use the [GST Invoice Generator](/gst-invoice-generator), which can also take tax-inclusive prices.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the formula to calculate GST from the total amount?",
        answer:
          "GST = total × rate ÷ (100 + rate). For a total of ₹11,800 at 18%, GST is 11,800 × 18 ÷ 118 = ₹1,800 and the taxable value is ₹10,000.",
      },
      {
        question: "How do I remove 18% GST from a price?",
        answer:
          "Divide the GST-inclusive price by 1.18 to get the taxable value, then subtract that from the price to get the GST. For ₹1,000: 1,000 ÷ 1.18 = ₹847.46, so GST is ₹152.54.",
      },
      {
        question: "Why is 18% of the total not the GST amount?",
        answer:
          "Because GST is charged on the taxable value, not on the total. The total already contains the tax, so taking 18% of it charges tax on tax and overstates the GST.",
      },
      {
        question: "How do I find the taxable value from a GST-inclusive price?",
        answer:
          "Divide the inclusive price by 1 plus the GST rate as a decimal. At 5%, divide by 1.05; at 18%, by 1.18. The difference between the price and the taxable value is the GST.",
      },
      {
        question: "Does MRP include GST?",
        answer:
          "Yes. In India the MRP printed on packaged goods is inclusive of all taxes, so the GST inside it is found with the inclusive formula: MRP × rate ÷ (100 + rate).",
      },
    ],
    relatedTools: ["gst-calculator", "invoice-generator", "bill-generator", "percentage-calculator", "discount-calculator"],
    relatedPosts: ["how-to-make-a-gst-invoice-for-free", "how-to-calculate-percentage", "proforma-invoice-vs-tax-invoice"],
  },
];
