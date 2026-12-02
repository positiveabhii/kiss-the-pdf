import type { ToolVariant } from "@/config/tool-variants";

const howTo = (what: string) => ({
  name: `How to Make ${what}`,
  description: `Convert your text to ${what.toLowerCase()} and paste it anywhere.`,
  steps: [
    { name: "Type your text", text: "Enter your name, bio line or caption in the text box." },
    { name: "Pick a style", text: "The styles for this page are shown first; scroll for every other style." },
    { name: "Copy and paste", text: "Click Copy next to a style and paste it into your app." },
  ],
});

/** Preset pages of the fancy text generator, each opening with its own styles first. */
export const FANCY_VARIANTS: ToolVariant[] = [
  {
    slug: "instagram-font-generator",
    baseToolId: "fancy-text-generator",
    label: "Instagram fonts",
    toolProps: { preset: "instagram" },
    definition: {
      name: "Instagram Font Generator",
      description: "Bold, script, small caps and other bio fonts to copy into Instagram.",
      seoTitle: "Instagram Font Generator: Bio Fonts",
      seoDescription:
        "Instagram font generator for bios, names and captions: bold, cursive, small caps, gothic and bubble letters. Copy and paste into Instagram, free.",
      seoH1: "Instagram Font Generator",
      keywords: ["instagram font generator", "instagram fonts", "instagram bio fonts", "fonts for instagram bio copy and paste", "insta font changer", "stylish name for instagram"],
      introParagraph:
        "Instagram has no font menu for bios, names or captions, so styled text there is built from Unicode characters that look like bold, cursive or gothic letters. Type your bio line or display name and this page puts the styles that work best on Instagram first: serif and sans bold for a name, script for a signature feel, small caps for a quiet label, gothic and double-struck for a statement, bubble letters and wide text for fun. Every style can be copied with one tap and pasted into Edit profile, a caption, a comment or a story text box. A few honest tips: keep the styled part short, because people searching Instagram for your name type normal letters and will not match a fully styled one; screen readers may read the characters out one by one or skip them; and usernames only accept plain letters, numbers, dots and underscores, so styling works for the Name field, not the @handle. The conversion happens on your device.",
      faqs: [
        { question: "How do I change the font in my Instagram bio?", answer: "Type your text here, copy a style, then open Instagram, tap Edit profile and paste it into Bio or Name. Instagram shows the Unicode characters as styled letters." },
        { question: "Can I use these fonts in my Instagram username?", answer: "No. Usernames only allow letters, numbers, periods and underscores. Use styled text in the Name field instead, which can still be found by its plain letters only if you keep part of it unstyled." },
        { question: "Will fancy fonts hurt how people find me on Instagram?", answer: "They can. Search matches the characters you typed, and 𝐀 is not A to a search engine. Keep your real name in plain text somewhere in the Name field." },
        { question: "Why do some Instagram fonts show as boxes?", answer: "The viewer's phone lacks that character. Bold, italic, script and small caps work almost everywhere; filled bubbles and squares can show as emoji or boxes on some devices." },
      ],
      howTo: howTo("Instagram Fonts"),
    },
  },
  {
    slug: "cursive-font-generator",
    baseToolId: "fancy-text-generator",
    label: "Cursive",
    toolProps: { preset: "cursive" },
    definition: {
      name: "Cursive Font Generator",
      description: "Turn text into cursive and script letters you can copy and paste.",
      seoTitle: "Cursive Font Generator: Copy and Paste",
      seoDescription:
        "Cursive font generator: turn any text into script letters, bold script or italic and copy it into bios, messages and posts. Free and runs in your browser.",
      seoH1: "Cursive Font Generator",
      keywords: ["cursive font generator", "cursive text generator", "cursive fonts copy and paste", "script font generator", "cursive letters", "handwriting font generator"],
      introParagraph:
        "Write a name, a quote or a greeting and see it as flowing script letters ready to paste. The cursive styles here come from Unicode’s mathematical script alphabet: a light script with looped capitals like ℬ, ℰ and ℳ, a heavier bold script that holds up better on small phone screens, and italic and sans italic for a gentler slant. Unicode only defines separate letters, so the characters do not join the way real handwriting does, and a few lowercase letters (e, g and o) come from an older block and can look slightly different from their neighbours. Numbers have no script form and stay as they are. For a wedding invitation, logo or printed card you will get a much better result from a real script font: [Great Vibes](/great-vibes-font), [Dancing Script](/dancing-script-font), [Allura](/allura-font) and [Parisienne](/parisienne-font) are free to download and install. Use this generator for places that only accept plain text, such as social bios, chat names and comments.",
      faqs: [
        { question: "How do I type in cursive?", answer: "Type normally in the box above and copy the Script or Bold script line. The result is Unicode text, so you can paste it into most apps and websites." },
        { question: "Why don't the cursive letters connect?", answer: "Each Unicode script character is a separate letter with no joining rules. A real script font such as [Great Vibes](/great-vibes-font) connects letters, but it only works where you can choose the font." },
        { question: "Can I use cursive text in Word or Google Docs?", answer: "You can paste it, but it is better to install a script font and choose it in the font menu. That keeps the text searchable and spell-checked." },
        { question: "Is cursive text readable by screen readers?", answer: "Often not well. Screen readers may announce each character as 'mathematical script capital A' or skip it, so avoid putting important information only in cursive." },
      ],
      howTo: howTo("Cursive Text"),
    },
  },
  {
    slug: "bold-text-generator",
    baseToolId: "fancy-text-generator",
    label: "Bold",
    toolProps: { preset: "bold" },
    definition: {
      name: "Bold Text Generator",
      description: "Make bold text for places without a bold button: LinkedIn, X, Instagram.",
      seoTitle: "Bold Text Generator: Copy and Paste",
      seoDescription:
        "Bold text generator for LinkedIn, X, Instagram and Facebook posts: serif bold, sans bold, bold italic and bold script. Copy and paste, free, no sign-up.",
      seoH1: "Bold Text Generator",
      keywords: ["bold text generator", "bold font generator", "bold text copy and paste", "how to bold text on linkedin", "bold text for instagram", "bold letters", "facebook bold text"],
      introParagraph:
        "Many places that accept text have no bold button: LinkedIn posts, X, Instagram captions, YouTube descriptions, Facebook comments and most app names. This page converts your words into Unicode bold characters so a heading or key phrase stands out after you paste it. You get six bold forms: serif bold (𝐁𝐨𝐥𝐝), sans-serif bold (𝗕𝗼𝗹𝗱), which matches most app interfaces best, bold italic in both styles, bold script and bold gothic. Serif and sans bold also convert digits, handy for list numbers or prices. Use it sparingly. Bold Unicode is a different set of characters, so LinkedIn and X search will not find those words, and screen readers may read them letter by letter as mathematical symbols, which makes a fully bold post hard to follow for blind readers. One bold opening line followed by normal text gets the attention without the downsides. Where real formatting exists, such as Slack, WhatsApp (*bold*) or a document editor, use that instead.",
      faqs: [
        { question: "How do I write bold on LinkedIn?", answer: "LinkedIn posts have no bold option. Type the phrase here, copy the Sans bold line and paste it into your post. Keep it to a short line, because bold Unicode is not searchable." },
        { question: "How do I make text bold in WhatsApp?", answer: "WhatsApp has real formatting: put asterisks around the text, like *hello*. That is better than Unicode bold because it stays searchable and readable by screen readers." },
        { question: "Why is sans bold better than serif bold for social media?", answer: "Most apps use a sans-serif interface font, so sans bold looks like a natural bold of the surrounding text, while serif bold looks like a different font." },
        { question: "Does bold Unicode text work everywhere?", answer: "It shows on almost every current phone and computer. Some form fields or older systems reject characters outside the basic plane, and search engines treat them as different letters." },
      ],
      howTo: howTo("Bold Text"),
    },
  },
  {
    slug: "italic-text-generator",
    baseToolId: "fancy-text-generator",
    label: "Italic",
    toolProps: { preset: "italic" },
    definition: {
      name: "Italic Text Generator",
      description: "Slanted serif and sans italic text you can paste where formatting isn't allowed.",
      seoTitle: "Italic Text Generator: Copy and Paste",
      seoDescription:
        "Italic text generator: convert words to serif italic, sans italic or bold italic Unicode and paste them into posts, bios and titles. Free, works offline.",
      seoH1: "Italic Text Generator",
      keywords: ["italic text generator", "italic font generator", "italics copy and paste", "how to italicize on instagram", "italic letters", "slanted text generator"],
      introParagraph:
        "Italics are the polite way to stress a word, name a book title or add an aside, but social posts, bios and chat names rarely offer them. Type your text and pick from four Unicode italics: serif italic, the classic book-style slant with an h borrowed from the Planck constant symbol (ℎ) because Unicode fills that gap from an older block; bold italic for more weight; sans italic, which blends with most app fonts; and sans bold italic for a punchy slanted headline. Unicode has no italic digits, so numbers stay upright. Italic Unicode is best for a word or two: a film title in an Instagram caption, a foreign phrase in a LinkedIn post, an emphasised word in an X reply. Like all fancy text, the characters are not matched by search and can be read out awkwardly by screen readers. Where formatting exists, use it: WhatsApp italics are _underscores_, and Markdown editors use *asterisks*. Everything is converted locally as you type.",
      faqs: [
        { question: "How do I write in italics on Instagram?", answer: "Instagram has no italic button. Type here, copy the Italic or Sans italic line and paste it into your caption, bio or comment." },
        { question: "Why does the italic h look different?", answer: "Unicode's mathematical italic alphabet leaves a gap at h because the Planck constant symbol ℎ already existed. The generator uses that character, which some fonts draw slightly differently." },
        { question: "How do I italicize text in WhatsApp?", answer: "Put underscores around the words, like _this_. WhatsApp formats it as real italics, which is better for search and accessibility." },
        { question: "Can I italicize numbers?", answer: "No. Unicode has no italic digits, so numbers are left upright. The bold and sans bold styles do have digits." },
      ],
      howTo: howTo("Italic Text"),
    },
  },
  {
    slug: "small-text-generator",
    baseToolId: "fancy-text-generator",
    label: "Small text",
    toolProps: { preset: "small" },
    definition: {
      name: "Small Text Generator",
      description: "Small caps, superscript and subscript text to copy and paste.",
      seoTitle: "Small Text Generator: Tiny Letters",
      seoDescription:
        "Small text generator: turn words into small caps, tiny superscript or subscript letters for bios, names and math notes. Copy and paste, free, no sign-up.",
      seoH1: "Small Text Generator",
      keywords: ["small text generator", "tiny text generator", "small caps generator", "superscript generator", "subscript generator", "small letters copy and paste", "tiny font"],
      introParagraph:
        "Small text comes in three flavours, and each uses a different corner of Unicode. Small caps (ꜱᴍᴀʟʟ ᴄᴀᴘꜱ) borrow letters from phonetic alphabets that happen to look like little capitals; they are the most complete set (only x has no small form) and the most readable, good for a subtle name or a label in a bio. Superscript (ˢᵘᵖᵉʳˢᶜʳⁱᵖᵗ) uses modifier letters and raised digits; it has every lowercase letter except q and most capitals, and it is also useful for exponents such as x² or footnote markers. Subscript (ₛᵤᵦ) is the sparsest: Unicode only defines about seventeen lowercase letters plus digits, so it suits chemical formulas like H₂O or CO₂ better than whole words. Letters without a small form are left as they are, and the page tells you which ones. Tiny letters are hard to read on phones, are not matched by search and are often skipped by screen readers, so keep them for short decorative touches. Your text never leaves the browser.",
      faqs: [
        { question: "How do I make small text?", answer: "Type here and copy the Small caps, Superscript or Subscript line. Small caps converts every letter except x, which already looks small; the other two only have some letters." },
        { question: "Why are some letters not small?", answer: "Unicode has no superscript q and only a few subscript letters, so those characters stay normal size. Small caps covers the alphabet apart from x, whose ordinary lowercase form is used." },
        { question: "How do I type superscript numbers like ² or ³?", answer: "Type the number here and copy the Superscript line. ¹, ² and ³ are widely supported; the other raised digits work on almost all current devices." },
        { question: "Can I write chemical formulas with subscript?", answer: "Yes, for display: type H2O or CO2 and copy the Subscript line to get H₂O and CO₂. In documents, prefer the editor's real subscript formatting." },
      ],
      howTo: howTo("Small Text"),
    },
  },
];
