import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

export const defs: ToolDefinition[] = [
  {
    id: "base64-encoder",
    name: "Base64 Encoder",
    description: "Encode and decode Base64 for text and files, with URL-safe, MIME and data URL options.",
    category: "Developer",
    href: "/base64-encoder",
    icon: "FileCode2",
    status: "implemented",
    seoTitle: "Base64 Encode & Decode Online (Text & Files)",
    seoDescription:
      "Base64 encode or decode text and files instantly. UTF-8 safe, with URL-safe alphabet, MIME line breaks and data URLs. Free, and nothing leaves your browser.",
    keywords: ["base64 encode", "base64 decode", "base64 encoder", "base64 encode online", "file to base64", "base64 url safe", "base64 to file", "utf-8 base64"],
    seoH1: "Base64 Encoder & Decoder",
    seoH2s: ["How to Encode and Decode Base64", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Turn any text or file into Base64 and back again without sending a single byte to a server. Text is converted to UTF-8 first, so accented letters, Hindi, Chinese and emoji survive the round trip, which plain btoa() in a browser console gets wrong. Switch Input to File to encode an image, PDF, font, certificate or ZIP, or to paste Base64 and download it as a file: the tool reads the first bytes to work out whether it is a PNG, JPEG, PDF, ZIP and so on, and names the download to match. Encoding options cover the variants you meet in practice: the URL-safe alphabet from RFC 4648 (- and _ instead of + and /) used by JWTs and many APIs, optional = padding, line breaks every 76 characters for MIME email or every 64 for PEM keys, and a ready-made data: URL. The decoder accepts all of these at once and points to the exact position of any invalid character.",
    howTo: {
      name: "How to Encode or Decode Base64",
      description: "Convert text or a file in three steps.",
      steps: [
        { name: "Pick a direction", text: "Choose Encode or Decode, and Text or File as the input (or output when decoding)." },
        { name: "Add your data", text: "Type or paste text, click Sample, or drop a file. The result updates as you type." },
        { name: "Set the format", text: "When encoding, choose Line breaks and tick URL-safe, = padding or Data URL as needed." },
        { name: "Copy or download", text: "Copy the result, download it, or click Swap to reverse the conversion and check the round trip." },
      ],
    },
    faqs: [
      { question: "What is Base64 used for?", answer: "Base64 represents binary data with 64 printable ASCII characters so it can travel through systems built for text: email attachments (MIME), data: URLs in HTML and CSS, JSON fields, HTTP Basic auth headers, JWTs and PEM certificates." },
      { question: "Is Base64 encryption?", answer: "No. Base64 is an encoding, not encryption. Anyone can decode it without a key, so never use it to hide passwords or secrets. Use the [Hash Generator](/hash-generator) for checksums and real encryption for secrets." },
      { question: "Why is Base64 about 33% bigger than the original?", answer: "Every 3 bytes (24 bits) become 4 characters of 6 bits each, so the output is 4/3 of the input, plus up to two = padding characters. Line breaks add a little more." },
      { question: "What is URL-safe Base64?", answer: "RFC 4648 section 5 defines a variant that uses - and _ instead of + and /, so the result can sit in a URL or file name without percent-encoding. Padding is often dropped as well. JWTs use this form." },
      { question: "Why does my decoded text show strange characters?", answer: "The data was probably not UTF-8 text: it may be an image, a compressed file or text in another encoding. The tool warns you and detects common file types, so switch Output to File to download it." },
    ],
    relatedTools: ["image-to-base64", "base32-encoder", "url-encoder", "jwt-decoder", "text-to-hex"],
  },
  {
    id: "image-to-base64",
    name: "Image to Base64",
    description: "Convert an image to a Base64 data URI with CSS, HTML and Markdown snippets, or Base64 back to an image.",
    category: "Developer",
    href: "/image-to-base64",
    icon: "FileImage",
    status: "implemented",
    seoTitle: "Image to Base64 Converter (Data URI)",
    seoDescription:
      "Convert PNG, JPG, SVG, GIF or WebP images to a Base64 data URI with ready CSS, HTML and Markdown code, or decode Base64 to an image. Free and private.",
    keywords: ["image to base64", "png to base64", "jpg to base64", "svg to base64", "image to data uri", "base64 image encoder", "convert image to base64 online", "base64 css background"],
    seoH1: "Image to Base64 Converter",
    seoH2s: ["How to Convert an Image to Base64", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Drop a PNG, JPG, GIF, WebP, SVG, BMP, ICO or AVIF file and get its Base64 data URI straight away, together with the code you actually paste into a project: a CSS rule with background-image and the image's real width and height, an <img> tag with width, height and editable alt text, a Markdown image, or the bare Base64 string. The preview shows the image on a transparency grid with its format, pixel dimensions, file size and how much larger the data URI is than the file, usually about a third. Inlining suits small icons, loading spinners and email signatures, and the tool warns you when an image is big enough that a normal file would load faster. Flip the direction to Base64 → Image to check a data URI from someone else's code: it decodes it, identifies the real format from the first bytes, shows it, and lets you download it. Everything runs in your browser.",
    howTo: {
      name: "How to Convert an Image to Base64",
      description: "Get a data URI and ready-to-paste code in three steps.",
      steps: [
        { name: "Drop an image", text: "Drop a PNG, JPG, GIF, WebP, SVG or ICO file onto the box, or click to choose one." },
        { name: "Pick the snippet", text: "Choose Data URI, CSS, HTML, Markdown or Base64 above the code. Edit the Alt text for the HTML and Markdown versions." },
        { name: "Copy it", text: "Click Copy to put the full code on your clipboard and paste it into your stylesheet, page or README." },
      ],
    },
    faqs: [
      { question: "How do I use a Base64 image in CSS?", answer: "Put the data URI inside url(), for example background-image: url(\"data:image/png;base64,iVBOR...\"). The CSS tab writes this rule for you, including the image's width and height." },
      { question: "Should I inline images as Base64?", answer: "Only small ones. A data URI saves an HTTP request but is about 33% larger than the file and can't be cached separately from the HTML or CSS it sits in. Icons of a few kilobytes are a good fit; photos are not." },
      { question: "Does converting to Base64 reduce image quality?", answer: "No. Base64 stores the exact bytes of the file, so the image is identical. To make it smaller, compress or resize the image before converting." },
      { question: "Can I convert SVG to Base64?", answer: "Yes. SVG becomes data:image/svg+xml;base64,... and works in CSS and <img>. For SVG you can also URL-encode the markup instead, which is often shorter; the [URL Encoder](/url-encoder) can do that." },
      { question: "Are my images uploaded?", answer: "No. The file is read and encoded by your browser, and nothing is sent to a server." },
    ],
    relatedTools: ["base64-encoder", "url-encoder", "gradient-generator", "jpg-to-pdf", "html-entity-encoder"],
  },
  {
    id: "url-encoder",
    name: "URL Encoder",
    description: "Percent-encode and decode URLs and query values with encodeURIComponent, encodeURI or form encoding.",
    category: "Developer",
    href: "/url-encoder",
    icon: "Link2",
    status: "implemented",
    seoTitle: "URL Encode & Decode Online (Percent-Encoding)",
    seoDescription:
      "URL encode or decode text with encodeURIComponent, encodeURI or form (+) rules. Fixes double encoding and breaks down query strings. Free, runs in your browser.",
    keywords: ["url encode", "url decode", "url encoder", "percent encoding", "encodeuricomponent online", "urlencode online", "query string encoder", "url encode space"],
    seoH1: "URL Encoder & Decoder",
    seoH2s: ["How to URL Encode Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Percent-encode text so it is safe inside a URL, or turn %20-style escapes back into readable text. Three modes match what code actually does. Component behaves like JavaScript's encodeURIComponent and is right for a single query value or path segment. Full URL behaves like encodeURI and keeps the characters that give a URL its structure, such as :, /, ?, & and #, so a link with spaces or accents still works. Form uses the application/x-www-form-urlencoded rules of HTML forms and URLSearchParams, where a space becomes +. Everything is encoded as UTF-8, so é becomes %C3%A9. The decoder tells you the exact position of a broken escape such as a lone % sign, warns about text that isn't valid UTF-8, and can peel off several layers when something was encoded twice. Paste a full link and open URL breakdown to see its host, path and every query parameter decoded in a table. Nothing leaves your browser.",
    howTo: {
      name: "How to URL Encode or Decode",
      description: "Encode or decode a URL in three steps.",
      steps: [
        { name: "Choose Encode or Decode", text: "Pick the Direction, then the Mode: Component, Full URL or Form (+ for space)." },
        { name: "Paste your text", text: "Paste a query value, a whole link or encoded text. The result appears as you type." },
        { name: "Check and copy", text: "Open URL breakdown to inspect the query parameters, then copy or download the result." },
      ],
    },
    faqs: [
      { question: "What is the difference between encodeURI and encodeURIComponent?", answer: "encodeURI is for a complete URL and leaves reserved characters like : / ? # & = alone. encodeURIComponent is for one piece of a URL, such as a query value, and escapes those characters too, so an & inside a value can't split it into two parameters." },
      { question: "Should a space be %20 or +?", answer: "Both are common. %20 is correct anywhere in a URL. + means a space only in the query string of HTML form submissions (application/x-www-form-urlencoded). Use Form mode when you need +." },
      { question: "Why do I see %2520 in my URL?", answer: "The text was encoded twice: % became %25, so %20 turned into %2520. Decode with Decode repeatedly turned on to remove every layer, then encode once." },
      { question: "Which characters never need encoding?", answer: "RFC 3986 unreserved characters: A–Z, a–z, 0–9, hyphen, period, underscore and tilde. Everything else is either reserved for URL syntax or must be percent-encoded as UTF-8 bytes." },
      { question: "What does 'malformed escape' mean?", answer: "A % sign must be followed by two hex digits. A bare % (as in 50%) or %G1 can't be decoded; a literal percent sign is written %25." },
    ],
    relatedTools: ["base64-encoder", "html-entity-encoder", "slug-generator", "json-formatter", "extract-links"],
  },
  {
    id: "html-entity-encoder",
    name: "HTML Entity Encoder",
    description: "Escape text to HTML entities (named, decimal or hex) and decode entities back to characters.",
    category: "Developer",
    href: "/html-entity-encoder",
    icon: "Ampersand",
    status: "implemented",
    seoTitle: "HTML Entity Encoder & Decoder Online",
    seoDescription:
      "Encode text to HTML entities or decode &amp;, &eacute; and &#233; back to characters. Named, decimal or hex output, all HTML5 names. Free and private.",
    keywords: ["html entity encoder", "html entities decode", "html escape", "html unescape", "encode html online", "html special characters", "convert html entities", "html encode"],
    seoH1: "HTML Entity Encoder & Decoder",
    seoH2s: ["How to Encode HTML Entities", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Escape text so it shows up literally on a web page instead of being read as markup, or turn a soup of &amp;, &quot; and &#8217; back into the characters they stand for. Choose how much to escape: only the five characters that matter for HTML safety (& < > \" '), those plus every non-ASCII character for systems that mangle UTF-8, or every single character, which is a common way to make an email address harder for scrapers to read. Choose how references are written: named entities such as &eacute; and &copy; where a name exists, decimal references like &#233;, or hex references like &#xE9;. The decoder handles all three forms, including every HTML5 named entity, uses U+FFFD for invalid numbers just as browsers do, and lists any names it doesn't recognise rather than silently dropping them. Use it for CMS content, email templates, XML and code samples in documentation. It runs entirely in your browser.",
    howTo: {
      name: "How to Encode or Decode HTML Entities",
      description: "Escape or unescape HTML in three steps.",
      steps: [
        { name: "Choose a direction", text: "Pick Encode to escape text or Decode to turn entities back into characters." },
        { name: "Set the options", text: "When encoding, choose what to Escape (& < > \" ' only, + non-ASCII, or Everything) and the Format: Named, Decimal or Hex." },
        { name: "Paste and copy", text: "Paste your text or HTML, check the result on the right, then copy or download it." },
      ],
    },
    faqs: [
      { question: "Which characters must be escaped in HTML?", answer: "In text content, & and < are the essential ones, and > is escaped by convention. Inside attribute values, also escape the quote character that wraps the value (\" or '). Escaping all five covers every case." },
      { question: "What is the difference between &#233; and &eacute;?", answer: "None in the result: both produce é. &#233; is a decimal numeric reference to code point 233, &#xE9; is the same number in hex, and &eacute; is a named reference. Numeric references work for every Unicode character; names exist only for some." },
      { question: "Should I use &apos; or &#39;?", answer: "&apos; is valid in HTML5 and XML but was not part of HTML 4, so older parsers and some email clients don't recognise it. The encoder writes &#39; (or &#x27;) for the apostrophe, which works everywhere." },
      { question: "Does escaping HTML prevent XSS?", answer: "Escaping & < > \" ' is the right defence for text placed inside HTML elements and quoted attributes. It is not enough inside <script>, style, URLs or unquoted attributes, which each need their own encoding." },
      { question: "Do I need entities for accented letters?", answer: "Not if the page is served as UTF-8, which almost all are. Use the non-ASCII option only for systems that can't handle UTF-8, such as some legacy email or database pipelines." },
    ],
    relatedTools: ["url-encoder", "unicode-escape-converter", "base64-encoder", "json-formatter", "text-to-ascii-codes"],
  },
  {
    id: "text-to-hex",
    name: "Text to Hex",
    description: "Convert text to hexadecimal UTF-8 bytes or code points, and hex back to text.",
    category: "Developer",
    href: "/text-to-hex",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Text to Hex Converter (UTF-8, Hex to Text)",
    seoDescription:
      "Convert text to hex bytes or hex back to readable text. UTF-8 or code points, any separator, 0x prefix and uppercase options. Free and runs in your browser.",
    keywords: ["text to hex", "string to hex", "ascii to hex", "hex to text", "convert text to hexadecimal", "utf-8 to hex", "hex encoder online", "text to hex converter"],
    seoH1: "Text to Hex Converter",
    seoH2s: ["How to Convert Text to Hex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "See exactly which bytes make up a piece of text. The converter encodes text as UTF-8 and writes each byte as two hexadecimal digits, so A is 41, é is C3 A9 and an emoji takes four bytes. Switch Values are to Code points to get the Unicode number of each character instead, such as 00E9 for é and 1F600 for the grinning face. Format the output the way your code or protocol expects: separate values with spaces, commas or new lines, or run them together; add a 0x prefix; choose upper or lower case; keep leading zeros. Going the other way, paste hex in almost any shape, including 48 65 6C, 48656C, 0x48,0x65, \\x48\\x65, 48:65 or %48%65, and the separators and prefixes are recognised automatically. Odd digit counts and invalid characters are reported precisely. It is handy for debugging encodings, reading packet dumps and writing byte arrays, and it runs entirely in your browser.",
    howTo: {
      name: "How to Convert Text to Hex",
      description: "Get hex bytes for any text in three steps.",
      steps: [
        { name: "Choose the direction", text: "Pick Text → Hex, or Hex → Text to decode." },
        { name: "Pick the values", text: "Choose UTF-8 bytes or Code points, then the Separator and whether to pad, add a 0x prefix or use Uppercase." },
        { name: "Type and copy", text: "Type or paste your text, then copy or download the hex. Click Swap to decode it back and check it." },
      ],
    },
    faqs: [
      { question: "How do you convert text to hex?", answer: "Encode the text as bytes (UTF-8 on the web) and write each byte as a base-16 number from 00 to FF. For example 'Hi' is the bytes 72 and 105, which are 48 69 in hex." },
      { question: "Why does é become C3 A9 and not E9?", answer: "E9 is é's Unicode code point. In UTF-8, code points above 127 take two to four bytes, and é is stored as C3 A9. Choose Code points to see E9." },
      { question: "Is text to hex the same as ASCII to hex?", answer: "For plain English letters, digits and punctuation, yes, because UTF-8 matches ASCII for the first 128 characters. They differ only for accented letters, other scripts and emoji." },
      { question: "Can I convert hex without spaces back to text?", answer: "Yes. A run like 48656C6C6F is split into pairs of digits automatically. With spaces, commas, colons or 0x prefixes it works too." },
    ],
    relatedTools: ["text-to-binary", "text-to-ascii-codes", "number-base-converter", "unicode-character-inspector", "base64-encoder"],
  },
  {
    id: "text-to-binary",
    name: "Text to Binary",
    description: "Convert text to binary (8-bit UTF-8 bytes) and binary back to text.",
    category: "Developer",
    href: "/text-to-binary",
    icon: "Binary",
    status: "implemented",
    seoTitle: "Text to Binary Converter (Binary to Text)",
    seoDescription:
      "Convert text to binary code (0s and 1s) or binary back to text. UTF-8 bytes or code points, 8-bit padding, custom separators. Free, private and instant.",
    keywords: ["text to binary", "binary translator", "binary to text", "convert text to binary", "binary code translator", "letters to binary", "string to binary", "english to binary"],
    seoH1: "Text to Binary Converter",
    seoH2s: ["How to Convert Text to Binary", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Write any message in ones and zeros, or read a string of binary back as text. Each character is turned into UTF-8 bytes and each byte is written as eight bits, so the letter A becomes 01000001 and a space becomes 00100000. Because it uses UTF-8 rather than plain ASCII, accented letters, non-Latin scripts and emoji convert correctly too, taking two to four bytes each. Choose spaces, commas or new lines between bytes, or none at all for a continuous bit stream, and add a 0b prefix if you are pasting into code. Switch to Code points to see each character's Unicode number in binary instead of its bytes. To decode, paste binary with or without spaces: an unbroken run is split into 8-bit groups, and a missing or extra bit is reported instead of producing garbage. It is useful for computer science homework, puzzles, teaching how text is stored and checking bit patterns, all in your browser.",
    howTo: {
      name: "How to Convert Text to Binary",
      description: "Translate text into binary code in three steps.",
      steps: [
        { name: "Choose the direction", text: "Pick Text → Binary, or Binary → Text to translate binary back." },
        { name: "Adjust the format", text: "Choose UTF-8 bytes or Code points, a Separator, Pad to 8 bits and the 0b prefix." },
        { name: "Type and copy", text: "Type your message, then copy or download the binary. Click Swap to decode it again." },
      ],
    },
    faqs: [
      { question: "How do you write letters in binary?", answer: "Each letter has a number (A is 65, a is 97) and that number is written in base 2. 65 is 1000001, padded to eight bits as 01000001. The tool does this for every character." },
      { question: "Why is each letter 8 bits?", answer: "Computers store text in bytes of 8 bits. Plain ASCII needs only 7, but text is stored as whole bytes, so a leading 0 is added. Characters outside ASCII use two to four bytes in UTF-8." },
      { question: "What is 'hello' in binary?", answer: "01101000 01100101 01101100 01101100 01101111." },
      { question: "Can I decode binary without spaces?", answer: "Yes, as long as the length is a multiple of 8. The tool splits the bits into bytes and tells you if a bit is missing or extra." },
    ],
    relatedTools: ["text-to-hex", "text-to-octal", "number-base-converter", "morse-code-translator", "text-to-ascii-codes"],
  },
  {
    id: "text-to-ascii-codes",
    name: "Text to ASCII Codes",
    description: "Convert text to decimal ASCII / Unicode codes and codes back to text.",
    category: "Developer",
    href: "/text-to-ascii-codes",
    icon: "ListOrdered",
    status: "implemented",
    seoTitle: "Text to ASCII Code Converter (Decimal)",
    seoDescription:
      "Convert text to decimal ASCII codes like 72 101 108 or turn codes back into text. Unicode code points or UTF-8 bytes, any separator. Free, runs locally.",
    keywords: ["text to ascii", "ascii code converter", "string to ascii", "ascii to text", "character to ascii code", "convert text to ascii numbers", "ascii decimal", "char code"],
    seoH1: "Text to ASCII Code Converter",
    seoH2s: ["How to Convert Text to ASCII Codes", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Get the decimal code of every character in a string, the same number JavaScript's charCodeAt, Python's ord() or C's (int) cast gives you. H is 72, e is 101, a space is 32. Beyond plain ASCII the tool keeps working: by default it shows Unicode code points, so é is 233, ₹ is 8377 and an emoji is a single number like 128512 rather than two surrogate halves. Switch Values are to UTF-8 bytes to see the decimal bytes a file or network packet actually contains, where é becomes 195 169. Separate codes with spaces, commas or new lines, which makes the output easy to paste into an array literal, and turn on padding for fixed-width three-digit codes. The reverse direction reads decimal codes separated by almost anything, including HTML-style &#72; references, and tells you which value is out of range. It is useful for programming exercises, debugging odd characters and puzzles, and it runs in your browser.",
    howTo: {
      name: "How to Convert Text to ASCII Codes",
      description: "List the code of each character in three steps.",
      steps: [
        { name: "Choose the direction", text: "Pick Text → ASCII codes, or ASCII codes → Text to decode numbers." },
        { name: "Pick the values", text: "Keep Code points for one number per character, or choose UTF-8 bytes. Set the Separator." },
        { name: "Type and copy", text: "Type or paste text and copy the list of codes, or click Swap to turn them back into text." },
      ],
    },
    faqs: [
      { question: "What is the ASCII code of A?", answer: "65. Lowercase a is 97, the digit 0 is 48 and a space is 32. Upper and lower case letters are always 32 apart." },
      { question: "Does ASCII include é or emoji?", answer: "No. ASCII covers only codes 0–127. Characters such as é (233) or emoji are Unicode code points; this tool shows those numbers in Code points mode, or their UTF-8 bytes in UTF-8 bytes mode." },
      { question: "What is the difference between charCodeAt and codePointAt?", answer: "charCodeAt returns UTF-16 code units, so an emoji gives two numbers (a surrogate pair). codePointAt returns the full Unicode code point, which is what this tool shows in Code points mode." },
      { question: "What is extended ASCII?", answer: "Codes 128–255 in older 8-bit code pages such as Windows-1252 or ISO-8859-1. They are not part of ASCII and differ between code pages; for 160–255, ISO-8859-1 matches the first 256 Unicode code points." },
    ],
    relatedTools: ["text-to-hex", "text-to-binary", "unicode-character-inspector", "code-point-converter", "html-entity-encoder"],
  },
  {
    id: "text-to-octal",
    name: "Text to Octal",
    description: "Convert text to octal (base 8) bytes or code points and octal back to text.",
    category: "Developer",
    href: "/text-to-octal",
    icon: "FileDigit",
    status: "implemented",
    seoTitle: "Text to Octal Converter (Octal to Text)",
    seoDescription:
      "Convert text to octal numbers or octal back to text. UTF-8 bytes or code points, 3-digit padding, 0o prefix and custom separators. Free and fully private.",
    keywords: ["text to octal", "octal to text", "string to octal", "ascii to octal", "octal converter", "octal escape", "convert text to base 8", "octal code"],
    seoH1: "Text to Octal Converter",
    seoH2s: ["How to Convert Text to Octal", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Write text as base-8 numbers, the format behind C and shell octal escapes like \\110\\151, Unix file permissions and some older protocols. Each character is encoded as UTF-8 and every byte becomes a three-digit octal number from 000 to 377, so H is 110 and i is 151. Turn padding off for minimal digits, add a 0o prefix for JavaScript or Python literals, and choose the separator: spaces, commas, new lines or nothing. Switch Values are to Code points if you want each character's Unicode number in octal rather than its bytes. Decoding accepts octal separated by spaces or punctuation, C-style backslash escapes and 0o prefixes, and splits an unbroken run into three-digit groups. Values above 377 in byte mode are flagged, because they can't be a single byte. It is a quick way to read escaped strings in logs and source code, and it runs entirely in your browser.",
    howTo: {
      name: "How to Convert Text to Octal",
      description: "Convert text to base 8 in three steps.",
      steps: [
        { name: "Choose the direction", text: "Pick Text → Octal, or Octal → Text to decode." },
        { name: "Format the output", text: "Choose UTF-8 bytes or Code points, a Separator, Pad to 3 digits and the 0o prefix." },
        { name: "Type and copy", text: "Type your text and copy or download the octal, or click Swap to decode it again." },
      ],
    },
    faqs: [
      { question: "How do you convert a letter to octal?", answer: "Take its code (A is 65) and divide by 8 repeatedly: 65 = 1×64 + 0×8 + 1, so A is 101 in octal. The tool does this for every byte." },
      { question: "Why is the largest octal byte 377?", answer: "A byte holds 0–255, and 255 in base 8 is 3×64 + 7×8 + 7 = 377." },
      { question: "How do I read \\110\\145\\154\\154\\157?", answer: "Those are C-style octal escapes. Paste them into Octal → Text and they decode to 'Hello'." },
      { question: "Where is octal still used?", answer: "Mainly for Unix file permissions (chmod 755), escape sequences in C, shells and some config formats, and in older systems with 12-, 24- or 36-bit words." },
    ],
    relatedTools: ["text-to-binary", "text-to-hex", "number-base-converter", "text-to-ascii-codes"],
  },
];

export const variants: ToolVariant[] = [
  {
    slug: "base64-decoder",
    baseToolId: "base64-encoder",
    label: "Decode",
    toolProps: { mode: "decode" },
    definition: {
      name: "Base64 Decoder",
      description: "Decode Base64 to text or a file, with URL-safe and data URL support.",
      seoTitle: "Base64 Decode Online: Base64 to Text or File",
      seoDescription:
        "Decode Base64 to readable UTF-8 text or download it as a file. Accepts URL-safe input, missing padding, line breaks and data URLs. Free, nothing uploaded.",
      keywords: ["base64 decode", "base64 decoder", "decode base64 online", "base64 to text", "base64 to file", "base64 to pdf", "base64 url decode", "base64 decode utf-8"],
      seoH1: "Base64 Decoder",
      introParagraph:
        "Paste Base64 and read what is inside. The decoder is forgiving about the things that break other tools: it ignores spaces and line breaks from emails and PEM files, accepts the URL-safe alphabet with - and _ used in JWTs and web tokens, works with or without = padding, and strips a data: prefix automatically. Text is decoded as UTF-8, so accents, non-Latin scripts and emoji come out right. If the bytes are not text, it tells you so and names the format it recognises, such as PNG, JPEG, PDF, ZIP or gzip; switch Output to File to see a preview and download it with the correct extension. When the input really is broken, you get the exact position of the first invalid character, or a note that the data looks truncated, instead of a blank result. Click Swap to re-encode the output and confirm the round trip. Everything happens in your browser, so tokens and private files stay with you.",
      howTo: {
        name: "How to Decode Base64",
        description: "Decode Base64 to text or a file in three steps.",
        steps: [
          { name: "Paste the Base64", text: "Paste Base64 or a data: URL into the left pane, or click Sample." },
          { name: "Choose the output", text: "Leave Output on Text to read it, or choose File to preview and download binary data." },
          { name: "Copy or download", text: "Copy the decoded text or download the file. Fix any error using the position shown." },
        ],
      },
      faqs: [
        { question: "How do I decode a Base64 string?", answer: "Paste it into the box. The decoded text appears immediately. If it is binary data, choose File as the output to download it." },
        { question: "How do I convert Base64 to a PDF or image?", answer: "Choose Output: File and paste the Base64. The tool detects PDF, PNG, JPEG and other formats from the first bytes and offers a download with the right extension. For images you can also use [Base64 to Image](/base64-to-image)." },
        { question: "Why does it say invalid character?", answer: "Base64 contains only A–Z, a–z, 0–9, + and / (or - and _), plus = at the end. Quotes, commas or a cut-off copy are the usual culprits; the error shows the position." },
        { question: "Can I decode a JWT here?", answer: "Each JWT part is URL-safe Base64, so pasting one part works. The [JWT Decoder](/jwt-decoder) splits the token and shows the header, claims and expiry for you." },
      ],
    },
  },
  {
    slug: "base64-to-image",
    baseToolId: "image-to-base64",
    label: "Base64 to image",
    toolProps: { mode: "decode" },
    definition: {
      name: "Base64 to Image",
      description: "Decode a Base64 string or data URI to an image you can preview and download.",
      seoTitle: "Base64 to Image Converter (Decode & Download)",
      seoDescription:
        "Convert a Base64 string or data:image URI to a PNG, JPG, GIF, WebP or SVG image. Preview it, check its size and download it. Free, private, no upload.",
      keywords: ["base64 to image", "base64 to png", "base64 to jpg", "data uri to image", "decode base64 image", "base64 image viewer", "convert base64 to image online"],
      seoH1: "Base64 to Image Converter",
      introParagraph:
        "Found a long data:image/png;base64 string in some HTML, CSS, a JSON API response or a database column and want to see what it is? Paste it here. The tool decodes the data, works out the real format from the file's first bytes instead of trusting the label, and shows the picture on a transparency grid with its pixel dimensions and file size. You can then download it as a normal .png, .jpg, .gif, .webp, .svg, .bmp, .ico or .avif file. It accepts a full data URI or just the Base64 part, with or without line breaks, padding or the URL-safe alphabet. If the data decodes to something that isn't an image, such as a PDF or ZIP, it says so, and malformed Base64 is reported with the position of the first bad character. SVG is shown through an image element, so any scripts inside it never run. Nothing is uploaded: the image is decoded and displayed by your browser.",
      howTo: {
        name: "How to Convert Base64 to an Image",
        description: "Decode and save an image in three steps.",
        steps: [
          { name: "Paste the data", text: "Paste a data:image URI or bare Base64 into the Base64 or data URI box." },
          { name: "Check the preview", text: "The image appears with its format, size and pixel dimensions." },
          { name: "Download it", text: "Click the Download button to save it with the right file extension." },
        ],
      },
      faqs: [
        { question: "How do I view a Base64 image?", answer: "Paste the string into the box and the image appears straight away. You don't need the data:image prefix; the format is detected from the bytes." },
        { question: "What format will the downloaded image be?", answer: "The original format stored in the Base64: PNG stays PNG, JPEG stays JPEG and so on. Nothing is re-encoded, so quality is unchanged." },
        { question: "Why does it say this isn't an image?", answer: "The Base64 decodes to another kind of file, or to data that's incomplete. Use the [Base64 Decoder](/base64-decoder) to download any file type." },
        { question: "Is it safe to open SVG from Base64?", answer: "Here, yes. The SVG is displayed with an <img> element, which never runs scripts or loads external resources." },
      ],
    },
  },
  {
    slug: "url-decoder",
    baseToolId: "url-encoder",
    label: "Decode",
    toolProps: { mode: "decode" },
    definition: {
      name: "URL Decoder",
      description: "Decode percent-encoded URLs and query strings to readable text.",
      seoTitle: "URL Decode Online: Decode %20 & Query Strings",
      seoDescription:
        "Decode percent-encoded URLs and query strings to readable text. Handles + as space, double encoding and UTF-8, and lists each query parameter. Free, private.",
      keywords: ["url decode", "url decoder", "decode url online", "percent decode", "decodeuricomponent online", "url unescape", "decode query string", "%20 decoder"],
      seoH1: "URL Decoder",
      introParagraph:
        "Turn a link full of %20, %3D and %C3%A9 escapes back into something a person can read. Paste a URL, a tracking link, a redirect parameter or a log line, and the decoded text appears as you type. Escapes are read as UTF-8, so accented letters, other scripts and emoji come out correctly. Choose Form (+ for space) when the data came from an HTML form or URLSearchParams, where + means a space, or Full URL to decode like decodeURI and keep escaped slashes and ampersands intact. Links that were encoded twice or three times, showing up as %2520 or %252F, are peeled back layer by layer with Decode repeatedly. Open URL breakdown to see the protocol, host, path, fragment and every query parameter in a table, each with its own copy button, which is the quickest way to read a long UTM or OAuth redirect URL. Broken escapes are pointed out by position. Nothing is sent anywhere.",
      howTo: {
        name: "How to Decode a URL",
        description: "Decode a URL or query string in three steps.",
        steps: [
          { name: "Paste the encoded text", text: "Paste a URL or percent-encoded text into the left pane, or click Sample." },
          { name: "Choose the mode", text: "Pick Component, Full URL or Form (+ for space), and keep Decode repeatedly on for double-encoded links." },
          { name: "Read and copy", text: "Copy the decoded text, or open URL breakdown to copy individual query parameters." },
        ],
      },
      faqs: [
        { question: "What does %20 mean in a URL?", answer: "It is a percent-encoded space: 20 is the hex code of the space character. Other common ones are %2F for /, %3F for ?, %26 for & and %3D for =." },
        { question: "Why are there + signs instead of spaces?", answer: "HTML forms encode spaces as + in query strings. Choose Form (+ for space) to turn them back into spaces; other modes keep + as a literal plus sign." },
        { question: "How do I decode a URL that was encoded twice?", answer: "Keep Decode repeatedly turned on. The tool decodes until no escapes are left (up to five layers) and tells you how many layers it removed." },
        { question: "Why do I get a malformed URI error?", answer: "Somewhere a % is not followed by two hex digits, or the escapes don't form valid UTF-8. The message gives the position so you can fix or remove that part." },
      ],
    },
  },
  {
    slug: "html-entity-decoder",
    baseToolId: "html-entity-encoder",
    label: "Decode",
    toolProps: { mode: "decode" },
    definition: {
      name: "HTML Entity Decoder",
      description: "Decode HTML entities like &amp;, &eacute; and &#8217; back to plain characters.",
      seoTitle: "HTML Entity Decoder: Unescape HTML Online",
      seoDescription:
        "Decode HTML entities such as &amp;, &nbsp;, &eacute; and &#8217; back to plain text. Supports all HTML5 names, decimal and hex. Free and runs in your browser.",
      keywords: ["html entity decoder", "html decode", "unescape html", "decode html entities online", "convert &amp; to &", "html entities to text", "html unescape online"],
      seoH1: "HTML Entity Decoder",
      introParagraph:
        "Clean up text that is full of &amp;, &quot;, &#039; and &rsquo; so it reads normally again. This is what you need when an RSS feed, a scraped page, a CMS export or an API response arrives with its characters still escaped, or escaped twice so that you see &amp;amp;. Paste the text and every named, decimal (&#8217;) and hexadecimal (&#x2019;) character reference is converted to the real character. All HTML5 named entities are recognised, from the everyday &nbsp; and &mdash; to rarer ones like &bigstar;. Invalid numeric references become U+FFFD, the same replacement character a browser shows, and any names that aren't real entities are listed so you can spot typos rather than losing text. Markup itself is left untouched, so this decodes entities without stripping or running any HTML. Click Swap to escape the result again. Decoding happens locally in your browser.",
      howTo: {
        name: "How to Decode HTML Entities",
        description: "Unescape HTML in two steps.",
        steps: [
          { name: "Paste the text", text: "Paste text containing entities into the Encoded HTML pane, or click Sample." },
          { name: "Copy the result", text: "The decoded text appears on the right. Copy or download it, or click Swap to re-encode." },
        ],
      },
      faqs: [
        { question: "What does &amp;amp; mean?", answer: "The text was escaped twice: & became &amp;, and then that & was escaped again. Decode it, then paste the result back in and decode again to get back to a single &." },
        { question: "What is &nbsp;?", answer: "A non-breaking space (U+00A0). It looks like a space but stops a line break and isn't collapsed by HTML. The [Whitespace Visualizer](/whitespace-visualizer) can show and replace them." },
        { question: "What is &#8217;?", answer: "The right single quotation mark (’), often produced by word processors in place of an apostrophe. &rsquo; is the named form of the same character." },
        { question: "Will decoding run any HTML or scripts?", answer: "No. Only character references are replaced; tags are left as plain text and nothing is rendered or executed." },
      ],
    },
  },
  {
    slug: "hex-to-text",
    baseToolId: "text-to-hex",
    label: "Hex to text",
    toolProps: { direction: "decode" },
    definition: {
      name: "Hex to Text",
      description: "Decode hexadecimal bytes or code points to readable UTF-8 text.",
      seoTitle: "Hex to Text Converter (Hex to ASCII / UTF-8)",
      seoDescription:
        "Convert hex to text instantly. Reads 48 65 6C, 48656C, 0x48 and \\x48 formats as UTF-8 bytes or code points, and flags bad digits. Free and runs locally.",
      keywords: ["hex to text", "hex to ascii", "hex to string", "hexadecimal to text", "hex decoder", "convert hex to text", "hex to utf-8"],
      seoH1: "Hex to Text Converter",
      introParagraph:
        "Turn a hex dump back into readable text. Paste bytes from a packet capture, a debugger, a database blob or an escaped string, and the decoder works out the layout for you: spaced pairs like 48 65 6C, an unbroken run like 48656C6C6F, comma lists of 0x48, C-style \\x48 escapes, colon-separated bytes and %48 URL escapes all work. The bytes are read as UTF-8, so multi-byte characters such as é (C3 A9) and emoji decode properly, and if a sequence isn't valid UTF-8 you get a warning instead of silent garbage. If your values are Unicode code points like 00E9 or U+1F600 rather than bytes, switch Values are to Code points. Invalid digits are reported with the value that contains them, and an odd number of digits is caught before it shifts every byte after it. Use Swap to encode the text again, or the direction switch to go from text to hex. All decoding happens in your browser.",
      howTo: {
        name: "How to Convert Hex to Text",
        description: "Decode hex in two steps.",
        steps: [
          { name: "Paste the hex", text: "Paste hex values in any common format into the Hex pane, or click Sample." },
          { name: "Check and copy", text: "Choose UTF-8 bytes or Code points if needed, then copy or download the decoded text." },
        ],
      },
      faqs: [
        { question: "How do I convert hex to ASCII text?", answer: "Split the hex into pairs, convert each pair to a number (48 = 72) and look up that character (72 = H). The tool does this for every byte and also handles UTF-8 characters beyond ASCII." },
        { question: "What does 48 65 6C 6C 6F say?", answer: "Hello." },
        { question: "Why do I get replacement characters?", answer: "The bytes are not valid UTF-8, often because the data is binary or uses another encoding such as Windows-1252. Try Code points if each value is meant to be one character." },
        { question: "Can I paste hex with 0x or \\x prefixes?", answer: "Yes. 0x, \\x, % and U+ prefixes and separators like spaces, commas and colons are removed automatically." },
      ],
    },
  },
  {
    slug: "binary-to-text",
    baseToolId: "text-to-binary",
    label: "Binary to text",
    toolProps: { direction: "decode" },
    definition: {
      name: "Binary to Text",
      description: "Translate binary code (0s and 1s) back to readable text.",
      seoTitle: "Binary to Text Translator (Binary Decoder)",
      seoDescription:
        "Translate binary code to text. Paste 8-bit groups with or without spaces and get readable UTF-8 text, with clear errors for missing bits. Free and private.",
      keywords: ["binary to text", "binary translator", "binary decoder", "binary to english", "convert binary to text", "binary to ascii", "binary code to letters"],
      seoH1: "Binary to Text Translator",
      introParagraph:
        "Decode a message written in ones and zeros. Paste binary in groups of eight bits such as 01001000 01101001, or as one long unbroken string, and it is translated to text as you type. The bits are read as UTF-8 bytes, so it decodes plain ASCII messages and also accented letters, other scripts and emoji that span several bytes. Separators are flexible: spaces, new lines, commas, dashes and 0b prefixes are all understood. When something is off, the tool explains it rather than printing nonsense: a stray digit that isn't 0 or 1 is pointed out, a run whose length isn't a multiple of eight is flagged as missing or extra bits, and a value over 255 is caught. If each group is a Unicode code point instead of a byte, switch Values are to Code points. It is ideal for puzzles, escape rooms, coding classes and checking homework, and it all happens in your browser.",
      howTo: {
        name: "How to Translate Binary to Text",
        description: "Decode binary in two steps.",
        steps: [
          { name: "Paste the binary", text: "Paste 0s and 1s into the Binary pane, with or without spaces, or click Sample." },
          { name: "Read and copy", text: "The text appears on the right. Copy it, or click Swap to turn it back into binary." },
        ],
      },
      faqs: [
        { question: "How do you read binary as letters?", answer: "Split it into 8-bit bytes, convert each to a number (01000001 = 65) and look up the character (65 = A). The translator does this for every byte." },
        { question: "What does 01101000 01101001 mean?", answer: "hi. 01101000 is 104 (h) and 01101001 is 105 (i)." },
        { question: "What if my binary has 7-bit groups?", answer: "Separated 7-bit groups decode fine, because each group is read as one number. An unbroken run must be a multiple of 8 bits." },
        { question: "Why is the output garbled?", answer: "Usually a bit is missing or extra, which shifts every byte after it. Check the length, or separate the bytes with spaces so each is read on its own." },
      ],
    },
  },
  {
    slug: "ascii-to-text",
    baseToolId: "text-to-ascii-codes",
    label: "ASCII codes to text",
    toolProps: { direction: "decode" },
    definition: {
      name: "ASCII to Text",
      description: "Convert decimal ASCII or Unicode codes back to text.",
      seoTitle: "ASCII to Text Converter (Decimal Codes)",
      seoDescription:
        "Convert decimal ASCII codes such as 72 101 108 108 111 into text. Handles Unicode code points, UTF-8 bytes and &#72; references. Free, runs in your browser.",
      keywords: ["ascii to text", "ascii code to text", "decimal to text", "ascii decoder", "numbers to letters", "convert ascii codes to string", "char codes to text"],
      seoH1: "ASCII to Text Converter",
      introParagraph:
        "Turn a list of numbers like 72 101 108 108 111 back into the word Hello. Paste decimal codes separated by spaces, commas, semicolons or new lines, straight from an array literal, a log or a puzzle, and the text appears as you type. HTML numeric references such as &#72;&#105; are accepted too. By default each number is a Unicode code point, so values above 127 work naturally: 233 is é, 8377 is ₹ and 128512 is an emoji. If your numbers are UTF-8 bytes, for example 195 169 for é, switch Values are to UTF-8 bytes and multi-byte characters are reassembled. Anything that isn't a whole decimal number is reported with its position in the list, and codes beyond the Unicode range are flagged rather than skipped. Swap turns the text back into codes so you can check the result. It is useful for decoding String.fromCharCode payloads, homework and CTF puzzles, and runs entirely in your browser.",
      howTo: {
        name: "How to Convert ASCII Codes to Text",
        description: "Decode a list of numbers in two steps.",
        steps: [
          { name: "Paste the codes", text: "Paste decimal codes into the ASCII codes pane, separated by spaces, commas or new lines." },
          { name: "Copy the text", text: "Choose Code points or UTF-8 bytes if needed, then copy or download the decoded text." },
        ],
      },
      faqs: [
        { question: "What does 72 101 108 108 111 spell?", answer: "Hello. 72 is H, 101 is e, 108 is l and 111 is o." },
        { question: "Can I paste numbers without separators?", answer: "No: decimal codes have different lengths, so 72101 could be 7, 2, 101 or 72, 101. Separate them with spaces or commas." },
        { question: "What is the difference between Code points and UTF-8 bytes?", answer: "A code point is one number per character (é = 233). UTF-8 bytes are how that character is stored, possibly several numbers (é = 195 169). Pick whichever matches your data." },
        { question: "Does this work like String.fromCharCode?", answer: "Very close. In Code points mode it works like String.fromCodePoint, which also handles emoji above 65535 as single numbers." },
      ],
    },
  },
  {
    slug: "octal-to-text",
    baseToolId: "text-to-octal",
    label: "Octal to text",
    toolProps: { direction: "decode" },
    definition: {
      name: "Octal to Text",
      description: "Decode octal bytes or C-style octal escapes back to text.",
      seoTitle: "Octal to Text Converter (Octal Decoder)",
      seoDescription:
        "Convert octal numbers or \\110\\151 escapes to readable text. Reads UTF-8 bytes or code points, any separator, 0o prefixes. Free and nothing is uploaded.",
      keywords: ["octal to text", "octal to ascii", "octal decoder", "octal to string", "convert octal to text", "decode octal escape", "base 8 to text"],
      seoH1: "Octal to Text Converter",
      introParagraph:
        "Decode base-8 numbers into readable text. Octal turns up in C and shell string escapes like \\110\\145\\154\\154\\157, in printf and echo output, in old protocol dumps and in some encodings of non-ASCII file names. Paste the values separated by spaces, commas or new lines, as backslash escapes, with 0o prefixes, or as an unbroken run of three-digit groups, and the text appears as you type. Bytes are read as UTF-8, so a sequence like \\303\\251 correctly becomes é, and anything that isn't valid UTF-8 triggers a warning instead of invisible corruption. Digits 8 and 9 are not octal and are pointed out with the value they appear in, and values above 377 are flagged because they don't fit in a byte. If each number is a Unicode code point rather than a byte, switch Values are to Code points. Swap re-encodes the result so you can confirm it. Everything runs locally.",
      howTo: {
        name: "How to Convert Octal to Text",
        description: "Decode octal in two steps.",
        steps: [
          { name: "Paste the octal", text: "Paste octal numbers or backslash escapes into the Octal pane, or click Sample." },
          { name: "Copy the text", text: "Pick UTF-8 bytes or Code points if needed, then copy or download the result." },
        ],
      },
      faqs: [
        { question: "What does \\110\\151 mean?", answer: "They are octal escapes for the bytes 72 and 105, which spell Hi." },
        { question: "Why is 8 or 9 rejected?", answer: "Octal uses only the digits 0–7. A value containing 8 or 9 is probably decimal; use [ASCII to Text](/ascii-to-text) for that." },
        { question: "Why do some file names show as \\303\\251?", answer: "Tools such as git and ls quote non-ASCII bytes as octal. \\303\\251 is the UTF-8 encoding of é; paste it here to read the real name." },
        { question: "Can I decode octal without spaces?", answer: "Yes, if every byte is written with three digits (for example 110151). The tool splits the run into groups of three." },
      ],
    },
  },
];
