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
      "Create a UPI QR code for payments from your UPI ID. Optional fixed amount and note; works with GPay, PhonePe, Paytm and BHIM. Free, and money goes direct.",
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
      "Count characters with and without spaces as you type. Check limits for X (Twitter), Instagram, LinkedIn, meta descriptions and SMS. Free and private.",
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
      "Spin the wheel to make a random choice. Add your own options, remove each winner, keep a history. A fair, free decision wheel for classes, games and giveaways.",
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
        { question: "Can I keep track of several answers?", answer: "Yes. Every spin is added to the history under the wheel, so you can play best of three or best of five." },
      ],
    },
  },
  {
    slug: "pink-noise-generator",
    baseToolId: "white-noise-generator",
    label: "Pink noise",
    toolProps: { color: "pink" },
    definition: {
      name: "Pink Noise Generator",
      description: "Pink noise for sleep and focus, with volume and a sleep timer.",
      seoTitle: "Pink Noise Generator: Sleep & Focus Sound",
      seoDescription:
        "Play pink noise online, a softer, rain-like sound that falls 3 dB per octave. Volume control, gentle fade-in and a sleep timer. Free, generated in your browser.",
      keywords: ["pink noise", "pink noise generator", "pink noise for sleep", "pink noise online", "pink noise for focus", "pink noise vs white noise"],
      seoH1: "Pink Noise Generator",
      introParagraph:
        "Pink noise carries equal energy in every octave, so its power falls by 3 dB each time the frequency doubles. To the ear that sounds deeper and more even than white noise, close to steady rain or wind in trees, which is why many people find it easier to sleep, study or focus to. Some studies have linked pink noise during sleep to more stable deep sleep, though the evidence is still limited. This generator creates pink noise live in your browser using Paul Kellet's refined filter, which tracks the ideal −3 dB per octave slope to within 0.05 dB across the audible range, with independent left and right channels and a seamless loop. Press Play and it fades in; set the volume to a moderate level and pick a sleep timer from 15 minutes to 2 hours so it fades out over the last 30 seconds. You can switch to white or brown noise at any time to compare. Nothing is downloaded or uploaded.",
      howTo: {
        name: "How to Play Pink Noise",
        description: "Start pink noise in two steps.",
        steps: [
          { name: "Press Play", text: "Pink is already selected. The sound fades in over a second and a half." },
          { name: "Set volume and timer", text: "Choose a comfortable volume and a sleep timer, or leave it Off." },
        ],
      },
      faqs: [
        { question: "What is the difference between pink and white noise?", answer: "White noise has equal power per hertz, which sounds hissy. Pink noise has equal power per octave (−3 dB per octave), so it sounds fuller and softer." },
        { question: "Is pink noise good for sleep?", answer: "Many people find it soothing, and a few studies link it to steadier deep sleep. Keep the volume low and use the timer." },
        { question: "How is the pink noise made?", answer: "White noise is passed through Paul Kellet's filter, a set of first-order filters whose combined slope is very close to −3 dB per octave." },
        { question: "Can I use it to test speakers or a room?", answer: "Pink noise is the standard signal for balancing speakers and measuring rooms because each octave carries equal energy. For single frequencies, use the [Tone Generator](/tone-generator)." },
      ],
    },
  },
  {
    slug: "brown-noise-generator",
    baseToolId: "white-noise-generator",
    label: "Brown noise",
    toolProps: { color: "brown" },
    definition: {
      name: "Brown Noise Generator",
      description: "Deep brown noise for focus, ADHD-friendly concentration and sleep, with a sleep timer.",
      seoTitle: "Brown Noise Generator: Deep Focus Sound",
      seoDescription:
      "Play brown noise online, a deep rumbling sound like a waterfall, popular for focus and sleep. Volume, fade-in and sleep timer. Free, generated in your browser.",
      keywords: ["brown noise", "brown noise generator", "brown noise for focus", "brown noise for sleep", "brown noise adhd", "red noise", "brownian noise"],
      seoH1: "Brown Noise Generator",
      introParagraph:
        "Brown noise, also called red or Brownian noise, loses 6 dB of power per octave, so most of its energy sits in the low frequencies. The result is a deep, soft rumble, like a distant waterfall, heavy rain on a roof or the cabin of a plane, without the hiss of white noise. It has become popular for concentration, and many people with ADHD say it helps them settle into work, while others use it to sleep or to mask traffic and neighbours. This generator creates brown noise mathematically in your browser with a leaky integrator, the standard way to turn white noise into Brownian noise, keeps the left and right channels independent for a wide sound, and loops with a cross-fade so there are no clicks. Press Play for a gentle fade-in, set the volume and choose a sleep timer that fades out over the last 30 seconds. You can compare it with white and pink noise in one click.",
      howTo: {
        name: "How to Play Brown Noise",
        description: "Start brown noise in two steps.",
        steps: [
          { name: "Press Play", text: "Brown is already selected. The sound fades in gently." },
          { name: "Set volume and timer", text: "Keep the volume moderate and choose a timer, or leave it Off for continuous sound." },
        ],
      },
      faqs: [
        { question: "What is brown noise?", answer: "Noise whose power falls 6 dB per octave, like the random motion (Brownian motion) it is named after. It sounds like a deep rumble." },
        { question: "Does brown noise help with ADHD?", answer: "Many people report it helps them focus, but research is limited. It is harmless at moderate volume, so it is easy to try." },
        { question: "Is brown noise the same as red noise?", answer: "Yes, the two names are used for the same −6 dB per octave spectrum." },
        { question: "Will it play all night?", answer: "Yes, with the timer Off it loops until you pause. On phones, keep the page open; some browsers pause audio when the screen locks." },
      ],
    },
  },
  {
    slug: "coin-flip",
    baseToolId: "dice-roller",
    label: "Coin flip",
    toolProps: { mode: "coin" },
    definition: {
      name: "Coin Flip",
      description: "Flip a fair virtual coin: heads or tails, one coin or several, with a tally.",
      seoTitle: "Coin Flip: Heads or Tails Online",
      seoDescription:
        "Flip a coin online for a fair heads or tails. Toss one or up to ten coins, keep a running tally, and trust a secure random generator. Free, instant, no ads.",
      keywords: ["coin flip", "flip a coin", "heads or tails", "coin toss", "toss a coin online", "virtual coin flip", "coin flipper"],
      seoH1: "Coin Flip",
      introParagraph:
        "Settle it with a coin. Press Flip and the coin spins and lands on heads or tails, with exactly 50/50 odds drawn from your browser's cryptographic random generator rather than a predictable formula. Toss up to ten coins at once for probability lessons or games that need several flips, and watch the running tally show the share of heads converge towards 50% as the number of flips grows, a nice classroom demonstration of the law of large numbers. Use it to decide who kicks off, who goes first in a board game, which film to watch or any yes-or-no choice. The tally can be reset at any time, and the same page has a full dice roller for d4 to d100 and dice notation when you need more than two outcomes. Nothing is stored or uploaded.",
      howTo: {
        name: "How to Flip a Coin Online",
        description: "Get heads or tails in one step.",
        steps: [
          { name: "Choose the coins", text: "Pick how many coins to toss: 1, 2, 3, 5 or 10." },
          { name: "Flip", text: "Press Flip. The result and the running tally appear immediately." },
        ],
      },
      faqs: [
        { question: "Is the coin flip fair?", answer: "Yes. Each toss uses crypto.getRandomValues, so heads and tails are exactly equally likely and independent of previous flips." },
        { question: "Can I flip several coins?", answer: "Yes, up to ten at once. The tally counts every coin." },
        { question: "Why isn't my tally exactly 50%?", answer: "Random results vary in the short run. Over hundreds of flips the share of heads gets closer to 50%, but streaks are normal." },
        { question: "What are the odds of 5 heads in a row?", answer: "1 in 32 (0.5 to the power of 5), about 3%. Each flip is independent, so the next one is still 50/50." },
      ],
    },
  },
  {
    slug: "ean-13-barcode-generator",
    baseToolId: "barcode-generator",
    label: "EAN-13",
    toolProps: { format: "EAN13" },
    definition: {
      name: "EAN-13 Barcode Generator",
      description: "EAN-13 barcodes with automatic check digit, PNG/SVG download and bulk export.",
      seoTitle: "EAN-13 Barcode Generator with Check Digit",
      seoDescription:
        "Create EAN-13 barcodes online. Enter 12 digits and the check digit is calculated, or verify a full 13-digit code. PNG or SVG, bulk ZIP export. Free and private.",
      keywords: ["ean 13 barcode generator", "ean13 generator", "ean 13 check digit calculator", "ean barcode generator", "gtin 13 barcode", "ean 13 barcode svg"],
      seoH1: "EAN-13 Barcode Generator",
      introParagraph:
        "EAN-13 is the 13-digit barcode on retail products in most of the world, encoding a GTIN-13 product number. Type the first 12 digits and this generator calculates the check digit using the GS1 modulo-10 method; type all 13 and it verifies the last digit and tells you the correct one if there is a mistake, which catches most typos before you print. The barcode is drawn with the standard guard bars and the human-readable digits underneath, and you can adjust bar width, height, margins and colours. Download a high-resolution PNG for documents and labels, or an SVG for packaging artwork that must scale cleanly. For a whole product range, paste up to 500 numbers in Bulk mode to get a ZIP of barcodes named after each number, with any invalid lines listed. Remember that shops accept only numbers registered to your company by GS1 India, GS1 UK or your country's GS1 office. Everything is generated in your browser.",
      howTo: {
        name: "How to Create an EAN-13 Barcode",
        description: "Make an EAN-13 barcode in three steps.",
        steps: [
          { name: "Enter the number", text: "Type 12 digits (check digit added) or all 13 (check digit verified)." },
          { name: "Adjust the look", text: "Set bar width, height, margins and colours." },
          { name: "Download", text: "Download PNG or SVG, or use Bulk for many products at once." },
        ],
      },
      faqs: [
        { question: "How is the EAN-13 check digit calculated?", answer: "From the right, multiply the 12 digits alternately by 3 and 1, add the results, and take the amount needed to reach the next multiple of 10. For 400638133393 the sum is 89, so the check digit is 1." },
        { question: "Where do I get an EAN-13 number?", answer: "From GS1 in your country, which licenses a company prefix. Retailers and marketplaces check that the number belongs to you." },
        { question: "Is EAN-13 the same as UPC?", answer: "They are compatible: a 12-digit UPC-A is an EAN-13 with a leading 0. Scanners worldwide read both." },
        { question: "What size should an EAN-13 barcode be printed?", answer: "The nominal size is 37.29 × 25.93 mm, and GS1 allows 80% to 200% of that. Keep the white quiet zones on both sides and print dark bars on a light background." },
      ],
    },
  },
  {
    slug: "upc-barcode-generator",
    baseToolId: "barcode-generator",
    label: "UPC-A",
    toolProps: { format: "UPC" },
    definition: {
      name: "UPC Barcode Generator",
      description: "UPC-A barcodes with automatic check digit (and UPC-E), PNG/SVG and bulk export.",
      seoTitle: "UPC Barcode Generator: UPC-A & UPC-E",
      seoDescription:
      "Create UPC-A barcodes online: enter 11 digits and the check digit is added, or verify a 12-digit UPC. UPC-E too. PNG or SVG download, bulk ZIP. Free.",
      keywords: ["upc barcode generator", "upc a generator", "upc check digit calculator", "upc code generator", "upc e barcode", "free upc barcode"],
      seoH1: "UPC Barcode Generator",
      introParagraph:
        "UPC-A is the 12-digit barcode used on retail products in the United States and Canada. Enter the first 11 digits and the generator adds the check digit with the GS1 modulo-10 rule, or enter all 12 to verify an existing code; if the last digit is wrong you are told which digit it should be. For small packages, switch the type to UPC-E, the zero-suppressed 8-digit version, and the tool shows the full UPC-A number it expands to so you can check it. Set the bar width, height, margin, text size and colours, then download a sharp PNG or a scalable SVG for packaging and label software. Bulk mode turns a list of up to 500 codes into a ZIP of barcode images in one go, skipping and listing any invalid entries. UPC numbers for retail must come from GS1 US or GS1 Canada; this tool draws barcodes for numbers you already own, entirely in your browser.",
      howTo: {
        name: "How to Make a UPC Barcode",
        description: "Create a UPC-A barcode in three steps.",
        steps: [
          { name: "Enter the UPC", text: "Type 11 digits (check digit added) or 12 digits (check digit verified)." },
          { name: "Style it", text: "Adjust size, margins and colours. Switch the type to UPC-E for small packs." },
          { name: "Download", text: "Download PNG or SVG, or paste many codes in Bulk for a ZIP." },
        ],
      },
      faqs: [
        { question: "How do I calculate a UPC check digit?", answer: "Add the digits in odd positions and multiply by 3, add the digits in even positions, and the check digit brings the total up to the next multiple of 10. For 03600029145 it is 2." },
        { question: "What is the difference between UPC-A and UPC-E?", answer: "UPC-A has 12 digits. UPC-E compresses certain UPC-A numbers with runs of zeros into 8 digits for small packages; both encode the same product number." },
        { question: "Can I make up my own UPC?", answer: "For internal use, yes, but retailers only accept UPCs licensed from GS1. For your own stock labels, Code 128 is usually a better choice." },
        { question: "Can I turn a UPC into an EAN-13?", answer: "Yes: put a 0 in front of the 12-digit UPC-A. The check digit stays the same. Use the [EAN-13 Barcode Generator](/ean-13-barcode-generator) to draw it." },
      ],
    },
  },
];
