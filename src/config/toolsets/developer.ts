import type { ToolDefinition } from "@/types";

/** Tool definitions (SEO copy included) for this category. See src/features/tools/kit/README.md. */
export const developerTools: ToolDefinition[] = [
  {
    id: "json-formatter",
    name: "JSON Formatter",
    description: "Beautify, minify and validate JSON with exact error locations, without changing a single value.",
    category: "Developer",
    href: "/json-formatter",
    icon: "Braces",
    status: "implemented",
    seoTitle: "JSON Formatter That Never Rounds Your Numbers",
    seoDescription:
      "JSON formatter that beautifies or minifies and shows the exact line of any error. 64-bit IDs, 1.50 and key order stay as written. No upload.",
    keywords: ["json formatter", "json beautifier", "json validator", "format json online", "json pretty print", "minify json", "json lint", "json formatter big numbers"],
    seoH1: "JSON Formatter & Beautifier",
    seoH2s: ["How to Format JSON", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A JSON formatter turns compact or messy JSON into indented, readable text, and a validator tells you exactly why invalid JSON fails to parse. Paste an API response, a webhook payload or a package.json, then pick 2 spaces, 4 spaces, Tabs or Minify. If something is broken, you get the line, the column and the reason, usually a trailing comma, a single quote or a comment, none of which strict JSON allows. Unlike formatters built on JSON.parse, this one re-indents your text instead of rebuilding it with JavaScript, so nothing changes: 64-bit IDs such as 12345678901234567890 are not rounded, 1.50 stays 1.50, escapes like \\u00e9 stay as written, keys keep their order, and a repeated key is kept and flagged instead of silently dropped. Turn on Sort keys A–Z to make two responses easy to compare. Everything happens in this browser tab: open DevTools and the Network tab shows nothing is sent. With your own AI key, the optional AI button can repair broken JSON or explain a payload.",
    features: [
      "2 spaces, 4 spaces, tabs or minified output",
      "Errors with line, column and reason",
      "Lossless: big numbers, number formatting, escapes and key order are kept exactly",
      "Repeated keys are kept and reported, not silently dropped",
      "Optional Sort keys A–Z at every level",
      "Runs in your browser; nothing is uploaded",
    ],
    presetsHeading: "Other JSON tools",
    howTo: {
      name: "How to Format and Validate JSON",
      description: "Beautify or minify JSON in three steps.",
      steps: [
        { name: "Paste or open JSON", text: "Paste JSON into the left pane, drop a .json file onto it, or click Sample to try it." },
        { name: "Choose the style", text: "Pick 2 spaces, 4 spaces, Tabs or Minify, and tick Sort keys A–Z if you want alphabetical keys." },
        { name: "Copy or download", text: "Fix any error shown with its line and column, then copy the formatted JSON or download it as a file." },
      ],
    },
    faqs: [
      { question: "How do I find the error in invalid JSON?", answer: "The formatter shows the line and column of the first error and what it is, for example an unexpected token or a missing comma. Common causes are trailing commas, single quotes instead of double quotes, and comments, which strict JSON ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)) does not allow. To check JSON without reformatting it, use the [JSON Validator](/json-validator)." },
      { question: "Will formatting change my data?", answer: "No. Formatters that run JSON.parse and JSON.stringify can change it: integers above 9,007,199,254,740,991 ([Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)) lose precision, so 12345678901234567890 comes back as 12345678901234567000; 1.50 becomes 1.5 and 1e3 becomes 1000; only the last of two repeated keys survives; and integer-like keys such as \"2\" and \"1\" move to the front. This tool re-indents your original text, so every number, string and key stays exactly as written. If it finds numbers too large for JavaScript or repeated keys, it warns you, because other software may still change them." },
      { question: "Does it accept comments, JSON5 or JSON Lines?", answer: "No. It checks strict JSON as defined by [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259), so comments, single-quoted strings, trailing commas, unquoted keys and several top-level values in one input (JSON Lines or NDJSON) are reported as errors with their position. Remove them by hand, or let the optional AI repair suggest a fix you can review." },
      { question: "What is the difference between beautify and minify?", answer: "Beautify adds indentation and line breaks so people can read the structure. Minify removes all optional whitespace so the payload is as small as possible; [JSON Minifier](/json-minifier) opens this tool in that mode. Neither changes any value." },
      { question: "Does sorting keys change my data?", answer: "No values change and arrays keep their order. Sort keys A–Z only changes the order keys are written in, at every level. Repeated keys stay next to each other in their original order." },
      { question: "Is it safe to paste API keys or customer data?", answer: "Parsing and formatting happen entirely in your browser; nothing you paste is sent to a server, stored or logged, which you can confirm in your browser's Network tab. The only exception is an AI action you choose yourself, which sends the JSON to your own AI provider." },
      { question: "Can it handle large JSON files?", answer: "There is no fixed limit. Files of a few megabytes format quickly; very large files depend on your device's memory, because the whole text is held in the browser tab. To browse a big file as a collapsible tree, use [JSON Viewer](/json-viewer)." },
      { question: "Is there a free, open-source tool for JSON, CSV and PDF in one place?", answer: "Yes. KissThePDF is free, open source under the MIT License and runs in your browser, so files are not uploaded. Besides this JSON Formatter it has a [JSON Validator](/json-validator), [JSON Viewer](/json-viewer), [JSON to CSV](/json-to-csv), [CSV Viewer & Editor](/csv-viewer) and PDF tools such as [Merge PDF](/merge-pdf) and [Compress PDF](/compress-pdf). The code is on [GitHub](https://github.com/positiveabhii/kiss-the-pdf)." },
    ],
    relatedTools: ["json-validator", "json-viewer", "json-diff", "json-to-csv", "json-sort-keys", "json-to-typescript"],
  },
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
      "Base64 encode or decode text and files, UTF-8 safe, with URL-safe alphabet, MIME line breaks and data URLs. Nothing leaves your browser.",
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
      { question: "How do I decode a Base64 string?", answer: "Choose Decode and paste the Base64 string: the original text appears at once. URL-safe Base64 (with - and _), missing = padding and line breaks are all accepted, and an invalid character is reported with its position. If the data is a file such as an image or PDF, switch Output to File and download it; the tool detects common file types from the first bytes." },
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
      "Convert PNG, JPG, SVG, GIF or WebP to a Base64 data URI with ready CSS, HTML and Markdown code, or decode it back. Free and private.",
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
    relatedTools: ["base64-encoder", "url-encoder", "gradient-generator", "svg-optimizer", "html-entity-encoder"],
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
      "URL encode or decode with encodeURIComponent, encodeURI or form (+) rules. Fixes double encoding and splits query strings. Free.",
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
      { question: "What is URL encoding?", answer: "URL encoding, also called percent-encoding, replaces characters that are unsafe or reserved in a URL with % followed by two hex digits for each UTF-8 byte. A space becomes %20 (or + in form data), & becomes %26 and é becomes %C3%A9, so a value can't break the structure of the link. Choose Component for a single query value and Full URL for a whole link." },
      { question: "What is the difference between encodeURI and encodeURIComponent?", answer: "encodeURI is for a complete URL and leaves reserved characters like : / ? # & = alone. encodeURIComponent is for one piece of a URL, such as a query value, and escapes those characters too, so an & inside a value can't split it into two parameters." },
      { question: "Should a space be %20 or +?", answer: "Both are common. %20 is correct anywhere in a URL. + means a space only in the query string of HTML form submissions (application/x-www-form-urlencoded). Use Form mode when you need +." },
      { question: "Why do I see %2520 in my URL?", answer: "The text was encoded twice: % became %25, so %20 turned into %2520. Decode with Decode repeatedly turned on to remove every layer, then encode once." },
      { question: "Which characters never need encoding?", answer: "RFC 3986 unreserved characters: A–Z, a–z, 0–9, hyphen, period, underscore and tilde. Everything else is either reserved for URL syntax or must be percent-encoded as UTF-8 bytes." },
      { question: "What does 'malformed escape' mean?", answer: "A % sign must be followed by two hex digits. A bare % (as in 50%) or %G1 can't be decoded; a literal percent sign is written %25." },
    ],
    relatedTools: ["base64-encoder", "html-entity-encoder", "slug-generator", "json-formatter", "url-parser"],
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
      "Encode text to HTML entities or decode &amp; and &#233; back to characters. Named, decimal or hex, all HTML5 names. Free, private.",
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
      "Convert text to hex bytes or hex back to text, as UTF-8 or code points, with any separator, 0x prefix and uppercase. Runs in-browser.",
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
      "Convert text to binary 0s and 1s or binary back to text, using UTF-8 bytes or code points, 8-bit padding and custom separators.",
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
      "Convert text to decimal ASCII codes like 72 101 108, or codes back to text. Unicode code points or UTF-8 bytes. Free, runs locally.",
    keywords: ["text to ascii", "ascii code converter", "string to ascii", "ascii to text", "character to ascii code", "convert text to ascii numbers", "ascii decimal", "char code"],
    seoH1: "Text to ASCII Code Converter",
    seoH2s: ["How to Convert Text to ASCII Codes", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Get the decimal code of every character in a string, the same number JavaScript's charCodeAt, Python's ord() or C's (int) cast gives you. H is 72, e is 101, a space is 32. Beyond plain ASCII the tool keeps working: by default it shows Unicode code points, so é is 233, ₹ is 8377 and an emoji is a single number like 128512 rather than two surrogate halves. Switch Values are to UTF-8 bytes to see the decimal bytes a file or network packet actually contains, where é becomes 195 169. Separate codes with spaces, commas or new lines, which makes the output easy to paste into an array literal, and in UTF-8 bytes mode turn on padding for fixed-width three-digit codes. The reverse direction reads decimal codes separated by almost anything, including HTML-style &#72; references, and tells you which value is out of range. It is useful for programming exercises, debugging odd characters and puzzles, and it runs in your browser.",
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
      "Convert text to octal numbers or octal back to text, using UTF-8 bytes or code points, 3-digit padding and 0o prefix. Free, private.",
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
  {
    id: "unicode-escape-converter",
    name: "Unicode Escape Converter",
    description: "Escape text to \\uXXXX, \\u{…}, \\U, &#x…; or CSS escapes, and unescape any mix back to text.",
    category: "Developer",
    href: "/unicode-escape-converter",
    icon: "SquareCode",
    status: "implemented",
    seoTitle: "Unicode Escape & Unescape Converter Online",
    seoDescription:
      "Convert text to Unicode escape sequences for JavaScript, Python, JSON, HTML or CSS, or decode \\u escapes back to text. Free.",
    keywords: [
      "unicode escape",
      "unicode unescape",
      "unicode escape converter",
      "convert text to \\u escape",
      "decode \\u0000 escape sequences",
      "javascript unicode escape",
      "python unicode escape",
      "json unicode escape",
      "unicode to html entities",
    ],
    seoH1: "Unicode Escape Converter",
    seoH2s: ["How to Escape and Unescape Unicode", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Source files, JSON payloads and log lines often need non-ASCII characters written as escape sequences, and the syntax differs by language. This converter writes them in the exact form each one expects: JavaScript and Java \\uXXXX with surrogate pairs for emoji, ES6, Rust and Swift \\u{1F600}, Python and C/C++ \\u and \\U0001F600, JSON strings with \\n and \\\" short forms, HTML hex or decimal character references, and CSS \\1F600 with the terminating space added only when it is needed. Choose Non-ASCII only to keep plain English readable, or Every character for fully escaped output, with lowercase or uppercase hex. Unescape works the other way and accepts a mixture of styles in one paste, joins surrogate pairs, tells you which kinds of escape it found and warns about unpaired surrogates that would corrupt text. Literal backslashes are escaped too, so the result always round-trips. Conversion happens locally in your browser, so strings from private code never leave your machine.",
    howTo: {
      name: "How to Convert Unicode Escapes",
      description: "Escape or unescape Unicode text in three steps.",
      steps: [
        { name: "Pick a direction", text: "Choose Escape to turn text into escape sequences, or Unescape to turn escapes back into text." },
        { name: "Choose the style", text: "For Escape, pick the Style for your language and whether to escape Non-ASCII only or Every character." },
        { name: "Paste and copy", text: "Paste your text into the left pane. The result appears on the right; copy it, download it, or click Use as input to reverse it." },
      ],
    },
    faqs: [
      {
        question: "Why is an emoji written as two \\u escapes in JavaScript?",
        answer:
          "JavaScript strings are UTF-16. Characters above U+FFFF, such as most emoji, are stored as a surrogate pair, so 😀 (U+1F600) becomes \\ud83d\\ude00. ES6 also accepts the shorter \\u{1f600}, which this tool writes when you choose the ES6 style.",
      },
      {
        question: "What is the difference between \\u and \\U in Python?",
        answer:
          "In Python string literals, \\u takes exactly four hex digits and covers U+0000 to U+FFFF, while \\U takes exactly eight and covers every code point, for example \\U0001F600. C and C++ universal character names use the same two forms.",
      },
      {
        question: "How do I decode \\u00e9 back to é?",
        answer:
          "Switch to Unescape and paste the text. Every \\uXXXX, \\u{…}, \\UXXXXXXXX, \\xHH, &#x…; and &#…; sequence is decoded, even when several styles are mixed together.",
      },
      {
        question: "When does a CSS escape need a trailing space?",
        answer:
          "A CSS escape is a backslash followed by up to six hex digits. If the next character is itself a hex digit or a space, it would be read as part of the escape, so a single space ends it: \\e9 a. The converter adds that space only where it is required.",
      },
      {
        question: "Does escaping change the text?",
        answer:
          "No. Escapes are just another way of writing the same characters inside source code or markup. Once a compiler, parser or browser reads them, the string is identical to the original.",
      },
    ],
    relatedTools: ["code-point-converter", "html-entity-encoder", "unicode-character-inspector", "url-encoder", "json-formatter"],
  },
  {
    id: "code-point-converter",
    name: "Unicode Code Point Converter",
    description: "Convert text to U+ code points, hex or decimal, see UTF-8 and UTF-16 per character, and convert back.",
    category: "Developer",
    href: "/code-point-converter",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Unicode Code Point Converter (U+ to Text)",
    seoDescription:
      "Convert text to Unicode code points in U+, hex or decimal, with UTF-8 and UTF-16 bytes per character, or code points back to text.",
    keywords: [
      "unicode code point converter",
      "text to unicode code points",
      "u+ to text",
      "unicode to text",
      "code point to character",
      "find unicode code point of character",
      "unicode hex to text",
      "utf-16 code units",
    ],
    seoH1: "Unicode Code Point Converter",
    seoH2s: ["How to Convert Code Points", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Every character has a code point, the number Unicode assigns to it, written as U+ followed by at least four hex digits. Paste any text to get its code points as U+1F600, 0x1F600 or plain decimal, separated by spaces, commas or new lines, together with a table that shows each character beside its UTF-8 bytes and UTF-16 code units. That table is where encoding bugs become obvious: you can see that é is two bytes in UTF-8, that an emoji is a surrogate pair in UTF-16, or that a skin-tone emoji is really two code points. Switch to Code points → text to go the other way. The parser understands U+ notation, 0x prefixes, \\u{…}, HTML references and bare numbers in decimal or hex, and stops with a clear message when a value is beyond U+10FFFF or is a lone surrogate rather than a character. Everything is calculated in your browser.",
    howTo: {
      name: "How to Convert Text and Unicode Code Points",
      description: "Look up code points or rebuild text in three steps.",
      steps: [
        { name: "Choose a direction", text: "Pick Text → code points to look up characters, or Code points → text to rebuild a string." },
        { name: "Set the format", text: "Choose the Format (U+1F600, 0x1F600 or 128512) and Separator, or say whether Bare numbers are decimal or hex." },
        { name: "Read and copy", text: "Paste your input. Copy the list, or read the UTF-8 and UTF-16 columns in the table under it." },
      ],
    },
    faqs: [
      {
        question: "What does U+ mean in Unicode?",
        answer:
          "U+ marks a Unicode code point written in hexadecimal, padded to at least four digits. U+0041 is the letter A (decimal 65) and U+1F600 is 😀 (decimal 128512).",
      },
      {
        question: "What is the largest Unicode code point?",
        answer:
          "U+10FFFF. Unicode has 1,114,112 code points from U+0000 to U+10FFFF. The range U+D800 to U+DFFF is reserved for UTF-16 surrogates and never encodes a character on its own.",
      },
      {
        question: "Why does one emoji show several code points?",
        answer:
          "Many emoji are sequences. A thumbs-up with a skin tone is U+1F44D followed by a modifier such as U+1F3FD, and family or flag emoji join several code points. They display as one symbol but are stored as several. The [Unicode Character Inspector](/unicode-character-inspector) groups them into visible characters.",
      },
      {
        question: "How is a code point different from UTF-8 bytes?",
        answer:
          "The code point is the character's number. UTF-8 is one way to store that number in bytes, using 1 to 4 bytes per character: € is U+20AC, stored as E2 82 AC in UTF-8 and as 20AC in UTF-16.",
      },
      {
        question: "Can I paste decimal numbers instead of hex?",
        answer:
          "Yes. Numbers with U+, 0x or \\u prefixes are always hex. For numbers without a prefix, set Bare numbers are to Decimal or Hex.",
      },
    ],
    relatedTools: ["unicode-escape-converter", "unicode-character-inspector", "text-to-hex", "number-base-converter"],
  },
  {
    id: "base32-encoder",
    name: "Base32 Encoder",
    description: "Encode and decode Base32 (RFC 4648), Base32hex and Crockford Base32, for text or raw bytes.",
    category: "Developer",
    href: "/base32-encoder",
    icon: "Binary",
    status: "implemented",
    seoTitle: "Base32 Encode & Decode Online (RFC 4648)",
    seoDescription:
      "Base32 encode and decode with RFC 4648, Base32hex and Crockford alphabets, UTF-8 text or hex bytes, padding on or off. Private.",
    keywords: [
      "base32 encode",
      "base32 encoder",
      "base32 decode",
      "base32 online",
      "rfc 4648 base32",
      "base32hex",
      "crockford base32",
      "text to base32",
    ],
    seoH1: "Base32 Encoder and Decoder",
    seoH2s: ["How to Encode Base32", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Base32 writes binary data using only 32 characters, the capital letters A to Z and the digits 2 to 7, so the result survives case-insensitive systems, spoken spelling and file names. It is what authenticator apps use for TOTP secrets, and what DNS-based systems and some IDs use. This encoder follows RFC 4648 exactly and also supports the Base32hex alphabet (0–9 then A–V, which keeps sort order) and Crockford Base32, which drops I, L, O and U to avoid confusion. Encode UTF-8 text, including accents and emoji, or switch Input is to Hex bytes to encode raw binary such as a key. Padding with = can be turned off for systems that omit it. Decoding ignores spaces, line breaks and letter case, accepts missing padding, and points to the exact character and position when something is wrong. If decoded bytes are not valid text, they are shown as hex instead of garbled characters. Nothing is uploaded.",
    howTo: {
      name: "How to Encode and Decode Base32",
      description: "Convert to or from Base32 in three steps.",
      steps: [
        { name: "Choose Mode and Alphabet", text: "Pick Encode or Decode, then RFC 4648, Base32hex or Crockford." },
        { name: "Set the input type", text: "Choose UTF-8 text or Hex bytes, and turn Pad with = on or off for encoding." },
        { name: "Paste and copy", text: "Paste your data into the left pane and copy or download the result. Use as input swaps it back." },
      ],
    },
    faqs: [
      {
        question: "What characters does Base32 use?",
        answer:
          "Standard RFC 4648 Base32 uses A–Z and 2–7, plus = for padding. The digits 0 and 1 are left out so they cannot be confused with the letters O and I, and 8 and 9 are not needed to reach 32 symbols. Base32hex uses 0–9 and A–V instead.",
      },
      {
        question: "How much bigger is Base32 than the original?",
        answer:
          "Every 5 bytes become 8 characters, so Base32 output is 60% larger than the input, before padding. [Base64](/base64-encoder) is more compact at 33% larger, but it is case-sensitive.",
      },
      {
        question: "Why does Base32 end with = signs?",
        answer:
          "Base32 works in blocks of 8 characters. When the data does not fill the last block, it is padded with = so the length is a multiple of 8. Many systems, including TOTP secrets, leave the padding out, and this decoder accepts either.",
      },
      {
        question: "Is Base32 encryption?",
        answer:
          "No. Base32 is an encoding, not encryption. Anyone can decode it without a key, so it should never be used to hide passwords or secrets.",
      },
      {
        question: "What is Crockford Base32?",
        answer:
          "A variant designed by Douglas Crockford for identifiers people read and type. It uses 0–9 and A–Z without I, L, O and U, ignores hyphens, and treats I and L as 1 and O as 0 when decoding.",
      },
    ],
    relatedTools: ["base64-encoder", "text-to-hex", "hash-generator", "number-base-converter"],
  },
  {
    id: "rot13",
    name: "ROT13 Encoder",
    description: "ROT13, Caesar cipher with any shift, ROT5, ROT18 and ROT47, with a brute-force view of all shifts.",
    category: "Developer",
    href: "/rot13",
    icon: "RotateCw",
    status: "implemented",
    seoTitle: "ROT13 Encoder & Decoder Online (Free)",
    seoDescription:
      "Encode and decode ROT13, plus Caesar shifts 1–25, ROT5, ROT18 and ROT47, with a brute-force view of every shift. Free, in-browser.",
    keywords: ["rot13", "rot13 decoder", "rot13 encoder", "rot13 online", "rot47 decoder", "rot18", "rot5", "rot13 translator"],
    seoH1: "ROT13 Encoder and Decoder",
    seoH2s: ["How to Use ROT13", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "ROT13 replaces each letter with the one 13 places later in the alphabet, so A becomes N and N becomes A again. Because the alphabet has 26 letters, the same operation both encodes and decodes, which is why forums, puzzle sites and newsgroups have used it for decades to hide spoilers and answers in plain sight. Type or paste text and the rotated version appears as you type, with capital letters, punctuation, numbers and non-Latin characters handled correctly. The tool also covers the rest of the family: ROT5 for digits, ROT18 for letters and digits together, and ROT47, which rotates every printable ASCII symbol so the output looks like random characters. Choose Caesar for any shift from 1 to 25, with an encode or decode direction and an option to shift digits, or tick Try all 25 shifts to see every possibility with the most English-looking one highlighted. All of it runs in your browser.",
    howTo: {
      name: "How to Encode or Decode ROT13",
      description: "Apply ROT13 or another rotation in three steps.",
      steps: [
        { name: "Paste your text", text: "Type or paste text into the left pane, or click Sample to try it." },
        { name: "Choose the cipher", text: "Keep ROT13, or pick Caesar, ROT18, ROT47 or ROT5. For Caesar, set the Shift and Direction." },
        { name: "Copy the result", text: "Copy or download the output. For ROT13, ROT18 and ROT47, running it again restores the original." },
      ],
    },
    faqs: [
      {
        question: "How do I decode ROT13?",
        answer:
          "Apply ROT13 again. Shifting by 13 twice moves each letter 26 places, back to where it started, so the encoder and decoder are the same operation.",
      },
      {
        question: "Is ROT13 secure?",
        answer:
          "No. ROT13 has no key and anyone can reverse it instantly. It is meant to hide spoilers or puzzle answers from a casual glance, not to protect information. Use real encryption, such as [Encrypt Text](/encrypt-text), for secrets.",
      },
      {
        question: "What is the difference between ROT13 and ROT47?",
        answer:
          "ROT13 only rotates the 26 letters. ROT47 rotates all 94 printable ASCII characters from ! to ~ by 47 places, so digits and punctuation change too. Both are their own inverse.",
      },
      {
        question: "What is ROT13 for numbers?",
        answer:
          "Digits are not affected by ROT13. ROT5 rotates them by 5 (0 becomes 5, 7 becomes 2), and ROT18 combines ROT13 for letters with ROT5 for digits.",
      },
      {
        question: "Is ROT13 the same as a Caesar cipher?",
        answer:
          "ROT13 is a Caesar cipher with a shift of 13. Other shifts need a separate decode step, which is why the [Caesar Cipher](/caesar-cipher) mode has an Encode and Decode direction.",
      },
    ],
    relatedTools: ["base32-encoder", "morse-code-translator", "base64-encoder", "encrypt-text"],
  },
  {
    id: "morse-code-translator",
    name: "Morse Code Translator",
    description: "Translate text to Morse code and back, play it as sound with adjustable speed, and download a WAV.",
    category: "Developer",
    href: "/morse-code-translator",
    icon: "Radio",
    status: "implemented",
    seoTitle: "Morse Code Translator with Audio (Free)",
    seoDescription:
      "Translate text to Morse code and back, play it at 5–40 WPM with Farnsworth spacing, and download the audio as WAV. Works offline.",
    keywords: [
      "morse code translator",
      "morse code",
      "text to morse code",
      "morse code to english",
      "morse code audio",
      "morse code generator",
      "morse code sound",
      "sos in morse code",
    ],
    seoH1: "Morse Code Translator",
    seoH2s: ["How to Translate Morse Code", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type a message and see it in International Morse code as you type, or paste dots and dashes and read the English text. Direction is detected automatically, and you can fix it to Text → Morse or Morse → Text. The translator follows the ITU standard for letters, digits and punctuation, folds accented letters to their base letter, accepts prosigns such as <SK> and <AR>, and tells you exactly which characters or codes it could not translate instead of silently dropping them. Separate words with a slash, a bar or new lines, and write symbols as . - or the typographic · −. Press Play to hear it through your speakers, with a signal lamp that flashes in time. Speed runs from 5 to 40 words per minute using the standard PARIS timing, and Farnsworth spacing keeps characters at full speed while stretching the gaps, which is how most learners practise. Tone pitch is adjustable, and the audio can be downloaded as a WAV file. Everything is generated in your browser.",
    howTo: {
      name: "How to Translate and Play Morse Code",
      description: "Convert and listen to Morse code in four steps.",
      steps: [
        { name: "Type or paste", text: "Type text or paste Morse code into the left pane. Auto direction picks encoding or decoding for you." },
        { name: "Adjust the format", text: "Choose Symbols, the Word gap separator, and whether to Show prosigns when decoding." },
        { name: "Listen", text: "Press Play to hear the code and watch the lamp. Change Speed (WPM), or open Sound settings for Tone (Hz) and Farnsworth spacing." },
        { name: "Copy or download", text: "Copy the translation, or click WAV to save the audio." },
      ],
    },
    faqs: [
      {
        question: "What is SOS in Morse code?",
        answer:
          "SOS is ... --- ... (three dots, three dashes, three dots). In practice it is sent as one continuous signal without letter gaps, a prosign written <SOS>, which this tool also decodes.",
      },
      {
        question: "How is Morse code speed measured?",
        answer:
          "In words per minute using the standard word PARIS, which is exactly 50 dot units long including the gap after it. At W words per minute one dot lasts 1.2 / W seconds, so at 20 WPM a dot is 60 ms and a dash 180 ms.",
      },
      {
        question: "What is Farnsworth timing?",
        answer:
          "A way to learn Morse by sound. Characters are sent at a fast speed so you learn their rhythm, while the gaps between characters and words are stretched to give a slower overall speed. The ARRL formula is used to calculate the gaps.",
      },
      {
        question: "How do I separate letters and words?",
        answer:
          "Put a space between letters and a slash (/), a bar (|) or a new line between words. Three or more spaces also count as a word gap when decoding.",
      },
      {
        question: "Can Morse code show lowercase letters?",
        answer:
          "No. Morse code has no letter case, so decoded text is always in capitals. Characters with no Morse code, such as # or emoji, are listed in a warning.",
      },
    ],
    relatedTools: ["rot13", "text-to-binary", "case-converter", "base64-encoder"],
  },
  {
    id: "unicode-character-inspector",
    name: "Unicode Character Inspector",
    description: "See every character's code point, name, category, script and UTF-8/UTF-16 bytes.",
    category: "Developer",
    href: "/unicode-character-inspector",
    icon: "ScanSearch",
    status: "implemented",
    seoTitle: "Unicode Character Inspector & Identifier",
    seoDescription:
      "Identify any character's code point, Unicode name, category, script and UTF-8/UTF-16 bytes, and spot invisible look-alikes.",
    keywords: ["unicode character inspector", "identify unicode character", "what character is this", "unicode lookup", "code point lookup", "utf-8 bytes of character", "find invisible characters", "homoglyph detector"],
    seoH1: "Unicode Character Inspector",
    seoH2s: ["How to Inspect Unicode Characters", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste any text and see exactly what it is made of. The inspector splits it into grapheme clusters, the symbols a reader actually sees, and then into the code points inside each one, so an accented letter typed as e plus a combining accent, a family emoji built from three people and two joiners, or a flag made of two regional indicators are all laid out piece by piece. Every code point shows its U+ number, general category, script, UTF-8 bytes, UTF-16 units and ready-to-paste JavaScript and HTML escapes. Names come from a built-in table covering ASCII, Latin-1, Greek, Cyrillic, spaces and format characters, plus the rule-based names for Hangul syllables and CJK ideographs; anything outside that is labelled honestly instead of guessed. Invisible characters, bidirectional controls and Cyrillic or Greek letters hiding in Latin words are highlighted, which makes phishing links and copy-paste bugs easy to spot. The totals compare graphemes, code points, JavaScript length and UTF-8 bytes. Nothing leaves your browser.",
    howTo: {
      name: "How to Inspect Unicode Characters",
      description: "Identify every character in a piece of text.",
      steps: [
        { name: "Paste text", text: "Paste text, an emoji or a link into the Text box, or click Sample to see a mix of tricky characters." },
        { name: "Read the table", text: "Each row shows a code point with its name, category, script, UTF-8 and UTF-16 bytes and escapes. Grouped rows are one visible symbol." },
        { name: "Check the warnings", text: "Rows highlighted in red are invisible, control or look-alike characters. Tick Flagged only to see just those." },
        { name: "Copy or export", text: "Copy any single character with its copy button, or click CSV to download the full breakdown." },
      ],
    },
    faqs: [
      { question: "Why does an emoji count as more than one character?", answer: "Many emoji are sequences. A family emoji is three person emoji joined by two zero width joiners (five code points), and a flag is two regional indicator letters. A reader sees one grapheme, but JavaScript's .length counts UTF-16 units, so the same emoji can have a length of 8 or more." },
      { question: "What is the difference between a code point, a grapheme and a byte?", answer: "A code point is one Unicode number such as U+00E9. A grapheme is what a person sees as one character and can contain several code points. Bytes are how the code points are stored: UTF-8 uses 1 to 4 bytes per code point, UTF-16 uses one or two 16-bit units." },
      { question: "How can I tell if a link uses look-alike letters?", answer: "Paste the link. Cyrillic or Greek letters that look like Latin ones, such as the Cyrillic a in a fake paypal address, are flagged with the Latin letter they imitate, and words that mix alphabets are listed in a warning." },
      { question: "Why do some characters have no name?", answer: "The full Unicode name list is a large database. To keep the page fast and offline, names are built in for ASCII, Latin-1, Greek, Cyrillic, spaces, format characters and the ranges whose names follow a rule (Hangul, CJK, tags, variation selectors). Category, script and bytes are shown for every character." },
      { question: "Is my text sent anywhere?", answer: "No. All analysis uses your browser's built-in Unicode support. Nothing is uploaded or stored." },
    ],
    relatedTools: ["whitespace-visualizer", "unicode-escape-converter", "code-point-converter", "text-to-hex", "case-converter"],
  },
  {
    id: "whitespace-visualizer",
    name: "Whitespace Visualizer & Cleaner",
    description: "Reveal tabs, NBSP, zero-width characters and mixed line endings, then clean them.",
    category: "Developer",
    href: "/whitespace-visualizer",
    icon: "Pilcrow",
    status: "implemented",
    seoTitle: "Show Hidden Characters & Whitespace Online",
    seoDescription:
      "Show hidden characters: tabs, NBSP, zero-width spaces, BOM and mixed CRLF/LF line endings, then clean them in one click. Free.",
    keywords: ["show hidden characters", "whitespace visualizer", "remove zero width space", "find invisible characters", "remove non breaking space", "crlf to lf converter", "show tabs and spaces", "remove trailing whitespace"],
    seoH1: "Whitespace Visualizer and Hidden Character Remover",
    seoH2s: ["How to Find and Remove Hidden Whitespace", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "When a string comparison fails for no visible reason, a YAML file refuses to parse or a password copied from an email does not work, the culprit is usually a character you cannot see. Paste the text here and the Revealed view marks every one of them: dots for spaces, arrows for tabs, labelled badges for no-break and narrow no-break spaces, thin and other Unicode spaces, zero width spaces and joiners, byte order marks, soft hyphens and the bidirectional controls used in Trojan Source attacks. Each line ending is shown as LF, CRLF or CR, and the tool warns when a file mixes them or when lines carry trailing spaces or mixed tab and space indentation. Choose what to fix, such as removing invisible characters, turning NBSP into normal spaces, trimming line ends, converting tabs with a 2, 4 or 8 column width or normalising line endings, then check the Cleaned view and copy or download the result. Emoji joiners are kept so emoji stay intact, and everything runs locally.",
    howTo: {
      name: "How to Find and Remove Hidden Whitespace",
      description: "Reveal invisible characters and clean them up.",
      steps: [
        { name: "Paste or open text", text: "Paste text into the Text box, open a file, or click Sample to see common problems." },
        { name: "Review what was found", text: "The Revealed view marks each hidden character, and the summary under it counts them by type with any line-ending warnings." },
        { name: "Choose the fixes", text: "Tick options such as Remove zero-width & BOM, NBSP → space and Trim line ends, and pick Line endings and Tabs." },
        { name: "Copy the cleaned text", text: "Switch to Cleaned to check the result, then use Copy cleaned or download it." },
      ],
    },
    faqs: [
      { question: "What is a zero width space and why is it a problem?", answer: "U+200B is a character with no width that marks a possible line break. It is invisible, so text that contains it looks identical to text that does not, yet string comparisons, searches, URLs and code identifiers break. It often arrives through copy-paste from web pages, chat apps and PDFs." },
      { question: "How do I convert CRLF to LF?", answer: "Paste the text, set Line endings to LF (Unix, macOS) and copy the cleaned output. CRLF is the Windows convention (carriage return plus line feed), LF is used by Linux, macOS and most Git repositories." },
      { question: "What is a non-breaking space?", answer: "U+00A0 looks like a normal space but stops a line break between two words. Word processors and web pages insert it, and code or spreadsheets then fail to match it against a normal space. The NBSP → space option replaces it and other Unicode spaces with U+0020." },
      { question: "What are bidirectional control characters?", answer: "Characters such as U+202E (right-to-left override) change the display order of text. In source code they can make code look different from how it runs, an attack known as Trojan Source. Remove them unless your text really needs right-to-left formatting." },
      { question: "Will removing zero width joiners break emoji?", answer: "No. Joiners between two emoji, as in family or profession emoji, are kept. Only stray joiners in ordinary text are removed." },
    ],
    relatedTools: ["unicode-character-inspector", "diff-checker", "case-converter", "json-formatter"],
  },
  {
    id: "case-converter",
    name: "Case Converter",
    description: "Convert text to camelCase, snake_case, kebab-case, Title Case and 10 more at once.",
    category: "Developer",
    href: "/case-converter",
    icon: "CaseSensitive",
    status: "implemented",
    seoTitle: "Case Converter: camelCase, snake_case & More",
    seoDescription:
      "Convert text to camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case and Sentence case at once. Free.",
    keywords: ["case converter", "text case converter", "convert case online", "camelcase converter", "snake case converter", "title case converter", "change case of text", "uppercase to lowercase"],
    seoH1: "Case Converter",
    seoH2s: ["How to Convert Text Case", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type or paste text once and get it in fourteen cases side by side: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case, path/case, Train-Case, Title Case, Sentence case, lowercase, UPPERCASE, aLtErNaTiNg and iNVERSE. The word splitter understands every naming style, so XMLHttpRequest becomes xml_http_request, getHTTPResponseCode becomes get-http-response-code and a mix of underscores, hyphens and spaces is handled in one pass. Accented and non-Latin letters stay intact. Title Case follows editorial rules rather than capitalising everything: articles, short conjunctions and short prepositions stay lowercase unless they open or close the title or follow a colon, and acronyms, brand names like iPhone and URLs keep their casing. With Each line separately on, a pasted list of column names or variables converts line by line, ready for a schema, a migration or an enum. Click any case to see it in full, then copy or download it. Conversion happens in your browser as you type.",
    howTo: {
      name: "How to Convert Text Case",
      description: "Change text to any programming or writing case.",
      steps: [
        { name: "Enter text", text: "Type or paste text into the Text box, open a text file, or click Sample." },
        { name: "Pick a case", text: "Every case updates live in the All cases list. Click one to show its full result under the text." },
        { name: "Choose line handling", text: "Keep Each line separately on to convert a list line by line, or turn it off to join everything into one identifier." },
        { name: "Copy the result", text: "Copy a case from its row, or use Copy or Download on the full result." },
      ],
    },
    faqs: [
      { question: "How do I convert text to camelCase?", answer: "Paste the text and copy the camelCase result. Words are split on spaces, underscores, hyphens and capital letters; the first word is lowercased and each later word starts with a capital, so user_first_name and User First Name both become userFirstName. camelCase is selected by default, and Each line separately converts a whole list of names at once." },
      { question: "What is the difference between camelCase and PascalCase?", answer: "Both join words without spaces and capitalise each word, but camelCase starts with a lowercase letter (userName) and PascalCase starts with a capital (UserName). JavaScript and Java use camelCase for variables and PascalCase for classes and React components." },
      { question: "When should I use snake_case or kebab-case?", answer: "snake_case is the convention for Python variables and functions, Ruby, and most SQL column names. kebab-case is used for URLs, CSS class names, HTML attributes and command-line flags, where underscores are awkward or invisible when underlined." },
      { question: "How does the tool split words in XMLHttpRequest?", answer: "It breaks between a lowercase letter or digit and a capital (userName → user, Name) and before the last capital of an acronym followed by lowercase letters (XMLHttp → XML, Http), plus at every space, underscore, hyphen and punctuation mark." },
      { question: "Which words stay lowercase in Title Case?", answer: "Articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions (as, at, by, in, of, off, on, per, to, up, via) stay lowercase unless they are the first or last word or follow a colon. Words of four letters or more are capitalised." },
      { question: "Does it work with accented and non-English letters?", answer: "Yes. Words are split using Unicode letter classes, so café, straße and Cyrillic or Greek words convert correctly, and uppercasing follows Unicode rules (straße becomes STRASSE)." },
    ],
    relatedTools: ["slug-generator", "whitespace-visualizer", "regex-tester", "json-formatter"],
  },
  {
    id: "slug-generator",
    name: "Slug Generator",
    description: "Turn titles into clean URL slugs with accent transliteration and length limits.",
    category: "Developer",
    href: "/slug-generator",
    icon: "Link2",
    status: "implemented",
    seoTitle: "URL Slug Generator: Title to Slug Online",
    seoDescription:
      "Turn titles into clean URL slugs: transliterate accents, drop stop words, set separator and max length, in bulk. Free, private.",
    keywords: ["slug generator", "url slug generator", "title to slug", "slugify online", "seo friendly url generator", "convert text to url slug", "permalink generator", "remove accents from url"],
    seoH1: "URL Slug Generator",
    seoH2s: ["How to Create a URL Slug", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A slug is the readable part of a URL that identifies a page, like how-to-write-great-urls. Paste one title or a whole list, one per line, and get slugs that are lowercase, free of punctuation and safe in any address bar. Accented letters are transliterated rather than dropped, so Crème Brûlée becomes creme-brulee, and letters without a simple accent such as ß, æ, ø, ł and þ map to ss, ae, o, l and th. Turn on German ä → ae for German-language sites, choose a hyphen, underscore or dot as the separator, and replace symbols with words using the Replace field, which turns & into and by default. Remove stop words to shorten long headlines, and set a maximum length that cuts at a word boundary instead of mid-word. Text in Hindi, Russian, Chinese or other scripts is either dropped with a clear warning or kept as Unicode, your choice. Slugs are generated in your browser as you type.",
    howTo: {
      name: "How to Create a URL Slug",
      description: "Turn titles into slugs in three steps.",
      steps: [
        { name: "Paste titles", text: "Paste a title, or several with One per line ticked, or click Sample." },
        { name: "Set the options", text: "Choose the Separator, a Max length, symbol replacements and whether to Remove stop words or Keep non-Latin letters." },
        { name: "Copy the slugs", text: "Copy the slugs from the right-hand pane or download them as a text file." },
      ],
    },
    faqs: [
      { question: "What makes a good URL slug?", answer: "Short, lowercase, words separated by hyphens, and describing the page. Leave out dates and filler words unless they matter, avoid special characters, and keep it stable once the page is published, because changing a slug breaks existing links." },
      { question: "Should I use hyphens or underscores in URLs?", answer: "Hyphens. Google treats a hyphen as a word separator but historically joined words around an underscore, and hyphens stay visible when a link is underlined. Underscores are common in file names and some APIs." },
      { question: "Should I remove stop words from slugs?", answer: "Often yes for long titles: the-best-way-to-learn-a-language becomes best-way-learn-language. Keep them when removing them changes the meaning or makes the slug unreadable. The tool never removes every word." },
      { question: "How are accents and special letters handled?", answer: "Accents are stripped using Unicode decomposition (é → e, ñ → n), and letters that do not decompose are mapped by hand: ß → ss, æ → ae, œ → oe, ø → o, ł → l, đ → d, þ → th. With German ä → ae on, umlauts follow German spelling (ü → ue)." },
      { question: "Can URLs contain Hindi, Chinese or Cyrillic letters?", answer: "Yes. Modern browsers display them and search engines index them, but they are percent-encoded when copied, which makes links long. Tick Keep non-Latin letters to keep them, or write a Latin transliteration yourself." },
    ],
    relatedTools: ["case-converter", "url-encoder", "whitespace-visualizer", "regex-tester"],
  },
  {
    id: "regex-tester",
    name: "Regex Tester",
    description: "Test JavaScript regular expressions live with highlighted matches, capture groups, replace preview and plain-English errors.",
    category: "Developer",
    href: "/regex-tester",
    icon: "Regex",
    status: "implemented",
    seoTitle: "Regex Tester: Test Regular Expressions Online",
    seoDescription:
      "Test regex online with live match highlighting, named groups, a match table, replace preview and clear error help. Runs in-browser.",
    keywords: ["regex tester", "regex test online", "regular expression tester", "javascript regex tester", "regex checker", "test regex", "regex match online", "regex101 alternative"],
    seoH1: "Regex Tester",
    seoH2s: ["How to Test a Regular Expression", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Write a regular expression and see what it matches while you type. Every match is highlighted in the test string in alternating colours, with each capture group underlined in its own colour, and the match table lists the position, the full match and every numbered and named group, ready to download as CSV. Toggle the flags g, i, m, s, u, v, y and d with one click, or paste a whole literal like /^\\d+$/gm and the pattern and flags are split for you. Switch to Replace to preview a substitution using $1, $<name>, $& and $$ before you put it in code. When a pattern is invalid you get a plain explanation of what is wrong, such as an unclosed group or a quantifier with nothing to repeat, next to the engine's own message. Matching runs in a background worker with a time limit, so a catastrophically backtracking pattern is stopped and explained instead of freezing the page. The tester uses your browser's JavaScript engine, so results match what JavaScript in this browser does, and nothing is uploaded. An optional AI button, on your own key, writes or explains a pattern.",
    howTo: {
      name: "How to Test a Regular Expression",
      description: "Check what a JavaScript regex matches in four steps.",
      steps: [
        { name: "Enter the pattern", text: "Type the pattern into the Regular expression box, or paste a full /pattern/flags literal. Click Sample to load an example." },
        { name: "Set the flags", text: "Click the flag buttons (global, ignore case, multiline, dotAll, unicode and others) to turn them on or off." },
        { name: "Add test text", text: "Paste text into Test string. Matches are highlighted and listed in the Matches table with their capture groups." },
        { name: "Preview a replacement", text: "Switch Mode to Replace, type the replacement using $1 or $<name>, and copy the result or download the matches as CSV." },
      ],
    },
    faqs: [
      { question: "How do I test a regular expression?", answer: "Type the pattern in the regex box, set flags such as g, i or m, and paste sample text below it: every match is highlighted as you type and listed in a table with its position and capture groups. Because the tester uses your browser's JavaScript engine, results match JavaScript code; other flavours such as PCRE or Python can differ on some syntax." },
      { question: "Which regex flavour does this tester use?", answer: "JavaScript (ECMAScript), using the regex engine built into your browser. Patterns behave as they will in browser code and in current Node.js versions; very new syntax such as the v flag may be missing from older engines. Most syntax is shared with PCRE, Python and Java, but some features differ: JavaScript has no possessive quantifiers, atomic groups or inline flags such as (?i)." },
      { question: "Why does my regex only find the first match?", answer: "Without the g (global) flag, JavaScript stops after the first match. Turn on g to find every match. The status line under the panels tells you when only the first match is shown." },
      { question: "How do named capture groups work in JavaScript?", answer: "Write (?<name>…) to name a group, for example (?<year>\\d{4}). In a replacement, use $<year> to insert it, and refer back to it inside the pattern with \\k<year>. The match table shows each group under its name." },
      { question: "What is catastrophic backtracking?", answer: "Patterns with nested quantifiers like (a+)+ or (.*)*$ can try an exponential number of ways to match before failing. On a long string that can take minutes. This tester runs matching in a worker and stops it after two seconds, then explains the likely cause so you can rewrite it, for example (a+)+ as a+." },
      { question: "What do the m and s flags change?", answer: "With m (multiline), ^ and $ match at the start and end of every line instead of the whole text. With s (dotAll), the dot also matches line breaks. They are independent, so you can use both." },
      { question: "Can AI write or explain a regex for me?", answer: "Yes, optionally. Click AI and describe what to match, for example Indian mobile numbers, and the suggested pattern is checked to compile before you apply it; or ask for a step-by-step explanation of the pattern in the box. It uses your own AI key and sends only your description, the pattern and up to 4,000 characters of the test text, directly to your provider. Without AI, nothing leaves your browser tab." },
      { question: "Is this regex tester free and open source?", answer: "Yes. It is free, needs no account, and the whole KissThePDF site is open source under the MIT License, with the code on [GitHub](https://github.com/positiveabhii/kiss-the-pdf). Patterns and test text stay in your browser. Related tools on the same site include the [Regex Library](/regex-library), [Regex Match Extractor](/regex-match-extractor), [JSON Formatter](/json-formatter) and [CSV Viewer & Editor](/csv-viewer)." },
    ],
    relatedTools: ["regex-library", "regex-match-extractor", "regex-escape", "diff-checker", "json-formatter"],
  },
  {
    id: "regex-library",
    name: "Regex Library",
    description: "Ready-made, tested regex patterns for emails, URLs, IPs, dates, phone numbers, Indian PAN, GSTIN, PIN and more, with code for five languages.",
    category: "Developer",
    href: "/regex-library",
    icon: "BookMarked",
    status: "implemented",
    seoTitle: "Regex Library: Common Patterns, Tested",
    seoDescription:
      "Copy tested regex patterns for email, URL, IPv4/IPv6, dates, UUID, PAN, GSTIN, IFSC and PIN codes, with a built-in tester.",
    keywords: ["regex library", "common regex patterns", "regex for email", "regex for phone number", "regex for date", "pan card regex", "gst number regex", "ipv4 regex", "regex examples"],
    seoH1: "Regex Library: Common Patterns",
    seoH2s: ["How to Use a Regex Pattern", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A searchable collection of regular expressions for the values developers validate every day, each one tested against real examples before it was added. You will find practical patterns for email addresses, URLs, domains, IPv4 and IPv6 addresses, CIDR blocks, MAC addresses, ISO dates, day-first and month-first dates, 12 and 24-hour times, E.164 and US phone numbers, ZIP codes, UK and Canadian postcodes, card number shapes, IBANs, UUIDs, semantic versions and more. There is a dedicated India section with PAN, GSTIN, Aadhaar shape, IFSC, PIN code, mobile number and vehicle registration patterns. Every entry explains what it accepts, shows examples it matches and rejects, and is honest about limits: a regex can't check a Luhn or GST checksum or whether 31 April exists, and the notes say so. Copy the pattern on its own or as ready code for a JavaScript literal, new RegExp, Python, PHP or Java, with named groups and flags converted. Then type your own values into the built-in tester to check them line by line.",
    howTo: {
      name: "How to Use a Pattern from the Regex Library",
      description: "Find, check and copy a tested regex.",
      steps: [
        { name: "Find a pattern", text: "Type in the search box (for example email, PAN or date) or pick a category such as India or Network." },
        { name: "Read the examples", text: "Open a pattern to see what it matches, what it rejects, and any limits in the note." },
        { name: "Try your own values", text: "Type values into Try it, one per line; each line is marked as matching or not." },
        { name: "Copy the code", text: "Choose JS literal, new RegExp, Python, PHP or Java, then click Copy code or Copy pattern." },
      ],
    },
    faqs: [
      { question: "What is the best regex for validating an email address?", answer: "There is no perfect one. The full RFC 5322 grammar allows quoted local parts and IP-literal domains that real sign-up forms reject, so most apps use a practical pattern like the one here: letters, digits and . _ % + - before the @, no leading or double dots, and a domain with a TLD of at least two letters. The only real proof an address works is a confirmation email." },
      { question: "What is the regex for an Indian PAN number?", answer: "^[A-Z]{3}[ABCFGHLJPT][A-Z]\\d{4}[A-Z]$. That is three letters, a fourth letter for the holder type (P for a person, C for a company and so on), a fifth letter, four digits and a final letter, for example ABCPE1234F." },
      { question: "Can a regex validate a credit card or GST number completely?", answer: "No. A regex can check the shape (prefix, length, character types), but card numbers use the Luhn checksum and GSTINs end with a check character that need real arithmetic. Use the regex as a first filter, then verify the checksum in code." },
      { question: "Will these patterns work in Python, PHP or Java?", answer: "Mostly yes. Use the language buttons to get converted code: named groups become (?P<name>…) for Python, flags become re.IGNORECASE or Pattern.CASE_INSENSITIVE, and PHP gets delimiters. Python's built-in re module has no \\p{…} classes, which the tool points out when a pattern uses them." },
      { question: "Why does a date regex accept 2023-02-31?", answer: "Regular expressions match characters, not calendars, so they can't know month lengths or leap years without becoming unreadable. Check the format with the regex, then confirm the date is real with your language's date functions." },
    ],
    relatedTools: ["regex-tester", "regex-match-extractor", "uuid-generator", "regex-escape"],
  },
  {
    id: "regex-escape",
    name: "Regex Escape",
    description: "Escape special characters so literal text is safe inside a regular expression, for JavaScript, Python, POSIX or a character class.",
    category: "Developer",
    href: "/regex-escape",
    icon: "SquareSlash",
    status: "implemented",
    seoTitle: "Regex Escape: Escape Special Characters",
    seoDescription:
      "Escape regex special characters like . * + ? ( ) [ ] for JavaScript, Python re.escape or POSIX ERE, or unescape a pattern. Free.",
    keywords: ["regex escape", "escape regex special characters", "regex escape online", "javascript escape regex", "python re.escape online", "escape string for regex", "regex unescape"],
    seoH1: "Regex Escape Tool",
    seoH2s: ["How to Escape Text for a Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "When you build a regex from user input, a file name or a price like $9.99, characters such as . $ ( and ? stop being text and start acting as operators. This tool adds a backslash in front of every character that has a special meaning, so the pattern matches your text exactly and nothing else. Choose the rules you need: JavaScript escapes the full set including / so the result works in both new RegExp() and a /…/ literal, with or without the u flag; Python follows the behaviour of re.escape() in Python 3.7 and later; POSIX ERE suits grep -E, sed -E and awk; and Inside [ ] escapes only the four characters that matter within a character class. The Ready to paste box turns the result into working code. Unescape goes the other way, turning \\. back into a dot and \\x41 into A, and it refuses classes like \\d that stand for many characters. Everything runs locally in your browser.",
    howTo: {
      name: "How to Escape Text for a Regular Expression",
      description: "Make literal text safe to use in a regex.",
      steps: [
        { name: "Pick the direction", text: "Leave Direction on Escape, or choose Unescape to turn an escaped pattern back into plain text." },
        { name: "Choose the syntax", text: "Select JavaScript, Python re.escape, POSIX ERE or Inside [ ]." },
        { name: "Enter the text", text: "Type or paste into Literal text; the escaped version appears on the right as you type." },
        { name: "Copy", text: "Copy the escaped text, or copy the code from Ready to paste." },
      ],
    },
    faqs: [
      { question: "Which characters need escaping in a regex?", answer: "In JavaScript: . * + ? ^ $ { } ( ) | [ ] \\ and, inside a /…/ literal, the forward slash /. Inside a character class only \\ ] [ ^ and - need escaping. Letters and digits must not be escaped, because \\d, \\w or \\b have special meanings." },
      { question: "How do I escape a string for RegExp in JavaScript?", answer: "Replace each special character with a backslash plus the character: str.replace(/[.*+?^${}()|[\\]\\\\/]/g, '\\\\$&'). Newer engines also offer RegExp.escape(), which escapes even more characters for extra safety. This tool produces the same safe result." },
      { question: "What does Python's re.escape do?", answer: "Since Python 3.7, re.escape() puts a backslash before regex-special characters and some whitespace and symbols, such as . ^ $ * + ? { } [ ] \\ | ( ) - # & ~ and space, and leaves letters, digits and underscore alone. The Python option here follows the same rules." },
      { question: "Why do backslashes double in new RegExp strings?", answer: "In a JavaScript string literal, a backslash is itself an escape character, so the regex \\. must be written \"\\\\.\" inside quotes. The Ready to paste box shows both forms so you don't have to count backslashes." },
    ],
    relatedTools: ["regex-tester", "url-encoder", "html-entity-encoder", "unicode-escape-converter"],
  },
  {
    id: "regex-match-extractor",
    name: "Regex Match Extractor",
    description: "Extract every regex match or capture group from text into a clean list, JSON array or CSV, with presets, de-duplication and sorting.",
    category: "Developer",
    href: "/regex-match-extractor",
    icon: "TextSearch",
    status: "implemented",
    seoTitle: "Regex Extractor: Pull Matches from Text",
    seoDescription:
      "Extract every regex match or capture group from text into a list, JSON or CSV, with presets for emails, URLs, IPs and phones.",
    keywords: ["regex extractor", "extract regex matches", "extract emails from text", "extract urls from text", "regex capture group extractor", "extract numbers from text", "regex to csv"],
    seoH1: "Regex Match Extractor",
    seoH2s: ["How to Extract Matches with Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a log file, an email thread, an HTML page or a spreadsheet column and pull out exactly the pieces you need. Pick a preset for email addresses, URLs, numbers, hashtags, @mentions, IPv4 addresses, phone numbers, ISO dates, quoted strings or key=value pairs, or write your own JavaScript regex. By default you get the whole match; type a group number or a group name to extract just that capture group, such as only the domain of each email. Remove duplicates (optionally ignoring case), sort naturally so 9 comes before 10, trim stray spaces, and choose the output: one per line, comma separated, a custom separator, a JSON array, or CSV with one column for every capture group. The counts show how many matches were found and how many were unique. Matching runs in a background worker with a time limit, so even large files stay responsive, and the text never leaves your browser. An optional AI button, using your own AI key, can write the pattern from a description of what you want to pull out.",
    howTo: {
      name: "How to Extract Regex Matches from Text",
      description: "Turn matches in any text into a list, JSON or CSV.",
      steps: [
        { name: "Choose what to find", text: "Pick a Preset such as Email addresses or URLs, or type your own pattern and flags." },
        { name: "Add your text", text: "Paste text into the Text panel, click Open to load a file, or click Sample." },
        { name: "Pick a group and output", text: "Set Group to 0 for the whole match or a group number or name, then choose the Output format and Sort order." },
        { name: "Copy or download", text: "Tick Remove duplicates if needed, then copy the extracted list or download it." },
      ],
    },
    faqs: [
      { question: "How do I extract all email addresses from text?", answer: "Choose the Email addresses preset, paste the text, and keep Remove duplicates ticked. Every address appears one per line on the right. Tick Ignore case for duplicates so that Bob@Example.com and bob@example.com count once." },
      { question: "How do I extract only a capture group?", answer: "Put the part you want inside brackets in the pattern, for example ([\\w.+-]+)@([\\w.-]+) to capture the user and the domain, then enter 2 in Group to extract only domains. With a named group like (?<domain>…) you can type the name instead." },
      { question: "Do I need the g flag?", answer: "No. The extractor always searches the whole text for every match, whether or not g is on." },
      { question: "What does the CSV output contain?", answer: "One row per match, with the whole match in the first column and one column per capture group, named after the group if it has a name. It opens directly in Excel or Google Sheets." },
      { question: "Is there a size limit?", answer: "Files of several megabytes work. Matching stops at 100,000 matches and tells you so, and a pattern that takes more than two seconds is stopped with an explanation instead of freezing the tab." },
      { question: "Can AI write the extraction pattern?", answer: "Yes, optionally. Click AI, describe what to pull out (say, order IDs like ORD-12345) and apply the checked pattern. It uses your own AI key and sends your description plus up to 4,000 characters of the text, directly from your browser to your provider. Without a key the extractor works the same and nothing is sent." },
    ],
    relatedTools: ["regex-tester", "regex-splitter", "regex-library", "whitespace-visualizer", "extract-links"],
  },
  {
    id: "regex-splitter",
    name: "Regex Splitter",
    description: "Split text on a regex or plain delimiter, keep or drop the delimiters, limit the splits, and get lines, a JSON array or CSV.",
    category: "Developer",
    href: "/regex-splitter",
    icon: "Split",
    status: "implemented",
    seoTitle: "Regex Split: Split Text by Pattern Online",
    seoDescription:
      "Split text by regex or a plain delimiter, with max splits, kept delimiters and trimming. Output as lines, JSON or CSV. Runs locally.",
    keywords: ["regex split", "split text by regex", "split string online", "split text by delimiter", "string split tool", "split by multiple delimiters", "javascript split regex"],
    seoH1: "Split Text by Regex",
    seoH2s: ["How to Split Text with a Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Break a string into pieces wherever a pattern matches. Split on several delimiters at once (commas, semicolons and pipes with any spaces around them is the default), on blank lines, on sentence endings, before capital letters with a lookahead, or on any JavaScript regex you write. Switch to Plain text to split on an exact delimiter such as || without worrying about escaping. Decide what happens to the delimiters: remove them, keep each as its own item, attach it to the piece before (handy for keeping the full stop on each sentence) or to the piece after, or mimic JavaScript's String.split exactly, where capture groups in the pattern are inserted between pieces. Set Max splits to stop after a few cuts and keep the rest of the text together, like Python's maxsplit. Trim each piece and drop empty ones to clean up messy input, then copy the result as numbered lines, a JSON array or CSV. Splitting runs in your browser with a time limit, so nothing is uploaded and a runaway pattern can't hang the page.",
    howTo: {
      name: "How to Split Text with a Regular Expression",
      description: "Split text into a list in four steps.",
      steps: [
        { name: "Choose the delimiter", text: "Under Split on pick Regex or Plain text, then type the delimiter pattern or text." },
        { name: "Paste the text", text: "Paste into the Text panel or click Sample." },
        { name: "Set the options", text: "Choose what happens to Delimiters, set Max splits, and tick Trim each piece or Remove empty pieces." },
        { name: "Copy the pieces", text: "Pick Lines, JSON array or CSV as the Output, then copy or download." },
      ],
    },
    faqs: [
      { question: "How do I split a string by multiple delimiters?", answer: "Use a character class or alternation, such as [,;|] for comma, semicolon or pipe, or \\s*[,;|]\\s* to also swallow surrounding spaces. In JavaScript code this is text.split(/\\s*[,;|]\\s*/)." },
      { question: "Why does String.split include extra items when my regex has brackets?", answer: "In JavaScript, if the split pattern contains capture groups, the captured text is inserted into the result between the pieces. Use (?:…) for grouping without capturing, or choose Insert capture groups here to see exactly what String.split returns." },
      { question: "How do I keep the delimiter when splitting?", answer: "Choose Keep as separate items, Attach to the piece before, or Attach to the piece after under Delimiters. In code you can split on a lookahead or lookbehind, for example /(?<=[.!?])\\s+/ keeps the punctuation on each sentence." },
      { question: "What does Max splits do?", answer: "It limits how many times the text is cut; whatever is left stays in the last piece, like Python's str.split(sep, maxsplit). Note that JavaScript's own split(sep, limit) is different: it drops everything after the limit." },
    ],
    relatedTools: ["regex-match-extractor", "regex-tester", "case-converter", "whitespace-visualizer"],
  },
  {
    id: "diff-checker",
    name: "Diff Checker",
    description: "Compare two texts by line, word or character, side by side or unified, with ignore options, stats and a downloadable patch.",
    category: "Developer",
    href: "/diff-checker",
    icon: "GitCompare",
    status: "implemented",
    seoTitle: "Diff Checker: Compare Text Online",
    seoDescription:
      "Compare two texts side by side or unified, by line, word or character, ignoring whitespace or case, and download a .diff. Free.",
    keywords: ["diff checker", "text compare", "compare text online", "diff tool online", "compare two texts", "find difference between two texts", "online diff", "side by side diff"],
    seoH1: "Diff Checker: Compare Text",
    seoH2s: ["How to Compare Two Texts", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste two versions of anything (code, a contract clause, a config file, an API response, a translated paragraph) and see exactly what changed. In Lines mode the side-by-side view lines up both versions with their original line numbers, colours removed lines red and added lines green, and highlights the words that changed inside each modified line, so a single edited number stands out. The Unified view shows the same changes in the familiar plus-and-minus format from git. Switch to Words for prose or Characters for typos and IDs. Ignore whitespace, case or blank lines when formatting noise hides the real edits, and long unchanged stretches fold away with a click to expand. The header counts additions, deletions, changed and unchanged lines with a similarity percentage. Open files directly on either side, swap them, and download a standard unified .diff patch. Everything is compared in your browser, so private documents and source code stay on your device. With your own AI key connected, an optional AI button summarizes what changed in plain English.",
    howTo: {
      name: "How to Compare Two Texts",
      description: "Find every difference between two versions.",
      steps: [
        { name: "Add both versions", text: "Paste the old version into Original and the new one into Changed, or use Open on each side to load files." },
        { name: "Choose how to compare", text: "Under Compare by pick Lines, Words or Characters; for lines, choose Side by side or Unified." },
        { name: "Filter out noise", text: "Tick Ignore whitespace, Ignore case or Ignore blank lines, and Hide unchanged lines to focus on the edits." },
        { name: "Save the result", text: "Click Copy patch or .diff to get a unified diff of the changes." },
      ],
    },
    faqs: [
      { question: "How do I compare two text files?", answer: "Click Open above each panel and choose the two files, or drag a file onto each side. The comparison updates instantly and the files never leave your computer." },
      { question: "What is the difference between side-by-side and unified diff?", answer: "Side by side shows the old and new versions in two columns, aligned line by line, which is easiest to read. Unified shows one column where removed lines start with − and added lines with +, the format used by git diff and code review tools." },
      { question: "What does Ignore whitespace do?", answer: "Lines that differ only in spaces, tabs or indentation are treated as the same, like git diff -w. It's useful when code was re-indented or reformatted and you only care about real changes." },
      { question: "Can I apply the downloaded .diff file?", answer: "Yes. It is a standard unified diff of the exact texts with three lines of context. The header uses the names of the files you opened (or original.txt and changed.txt for pasted text), so check they match your file paths before running patch or git apply. Ignore options only change what you see, never the patch." },
      { question: "How does the diff work?", answer: "It uses the Myers difference algorithm (via the open-source diff library), which finds the smallest set of insertions and deletions that turns one text into the other, then pairs removed and added lines to show word-level changes." },
      { question: "Can AI summarize the differences?", answer: "Yes, optionally. Click AI to get a plain-English summary of what changed, grouped by theme, with old and new values. It uses your own AI key, and only the differences (a unified diff, not the unchanged text) are sent, straight from your browser to your provider. The comparison itself never needs a key." },
      { question: "Is this diff checker free and open source?", answer: "Yes. The Diff Checker is free with no sign-up, and the whole KissThePDF site is open source under the MIT License, with the code on [GitHub](https://github.com/positiveabhii/kiss-the-pdf). Both texts are compared in your browser and never uploaded. For structured data use [JSON Diff](/json-diff), for documents [Compare PDF Text](/diff-pdf), and to tidy JSON before comparing, the [JSON Formatter](/json-formatter)." },
    ],
    relatedTools: ["diff-pdf", "compare-pdf", "json-formatter", "whitespace-visualizer", "regex-tester"],
  },
  {
    id: "jwt-decoder",
    name: "JWT Decoder",
    description: "Decode a JWT, read its claims in human time and verify the signature with a secret or public key.",
    category: "Developer",
    href: "/jwt-decoder",
    icon: "KeyRound",
    status: "implemented",
    seoTitle: "JWT Decoder & Verifier Online (No Upload)",
    seoDescription:
      "Decode any JWT header, payload and expiry, then verify the signature with HS, RS, PS, ES or EdDSA keys. Free, private, in-browser.",
    keywords: ["jwt decoder", "decode jwt", "jwt decode online", "jwt verify", "jwt parser", "jwt token decoder", "verify jwt signature", "jwt expiration check"],
    seoH1: "JWT Decoder and Signature Verifier",
    seoH2s: ["How to Decode and Verify a JWT", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a JSON Web Token from an Authorization header, a cookie or a log line and see what is inside it straight away: the header with its algorithm and key ID, the payload as formatted JSON, and a claims table that explains each standard field. Time claims (exp, nbf, iat, auth_time) are shown as UTC dates with a live countdown, and a banner tells you whether the token is valid now, already expired or not valid yet. To check that the token is genuine, enter the shared secret for HS256, HS384 or HS512, or paste the issuer's public key for RS, PS, ES or EdDSA tokens. PEM public keys, X.509 certificates and JWKs all work, and common mistakes, such as a PKCS#1 key or a private key pasted by accident, get a clear explanation. Decoding and verification run on your browser's Web Crypto, so production tokens and keys are never sent anywhere.",
    howTo: {
      name: "How to Decode and Verify a JWT",
      description: "Read a token's claims and check its signature in three steps.",
      steps: [
        { name: "Paste the token", text: "Paste the JWT into Encoded token (a Bearer prefix is fine) or click Sample to try one." },
        { name: "Read the claims", text: "Check the Header, Payload and Claims panels. The banner shows whether the token is valid now or expired." },
        { name: "Verify the signature", text: "Under Verify signature, enter the secret for HS algorithms or paste the public key, certificate or JWK for the others." },
      ],
    },
    faqs: [
      { question: "How do I decode a JWT token?", answer: "Paste the token into the box and its header and payload appear at once as formatted JSON, with exp, iat and nbf shown as readable dates. A JWT is three Base64URL parts separated by dots, so decoding needs no key. To prove the token is genuine, add the secret or public key and the signature is verified in your browser." },
      { question: "Can anyone read the contents of a JWT?", answer: "Yes. A normal JWT (JWS) is only Base64URL-encoded, not encrypted, so anyone holding it can read the header and payload. The signature stops people changing it, not reading it. Never put passwords or secrets in a JWT payload." },
      { question: "Does decoding a JWT mean it is valid?", answer: "No. Decoding only reads the data. A token is trustworthy only if its signature verifies with the right key, its exp is in the future, its nbf is in the past, and its iss and aud match what your service expects." },
      { question: "What do exp, iat and nbf mean?", answer: "They are NumericDate claims from RFC 7519, counted in seconds since 1 January 1970 UTC. exp is when the token expires, iat is when it was issued and nbf is the time before which it must be rejected. Convert any of them with the [Timestamp Converter](/timestamp-converter)." },
      { question: "Where do I find the public key to verify an RS256 token?", answer: "Identity providers publish their keys as a JWK Set, usually at /.well-known/jwks.json or the jwks_uri listed in /.well-known/openid-configuration. Copy the key whose kid matches the token header and paste it here." },
      { question: "Why does my HS256 signature fail?", answer: "Usually the secret is in the wrong format. Some systems store the secret as Base64 or hex and decode it before signing. Switch Secret is to Base64 or Hex and try again. Also check for a trailing space or newline." },
      { question: "Is it safe to paste a production token here?", answer: "The page does all its work locally and sends nothing to a server. Even so, treat live tokens like passwords: prefer expired ones for debugging and close the tab when you are done." },
    ],
    relatedTools: ["jwt-generator", "timestamp-converter", "base64-encoder", "json-formatter", "hash-generator"],
  },
  {
    id: "jwt-generator",
    name: "JWT Generator",
    description: "Create and sign JWTs with HS, RS, PS, ES or EdDSA, with one-click exp and iat claims.",
    category: "Developer",
    href: "/jwt-generator",
    icon: "FileSignature",
    status: "implemented",
    seoTitle: "JWT Generator: Create & Sign Tokens Online",
    seoDescription:
      "Create a signed JWT with HS256, RS256, ES256, PS256 or EdDSA, edit claims, set expiry and generate test keys. Keys stay local.",
    keywords: ["jwt generator", "create jwt", "jwt encoder", "generate jwt token online", "sign jwt", "jwt builder", "rs256 jwt generator", "hs256 jwt generator"],
    seoH1: "JWT Generator",
    seoH2s: ["How to Create a Signed JWT", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Build JSON Web Tokens for testing APIs, mocking an identity provider or reproducing an auth bug. Choose any of the thirteen standard JWS algorithms: HS256, HS384 and HS512 with a shared secret, RS and PS with RSA keys, ES256, ES384 and ES512 with elliptic-curve keys, or EdDSA with Ed25519. Edit the payload as JSON, then use the quick buttons to stamp iat with the current time or set exp one hour, one day or seven days ahead. The header gets the right alg automatically, and you can add kid or other fields. For HMAC, generate a random secret of the length RFC 7518 requires; a warning appears if yours is shorter. For the asymmetric algorithms, paste a PKCS#8 private key or JWK, or click Generate test key pair and copy the matching public key for your verifier. The token re-signs as you type, colour-coded by part, using Web Crypto in your browser.",
    howTo: {
      name: "How to Create a Signed JWT",
      description: "Sign a token in four steps.",
      steps: [
        { name: "Choose the algorithm", text: "Pick an Algorithm such as HS256, RS256 or ES256." },
        { name: "Write the claims", text: "Edit the Payload JSON and use the Set buttons for iat, exp and nbf. Add header fields like kid under Header." },
        { name: "Add the key", text: "Enter a Shared secret (or click Random secret), or paste a private key or click Generate test key pair." },
        { name: "Copy the token", text: "Copy the Signed token. For RS, PS, ES and EdDSA, also copy the public key for whoever verifies it." },
      ],
    },
    faqs: [
      { question: "Which JWT algorithm should I use?", answer: "Use HS256 when the same service issues and verifies tokens and can keep one secret. Use RS256, ES256 or EdDSA when other services verify tokens, because they only need the public key. ES256 and EdDSA give much shorter signatures than RSA." },
      { question: "How long should an HS256 secret be?", answer: "RFC 7518 requires a key at least as long as the hash: 32 bytes for HS256, 48 for HS384 and 64 for HS512. Short or guessable secrets can be cracked offline from a single token. Random secret creates one of the right length." },
      { question: "What private key format does it accept?", answer: "PKCS#8 PEM (BEGIN PRIVATE KEY) or a private JWK. Older BEGIN RSA PRIVATE KEY or BEGIN EC PRIVATE KEY files can be converted with: openssl pkcs8 -topk8 -nocrypt -in key.pem." },
      { question: "Can I use these tokens in production?", answer: "The tokens are standard and valid, but generate production keys with your own infrastructure and keep them in a secrets manager. Use this page for development, tests and debugging." },
      { question: "How do I check the token I made?", answer: "Paste it into the [JWT Decoder](/jwt-decoder) with the secret or public key. It shows the claims and confirms the signature." },
    ],
    relatedTools: ["jwt-decoder", "password-generator", "timestamp-converter", "base64-encoder", "uuid-generator"],
  },
  {
    id: "timestamp-converter",
    name: "Timestamp Converter",
    description: "Convert Unix timestamps to dates and back in any time zone, with a live epoch clock.",
    category: "Developer",
    href: "/timestamp-converter",
    icon: "Clock",
    status: "implemented",
    seoTitle: "Timestamp Converter: Unix Time to Date",
    seoDescription:
      "Convert Unix timestamps to dates and back in any time zone. Handles seconds, ms, µs and ns, ISO 8601 and RFC 2822. Free.",
    keywords: ["timestamp converter", "unix timestamp to date", "date to timestamp", "timestamp to date", "convert timestamp", "milliseconds to date", "iso 8601 converter", "current unix time"],
    seoH1: "Timestamp Converter",
    seoH2s: ["How to Convert a Timestamp", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Turn the numbers in your logs, databases and API responses into readable dates, and turn dates back into numbers. Paste a Unix timestamp and the converter works out whether it is in seconds, milliseconds, microseconds or nanoseconds from its length, or you can set the unit yourself. It also reads ISO 8601 strings like 2024-05-01T12:00:00Z and RFC 2822 dates from email headers. Every result shows Unix seconds and milliseconds, ISO 8601 in UTC and in your chosen zone, RFC 2822, a readable date, how long ago or how far ahead it is, and the day of the year and ISO week. The Date to timestamp panel goes the other way for a date and time in any IANA zone, and warns when daylight saving makes a time skipped or repeated. A live clock at the top shows the current epoch in seconds and milliseconds. Your browser's time zone data does all of this.",
    howTo: {
      name: "How to Convert a Unix Timestamp",
      description: "Convert in either direction in three steps.",
      steps: [
        { name: "Enter a timestamp or date", text: "Type it into Unix timestamp or date, or click Now. Leave Unit on Auto or choose seconds, milliseconds, microseconds or nanoseconds." },
        { name: "Pick a time zone", text: "Choose the Time zone for the local results. Your own zone is selected by default." },
        { name: "Convert a date back", text: "In Date to timestamp, choose a Date, Time and In time zone to get Unix seconds and milliseconds. Copy any value with its button." },
      ],
    },
    faqs: [
      { question: "How do I convert a Unix timestamp to a date?", answer: "Paste the number and the converter shows the date in UTC and in your chosen time zone, plus ISO 8601 and RFC 2822 forms. It works out from the length whether the value is in seconds, milliseconds, microseconds or nanoseconds. For example, 1700000000 is 14 November 2023, 22:13:20 UTC. In JavaScript, multiply seconds by 1000 before passing them to new Date()." },
      { question: "What is a Unix timestamp?", answer: "It is the number of seconds since 00:00:00 UTC on 1 January 1970 (the Unix epoch), not counting leap seconds. It is the same everywhere in the world at a given moment, which is why systems store it instead of local times." },
      { question: "How do I tell seconds from milliseconds?", answer: "By length. A current timestamp in seconds has 10 digits (for example 1700000000), in milliseconds 13, in microseconds 16 and in nanoseconds 19. JavaScript's Date.now() returns milliseconds; most Unix tools and JWTs use seconds." },
      { question: "What happens in 2038?", answer: "Signed 32-bit timestamps run out at 03:14:07 UTC on 19 January 2038 (2147483647). Systems that still store time in 32 bits will wrap to 1901. 64-bit timestamps, used by modern systems and this converter, last for billions of years." },
      { question: "What is the difference between ISO 8601 and RFC 2822?", answer: "ISO 8601 (2024-05-01T17:30:00+05:30) is the standard for APIs and JSON because it sorts as text. RFC 2822 (Wed, 01 May 2024 17:30:00 +0530) is the format used in email headers and HTTP. Both carry the same instant." },
      { question: "Why does a time not exist on some days?", answer: "When clocks spring forward for daylight saving, an hour is skipped, so 02:30 on that day never happens in zones like New York. When clocks fall back, an hour happens twice. The converter tells you when either case applies." },
    ],
    relatedTools: ["jwt-decoder", "uuid-generator", "number-base-converter", "time-zone-converter", "date-difference-calculator"],
  },
  {
    id: "number-base-converter",
    name: "Number Base Converter",
    description: "Convert whole numbers between binary, octal, decimal, hex and any base 2–36, with two's complement.",
    category: "Developer",
    href: "/number-base-converter",
    icon: "Binary",
    status: "implemented",
    seoTitle: "Number Base Converter (Binary, Hex, Octal)",
    seoDescription:
      "Convert numbers between binary, octal, decimal, hex and any base from 2 to 36, exact for huge values, with two's complement.",
    keywords: ["number base converter", "base converter", "binary converter", "hex converter", "radix converter", "base 36 converter", "two's complement calculator", "octal converter"],
    seoH1: "Number Base Converter",
    seoH2s: ["How to Convert Between Number Bases", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type a number into any row, binary, octal, decimal, hexadecimal, base 32, base 36 or a custom base from 2 to 36, and every other row updates as you type. There is no From or To to set: edit whichever representation you have. The converter uses arbitrary-precision integers, so a 128-bit hash, a 64-bit ID or a 300-digit number converts exactly, without the rounding you get from calculators that use floating point. It understands 0x, 0b and 0o prefixes, a minus sign, and digit separators such as underscores, spaces and commas. Invalid digits are reported with their position. For low-level work, the Two's complement panel shows the bit pattern of a value at 8, 16, 32, 64 or 128 bits, or the smallest width that fits, and reads that pattern back as signed and unsigned. Turn on Group digits for readable nibbles and thousands, and Uppercase letters for hex.",
    howTo: {
      name: "How to Convert a Number to Another Base",
      description: "Convert in three steps.",
      steps: [
        { name: "Type in any base", text: "Enter the number in the row for its base, such as Binary, Decimal or Hexadecimal. Use Custom base for anything from 2 to 36." },
        { name: "Copy the result", text: "Every other row updates instantly. Copy a value with its button, and turn on Group digits or Uppercase letters if you like." },
        { name: "Check the bits", text: "For negative numbers or bit patterns, choose a Bit width in the Two's complement panel to see the pattern and its signed and unsigned values." },
      ],
    },
    faqs: [
      { question: "How do you convert a number from one base to another?", answer: "Multiply each digit by the base raised to its position and add them up to get the value (for example 1011 in base 2 is 8 + 0 + 2 + 1 = 11). Then divide that value by the new base repeatedly; the remainders, read from last to first, are the digits in the new base." },
      { question: "What is two's complement?", answer: "It is how computers store negative integers. In n bits, a negative number x is stored as 2^n + x, so -1 in 8 bits is 11111111 and -128 is 10000000. The top bit acts as the sign, and addition works the same for signed and unsigned values." },
      { question: "Why does base 36 stop at Z?", answer: "Base 36 uses the 10 digits plus the 26 letters A to Z, which is every alphanumeric character. It is used for short IDs and URL shorteners. Bases above 36 need extra symbols and have no single standard." },
      { question: "Can it convert fractions?", answer: "No, it converts whole numbers only, exactly. Fractions such as 0.1 often have no finite representation in binary, so any result would be rounded. Remove the fractional part first." },
      { question: "How large can the numbers be?", answer: "There is no fixed limit. The converter uses BigInt, so numbers with hundreds of digits convert exactly. Very long inputs may take a moment." },
    ],
    relatedTools: ["text-to-binary", "text-to-hex", "hash-generator", "scientific-calculator", "roman-numeral-converter"],
  },
  {
    id: "uuid-generator",
    name: "UUID Generator",
    description: "Generate UUID v4 or time-ordered v7 in bulk, and validate or decode any UUID.",
    category: "Developer",
    href: "/uuid-generator",
    icon: "Fingerprint",
    status: "implemented",
    seoTitle: "UUID Generator (v4 & v7) and Validator",
    seoDescription:
      "Generate random UUID v4 or sortable v7 IDs in bulk and in any format, and decode a UUID's version and timestamp. Runs in-browser.",
    keywords: ["uuid generator", "generate uuid", "uuid v4 generator", "uuid v7 generator", "random uuid", "bulk uuid generator", "uuid validator", "uuid decoder"],
    seoH1: "UUID Generator",
    seoH2s: ["How to Generate UUIDs", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Create universally unique identifiers for database keys, test fixtures, request IDs and file names. Pick version 4 for fully random IDs, or version 7 for IDs that begin with the current Unix time in milliseconds and therefore sort in creation order, which keeps database indexes compact. Generate up to 500 at once; a v7 batch stays in strict order even when many IDs share the same millisecond, using the counter method from RFC 9562. Format them the way your code expects: UPPERCASE, without hyphens, wrapped in braces like a Microsoft GUID, or with a urn:uuid: prefix. Copy one, copy all, or download a text file. The decoder below takes any UUID or GUID you paste, checks that it is valid, and reports its version and variant, plus the creation time hidden in v1, v6 and v7 IDs. Randomness comes from your browser's cryptographic generator, and nothing is sent anywhere.",
    howTo: {
      name: "How to Generate UUIDs",
      description: "Generate and format UUIDs in three steps.",
      steps: [
        { name: "Choose the version", text: "Select v4 random or v7 time-ordered under Version, and set How many." },
        { name: "Pick a format", text: "Tick UPPERCASE, Hyphens, {Braces} or urn:uuid: prefix to match your code." },
        { name: "Copy or download", text: "Copy one UUID, Copy all, or Download the list. Click Generate new for a fresh batch." },
        { name: "Decode a UUID", text: "Paste any UUID into Validate or decode a UUID to see its version, variant and timestamp." },
      ],
    },
    faqs: [
      { question: "What is a UUID?", answer: "A UUID (universally unique identifier) is a 128-bit ID written as 32 hex digits in five groups, such as 3f2b8c1e-9a4d-4e7b-b1c2-5d6e7f8a9b0c. Version 4 has 122 random bits, so two clashing is extremely unlikely; version 7 starts with a millisecond timestamp, so IDs sort by creation time. A GUID is Microsoft's name for the same thing." },
      { question: "What is the difference between UUID v4 and v7?", answer: "v4 is 122 random bits with no meaning. v7 (RFC 9562, 2024) starts with a 48-bit Unix millisecond timestamp followed by random bits, so v7 IDs sort by creation time. That makes them better primary keys, because new rows land at the end of the index." },
      { question: "Can two UUIDs ever be the same?", answer: "In theory yes, in practice no. With 122 random bits, you would need to generate about 2.7 quintillion v4 UUIDs for a 50% chance of a single duplicate. A bad random number generator is a far bigger risk than the maths." },
      { question: "Is a GUID the same as a UUID?", answer: "Yes. GUID is Microsoft's name for the same 128-bit format. Windows tools often show GUIDs in uppercase and inside braces, which you can match with the format options." },
      { question: "Does a v7 UUID reveal when it was created?", answer: "Yes, to the millisecond. Paste one into the decoder to see. If creation time is sensitive, for example in public URLs, use v4 instead." },
      { question: "Should I use UUIDs or Nano IDs?", answer: "Use UUIDs when a database, API or standard expects them. Use a [Nano ID](/nanoid-generator) when you want shorter, URL-friendly strings with a similar collision risk." },
    ],
    relatedTools: ["nanoid-generator", "password-generator", "hash-generator", "timestamp-converter", "mock-data-generator"],
  },
  {
    id: "nanoid-generator",
    name: "Nano ID Generator",
    description: "Generate short, URL-safe Nano IDs with any length and alphabet, and see the collision risk.",
    category: "Developer",
    href: "/nanoid-generator",
    icon: "Shuffle",
    status: "implemented",
    seoTitle: "Nano ID Generator & Collision Calculator",
    seoDescription:
      "Generate Nano IDs with any length and alphabet using secure randomness, and see how long until a collision becomes likely. Free.",
    keywords: ["nanoid generator", "nano id generator", "nanoid collision calculator", "short id generator", "random id generator", "url safe id", "custom alphabet id generator"],
    seoH1: "Nano ID Generator",
    seoH2s: ["How to Generate Nano IDs", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Nano ID is a compact alternative to UUIDs: 21 URL-safe characters give about the same uniqueness as a 36-character UUID v4. This generator produces Nano IDs with the same algorithm as the popular JavaScript library: bytes from the browser's cryptographic random generator, mapped to the alphabet with rejection sampling, so no character is more likely than another. Change the ID length from 2 to 64, and pick an alphabet: the default URL-safe set, letters and digits only, lowercase, a no-look-alikes set that drops 0, O, 1, l and I for codes people type by hand, hex, digits only, or your own characters. The collision panel answers the question people actually have: at your rate of IDs per second, hour or day, how long until there is a 1% chance that two IDs clash? It also shows the bits of entropy per ID. Generate up to 200 IDs at once, then copy or download them.",
    howTo: {
      name: "How to Generate Nano IDs",
      description: "Create IDs and check their collision risk in three steps.",
      steps: [
        { name: "Set length and alphabet", text: "Move ID length and choose an Alphabet, or pick Custom alphabet and type your own characters." },
        { name: "Check the risk", text: "Enter how many IDs you create per second, hour or day to see the time until a 1% collision chance." },
        { name: "Copy the IDs", text: "Set How many, then copy single IDs, Copy all or Download. Click Generate new for more." },
      ],
    },
    faqs: [
      { question: "How unique is a 21-character Nano ID?", answer: "It has 126 bits of entropy (21 × 6 bits). At 1,000 IDs per second you would need about 41 million years to reach a 1% chance of one collision, which is comparable to UUID v4's 122 random bits." },
      { question: "How is the collision probability calculated?", answer: "With the birthday bound. For N possible IDs (alphabet size to the power of length), the number of IDs n that gives probability p of a collision is about √(2N · ln(1/(1−p))). Dividing n by your rate gives the time." },
      { question: "Why not just use Math.random()?", answer: "Math.random() is not cryptographically secure and can be predicted. Also, mapping random bytes to an alphabet with the modulo operator makes some characters more common. This tool uses crypto.getRandomValues with rejection sampling to avoid both problems." },
      { question: "Which alphabet should I use?", answer: "The default URL-safe alphabet works in URLs and file names. Use No look-alikes for codes people read aloud or type, and Lowercase + digits for case-insensitive systems. A smaller alphabet needs a longer ID for the same safety." },
      { question: "Nano ID or UUID?", answer: "Nano IDs are shorter and URL-friendly. Choose a [UUID](/uuid-generator) when a database type, API or standard requires one, or when you want v7's time ordering." },
    ],
    relatedTools: ["uuid-generator", "password-generator", "hash-generator", "slug-generator"],
  },
  {
    id: "hash-generator",
    name: "Hash Generator",
    description: "MD5, SHA-1, SHA-256, SHA-384 and SHA-512 of any text, with HMAC and expected-hash check.",
    category: "Developer",
    href: "/hash-generator",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Hash Generator: MD5, SHA-256, SHA-512 Online",
    seoDescription:
      "Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text at once, with HMAC and an expected-hash check. Free, private.",
    keywords: ["hash generator", "sha256 hash generator", "md5 hash generator", "sha512 generator", "online hash calculator", "hmac generator", "sha1 hash", "text to hash"],
    seoH1: "Hash Generator",
    seoH2s: ["How to Generate a Hash", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type or paste text and get its MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests side by side, updated as you type. Text is hashed as UTF-8, the same bytes that most programming languages and command-line tools hash, so the results match echo -n, Python's hashlib and Node's crypto. You can also hash raw bytes by switching Input is to Hex bytes or Base64. Show the output as lowercase hex, uppercase HEX, Base64 or Base64URL. Turn on HMAC to compute keyed hashes for webhook signatures and API request signing, with the key as text, hex or Base64. Paste a published checksum into Compare with expected hash and the matching algorithm lights up, ignoring case and spaces. SHA hashes use your browser's Web Crypto and MD5 a bundled library, so the text never leaves your device. For large files, use the [File Checksum Calculator](/file-checksum-calculator), which reads them in chunks.",
    howTo: {
      name: "How to Generate a Hash of Text",
      description: "Hash text and check it in three steps.",
      steps: [
        { name: "Enter the text", text: "Type or paste into Text to hash, or click Sample. Switch Input is to Hex bytes or Base64 for binary data." },
        { name: "Choose the output", text: "Pick hex, HEX, Base64 or Base64URL. Tick HMAC (keyed hash) and enter a Secret key if you need an HMAC." },
        { name: "Copy or compare", text: "Copy any digest, or paste a known value into Compare with expected hash to see which algorithm matches." },
      ],
    },
    faqs: [
      { question: "How do I generate a SHA-256 hash of text?", answer: "Type or paste the text and its SHA-256 hash appears at once as 64 hex characters, next to MD5, SHA-1, SHA-384 and SHA-512. The text is hashed as UTF-8, so the result matches echo -n 'text' | sha256sum, Python's hashlib and Node's crypto. An extra space or a trailing newline changes the hash completely, which is the usual reason two tools disagree." },
      { question: "Why doesn't my hash match the one from another tool?", answer: "Almost always the input bytes differ. Common causes are a trailing newline (echo adds one unless you use echo -n), a different text encoding than UTF-8, Windows CRLF line endings, or a hex string being hashed as text instead of as bytes." },
      { question: "Can a hash be reversed to get the text back?", answer: "No. Hash functions are one-way. Short or common inputs can be found by guessing and comparing (lookup tables), which is why passwords must be stored with a slow, salted hash such as bcrypt or Argon2, not plain SHA-256 or MD5." },
      { question: "Is MD5 still safe to use?", answer: "Not for security. Practical collision attacks on MD5 have existed since 2004 and on SHA-1 since 2017. They are still fine for non-adversarial checksums and cache keys. Use SHA-256 or stronger for signatures, integrity checks against attackers and new designs." },
      { question: "What is HMAC and when do I need it?", answer: "HMAC (RFC 2104) mixes a secret key into the hash so only someone with the key can produce or check it. Webhooks from services like payment gateways sign their payloads with HMAC-SHA256, and you verify them by recomputing it with your secret." },
      { question: "What is the difference between SHA-256 and SHA-512?", answer: "Both are SHA-2. SHA-256 gives a 256-bit (64 hex character) digest and SHA-512 a 512-bit (128 hex character) one. SHA-512 is often faster on 64-bit CPUs; SHA-256 is the more widely expected default." },
    ],
    relatedTools: ["file-checksum-calculator", "jwt-generator", "base64-encoder", "password-generator", "uuid-generator"],
  },
];
