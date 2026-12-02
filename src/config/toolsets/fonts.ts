import type { ToolDefinition } from "@/types";

/** Tool definitions (SEO copy included), category "Fonts". See src/features/tools/kit/README.md. */
export const fontsTools: ToolDefinition[] = [
  {
    id: "free-fonts",
    name: "Free Fonts",
    description: "Preview and download 117 free, open-licensed font families.",
    category: "Fonts",
    href: "/free-fonts",
    icon: "Type",
    status: "implemented",
    seoTitle: "Free Fonts: Preview and Download (OFL)",
    seoDescription:
      "Browse 117 free fonts for commercial use. Type your own text, compare weights and download TTF and web fonts with the licence included. No sign-up.",
    keywords: ["free fonts", "free fonts download", "fonts for commercial use", "google fonts download", "free font library", "open source fonts", "hindi fonts free download", "best free fonts"],
    seoH1: "Free Fonts",
    seoH2s: ["How to Download a Free Font", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A hand-picked library of 117 font families you can use anywhere, for free: sans serifs such as Inter, Montserrat and Poppins, serifs like Playfair Display, Lora and EB Garamond, display faces, handwriting scripts, coding fonts, and Indian-script families for Hindi, Marathi, Tamil, Bengali and Gujarati. Type your own words and every card redraws in its font; change the size and weight, filter by category, script or number of weights, and sort by popularity or what is new. Search also understands paid typefaces, so typing Gotham or Futura surfaces the closest free fonts. Open any family to see each weight, the glyph set, a waterfall, suggested pairings and the paid fonts it resembles. The download ZIP contains static TTFs for your computer, WOFF2 web fonts with a ready @font-face CSS file, the licence text and install instructions. Every family is under the SIL Open Font License, Apache License 2.0 or Ubuntu Font Licence, checked against the official Google Fonts repository, and all files are served from this site, so browsing sends nothing to any font service.",
    howTo: {
      name: "How to Download a Free Font",
      description: "Find a font, check it with your text and download it with its licence.",
      steps: [
        { name: "Type your text", text: "Enter your own words in Preview text and set the size and weight; every card updates." },
        { name: "Filter and search", text: "Pick a category such as Serif or Indian scripts, a script, weights or Popular, or search by name or by a paid font you want to replace." },
        { name: "Open the family", text: "Click a card to see all weights, glyphs, pairings, CSS and the licence." },
        { name: "Download ZIP", text: "Click Download ZIP to get the TTF files, web fonts, CSS, licence and README." },
      ],
    },
    faqs: [
      { question: "Are these fonts really free for commercial use?", answer: "Yes. Every family is under the SIL Open Font License, the Apache License 2.0 or the Ubuntu Font Licence, which allow commercial use in print, logos, websites, apps and videos. The one common restriction is that you cannot sell the font files on their own." },
      { question: "How do I install a downloaded font?", answer: "Unzip the file, open the static folder and double-click a .ttf. On Windows click Install; on a Mac click Install Font in Font Book. Restart apps such as Word or Photoshop so they pick up the new font." },
      { question: "Where do the fonts come from?", answer: "They are unmodified copies of families published in the Google Fonts library, downloaded once and served from this site. Each family's licence was checked in the official google/fonts repository and ships inside the ZIP." },
      { question: "Can I use these fonts on my website without Google Fonts?", answer: "Yes. The ZIP includes WOFF2 files and an @font-face CSS file, so you can self-host the font with no request to Google, which also helps with privacy rules such as GDPR." },
      { question: "Do you have Hindi and other Indian language fonts?", answer: "Yes. Choose Indian scripts to see families for Devanagari (Hindi, Marathi, Nepali), Tamil, Bengali and Gujarati, such as [Noto Sans Devanagari](/noto-sans-devanagari-font), [Hind](/hind-font) and [Mukta](/mukta-font)." },
      { question: "I need a paid font like Gotham or Helvetica. Is it here?", answer: "No. Paid fonts must be licensed from their foundry. [Premium Font Alternatives](/premium-font-alternatives) shows the closest free fonts and explains honestly how close each one is." },
    ],
    relatedTools: ["premium-font-alternatives", "font-pairing", "fancy-text-generator", "font-viewer", "type-scale-generator"],
  },
  {
    id: "premium-font-alternatives",
    name: "Premium Font Alternatives",
    description: "Free look-alikes for 41 paid fonts, compared side by side.",
    category: "Fonts",
    href: "/premium-font-alternatives",
    icon: "Gem",
    status: "implemented",
    seoTitle: "Free Alternatives to Premium Fonts",
    seoDescription:
      "Find free fonts that look like Helvetica, Gotham, Futura, Proxima Nova and 37 more paid fonts. Compare them with your own text and download the free ones.",
    keywords: ["free alternatives to premium fonts", "font similar to", "free font alternatives", "google font alternatives to paid fonts", "helvetica alternative", "gotham alternative", "futura free alternative", "proxima nova alternative"],
    seoH1: "Free Alternatives to Premium Fonts",
    seoH2s: ["How to Find a Free Font Alternative", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Brand guidelines often name a paid typeface, and a single licence for Gotham, Proxima Nova or Neue Haas Grotesk can cost more than the project. This tool lists 41 well-known commercial fonts, from Helvetica, Futura and Avenir to Didot, Canela and Cooper Black, and for each one shows the two to four free fonts from our library that come closest. Every suggestion is rated as very close, close or a similar feel, with a plain note on what matches and what differs: wider letters, a different G, lower contrast, a missing weight. Type your own headline and the free fonts are drawn side by side so you can judge them in context, then open a family or download it with its licence in one click. We describe the paid fonts in our own words and never host, draw or distribute them; if you need the original, it has to be licensed from its owner. The free fonts are open-licensed and served from this site, with no font service contacted while you compare.",
    howTo: {
      name: "How to Find a Free Font Alternative",
      description: "Pick a paid font, compare free look-alikes and download one.",
      steps: [
        { name: "Pick the paid font", text: "Search or choose the premium typeface you want to replace from the list." },
        { name: "Type your text", text: "Enter a headline or brand name to see it in each free alternative." },
        { name: "Read the notes", text: "Check the match rating and the note on what differs before you choose." },
        { name: "Download", text: "Click Download ZIP on the free font, or Open to see all its weights." },
      ],
    },
    faqs: [
      { question: "Are these free fonts copies of the paid ones?", answer: "No. They are independent designs with a similar structure or mood. Some, like Bodoni Moda, revive the same historical model; others only share the general feel. Each suggestion says how close it is." },
      { question: "Can I download Helvetica, Gotham or Futura here?", answer: "No. Those are commercial typefaces and must be licensed from their foundries. We only offer open-licensed fonts that you can use for free." },
      { question: "Can I use the free alternatives commercially?", answer: "Yes. Every alternative is under the SIL Open Font License, Apache License 2.0 or Ubuntu Font Licence, which allow use in logos, products, websites and print." },
      { question: "Will a client notice I used an alternative?", answer: "With a very close match, most readers won't at text sizes. Designers will spot differences in letters like G, R, a and t, especially in large headings and logos. For a brand mark that must match exactly, license the original." },
      { question: "What is the closest free alternative to Helvetica?", answer: "Inter and Public Sans are the usual choices for interfaces; see [Helvetica alternatives](/helvetica-free-alternative) for the details." },
    ],
    relatedTools: ["free-fonts", "font-pairing", "font-viewer", "fancy-text-generator"],
  },
  {
    id: "font-pairing",
    name: "Font Pairing",
    description: "Curated and generated heading and body font pairs, previewed on real layouts.",
    category: "Fonts",
    href: "/font-pairing",
    icon: "Combine",
    status: "implemented",
    seoTitle: "Font Pairing Tool: Free Font Combinations",
    seoDescription:
      "Find font pairings that work: 40 curated heading and body combinations plus a rule-based generator, previewed on a page, article and card. Free download.",
    keywords: ["font pairing", "font pairing tool", "font combinations", "google font pairings", "heading and body font pairs", "best font pairings", "what fonts go well together"],
    seoH1: "Font Pairing Tool",
    seoH2s: ["How to Pair Fonts", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Choosing two fonts that look right together is easier when you can see them on a real layout. Start from 40 curated pairings, each with a name and a typical use: classic editorial, SaaS dashboard, wedding invitation, Hindi headline and more. Or pick any heading font from the library and let the generator suggest body fonts using clear rules: contrast in classification (a serif heading over a sans body or the reverse), a readable body with a tall or medium x-height, matching proportions so the sizes sit in step, real regular and bold weights, and the same script coverage for Hindi, Tamil, Bengali or Gujarati headings. Each suggestion lists why it scored well. Preview the pair on a landing-page hero, a long-form article and a product card, adjust the scale and weights, swap the roles, then copy the CSS or download both families in one ZIP with their licences. All fonts are free, open-licensed and served from this site, so the preview contacts no font service.",
    howTo: {
      name: "How to Pair Fonts",
      description: "Pick a pairing, preview it and take the fonts and CSS.",
      steps: [
        { name: "Choose a pairing", text: "Pick a curated pair, or switch to Generator and choose a heading font." },
        { name: "Preview it", text: "Switch between Hero, Article and Card, and adjust the heading weight and size." },
        { name: "Fine-tune", text: "Change the heading or body font, or swap their roles." },
        { name: "Take it with you", text: "Copy the CSS or click Download both to get the two families with licences." },
      ],
    },
    faqs: [
      { question: "What makes two fonts pair well?", answer: "Contrast in structure with harmony in proportion: a serif with a sans, or a display face with a quiet text face, with similar x-heights so the two look the same size. Avoid pairing two fonts of the same style, which looks like a mistake." },
      { question: "How many fonts should a website use?", answer: "Usually two: one for headings and one for body text. A third, monospaced font is fine for code. More than that tends to look busy and slows down the page." },
      { question: "Can I use one font for everything?", answer: "Yes. A family with many weights, like [Inter](/inter-font) or [Montserrat](/montserrat-font), can carry both headings and body using weight and size for contrast." },
      { question: "Which body fonts are easiest to read on screens?", answer: "Fonts with a tall x-height, open shapes and clear spacing, such as Inter, Open Sans, Source Sans 3, Lora and Merriweather, at 16 to 18 pixels with a line height around 1.5." },
    ],
    relatedTools: ["free-fonts", "type-scale-generator", "premium-font-alternatives", "font-viewer"],
  },
  {
    id: "fancy-text-generator",
    name: "Fancy Text Generator",
    description: "Turn text into bold, italic, script and 25+ Unicode styles to copy and paste.",
    category: "Fonts",
    href: "/fancy-text-generator",
    icon: "WandSparkles",
    status: "implemented",
    seoTitle: "Fancy Text Generator: Copy and Paste Fonts",
    seoDescription:
      "Fancy text generator for bios and posts: bold, italic, cursive, small caps, bubble, upside down and 25+ Unicode styles. Copy and paste anywhere, free.",
    keywords: ["fancy text generator", "fancy font generator", "copy and paste fonts", "stylish text generator", "font changer", "cool fonts copy and paste", "unicode text converter", "fancy letters"],
    seoH1: "Fancy Text Generator",
    seoH2s: ["How to Make Fancy Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type once and see your words in more than 25 styles you can paste into Instagram, WhatsApp, X, TikTok, Discord or a YouTube title: bold, italic, bold italic, cursive script, gothic fraktur, double-struck, monospace, sans-serif variants, circled and squared letters, small caps, superscript, upside down, strikethrough, underline, wide text and more. These are not real fonts. Each style swaps your letters for look-alike characters from the Unicode standard (mostly the Mathematical Alphanumeric Symbols block), which is why they survive copy and paste where formatting would not. That trick has costs, and the tool is upfront about them: screen readers may spell the characters out or skip them, search engines and in-app search may not match the text, and some older phones show empty boxes. Use styled text for a name or a short accent, not whole bios or captions. Letters without a Unicode equivalent are left as they are, and the conversion runs entirely in your browser.",
    howTo: {
      name: "How to Make Fancy Text",
      description: "Convert text to Unicode styles and paste it anywhere.",
      steps: [
        { name: "Type your text", text: "Enter a name, bio line or caption in the text box." },
        { name: "Pick a style", text: "Scroll the styles or filter by group, such as Bold, Script or Decorated." },
        { name: "Copy", text: "Click Copy next to a style and paste it into your app." },
      ],
    },
    faqs: [
      { question: "How does a fancy text generator work?", answer: "It replaces each letter with a different Unicode character that looks like a styled version, for example 𝐀 (Mathematical Bold Capital A, U+1D400) instead of A. Apps show it as text, so no font needs to be installed." },
      { question: "Is fancy text bad for accessibility?", answer: "It can be. Screen readers may read each character's name or skip it, so a bold name can become unreadable for blind users. Keep styled text short and never put essential information only in fancy characters." },
      { question: "Why do some letters show as boxes?", answer: "The device's fonts lack that character. Most modern phones support the common styles; rarer ones such as squared or some small caps may not show on older Android versions or in some desktop apps." },
      { question: "Will Instagram and WhatsApp accept these fonts?", answer: "Yes, they accept any Unicode text in bios, names, captions and messages. Some platforms restrict characters in usernames, so stylised handles are usually not allowed." },
      { question: "Can I use these as real fonts in Word or Canva?", answer: "No. For real fonts download one from the [free font library](/free-fonts), such as a [script font](/great-vibes-font), and install it." },
    ],
    relatedTools: ["free-fonts", "case-converter", "font-pairing", "premium-font-alternatives"],
  },
  {
    id: "ttf-to-woff",
    name: "TTF to WOFF Converter",
    description: "Convert TTF and OTF fonts to WOFF web fonts in your browser.",
    category: "Fonts",
    href: "/ttf-to-woff",
    icon: "FileType",
    status: "implemented",
    seoTitle: "TTF to WOFF Converter (OTF too), No Upload",
    seoDescription:
      "Convert TTF and OTF fonts to WOFF web fonts in your browser. Batch convert, get ready @font-face CSS and download a ZIP. Free, private, no upload needed.",
    keywords: ["ttf to woff", "ttf to woff converter", "otf to woff", "convert font to woff", "web font converter", "woff converter online", "font converter"],
    seoH1: "TTF to WOFF Converter",
    seoH2s: ["How to Convert TTF to WOFF", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Turn desktop fonts into web fonts without sending them anywhere. Drop one or more TrueType (.ttf) or OpenType (.otf) files and each is repackaged as WOFF 1.0, the W3C web font format: every table of the original font is compressed with zlib and wrapped in a WOFF header, so outlines, hinting, kerning and OpenType features stay exactly as they were while the file usually shrinks by 30 to 50 percent. The converter reads the family and style names from each font and writes matching @font-face rules with a guessed weight and style, ready to paste into your stylesheet, and you can download the files one by one or as a ZIP with the CSS included. Damaged files, font collections (.ttc) and files that are already WOFF or WOFF2 are rejected with a clear message. WOFF2 output is not offered because its Brotli and glyph transforms need a much heavier encoder. Conversion runs entirely in your browser with the built-in compression API, so even licensed fonts never leave your computer.",
    howTo: {
      name: "How to Convert TTF to WOFF",
      description: "Convert fonts to WOFF and take the CSS with you.",
      steps: [
        { name: "Add fonts", text: "Drop TTF or OTF files on the box, or click it to choose them." },
        { name: "Check the results", text: "Each file shows its family, style and how much smaller the WOFF is." },
        { name: "Download", text: "Click WOFF on a file, or Download all (ZIP) for every font plus fonts.css." },
        { name: "Use the CSS", text: "Copy the @font-face rules and keep the .woff files next to your stylesheet." },
      ],
    },
    faqs: [
      { question: "What is the difference between TTF and WOFF?", answer: "WOFF contains the same font tables as a TTF or OTF, compressed with zlib and wrapped in a small header for the web. Browsers render them identically; WOFF just downloads faster." },
      { question: "Should I use WOFF or WOFF2?", answer: "WOFF2 is about 30% smaller and works in every current browser, so prefer it when you have it. WOFF is a safe fallback and is still far smaller than TTF. Fonts from our [free font library](/free-fonts) already come with WOFF2 files." },
      { question: "Does converting change how the font looks?", answer: "No. The tables are compressed losslessly and decompress to exactly the original bytes, so glyphs, hinting, kerning and ligatures are unchanged." },
      { question: "Is it legal to convert a font to WOFF?", answer: "It depends on the licence. Open licences such as the SIL Open Font License allow it. Many commercial desktop licences forbid web embedding, so check yours before publishing." },
      { question: "Are my fonts uploaded?", answer: "No. The conversion uses your browser's built-in compression, and the files never leave your device." },
    ],
    relatedTools: ["free-fonts", "font-viewer", "font-pairing", "premium-font-alternatives"],
  },
];
