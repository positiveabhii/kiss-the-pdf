import type { ToolDefinition } from "@/types";

/** Tool definitions (SEO copy included), category "Utilities". See src/features/tools/kit/README.md. */
export const utilitiesEverydayTools: ToolDefinition[] = [
  {
    id: "qr-code-generator",
    name: "QR Code Generator",
    description: "QR codes for links, Wi-Fi, contacts, UPI payments, events and more, with colours, logo and PNG/SVG download.",
    category: "Utilities",
    href: "/qr-code-generator",
    icon: "QrCode",
    status: "implemented",
    seoTitle: "QR Code Generator: Free, No Expiry, Logo",
    seoDescription:
      "Free QR code generator for URLs, Wi-Fi, contacts, UPI, email, SMS and events. Custom colours, centre logo, PNG or SVG download. Static codes that never expire.",
    keywords: ["qr code generator", "free qr code generator", "qr code generator with logo", "create qr code", "qr code maker", "wifi qr code", "upi qr code", "qr code for website link", "qr code svg download"],
    seoH1: "QR Code Generator",
    seoH2s: ["How to Make a QR Code", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Make a QR code for a website, a Wi-Fi network, a contact card, a UPI payment, an email, a text message, a phone call, a WhatsApp chat, a map location or a calendar event. Pick the type, fill in the fields and the code updates as you type. You can change the foreground and background colours (or make the background transparent), choose square, rounded or dotted modules, set the error-correction level and quiet zone, add a caption such as “Scan to pay”, and place your logo in the centre; the tool switches to the highest error correction so the code still scans. Download a crisp PNG at up to 4096 px for print, or an SVG that scales to any size. The codes are static: the data sits inside the pattern itself, so there is no tracking link in the middle, no account, and nothing that stops working after a trial. It warns you when colours are too similar to scan reliably. Everything is generated in your browser.",
    howTo: {
      name: "How to Create a QR Code",
      description: "Make a scannable QR code and download it in four steps.",
      steps: [
        { name: "Choose the type", text: "Pick URL, Text, Wi-Fi, Contact, UPI payment, Email, SMS, Phone, WhatsApp, Location or Event." },
        { name: "Fill in the details", text: "Type the link or the fields. The preview updates as you type and tells you if something is missing." },
        { name: "Style it", text: "Set colours, module shape, error correction and margin, add a caption or upload a centre logo." },
        { name: "Download", text: "Click PNG for print and documents, or SVG for a file that scales to any size. Scan it with your phone to test." },
      ],
    },
    faqs: [
      { question: "Do these QR codes expire?", answer: "No. They are static codes: the link or data is stored in the pattern itself, not behind a redirect service, so they keep working for as long as the link or data does." },
      { question: "How do I make a QR code for my Wi-Fi?", answer: "Choose Wi-Fi, type the network name and password and pick the security type (WPA for almost all modern routers). Guests point their phone camera at the code and tap to join, without typing the password." },
      { question: "Can I put my logo in the middle of a QR code?", answer: "Yes. Use Add logo. The tool clears the centre and switches to error correction level H, which can recover up to 30% of the code, so a logo covering around a fifth of the width still scans. Test it with a couple of phones before printing." },
      { question: "What size should a printed QR code be?", answer: "A common rule is a width of at least one tenth of the scanning distance: about 2–3 cm for a business card read at 25 cm, and 20 cm or more for a poster read from 2 metres. Keep the white margin around it." },
      { question: "How do I make a UPI QR code for payments?", answer: "Choose UPI payment, enter your UPI ID and the name on your bank account, and optionally a fixed amount and note. It creates a standard upi://pay code that Google Pay, PhonePe, Paytm and BHIM can scan. The money goes directly to your UPI ID." },
      { question: "Is my data uploaded?", answer: "No. The QR code is drawn in your browser. Wi-Fi passwords, contact details and payment IDs never leave your device." },
    ],
    relatedTools: ["qr-code-scanner", "barcode-generator", "add-qr-code", "password-generator"],
  },
  {
    id: "word-counter",
    name: "Word Counter",
    description: "Count words, characters, sentences and paragraphs, with reading time, keyword density and limits.",
    category: "Utilities",
    href: "/word-counter",
    icon: "WholeWord",
    status: "implemented",
    seoTitle: "Word Counter: Words, Characters & Reading Time",
    seoDescription:
      "Count words, characters, sentences and paragraphs as you type. See reading and speaking time, keyword density and readability. Free, private, works offline.",
    keywords: ["word counter", "word count", "character counter", "count words online", "word count tool", "how many words", "reading time calculator", "keyword density checker", "words to pages"],
    seoH1: "Word Counter",
    seoH2s: ["How to Count Words in Your Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste or type your text and the counts update instantly: words, characters with and without spaces, sentences, paragraphs and lines. Select part of the text to count just that selection. Below the totals you get reading time and speaking time (adjustable reading speed), a keyword density table for single words and two- or three-word phrases with common words filtered out, and details such as unique words, average sentence length and a Flesch readability score. The Limits tab checks the same text against X (Twitter), Instagram, LinkedIn, YouTube, SEO title and meta description limits, and shows how many SMS messages it would take. Counting follows word-processor rules: hyphenated words and contractions count once, emoji and accented letters count as single characters, and Chinese, Japanese and Thai text is split into real words. Your draft is kept in this browser so a refresh doesn't lose it, and nothing is sent anywhere.",
    howTo: {
      name: "How to Count Words",
      description: "Get word, character and sentence counts in three steps.",
      steps: [
        { name: "Add your text", text: "Type, paste, drop a .txt file or click Open. Counts update as you type." },
        { name: "Read the totals", text: "See words, characters, sentences, paragraphs, reading time and speaking time. Select text to count only the selection." },
        { name: "Check keywords and limits", text: "Open Keyword density to spot repeated words, or Limits to compare against social, SEO and SMS limits." },
      ],
    },
    faqs: [
      { question: "How are words counted?", answer: "A word is a run of letters or numbers. Hyphenated words such as “well-known” and contractions such as “don't” count as one word, matching Microsoft Word and Google Docs. Punctuation and emoji on their own are not words." },
      { question: "How long does it take to read 1,000 words?", answer: "About 4 minutes at an average adult silent reading speed of 238 words per minute, and about 7 minutes to say aloud at 140 words per minute." },
      { question: "How many pages is 1,000 words?", answer: "Roughly 2 pages single-spaced or 4 pages double-spaced in a 12 pt font with standard margins. Headings, images and font choice change this." },
      { question: "What is keyword density?", answer: "The share of your words taken up by a word or phrase: occurrences × words in the phrase ÷ total words × 100. Most SEO writers keep any single phrase well under 2–3% so the text reads naturally." },
      { question: "Does it count characters with spaces?", answer: "Yes, both. “Characters” includes spaces and line breaks; “without spaces” leaves all whitespace out. An emoji or an accented letter counts as one character, as you see it." },
      { question: "Is my text saved or uploaded?", answer: "It is never uploaded. A draft is stored only in this browser's local storage so you don't lose it on refresh; clear the text to remove it." },
    ],
    relatedTools: ["lorem-ipsum-generator", "pdf-to-txt", "summarize-pdf", "ocr-pdf"],
  },
  {
    id: "date-difference-calculator",
    name: "Date Difference Calculator",
    description: "Years, months, weeks and days between two dates, with an option to include the end date.",
    category: "Utilities",
    href: "/date-difference-calculator",
    icon: "CalendarRange",
    status: "implemented",
    seoTitle: "Date Difference Calculator: Days Between Dates",
    seoDescription:
      "Find the number of days, weeks, months and years between two dates. Include the end date, see weekdays, hours and minutes. Free date duration calculator, private.",
    keywords: ["date difference calculator", "days between dates", "date calculator", "how many days between two dates", "date duration calculator", "days calculator", "months between dates", "weeks between dates"],
    seoH1: "Date Difference Calculator",
    seoH2s: ["How to Count the Days Between Two Dates", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Pick a start date and an end date to see exactly how far apart they are: years, months and days the way a calendar counts them, plus the total in days, weeks and days, months, hours, minutes and seconds, and how many of those days are weekdays. It is useful for notice periods, contract terms, visa stays, project timelines, pregnancy and baby milestones, or simply counting down to a holiday. Month arithmetic handles short months properly: 31 January to 1 March is one month and one day, and a leap day is counted when it falls in the range. By default the count starts the day after the start date, which is how most people count; turn on “Include the end date” when both days matter, such as hotel nights versus booked days or leave periods. If the end is before the start, you still get the difference and a note. Calculations run in your browser using the Gregorian calendar.",
    howTo: {
      name: "How to Calculate the Difference Between Two Dates",
      description: "Get days, weeks, months and years in three steps.",
      steps: [
        { name: "Pick the start date", text: "Choose the first date. It defaults to today." },
        { name: "Pick the end date", text: "Choose the second date. Turn on Include the end date if both days should count." },
        { name: "Read the result", text: "See years, months and days, plus totals in days, weeks, weekdays, hours, minutes and seconds. Copy any value." },
      ],
    },
    faqs: [
      { question: "How do I count the days between two dates?", answer: "Subtract the earlier date from the later one. 1 January to 31 December 2026 is 364 days; it becomes 365 if you include the end date. This calculator does it for any dates and handles leap years." },
      { question: "Should I include the end date?", answer: "Include it when you are counting days on which something happens, such as days of leave from Monday to Friday (5 days). Leave it out when counting elapsed time or nights, such as a hotel stay from Monday to Friday (4 nights)." },
      { question: "How are months counted when months have different lengths?", answer: "Whole calendar months are counted first, clamping to the end of shorter months, and the remaining days are added. So 31 January to 28 February is 1 month, and 31 January to 1 March is 1 month and 1 day." },
      { question: "How many weekdays are between two dates?", answer: "The result shows Monday-to-Friday days with both dates counted. To exclude public holidays or use a different weekend, use the [Working Days Calculator](/working-days-calculator)." },
      { question: "Can I add days to a date instead?", answer: "Yes, use [Add or Subtract Days](/add-subtract-days) to find the date a number of days, weeks, months or business days from another date." },
    ],
    relatedTools: ["add-subtract-days", "working-days-calculator", "duration-calculator", "countdown-to-date"],
  },
  {
    id: "time-zone-converter",
    name: "Time Zone Converter",
    description: "Convert a time between any cities or IANA time zones, DST-correct, with a meeting planner.",
    category: "Utilities",
    href: "/time-zone-converter",
    icon: "Globe",
    status: "implemented",
    seoTitle: "Time Zone Converter & Meeting Planner",
    seoDescription:
      "Convert time between time zones and cities, IST, PST, EST, GMT and more. Daylight saving handled, multiple zones at once and a meeting planner grid. Free, no sign-up.",
    keywords: ["time zone converter", "time converter", "ist to est", "pst to ist", "convert time zones", "meeting planner time zones", "world time converter", "gmt to ist", "est to pst"],
    seoH1: "Time Zone Converter",
    seoH2s: ["How to Convert Time Between Time Zones", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Pick a date and time in one place and see it in every city you care about at once. Search by city (Mumbai, New York, London), country, abbreviation (IST, PST, CET) or any of the 400+ IANA time-zone names your browser knows, and add as many as you like. Each row shows the converted time, the date with a +1 or −1 day marker, the offset from UTC, the difference from your source zone, and when that zone next changes its clocks. Daylight-saving rules come from your browser's own time-zone database, so they are current and correct for the date you pick, including half-hour and 45-minute zones such as India and Nepal. If you pick a time that is skipped or repeated when clocks change, the tool tells you. The meeting planner below lays out the whole day hour by hour for every zone, with working hours highlighted, so you can click a slot that suits everyone. Your list of zones is remembered in this browser.",
    howTo: {
      name: "How to Convert a Time Between Zones",
      description: "Convert a time and plan a meeting in four steps.",
      steps: [
        { name: "Set the source time", text: "Pick the date and time, or click Now. The source zone starts as your own; search to change it." },
        { name: "Add zones", text: "Type a city, country, abbreviation or IANA name in the search box under the list and pick a result." },
        { name: "Read the conversions", text: "Each row shows the local time, date, UTC offset and difference. Use the arrow to convert from that zone instead." },
        { name: "Plan a meeting", text: "In the meeting planner, green cells are 9:00–17:00. Click an hour to convert it, then Copy all to share." },
      ],
    },
    faqs: [
      { question: "What is IST in EST?", answer: "India Standard Time is UTC+5:30 all year. New York uses EST (UTC−5) in winter and EDT (UTC−4) in summer, so 9:00 AM IST is 10:30 PM EST the previous day in winter, or 11:30 PM EDT in summer." },
      { question: "Does it handle daylight saving time?", answer: "Yes. Offsets come from your browser's IANA time-zone database for the exact date you pick, so a meeting in March or November is converted with the rules in force on that day." },
      { question: "What is the difference between GMT and UTC?", answer: "For everyday use they are the same time. UTC is the precise atomic-clock standard; GMT is the time zone used by the UK in winter. In summer the UK switches to BST (UTC+1)." },
      { question: "Why does India have a 30-minute offset?", answer: "India uses a single time zone at UTC+5:30, roughly the mean of its east and west. Nepal (UTC+5:45) and parts of Australia (UTC+9:30) also use non-hour offsets, and the converter handles them all." },
      { question: "Can I see several cities at once?", answer: "Yes. Add as many zones as you like; your list is remembered in this browser. For a live view of current times, use the [World Clock](/world-clock)." },
    ],
    relatedTools: ["world-clock", "date-formatter", "duration-calculator", "countdown-to-date"],
  },
  {
    id: "random-picker",
    name: "Random Name Picker",
    description: "Spin a wheel or draw winners from a list of names, with remove-winner mode and history.",
    category: "Utilities",
    href: "/random-picker",
    icon: "Disc3",
    status: "implemented",
    seoTitle: "Random Name Picker & Spinner Wheel",
    seoDescription:
      "Pick a random name from a list with a spinning wheel or an instant draw. Remove winners, pick several at once and keep a history. Fair, free, no sign-up or upload.",
    keywords: ["random name picker", "random picker", "name picker wheel", "random name generator from list", "pick a random name", "random winner picker", "giveaway picker", "random choice generator"],
    seoH1: "Random Name Picker",
    seoH2s: ["How to Pick a Random Name", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a list of names, one per line or separated by commas, and pick a winner by spinning a colourful wheel or with an instant draw. Teachers use it to call on students, streamers and shops use it for giveaways, and teams use it to choose who presents next or where to eat. Turn on “Remove winner” to take each winner off the list so nobody is picked twice, or draw several winners at once in a numbered order for first, second and third place. The list can be shuffled, sorted and cleaned of duplicates in one click, and every pick is kept in a history you can copy. The winner is chosen by your browser's cryptographic random generator before the wheel starts turning, and every entry has an equal slice, so the result is fair and can't be nudged by when you click. It works with hundreds of entries, respects reduced-motion settings, and nothing you paste leaves your device.",
    howTo: {
      name: "How to Pick a Random Name",
      description: "Pick a fair winner from any list in three steps.",
      steps: [
        { name: "Add the entries", text: "Type or paste names into Entries, one per line or comma-separated. Remove duplicates if prompted." },
        { name: "Choose a mode", text: "Spin the wheel for a show, or Instant draw to pick one or several winners at once. Tick Remove winner to avoid repeats." },
        { name: "Pick", text: "Press Spin (or click the wheel) or Draw. The winner is announced and added to the history." },
      ],
    },
    faqs: [
      { question: "Is the wheel really random?", answer: "Yes. The winner is drawn with crypto.getRandomValues, without bias, before the animation starts; the wheel then turns to land on that entry. Every entry has exactly the same chance." },
      { question: "Can I remove a name after it is picked?", answer: "Yes. Tick “Remove winner from the list” and each winner is taken off after the spin or draw, so you can keep spinning until everyone has had a turn." },
      { question: "How many names can I add?", answer: "Hundreds. Labels are hidden on very crowded wheels, but the draw stays fair. For large raffles, Instant draw is quicker." },
      { question: "Can I pick more than one winner?", answer: "Yes. Switch to Instant draw and set How many winners. They are listed in the order drawn, which you can use for 1st, 2nd and 3rd place." },
      { question: "Do you store my list?", answer: "No. The list stays in this page in your browser and is never uploaded. To split a list into groups, use the [Random Team Generator](/random-team-generator)." },
    ],
    relatedTools: ["random-team-generator", "random-number-generator", "dice-roller", "random-name-generator"],
  },
];
