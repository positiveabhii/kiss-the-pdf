import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const utilitiesEverydayVariants: ToolVariant[] = [
  {
    slug: "wifi-qr-code-generator",
    baseToolId: "qr-code-generator",
    label: "Wi-Fi",
    toolProps: { type: "wifi" },
    definition: {
      name: "Wi-Fi QR Code Generator",
      description: "A QR code guests scan to join your Wi-Fi without typing the password.",
      seoTitle: "WiFi QR Code Generator: Share Wi-Fi Free",
      seoDescription:
        "Create a WiFi QR code so guests join your network by scanning, no password typing. WPA/WPA2/WPA3, WEP, hidden networks. Print as PNG or SVG. Free and private.",
      keywords: ["wifi qr code generator", "wifi qr code", "qr code for wifi password", "share wifi with qr code", "wifi password qr", "guest wifi qr code", "wpa2 qr code"],
      seoH1: "Wi-Fi QR Code Generator",
      introParagraph:
        "Stop spelling out long Wi-Fi passwords to guests, customers or Airbnb visitors. Type your network name (SSID) and password, choose the security type, and this tool makes a QR code in the standard WIFI: format that the camera apps on iPhone and Android read natively: point, tap “Join”, done. It supports WPA, WPA2 and WPA3 networks (choose WPA), older WEP networks, open networks without a password, and hidden networks that don't broadcast their name. Special characters such as semicolons, colons and quotes in the name or password are escaped correctly, which is where many generators silently break. Add a caption such as “Scan for Wi-Fi”, pick colours that match your café or office, and download a PNG to print on a table card or an SVG for a poster. Your password is turned into a code inside your browser and is never sent to any server.",
      howTo: {
        name: "How to Make a Wi-Fi QR Code",
        description: "Let guests join your Wi-Fi by scanning, in three steps.",
        steps: [
          { name: "Enter the network", text: "Type the network name (SSID) exactly as it appears, including capitals and spaces." },
          { name: "Add the password", text: "Type the password and pick the security: WPA/WPA2/WPA3 for almost all routers. Tick Hidden network if the name isn't broadcast." },
          { name: "Download and test", text: "Download PNG or SVG, then scan it with your phone camera to check it joins before you print it." },
        ],
      },
      faqs: [
        { question: "Do iPhones scan Wi-Fi QR codes?", answer: "Yes. Since iOS 11 the Camera app recognises Wi-Fi QR codes and shows a “Join network” prompt. Android 10 and later do the same in the camera or the Wi-Fi settings scanner." },
        { question: "Which security type should I choose?", answer: "Choose WPA/WPA2/WPA3 for almost every router made in the last 15 years. Use WEP only for very old equipment and No password for open guest networks." },
        { question: "What happens if I change my Wi-Fi password?", answer: "The old code stops working because the password is stored inside it. Make a new code with the new password and reprint it." },
        { question: "Is it safe to put my Wi-Fi password in a QR code?", answer: "Anyone who scans the code can join, the same as telling them the password, so put it where only guests see it. Many routers offer a separate guest network for exactly this. The code is generated locally and the password is never uploaded." },
      ],
    },
  },
  {
    slug: "vcard-qr-code-generator",
    baseToolId: "qr-code-generator",
    label: "Contact (vCard)",
    toolProps: { type: "vcard" },
    definition: {
      name: "vCard QR Code Generator",
      description: "A QR code that saves your contact details to a phone in one scan.",
      seoTitle: "vCard QR Code Generator for Business Cards",
      seoDescription:
        "Create a vCard QR code for your business card. Name, phone, email, company, website and address saved to any phone in one scan. Free, no sign-up, no expiry.",
      keywords: ["vcard qr code generator", "business card qr code", "contact qr code", "qr code for contact details", "vcard qr", "digital business card qr code", "save contact qr code"],
      seoH1: "vCard QR Code Generator",
      introParagraph:
        "Put a QR code on your business card, email signature, name badge or shop counter so people can save your details without typing them. Fill in your name, mobile and work numbers, email, website, company, job title and address, and the tool builds a standard vCard 3.0 contact that iPhone and Android phones open straight into “Add contact”. Because the details are stored inside the code itself rather than behind a web link, it works offline, never expires and doesn't depend on a paid service staying online. Commas, semicolons and line breaks in names and addresses are escaped properly, and the tool shows you exactly what is encoded. The more fields you fill, the denser the code, so keep the print size at least 2–3 cm wide on a card. Choose colours to match your brand, add your logo in the centre, and download a PNG or a print-ready SVG. Your details never leave your browser.",
      howTo: {
        name: "How to Make a Contact QR Code",
        description: "Create a scannable business-card QR code in three steps.",
        steps: [
          { name: "Fill in your details", text: "Add your name and any of mobile, work phone, email, website, company, job title and address." },
          { name: "Style the code", text: "Pick colours, add your logo or a caption such as “Save my contact”." },
          { name: "Download and test", text: "Download PNG or SVG and scan it with your phone to confirm it opens Add contact with every field." },
        ],
      },
      faqs: [
        { question: "What is a vCard QR code?", answer: "A QR code containing a vCard, the standard contact-file format. Scanning it opens the phone's contacts app with your name, numbers, email and address filled in, ready to save." },
        { question: "Does it work on both iPhone and Android?", answer: "Yes. Both read vCard 3.0 QR codes from the built-in camera app or Google Lens." },
        { question: "How big should it be on a business card?", answer: "At least 2 cm, ideally 2.5–3 cm wide, with the white margin kept. A contact with many fields makes a denser code, which needs more space to scan reliably." },
        { question: "Can I update the details later?", answer: "Not on a printed static code: the details are inside it. If they change, generate a new code. The upside is that it never expires and needs no subscription." },
      ],
    },
  },
  {
    slug: "upi-qr-code-generator",
    baseToolId: "qr-code-generator",
    label: "UPI payment",
    toolProps: { type: "upi" },
    definition: {
      name: "UPI QR Code Generator",
      description: "A UPI payment QR for GPay, PhonePe, Paytm and BHIM, with an optional fixed amount.",
      seoTitle: "UPI QR Code Generator: GPay, PhonePe, Paytm",
      seoDescription:
        "Create a UPI QR code for payments from your UPI ID. Optional fixed amount and note; works with GPay, PhonePe, Paytm and BHIM. Free, no sign-up, money goes direct.",
      keywords: ["upi qr code generator", "upi qr code", "create upi qr code", "upi payment qr code", "gpay qr code generator", "phonepe qr code generator", "paytm qr code generator", "qr code for upi id"],
      seoH1: "UPI QR Code Generator",
      introParagraph:
        "Accept UPI payments with a printable QR code made from your own UPI ID. Enter your VPA (such as yourname@okhdfcbank or a 98xxxxxxxx@ybl number ID) and the name on the bank account, and optionally a fixed amount in rupees and a note such as an invoice number. The tool builds a standard upi://pay link following the NPCI format, which every UPI app scans: Google Pay, PhonePe, Paytm, BHIM, Amazon Pay and bank apps. Leave the amount empty for a counter or shop code where customers type what they owe, or fill it in for a specific bill or event ticket. Money goes directly from the payer's bank to the account behind your UPI ID; this page is not a payment gateway, takes no commission and never sees the transaction. Add a caption like “Scan to pay”, your logo, and download a PNG for printing or an SVG for a standee. Always test with a ₹1 payment to yourself before printing.",
      howTo: {
        name: "How to Make a UPI QR Code",
        description: "Create a payment QR code from your UPI ID in three steps.",
        steps: [
          { name: "Enter your UPI ID", text: "Type your UPI ID (VPA) and the payee name exactly as on your bank account." },
          { name: "Add amount and note (optional)", text: "Set a fixed amount in ₹ for a specific bill, or leave it empty so payers type the amount. Add a short note if useful." },
          { name: "Download and test", text: "Download PNG or SVG, scan with any UPI app and pay ₹1 to confirm it reaches your account." },
        ],
      },
      faqs: [
        { question: "Where do I find my UPI ID?", answer: "Open your UPI app (GPay, PhonePe, Paytm, BHIM or your bank app) and look under your profile or bank account. It looks like name@bank, for example asha@okicici or 9812345678@ybl." },
        { question: "Is it free? Are there charges?", answer: "Making the code is free here. UPI payments between bank accounts are free for customers in India; any merchant charges depend on your bank or app, not on this code." },
        { question: "Can I set a fixed amount?", answer: "Yes. Fill in Amount and the payer's app opens with that amount filled in. Leave it empty for a general-purpose code where the payer types the amount." },
        { question: "Is this safe? Can someone change where money goes?", answer: "The code holds only your UPI ID, name, amount and note. Payers see your name in their app before confirming. Keep printed codes where they can't be covered by someone else's sticker." },
        { question: "Will it work for a business account?", answer: "It works with any UPI ID. Some banks limit how much a personal UPI ID can receive per day or require a merchant account for business use, so check your bank's limits." },
      ],
    },
  },
  {
    slug: "character-counter",
    baseToolId: "word-counter",
    label: "Characters",
    toolProps: { mode: "chars" },
    definition: {
      name: "Character Counter",
      description: "Count characters with and without spaces and check X, Instagram, meta description and SMS limits.",
      seoTitle: "Character Counter: X, Instagram, SMS Limits",
      seoDescription:
        "Count characters with and without spaces as you type. Check limits for X (Twitter), Instagram, LinkedIn, meta descriptions and SMS. Free online character count tool.",
      keywords: ["character counter", "character count", "letter counter", "count characters online", "twitter character counter", "meta description length checker", "sms character counter", "instagram caption character limit"],
      seoH1: "Character Counter",
      introParagraph:
        "Paste a post, caption, title or message to count its characters as you type, with and without spaces, and see at a glance whether it fits where it is going. Pick a target such as an X (Twitter) post, Threads, Bluesky, an Instagram caption or bio, a LinkedIn post, a YouTube title, an SEO title tag or a meta description, and a bar shows how many characters you have left or how far over you are. The X count follows the platform's own weighting: every link counts as 23, and Chinese, Japanese, Korean characters and emoji count as two. The SMS line tells you how many messages a text will be sent as, and warns when a single curly quote or emoji switches it from 160-character GSM-7 to 70-character Unicode. Emoji with skin tones and accented letters count as one character, the way you see them. Word, sentence and keyword counts are a click away, and nothing you type is uploaded.",
      howTo: {
        name: "How to Count Characters",
        description: "Check your text against a character limit in three steps.",
        steps: [
          { name: "Paste your text", text: "Type or paste into the text box. Characters, characters without spaces, words and lines update instantly." },
          { name: "Choose a limit", text: "Under Limits, pick X post, Instagram caption, meta description or another target to see characters left." },
          { name: "Trim and copy", text: "Edit until the bar is green, then copy the text back to where you need it." },
        ],
      },
      faqs: [
        { question: "What is the character limit on X (Twitter)?", answer: "280 for standard accounts. Links always count as 23, and CJK characters and emoji count as 2, so a post in Japanese fits about 140 characters. Premium accounts can post longer texts." },
        { question: "How long should a meta description be?", answer: "Aim for about 150–160 characters. Google cuts longer snippets by pixel width, and on mobile it often shows fewer, so put the key point first." },
        { question: "How many characters fit in one SMS?", answer: "160 using the standard GSM-7 alphabet, or 70 if the message contains any other character, such as an emoji or Hindi text. Longer messages are split into parts of 153 or 67 characters." },
        { question: "Do spaces count as characters?", answer: "Yes on almost every platform, including X, Instagram and SMS. The tool shows both counts, with and without spaces, because some forms and assignments ask for the second." },
        { question: "What is the Instagram caption limit?", answer: "2,200 characters, but only about the first 125 show before “more”, so lead with the important part. Bios are limited to 150 characters." },
      ],
    },
  },
  {
    slug: "wheel-spinner",
    baseToolId: "random-picker",
    label: "Wheel spinner",
    toolProps: { view: "wheel", preset: "food" },
    definition: {
      name: "Wheel Spinner",
      description: "Spin a wheel of your own options to decide anything fairly.",
      seoTitle: "Wheel Spinner: Spin the Wheel to Decide",
      seoDescription:
        "Spin the wheel to make a random choice. Add your own options, remove each winner, keep a history. A fair, free decision wheel for classrooms, games and giveaways.",
      keywords: ["wheel spinner", "spin the wheel", "spinner wheel", "decision wheel", "random wheel", "wheel of names", "spin wheel online", "prize wheel"],
      seoH1: "Wheel Spinner",
      introParagraph:
        "Can't decide? Type your options, one per line, and spin. The wheel splits into equal coloured slices, spins with a satisfying tick as each slice passes the pointer, and lands on a winner chosen by your browser's cryptographic random generator, so every option has the same chance no matter when you click. Use it for what to eat for dinner, which game to play, the next student to answer, a classroom reward, a prize draw on a live stream, or chores at home. Turn on “Remove winner” to knock each result off the wheel until one is left, keep spinning to build a history, or switch to an instant draw when you need several winners at once. Shuffle, sort and de-duplicate the list in a click. It works on phones and big screens, honours reduced-motion settings, and the list stays on your device.",
      howTo: {
        name: "How to Spin the Wheel",
        description: "Make a decision wheel and spin it in three steps.",
        steps: [
          { name: "Type your options", text: "Replace the sample list with your own options, one per line." },
          { name: "Choose options", text: "Tick Remove winner to eliminate results, or turn off the tick sound." },
          { name: "Spin", text: "Press Spin or click the wheel. The result is announced and saved in History." },
        ],
      },
      faqs: [
        { question: "Is the spinner fair?", answer: "Yes. Each option gets an equal slice and the result is drawn with crypto.getRandomValues before the wheel moves, so speed or timing can't influence it." },
        { question: "Can I eliminate options one by one?", answer: "Yes. Tick “Remove winner from the list” and each result is removed after the spin, which is handy for elimination games or taking turns." },
        { question: "Can I give one option a bigger chance?", answer: "Add it more than once. Each line is its own slice, so an option listed twice is twice as likely." },
        { question: "Does it work offline?", answer: "Once the page has loaded, spinning needs no connection, and your options are never uploaded." },
      ],
    },
  },
  {
    slug: "yes-or-no-wheel",
    baseToolId: "random-picker",
    label: "Yes or No",
    toolProps: { view: "wheel", preset: "yesno" },
    definition: {
      name: "Yes or No Wheel",
      description: "Spin a yes-or-no wheel for a quick, fair answer.",
      seoTitle: "Yes or No Wheel: Random Yes/No Answer",
      seoDescription:
        "Spin the yes or no wheel for a quick random answer. Fair 50/50 odds from a secure random generator; add Maybe or more options if you like. Free, no sign-up.",
      keywords: ["yes or no wheel", "yes or no generator", "yes no spinner", "random yes or no", "yes or no picker", "yes or no decision maker"],
      seoH1: "Yes or No Wheel",
      introParagraph:
        "Need a straight answer? Spin the wheel and let chance decide between Yes and No. The two halves are exactly equal and the result is drawn by your browser's cryptographic random generator before the wheel turns, so it is a true 50/50, as fair as a coin toss. Add “Maybe” or “Ask again” as extra lines if you want more possible answers, or list an option twice to weight it. It is handy for settling small decisions, breaking ties, party games and classroom warm-ups. Every answer is kept in a history so you can do best of three, and the tick sound can be turned off for quiet rooms. For other choices, replace the two lines with any list of options. Everything runs on your device and nothing is uploaded.",
      howTo: {
        name: "How to Get a Random Yes or No",
        description: "Get a fair yes-or-no answer in two steps.",
        steps: [
          { name: "Ask your question", text: "Think of a yes-or-no question. Add Maybe or other answers as new lines if you like." },
          { name: "Spin", text: "Press Spin. The answer appears under the wheel and in the history." },
        ],
      },
      faqs: [
        { question: "Is it really 50/50?", answer: "Yes. Each answer is one equal slice and the winner is chosen with a secure random generator, so Yes and No are exactly equally likely." },
        { question: "Can I add Maybe?", answer: "Yes. Add a line with Maybe (or anything else) and the wheel splits into three equal slices." },
        { question: "Is a coin flip the same?", answer: "Statistically, yes. If you prefer a coin, try the [Coin Flip](/coin-flip)." },
      ],
    },
  },
];
