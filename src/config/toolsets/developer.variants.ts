import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const developerVariants: ToolVariant[] = [
  {
    slug: "json-minifier",
    baseToolId: "json-formatter",
    label: "Minify",
    toolProps: { mode: "min" },
    definition: {
      name: "JSON Minifier",
      description: "Minify JSON to a single line and see how many bytes you saved.",
      seoTitle: "JSON Minifier: Compress JSON Online (Free)",
      seoDescription:
        "Minify JSON by removing every unnecessary space and line break. Validates as it goes, shows the bytes saved, and runs entirely in your browser. Free, no upload.",
      keywords: ["json minifier", "minify json", "compress json", "json minify online", "remove whitespace from json", "json one line"],
      seoH1: "JSON Minifier",
      introParagraph:
        "Shrink JSON before you send it over the network, store it in a database column or embed it in a config. The minifier removes every space, tab and line break that JSON doesn't need, keeping the data exactly the same, and tells you how many bytes you saved. It validates the input at the same time: if anything is wrong, you get the line and column of the problem instead of silently broken output. You can also sort keys alphabetically, open a .json file and download the result. Switch to 2 spaces, 4 spaces or Tabs at any time to pretty-print it again. Minified JSON is what you want for environment variables, single-line log entries, query parameters and test fixtures that must match a response byte for byte. Everything runs in your browser, so payloads, tokens and customer data are never uploaded.",
      howTo: {
        name: "How to Minify JSON",
        description: "Compress JSON to one line in three steps.",
        steps: [
          { name: "Paste JSON", text: "Paste JSON into the left pane or open a .json file." },
          { name: "Check the result", text: "The minified JSON appears on the right with the bytes saved. Fix any error shown with its line and column." },
          { name: "Copy or download", text: "Copy the minified JSON or download it as a file." },
        ],
      },
      faqs: [
        { question: "Does minifying JSON change the data?", answer: "No. Only whitespace that JSON ignores is removed. Keys, values and array order are unchanged, and any parser reads it exactly the same." },
        { question: "How much smaller does JSON get?", answer: "Pretty-printed JSON typically shrinks by 10–30% when minified, more for deeply nested data with long indentation. The tool shows the exact saving." },
        { question: "Is minified JSON the same as compressed JSON?", answer: "Not quite. Minifying removes whitespace. Compression such as gzip or Brotli, which web servers apply automatically, shrinks it much further. Minify first for the best result." },
        { question: "Is my JSON uploaded?", answer: "No. It is processed entirely in your browser and never leaves your device." },
      ],
    },
  },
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
  {
    slug: "base32-decoder",
    baseToolId: "base32-encoder",
    label: "Decode",
    toolProps: { mode: "decode" },
    definition: {
      name: "Base32 Decoder",
      description: "Decode Base32, Base32hex or Crockford Base32 to text or hex bytes.",
      seoTitle: "Base32 Decoder: Decode Base32 to Text",
      seoDescription:
        "Decode Base32 to readable text or hex bytes. Handles RFC 4648, Base32hex and Crockford, missing padding, spaces and lowercase. Free and private.",
      keywords: ["base32 decoder", "base32 decode", "decode base32 online", "base32 to text", "base32 to hex", "totp secret decode"],
      seoH1: "Base32 Decoder",
      introParagraph:
        "Paste a Base32 string and get the original data back. The decoder is forgiving about format but strict about content: it ignores spaces, line breaks and lowercase letters, accepts strings with or without = padding, and refuses anything that cannot be valid Base32, telling you which character and position caused the problem. A string with a length that cannot hold whole bytes is reported as truncated rather than decoded into nonsense. Choose the alphabet that produced the data: standard RFC 4648 (A–Z, 2–7), Base32hex (0–9, A–V) or Crockford, where hyphens are ignored and I, L and O are read as 1, 1 and 0. Results that are valid UTF-8 are shown as text; anything else, such as a TOTP secret or an encryption key, is shown as hex bytes so nothing is lost. Switch Show result as to Hex bytes at any time, or flip to Encode to go the other way.",
      howTo: {
        name: "How to Decode Base32",
        description: "Turn Base32 back into data in three steps.",
        steps: [
          { name: "Paste the Base32", text: "Paste the encoded string into the left pane. Spaces, line breaks and missing padding are fine." },
          { name: "Pick the alphabet", text: "Keep RFC 4648, or choose Base32hex or Crockford if that is what produced the data." },
          { name: "Read the result", text: "Choose UTF-8 text or Hex bytes under Show result as, then copy or download it." },
        ],
      },
      faqs: [
        {
          question: "Why does my Base32 decode to strange characters?",
          answer:
            "The data was probably binary, not text, such as a TOTP secret or a key. The decoder shows bytes that are not valid UTF-8 as hex. It may also have been encoded with a different alphabet, so try Base32hex or Crockford.",
        },
        {
          question: "Can I decode Base32 without padding?",
          answer: "Yes. Padding with = is optional for this decoder. The length is checked, and only lengths that can never form whole bytes are rejected.",
        },
        {
          question: "How do I tell Base32 from Base64?",
          answer:
            "Standard Base32 uses only capital letters and the digits 2–7, and its padded length is a multiple of 8. [Base64](/base64-encoder) mixes upper and lower case, uses all ten digits and + / or - _, and its padded length is a multiple of 4.",
        },
        {
          question: "Is decoding done on a server?",
          answer: "No. Decoding happens in your browser, so secrets you paste are never sent anywhere.",
        },
      ],
    },
  },
  {
    slug: "caesar-cipher",
    baseToolId: "rot13",
    label: "Caesar",
    toolProps: { mode: "caesar", shift: 3 },
    definition: {
      name: "Caesar Cipher",
      description: "Encode and decode a Caesar cipher with any shift, or crack it by trying all 25.",
      seoTitle: "Caesar Cipher Encoder, Decoder & Solver",
      seoDescription:
        "Encrypt and decrypt a Caesar cipher with any shift from 1 to 25, or crack an unknown shift by viewing all 25 with the likeliest marked. Free, in your browser.",
      keywords: [
        "caesar cipher",
        "caesar cipher decoder",
        "caesar cipher encoder",
        "caesar shift",
        "caesar cipher solver",
        "shift cipher",
        "caesar cipher online",
        "caesar cipher brute force",
      ],
      seoH1: "Caesar Cipher Encoder and Decoder",
      introParagraph:
        "The Caesar cipher shifts every letter a fixed number of places along the alphabet. Julius Caesar is said to have used a shift of 3, turning A into D and HELLO into KHOOR, and it is still the first cipher taught in classrooms, escape rooms and puzzle hunts. Set the Shift from 1 to 25 and choose Encode to shift forward or Decode to shift back; capitals stay capitals, and punctuation, spaces and accented letters are kept as they are. Tick Shift digits too to rotate 0–9 by the same amount. If you have a message but not the key, tick Try all 25 shifts: every possible decoding is listed and the one whose letter frequencies are closest to English is highlighted, which usually finds the answer in one look for any sentence of reasonable length. Shift 13 is ROT13, and the same page also handles ROT18 and ROT47. Nothing you type is sent anywhere.",
      howTo: {
        name: "How to Use the Caesar Cipher",
        description: "Encrypt, decrypt or crack a Caesar cipher in three steps.",
        steps: [
          { name: "Enter the message", text: "Type or paste the text into the left pane." },
          { name: "Set Shift and Direction", text: "Choose the Shift (3 is the classic) and pick Encode or Decode." },
          { name: "Crack an unknown shift", text: "Tick Try all 25 shifts to see every decoding, with the most English-looking one highlighted, then copy the answer." },
        ],
      },
      faqs: [
        {
          question: "How does the Caesar cipher work?",
          answer:
            "Each letter is replaced by the letter a fixed number of positions later in the alphabet, wrapping from Z back to A. With a shift of 3, A becomes D, X becomes A, and HELLO becomes KHOOR. Decoding shifts back by the same amount.",
        },
        {
          question: "How do I decode a Caesar cipher without the key?",
          answer:
            "There are only 25 possible shifts, so try them all. Tick Try all 25 shifts and the tool lists every decoding, highlighting the one whose letter frequencies best match English.",
        },
        {
          question: "What is the formula for the Caesar cipher?",
          answer: "With letters numbered A = 0 to Z = 25, encryption is E(x) = (x + n) mod 26 and decryption is D(x) = (x − n) mod 26, where n is the shift.",
        },
        {
          question: "Is ROT13 a Caesar cipher?",
          answer: "Yes, it is the Caesar cipher with shift 13. Because 13 is half of 26, encoding twice returns the original, so ROT13 needs no separate decode step.",
        },
        {
          question: "Is the Caesar cipher secure?",
          answer: "No. With only 25 keys it can be broken by hand in minutes. It is useful for puzzles and teaching, not for protecting anything.",
        },
      ],
    },
  },
  {
    slug: "morse-code-to-text",
    baseToolId: "morse-code-translator",
    label: "Morse to text",
    toolProps: { direction: "decode" },
    definition: {
      name: "Morse Code to Text",
      description: "Decode Morse code dots and dashes into English text, and listen to it.",
      seoTitle: "Morse Code to Text Decoder (Free)",
      seoDescription:
        "Decode Morse code to English text. Paste dots and dashes with any separators, see unknown codes flagged, and play the code as audio. Free, runs in your browser.",
      keywords: [
        "morse code to text",
        "morse code decoder",
        "morse code to english",
        "decode morse code",
        "morse code reader",
        "dots and dashes translator",
        "morse to english translator",
      ],
      seoH1: "Morse Code to Text Decoder",
      introParagraph:
        "Got a string of dots and dashes from a puzzle, a geocache, a movie scene or an amateur radio log? Paste it here and read it in plain English. The decoder accepts the ways people actually write Morse: dots as . or ·, dashes as -, − or _, letters separated by spaces, and words separated by a slash, a bar, a new line or a run of three spaces. Codes for letters, digits and ITU punctuation are decoded, and prosigns such as <SK> (end of contact) and <AR> (end of message) can be shown as prosigns instead of the punctuation they share a code with. Any code that does not exist is marked in the text and listed in a warning, so a single mistyped dash does not go unnoticed. Press Play to hear the message at your chosen speed with a flashing lamp, or download it as a WAV. Switch Direction to Text → Morse to write your own messages.",
      howTo: {
        name: "How to Decode Morse Code to Text",
        description: "Read Morse code in three steps.",
        steps: [
          { name: "Paste the code", text: "Paste dots and dashes into the left pane, with spaces between letters and / between words." },
          { name: "Check the result", text: "The English text appears on the right. Any unknown code is listed in a warning; tick Show prosigns if the message uses them." },
          { name: "Listen or copy", text: "Press Play to hear it, or copy the decoded text." },
        ],
      },
      faqs: [
        {
          question: "How do I read Morse code?",
          answer:
            "Each letter is a short pattern of dots (short signals) and dashes (long signals). E is a single dot, T a single dash, and the most common letters have the shortest codes. Letters are separated by short pauses and words by longer ones.",
        },
        {
          question: "What if my Morse code has no spaces between letters?",
          answer:
            "It cannot be decoded reliably, because the same run of signals can split into letters many ways: ...--- could be SO, VG or 3 followed by T. Add a space after each letter first.",
        },
        {
          question: "What does .-.-. mean?",
          answer:
            "It is the plus sign, and also the prosign <AR>, meaning end of message. Tick Show prosigns to see prosigns instead of the punctuation they share a code with.",
        },
        {
          question: "Why is the decoded text in capital letters?",
          answer: "Morse code has no upper or lower case. Use the [Case Converter](/case-converter) if you need sentence case.",
        },
      ],
    },
  },
  {
    slug: "camel-case-converter",
    baseToolId: "case-converter",
    label: "camelCase",
    toolProps: { mode: "camel" },
    definition: {
      name: "camelCase Converter",
      description: "Convert words, snake_case or kebab-case names to camelCase.",
      seoTitle: "camelCase Converter: Text to camelCase Online",
      seoDescription:
        "Convert text, snake_case, kebab-case or CONSTANT_CASE names to camelCase instantly. Handles acronyms and converts whole lists line by line. Free and private.",
      seoH1: "camelCase Converter",
      introParagraph:
        "camelCase writes words together with no separator, starting lowercase and capitalising every following word: userAccountId, fetchOrderHistory, isLoggedIn. It is the standard for variables, functions and object properties in JavaScript, TypeScript, Java, Kotlin, Swift and C#, and the default key style in most JSON APIs. Paste plain words, a snake_case column name from a database, a kebab-case CSS class or a SHOUTING_CONSTANT and get the camelCase form immediately. Acronyms are split sensibly, so XML_HTTP_REQUEST becomes xmlHttpRequest and user_ID becomes userId, and apostrophes are dropped rather than turned into breaks. Paste a whole list, such as the columns of a table you are mapping to a TypeScript interface, and each line converts separately. The other thirteen cases are shown alongside, so you can grab PascalCase for the type name in the same step. Everything runs in your browser.",
      howTo: {
        name: "How to Convert Text to camelCase",
        description: "Get camelCase names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the camelCase result", text: "camelCase is selected, so the converted text shows under the Text box as you type." },
          { name: "Copy", text: "Click Copy or Download, or copy another case from the All cases list." },
        ],
      },
      faqs: [
        { question: "What is camelCase?", answer: "A naming style where words are joined without spaces, the first word is lowercase and each following word starts with a capital, like totalPrice. The capitals in the middle look like a camel's humps." },
        { question: "Which languages use camelCase?", answer: "JavaScript, TypeScript, Java, Kotlin, Swift, Dart and C# use it for variables, functions and properties. Go uses it for unexported names. Python and Ruby prefer snake_case instead." },
        { question: "How should acronyms look in camelCase?", answer: "Most style guides (Google's Java and JavaScript guides, Microsoft's .NET guidelines for longer acronyms) treat an acronym as a word: xmlHttpRequest, userId, parseHtml. This tool follows that convention." },
        { question: "Is camelCase the same as lowerCamelCase?", answer: "Yes. lowerCamelCase is a more explicit name for it. UpperCamelCase is another name for PascalCase." },
      ],
      keywords: ["camelcase converter", "convert to camelcase", "text to camel case", "snake case to camel case", "camel case generator", "kebab case to camel case", "camelcase online"],
    },
  },
  {
    slug: "pascal-case-converter",
    baseToolId: "case-converter",
    label: "PascalCase",
    toolProps: { mode: "pascal" },
    definition: {
      name: "PascalCase Converter",
      description: "Convert text and identifiers to PascalCase for classes, types and components.",
      seoTitle: "PascalCase Converter: Text to PascalCase",
      seoDescription:
        "Convert words, snake_case or camelCase names to PascalCase for class, type and component names. Handles acronyms and lists line by line. Free, in-browser.",
      seoH1: "PascalCase Converter",
      introParagraph:
        "PascalCase capitalises the first letter of every word and joins them without separators: OrderSummary, PaymentGateway, UserProfileCard. It is the convention for class names in almost every object-oriented language, for types and interfaces in TypeScript, for React, Vue and Svelte component names, for C# methods and properties, and for exported identifiers in Go. Paste a sentence, a database table name like order_line_items, or a camelCase variable and the PascalCase version appears instantly. Acronyms are treated as words, so html_parser becomes HtmlParser and XMLHttpRequest becomes XmlHttpRequest, which matches the most common style guides; if your codebase keeps acronyms in capitals, adjust the few that need it by hand. Lists convert line by line, which is handy when generating a set of model or component names from a spec. The other cases sit alongside for the matching file names and variables. Your text stays in your browser.",
      howTo: {
        name: "How to Convert Text to PascalCase",
        description: "Get PascalCase names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for several." },
          { name: "Read the PascalCase result", text: "PascalCase is selected, so its result appears under the Text box as you type." },
          { name: "Copy", text: "Use Copy or Download, or pick kebab-case from All cases for matching file names." },
        ],
      },
      faqs: [
        { question: "What is PascalCase?", answer: "A naming style where every word starts with a capital letter and words are joined without spaces, like ShoppingCart. The name comes from the Pascal programming language, which popularised it." },
        { question: "What is the difference between PascalCase and camelCase?", answer: "Only the first letter. PascalCase starts with a capital (UserService), camelCase starts lowercase (userService). Classes and types usually use PascalCase, variables and functions camelCase." },
        { question: "Why must React components use PascalCase?", answer: "JSX treats a lowercase tag like <button> as a built-in HTML element and a capitalised one like <Button> as a component. A component named in lowercase would be rendered as an unknown HTML tag." },
        { question: "Is PascalCase the same as UpperCamelCase?", answer: "Yes. UpperCamelCase, StudlyCase and PascalCase all describe the same style." },
      ],
      keywords: ["pascal case converter", "pascalcase converter", "convert to pascal case", "text to pascal case", "upper camel case converter", "snake case to pascal case", "class name generator"],
    },
  },
  {
    slug: "snake-case-converter",
    baseToolId: "case-converter",
    label: "snake_case",
    toolProps: { mode: "snake" },
    definition: {
      name: "snake_case Converter",
      description: "Convert text, camelCase or PascalCase names to snake_case.",
      seoTitle: "snake_case Converter: Text to Snake Case",
      seoDescription:
        "Convert text, camelCase or PascalCase to snake_case for Python, SQL columns and file names. Splits acronyms correctly and converts lists line by line. Free.",
      seoH1: "snake_case Converter",
      introParagraph:
        "snake_case writes every word in lowercase and joins them with underscores: order_total, created_at, send_welcome_email. PEP 8 makes it the standard for Python variables, functions and module names, Ruby and Rust use it for methods and variables, and it is the most common style for SQL table and column names because many databases fold unquoted identifiers to one case. Paste a camelCase property from a JSON response, a PascalCase class or a plain English label and get the snake_case version straight away. The splitter knows where words begin inside acronyms, so getHTTPResponse becomes get_http_response and userID becomes user_id rather than user_i_d. Paste every field of an API payload, one per line, to get the matching column list for a migration or a Pydantic model. CONSTANT_CASE, the uppercase form used for constants, is one click away in the All cases list. Conversion runs entirely in your browser.",
      howTo: {
        name: "How to Convert Text to snake_case",
        description: "Get snake_case names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words, camelCase or PascalCase names into the Text box, one per line." },
          { name: "Read the snake_case result", text: "snake_case is selected, so the converted names show under the Text box." },
          { name: "Copy", text: "Copy or download the list, or take CONSTANT_CASE from All cases." },
        ],
      },
      faqs: [
        { question: "What is snake_case?", answer: "A naming style where words are lowercase and separated by underscores, like max_retry_count. The underscores sit low like a snake along the ground." },
        { question: "Why does Python use snake_case?", answer: "Python's style guide, PEP 8, recommends lowercase with underscores for functions, variables and modules because it reads more easily than squashed-together words. Classes use PascalCase and constants use UPPER_SNAKE_CASE." },
        { question: "Should database columns be snake_case?", answer: "It is the most common choice. PostgreSQL folds unquoted names to lowercase, so camelCase columns need quoting everywhere, while snake_case works without quotes in every major database." },
        { question: "How do I convert camelCase to snake_case?", answer: "Paste the camelCase names here. The tool inserts a break before each capital that follows a lowercase letter or digit, and inside acronyms before the last capital, then lowercases everything and joins the words with underscores." },
      ],
      keywords: ["snake case converter", "convert to snake case", "camelcase to snake case", "text to snake case", "snake_case converter", "pascal case to snake case", "snake case online"],
    },
  },
  {
    slug: "kebab-case-converter",
    baseToolId: "case-converter",
    label: "kebab-case",
    toolProps: { mode: "kebab" },
    definition: {
      name: "kebab-case Converter",
      description: "Convert text and identifiers to kebab-case for URLs, CSS and file names.",
      seoTitle: "kebab-case Converter: Text to Kebab Case",
      seoDescription:
        "Convert text, camelCase or snake_case to kebab-case for CSS classes, URLs, file names and CLI flags. Handles acronyms and whole lists. Free, runs locally.",
      seoH1: "kebab-case Converter",
      introParagraph:
        "kebab-case writes words in lowercase joined by hyphens: primary-button, user-settings-page, --dry-run. It is how CSS class names and custom properties are usually written, how HTML data attributes and custom elements are named, the standard for command-line flags, and the preferred format for URL paths and many file names, such as Angular and Vue component files. Paste a camelCase prop, a PascalCase component name or a sentence and get the kebab-case form instantly, ready to use as a class, a route or a file name. Acronyms split cleanly, so SVGIcon becomes svg-icon and getHTTPStatus becomes get-http-status. Paste a list of component names one per line to get the matching file names in one go. If you need a URL slug from a full title with punctuation, accents and stop words, the [Slug Generator](/slug-generator) has extra options for that. Nothing you type leaves your browser.",
      howTo: {
        name: "How to Convert Text to kebab-case",
        description: "Get kebab-case names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the kebab-case result", text: "kebab-case is selected, so the result shows under the Text box." },
          { name: "Copy", text: "Copy or download it, or pick another case from All cases." },
        ],
      },
      faqs: [
        { question: "What is kebab-case?", answer: "A naming style with lowercase words joined by hyphens, like main-nav-item. The words look skewered on a stick. It is also called dash-case, lisp-case or spinal-case." },
        { question: "Why can't I use kebab-case for JavaScript variables?", answer: "Because the hyphen is the minus operator: user-name would be read as user minus name. That is why JavaScript uses camelCase, and why CSS properties like background-color become backgroundColor in the DOM style API." },
        { question: "Is kebab-case good for URLs?", answer: "Yes. Hyphens are treated as word separators by search engines and stay readable when a link is underlined, so lowercase hyphenated paths are the usual recommendation." },
        { question: "What is the difference between kebab-case and Train-Case?", answer: "Train-Case also uses hyphens but capitalises each word (Content-Type), as seen in HTTP header names. kebab-case is all lowercase." },
      ],
      keywords: ["kebab case converter", "convert to kebab case", "camelcase to kebab case", "text to kebab case", "kebab-case converter", "dash case converter", "css class name converter"],
    },
  },
  {
    slug: "constant-case-converter",
    baseToolId: "case-converter",
    label: "CONSTANT_CASE",
    toolProps: { mode: "constant" },
    definition: {
      name: "CONSTANT_CASE Converter",
      description: "Convert text and identifiers to CONSTANT_CASE for constants and environment variables.",
      seoTitle: "CONSTANT_CASE Converter (UPPER_SNAKE_CASE)",
      seoDescription:
        "Convert text or camelCase names to CONSTANT_CASE (UPPER_SNAKE_CASE) for constants, enums and environment variables. Converts lists line by line. Free.",
      seoH1: "CONSTANT_CASE Converter",
      introParagraph:
        "CONSTANT_CASE, also called UPPER_SNAKE_CASE or SCREAMING_SNAKE_CASE, writes every word in capitals joined by underscores: MAX_UPLOAD_SIZE, DATABASE_URL, ORDER_STATUS_SHIPPED. It marks values that never change, so it is the convention for constants in JavaScript, Java, C, Python and Rust, for enum members in many languages, for C preprocessor macros, and above all for environment variable names in .env files, Docker, CI pipelines and cloud dashboards. Paste a list of config keys in camelCase from a settings object, or plain words from a spec, and get the matching environment variable names ready for a .env.example file. Acronyms and digits are handled: apiBaseURL becomes API_BASE_URL and oauth2ClientId becomes OAUTH2_CLIENT_ID. Each line converts separately, and the other cases are shown alongside in case you need the camelCase form for the code that reads them. Everything happens in your browser, so internal setting names stay private.",
      howTo: {
        name: "How to Convert Text to CONSTANT_CASE",
        description: "Get CONSTANT_CASE names from any text.",
        steps: [
          { name: "Paste names", text: "Paste setting names or words into the Text box, one per line." },
          { name: "Read the CONSTANT_CASE result", text: "CONSTANT_CASE is selected, so the converted names appear under the Text box." },
          { name: "Copy", text: "Copy or download them for your code or .env file." },
        ],
      },
      faqs: [
        { question: "What is CONSTANT_CASE?", answer: "Uppercase words separated by underscores, like RETRY_LIMIT. It is the same as snake_case but in capitals, which is why it is also called UPPER_SNAKE_CASE or SCREAMING_SNAKE_CASE." },
        { question: "Why are environment variables written in uppercase?", answer: "By long Unix convention, uppercase names are reserved for environment and shell variables shared between programs, while lowercase names are left for local shell variables. POSIX environment variable names use uppercase letters, digits and underscores." },
        { question: "Can an environment variable name start with a digit?", answer: "No. Most shells require names to start with a letter or underscore. If a converted name starts with a digit, add a prefix such as APP_." },
        { question: "When should I use CONSTANT_CASE in JavaScript?", answer: "For true module-level constants whose value is fixed and known ahead of time, such as const MAX_ITEMS = 50. Ordinary const variables that hold computed values usually stay camelCase." },
      ],
      keywords: ["constant case converter", "upper snake case converter", "screaming snake case", "convert to constant case", "environment variable name converter", "camelcase to constant case", "uppercase with underscores"],
    },
  },
  {
    slug: "title-case-converter",
    baseToolId: "case-converter",
    label: "Title Case",
    toolProps: { mode: "title" },
    definition: {
      name: "Title Case Converter",
      description: "Capitalise headlines and titles with proper small-word rules.",
      seoTitle: "Title Case Converter: Capitalize Headlines",
      seoDescription:
        "Capitalize titles and headlines correctly. Keeps articles and short prepositions lowercase, preserves acronyms and brand names, and handles hyphens. Free.",
      seoH1: "Title Case Converter",
      introParagraph:
        "Title Case capitalises the important words of a headline and leaves the small ones lowercase: The Lord of the Rings, A Guide to Writing for the Web. Capitalising every word looks amateurish, and doing it by hand means remembering which words count as small. This converter applies rules shared by the major style guides: articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions such as at, by, in, of, on, to and via stay lowercase, while the first and last word, and the word after a colon, are always capitalised. Words of four letters or more are capitalised, which matches AP and APA style. Hyphenated compounds become Step-by-Step and Self-Hosted, acronyms like NASA and SQL, brand names like iPhone and eBay, and web addresses keep their casing. Text typed entirely in capitals is lowercased first, so shouted headlines come out right. Paste several headlines, one per line, and each is treated as its own title. Nothing is uploaded.",
      howTo: {
        name: "How to Convert a Headline to Title Case",
        description: "Capitalise titles in three steps.",
        steps: [
          { name: "Paste headlines", text: "Paste one or more headlines into the Text box, one per line." },
          { name: "Read the Title Case result", text: "Title Case is selected, so the capitalised headlines show under the Text box." },
          { name: "Copy", text: "Copy or download the result, or choose Sentence case from All cases for a softer style." },
        ],
      },
      faqs: [
        { question: "Which words should not be capitalised in a title?", answer: "Articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions (at, by, in, of, on, to, up, via) stay lowercase unless they are the first or last word or follow a colon. Everything else, including short verbs like is and be, is capitalised." },
        { question: "Is it Title Case or title case for prepositions like over and with?", answer: "Style guides differ. AP and APA capitalise words of four or more letters (Over, With, From), Chicago lowercases all prepositions. This tool follows the four-letter rule, which is the most common online." },
        { question: "How are hyphenated words capitalised?", answer: "Each part is capitalised (Self-Driving Cars), except small words inside the compound (Step-by-Step, Up-to-Date)." },
        { question: "What is the difference between Title Case and Sentence case?", answer: "Title Case capitalises most words in a heading. Sentence case capitalises only the first word and proper nouns, as in a normal sentence. Many publications, including Wikipedia and government style guides, use sentence case for headings." },
      ],
      keywords: ["title case converter", "capitalize title", "headline capitalization", "title capitalization tool", "convert to title case", "capitalize first letter of each word", "title case generator", "ap style title case"],
    },
  },
  {
    slug: "sentence-case-converter",
    baseToolId: "case-converter",
    label: "Sentence case",
    toolProps: { mode: "sentence" },
    definition: {
      name: "Sentence Case Converter",
      description: "Fix ALL CAPS or Title Case text to normal sentence case.",
      seoTitle: "Sentence Case Converter: Fix CAPS Lock Text",
      seoDescription:
        "Convert ALL CAPS or Title Case text to sentence case: capitals only at the start of sentences and for I. Keeps acronyms in mixed text. Free, in-browser.",
      seoH1: "Sentence Case Converter",
      introParagraph:
        "Sentence case writes text the way a normal sentence is written: a capital at the start of each sentence and lowercase everywhere else. It is the fix for paragraphs typed with Caps Lock on, for over-capitalised Title Case headings, and for product data or form entries that arrive in shouting capitals. Paste the text and every sentence is rebuilt: the first letter after a full stop, question mark, exclamation mark or line break is capitalised, the pronoun I is restored, and the rest is lowercased. In mixed-case text the converter assumes capitals inside a word are deliberate, so NASA, SQL and iPhone survive, while a sentence typed entirely in capitals is lowercased in full. Names of people and places cannot be detected automatically, so read the result and recapitalise those. Many style guides, including Wikipedia, GOV.UK and Material Design, use sentence case for headings and buttons because it reads faster. Your text is converted in your browser.",
      howTo: {
        name: "How to Convert Text to Sentence Case",
        description: "Fix capitalisation in three steps.",
        steps: [
          { name: "Paste text", text: "Paste the ALL CAPS or over-capitalised text into the Text box." },
          { name: "Read the Sentence case result", text: "Sentence case is selected, so the corrected text appears under the Text box." },
          { name: "Check names and copy", text: "Recapitalise any names of people or places, then Copy or Download the text." },
        ],
      },
      faqs: [
        { question: "What is sentence case?", answer: "Capitalising only the first word of a sentence and proper nouns, like this sentence. It is the normal way prose is written." },
        { question: "How do I fix text typed in Caps Lock?", answer: "Paste it here with Sentence case selected. Sentences written entirely in capitals are lowercased and their first letters recapitalised. Then fix any names, which no tool can detect reliably." },
        { question: "Will it keep acronyms like NASA?", answer: "Yes, in text that is not all capitals. A word with a capital after its first letter is treated as intentional and kept. In an all-caps sentence there is no way to tell acronyms from shouting, so they are lowercased." },
        { question: "Should headings use sentence case or title case?", answer: "Both are correct; pick one and stay consistent. Sentence case is the default for Wikipedia, GOV.UK, Google's Material Design and most UI text. Title case is common in news headlines and book titles, see the [Case Converter](/case-converter)." },
      ],
      keywords: ["sentence case converter", "convert to sentence case", "fix caps lock text", "all caps to normal text", "uppercase to sentence case", "sentence case online", "capitalize first letter of sentence"],
    },
  },
  {
    slug: "uppercase-converter",
    baseToolId: "case-converter",
    label: "UPPERCASE",
    toolProps: { mode: "upper" },
    definition: {
      name: "Uppercase Converter",
      description: "Convert text to UPPERCASE, with correct handling of accents and ß.",
      seoTitle: "Uppercase Converter: Text to CAPITAL Letters",
      seoDescription:
        "Convert any text to UPPERCASE capital letters instantly, with correct Unicode rules for accents, Greek, Cyrillic and German ß. Free, private, no sign-up.",
      seoH1: "Uppercase Converter",
      introParagraph:
        "Turn any text into capital letters at once, without retyping it or hunting for a format menu. Paste a heading, a part number, a postcode list or a paragraph and the UPPERCASE version is ready to copy. The conversion follows Unicode case rules rather than just shifting a to z, so accented letters keep their accents (é becomes É), Greek and Cyrillic convert properly, and the German ß becomes SS as the standard requires. Line breaks, punctuation, numbers and emoji are left exactly as they are. Uppercase is useful for things like form fields that demand capitals, ticket and booking references, short labels and acronyms, legal defined terms and spreadsheet keys you want to match regardless of case. For long passages, remember that text in all capitals is harder to read and comes across as shouting in messages. The other cases sit alongside if you need CONSTANT_CASE for code or Title Case for a heading. Your text is converted in your browser and never uploaded.",
      howTo: {
        name: "How to Convert Text to Uppercase",
        description: "Capitalise every letter in two steps.",
        steps: [
          { name: "Paste text", text: "Type or paste text into the Text box." },
          { name: "Copy the uppercase text", text: "UPPERCASE is selected, so the result appears under the Text box. Click Copy or Download." },
        ],
      },
      faqs: [
        { question: "How do I change lowercase to uppercase without retyping?", answer: "Paste the text here and copy the UPPERCASE result. In Word you can also press Shift+F3, and in Google Docs use Format > Text > Capitalization." },
        { question: "Why does ß become SS?", answer: "German has no traditional capital form of ß, so the Unicode standard uppercases it to SS (straße → STRASSE). A capital ẞ exists since 2017 but is optional." },
        { question: "Does it work with accented and non-Latin letters?", answer: "Yes. It uses Unicode case mapping, so é → É, ñ → Ñ, Greek α → Α and Cyrillic д → Д. Scripts without case, such as Hindi, Arabic or Chinese, are left unchanged." },
        { question: "Is writing in all caps bad?", answer: "For short labels, codes and acronyms it is fine. For sentences it is slower to read because word shapes disappear, and in emails or chat it reads as shouting." },
      ],
      keywords: ["uppercase converter", "convert to uppercase", "lowercase to uppercase", "text to capital letters", "all caps converter", "make text uppercase", "caps converter online"],
    },
  },
  {
    slug: "lowercase-converter",
    baseToolId: "case-converter",
    label: "lowercase",
    toolProps: { mode: "lower" },
    definition: {
      name: "Lowercase Converter",
      description: "Convert text to lowercase, with correct Unicode case rules.",
      seoTitle: "Lowercase Converter: Text to Small Letters",
      seoDescription:
        "Convert any text to lowercase letters instantly. Fixes Caps Lock text, normalises emails, tags and keys, and follows Unicode case rules. Free and private.",
      seoH1: "Lowercase Converter",
      introParagraph:
        "Paste text in capitals or mixed case and get it back entirely in small letters, ready to copy. Lowercasing is the quickest way to normalise data before comparing or importing it: email addresses, usernames, hashtags, tags, file extensions and lookup keys all match more reliably when case is removed. It also rescues a paragraph typed with Caps Lock on, although for readable prose the Sentence case option in the list will restore capitals at the start of each sentence for you. The conversion uses Unicode rules, so accented capitals keep their accents (É becomes é), Greek and Cyrillic are handled, and punctuation, numbers, line breaks and emoji are left untouched. Paste a whole column from a spreadsheet and every line is converted in one go. Everything runs in your browser, so lists of customer emails or internal identifiers are never uploaded.",
      howTo: {
        name: "How to Convert Text to Lowercase",
        description: "Lowercase any text in two steps.",
        steps: [
          { name: "Paste text", text: "Type or paste text into the Text box, or open a text file." },
          { name: "Copy the lowercase text", text: "lowercase is selected, so the result shows under the Text box. Click Copy or Download." },
        ],
      },
      faqs: [
        { question: "How do I convert capital letters to small letters?", answer: "Paste the text here and copy the lowercase result. In Excel or Google Sheets the LOWER() function does the same for a cell." },
        { question: "Are email addresses case-sensitive?", answer: "The domain part never is. The part before the @ technically can be, but virtually every provider treats it as case-insensitive, so lowercasing emails before storing or comparing them is standard practice." },
        { question: "Does lowercase work for every language?", answer: "It works for every script that has case, including Latin, Greek, Cyrillic and Armenian. Scripts without case, such as Devanagari, Arabic, Chinese and Japanese, are left as they are." },
        { question: "How do I fix text typed with Caps Lock on?", answer: "Lowercase removes the capitals, but Sentence case is usually better because it also capitalises the first letter of each sentence. Both are in the All cases list." },
      ],
      keywords: ["lowercase converter", "convert to lowercase", "uppercase to lowercase", "capital to small letters", "make text lowercase", "lower case converter online", "caps lock fix"],
    },
  },
  {
    slug: "regex-replace",
    baseToolId: "regex-tester",
    label: "Replace",
    toolProps: { mode: "replace" },
    definition: {
      name: "Regex Replace",
      description: "Find and replace with a regular expression and preview the result live, including $1 and named group substitutions.",
      seoTitle: "Regex Replace Online: Find & Replace Tester",
      seoDescription:
        "Find and replace text with a regular expression and preview the result live. Use $1, $<name> and $& in the replacement. Free, private, runs in your browser.",
      keywords: ["regex replace", "regex replace online", "find and replace regex", "regex substitution", "javascript regex replace", "replace with capture group", "regex replace tester"],
      seoH1: "Regex Find and Replace",
      introParagraph:
        "Rewrite text with a pattern instead of by hand. Type a JavaScript regular expression, a replacement and your text, and the Result tab shows the rewritten text immediately, while the highlights on the left show exactly which parts will change. Reorder pieces with capture groups, for example turning 2024-03-15 into 15/03/2024 with the replacement $3/$2/$1, or use named groups and $<day>/$<month>/$<year> for something readable months later. $& inserts the whole match, $` and $' the text before and after it, and $$ a literal dollar sign. Turn the global flag off to replace only the first match, and the status line tells you how many replacements were made. Copy the result straight from the panel. Invalid patterns get a plain explanation, and a pattern that backtracks for too long is stopped instead of freezing the tab. Everything happens in your browser, so the text you edit is never uploaded.",
      howTo: {
        name: "How to Find and Replace with Regex",
        description: "Preview a regex replacement before using it in code.",
        steps: [
          { name: "Write the pattern", text: "Enter the regex in Regular expression and keep the global flag on to replace every match." },
          { name: "Write the replacement", text: "Type into Replace with, using $1, $<name> or $& to reuse matched text." },
          { name: "Paste your text", text: "Paste into Test string; the Result tab shows the rewritten text as you type." },
          { name: "Copy the result", text: "Click Copy on the Result tab, or switch to Matches to check each match." },
        ],
      },
      faqs: [
        { question: "How do I use a capture group in a regex replacement?", answer: "Wrap part of the pattern in brackets and refer to it as $1, $2 and so on in the replacement. For example, the pattern (\\w+)\\s(\\w+) with the replacement $2 $1 swaps two words." },
        { question: "How do I replace all matches, not just the first?", answer: "Turn on the g (global) flag. Without it, JavaScript's replace changes only the first match. In code, you can also use replaceAll with a global regex." },
        { question: "How do I insert a literal dollar sign?", answer: "Write $$ in the replacement. A single $ followed by a digit, &, `, ' or <name> has a special meaning, so doubling it is the safe way to get one $." },
        { question: "Is the replacement the same as in JavaScript code?", answer: "Yes. The preview runs String.prototype.replace in your browser with the same pattern, flags and replacement string, so the result matches text.replace(/pattern/flags, replacement)." },
      ],
    },
  },
  {
    slug: "text-compare",
    baseToolId: "diff-checker",
    label: "Compare words",
    toolProps: { granularity: "word" },
    definition: {
      name: "Text Compare",
      description: "Compare two pieces of text word by word and see every insertion and deletion highlighted inline.",
      seoTitle: "Text Compare: Find Differences Between Texts",
      seoDescription:
        "Compare two texts word by word and see insertions and deletions highlighted inline. Ideal for essays, contracts and translations. Free, private, no upload.",
      keywords: ["text compare", "compare two texts", "compare text online", "find differences in text", "word compare", "compare documents online", "text difference checker"],
      seoH1: "Text Compare",
      introParagraph:
        "For prose, a line-by-line diff isn't much help: change one word in a long paragraph and the whole paragraph is flagged. Text Compare works word by word instead, so an edited essay, a revised contract clause, a rewritten product description or two translations of the same paragraph show precisely which words were removed (struck through in red) and which were added (in green), in the flow of the text. Ignore case to skip capitalisation changes, and ignore whitespace so doubled spaces and re-wrapped lines don't count as edits. The header counts what was added and removed. Need more detail? Switch to Characters to catch single-letter typos and changed digits, or to Lines with the side-by-side view for code and structured files, and download the changes as a standard .diff patch. Open .txt or .md files on either side or paste directly. Nothing is uploaded: both texts are compared on your own device, which matters for unpublished writing and confidential documents.",
      howTo: {
        name: "How to Compare Two Texts Word by Word",
        description: "Spot every changed word between two versions.",
        steps: [
          { name: "Paste both versions", text: "Put the earlier text in Original and the revised text in Changed, or click Open to load files." },
          { name: "Keep Words selected", text: "Compare by is set to Words; switch to Characters for typos or Lines for code." },
          { name: "Ignore noise", text: "Tick Ignore case or Ignore whitespace if formatting changes don't matter." },
          { name: "Read the changes", text: "Removed words are struck through in red and added words are green in the Differences panel." },
        ],
      },
      faqs: [
        { question: "How can I compare two documents for differences?", answer: "Copy the text of each document into the two panels, or open .txt and .md files directly. For Word or PDF files, extract the text first, for example with [PDF to Text](/pdf-to-txt), then compare. To compare the text of two PDFs directly, use [Compare PDF Text](/diff-pdf)." },
        { question: "What is the difference between comparing by words and by lines?", answer: "Line mode marks whole lines as changed, which suits code. Word mode marks only the words that differ inside the text, which suits paragraphs where a line can hold many sentences." },
        { question: "Does it detect moved paragraphs?", answer: "A moved block shows as deleted in its old position and added in its new one. Diff algorithms find the smallest set of insertions and deletions; they don't track moves." },
        { question: "Is my text private?", answer: "Yes. The comparison runs entirely in your browser and nothing is sent to a server or stored." },
      ],
    },
  },
  {
    slug: "unix-timestamp-converter",
    baseToolId: "timestamp-converter",
    label: "Unix timestamp",
    toolProps: {},
    definition: {
      name: "Unix Timestamp Converter",
      description: "Convert Unix time in seconds or milliseconds to a readable date in any zone, and back.",
      seoTitle: "Unix Timestamp Converter (Seconds & ms)",
      seoDescription:
        "Convert a Unix timestamp to a human date in UTC or any time zone, or a date to Unix time. Auto-detects seconds and milliseconds. Free and runs in your browser.",
      seoH1: "Unix Timestamp Converter",
      introParagraph:
        "Unix time counts the seconds since midnight UTC on 1 January 1970, and it is everywhere: database columns, log files, cookies, JWT exp claims and API payloads. This converter turns those numbers into dates you can read and back again. Paste a value and it decides from the number of digits whether it is seconds (10 digits today), milliseconds (13), microseconds (16) or nanoseconds (19); you can also set the unit yourself when a value is ambiguous. You get the moment in UTC and in any time zone you pick, as ISO 8601, RFC 2822 and a full written date, plus how long ago it was. Negative values before 1970 work, and so do dates far beyond the 2038 limit of 32-bit systems. To go the other way, pick a date, time and zone in Date to timestamp. The current Unix time ticks at the top, ready to copy.",
      howTo: {
        name: "How to Convert Unix Time to a Date",
        description: "Read or create a Unix timestamp in three steps.",
        steps: [
          { name: "Paste the number", text: "Enter the Unix timestamp. Unit on Auto detects seconds, milliseconds, microseconds or nanoseconds." },
          { name: "Choose a zone", text: "Pick the Time zone you want the local date in. UTC is always shown too." },
          { name: "Go the other way", text: "Use Date to timestamp to turn a Date, Time and zone into Unix seconds and milliseconds." },
        ],
      },
      faqs: [
        { question: "How do I convert a Unix timestamp to a date by hand?", answer: "Divide by 86,400 to get days since 1 January 1970 and keep the remainder as seconds into that day. Most languages do it for you: new Date(ts * 1000) in JavaScript, datetime.fromtimestamp(ts, timezone.utc) in Python, date -d @ts on Linux." },
        { question: "Is Unix time the same in every time zone?", answer: "Yes. A Unix timestamp is an absolute instant counted in UTC, so the same number means the same moment everywhere. Only the displayed local time changes with the zone." },
        { question: "Does Unix time count leap seconds?", answer: "No. Every Unix day is exactly 86,400 seconds. When a leap second happens, Unix time repeats or smears a second, so it is not a precise count of elapsed SI seconds." },
        { question: "How do I get the current Unix time in code?", answer: "JavaScript: Math.floor(Date.now() / 1000). Python: int(time.time()). Bash: date +%s. SQL (PostgreSQL): extract(epoch from now()). Or copy it from the live clock on this page." },
      ],
      keywords: ["unix timestamp converter", "unix time to date", "unix timestamp to date", "convert unix timestamp", "unix time converter", "unix epoch to date", "date to unix timestamp"],
    },
  },
  {
    slug: "epoch-converter",
    baseToolId: "timestamp-converter",
    label: "Epoch",
    toolProps: {},
    definition: {
      name: "Epoch Converter",
      description: "Convert epoch time to a human-readable date and back, with the current epoch live.",
      seoTitle: "Epoch Converter: Epoch Time to Date",
      seoDescription:
        "Epoch converter for developers: epoch seconds or milliseconds to date, date to epoch, any time zone, ISO 8601 and RFC 2822. Free and fully in your browser.",
      seoH1: "Epoch Converter",
      introParagraph:
        "Epoch time is the developer's name for Unix time: the count of seconds, or milliseconds, since the epoch at 00:00:00 UTC on 1 January 1970. This epoch converter is built for the quick checks you do many times a day. The current epoch is always ticking at the top with copy buttons for seconds and milliseconds. Paste an epoch from a log or a database row and it is converted the moment you type, with the precision detected from its length: seconds, milliseconds, microseconds from Python or PostgreSQL, or nanoseconds from Go and InfluxDB. Results include GMT/UTC, your local zone or any other IANA zone, ISO 8601 with offset, the RFC 2822 form used in HTTP and email, relative time, day of year and ISO week number. Converting a human date to epoch is just as direct, with honest warnings when daylight saving skips or repeats the time you picked.",
      howTo: {
        name: "How to Convert Epoch Time",
        description: "Convert epoch to date or date to epoch in three steps.",
        steps: [
          { name: "Enter the epoch", text: "Paste it into Unix timestamp or date, or click Now for the current epoch." },
          { name: "Read the date", text: "See it in UTC, your chosen Time zone, ISO 8601, RFC 2822 and as a relative time." },
          { name: "Date to epoch", text: "Pick a Date, Time and In time zone to get the epoch in seconds and milliseconds." },
        ],
      },
      faqs: [
        { question: "What is epoch time?", answer: "Epoch time is the number of seconds elapsed since 1 January 1970 00:00:00 UTC, the Unix epoch. Some systems use other epochs, such as 1 January 1601 for Windows FILETIME or 2001 for Apple's Core Data, so check which one a value uses." },
        { question: "Is epoch time in seconds or milliseconds?", answer: "Traditionally seconds, but JavaScript, Java and many APIs use milliseconds. Count the digits: 10 for seconds and 13 for milliseconds for current dates. The converter detects this automatically." },
        { question: "What is epoch 0?", answer: "Epoch 0 is Thursday, 1 January 1970 at 00:00:00 UTC. Negative epochs are dates before it, so -86400 is 31 December 1969." },
        { question: "What is the maximum epoch time?", answer: "For signed 32-bit storage it is 2147483647, which is 19 January 2038 at 03:14:07 UTC. With 64-bit integers the limit is billions of years away; JavaScript dates stop at the year 275760." },
      ],
      keywords: ["epoch converter", "epoch time converter", "epoch to date", "date to epoch", "epoch time now", "convert epoch time", "epoch milliseconds to date"],
    },
  },
  {
    slug: "binary-to-decimal",
    baseToolId: "number-base-converter",
    label: "Binary to decimal",
    toolProps: { from: 2, to: 10 },
    definition: {
      name: "Binary to Decimal Converter",
      description: "Convert binary numbers to decimal exactly, of any length, with two's complement for signed values.",
      seoTitle: "Binary to Decimal Converter",
      seoDescription:
        "Convert binary to decimal instantly for numbers of any length, with signed two's complement readings plus hex and octal. Free, exact and private, in-browser.",
      seoH1: "Binary to Decimal Converter",
      introParagraph:
        "Paste a string of 0s and 1s into the Binary row and the decimal value appears below it as you type, along with octal, hexadecimal and base 36. Spaces, underscores and a 0b prefix are accepted, so you can paste a byte grouped as 1010 1100 or a literal straight from code. The conversion is exact for any length, so a 64-bit or 128-bit pattern does not lose its last digits the way it can in a spreadsheet. If the binary is really a signed value, for example a register dump or a byte from a sensor, open the Two's complement panel, choose 8, 16, 32 or 64 bits, and read the signed and unsigned decimal side by side. A wrong digit such as a 2 is pointed out by position. You can also edit the decimal row to go back to binary, so the page doubles as a decimal to binary converter.",
      howTo: {
        name: "How to Convert Binary to Decimal",
        description: "Convert in two steps.",
        steps: [
          { name: "Enter the binary number", text: "Type or paste it into the Binary row. Spaces, underscores and a 0b prefix are fine." },
          { name: "Read the decimal", text: "The Decimal row updates instantly. Use the Two's complement panel with a Bit width for signed values." },
        ],
      },
      faqs: [
        { question: "How do you convert binary to decimal?", answer: "Write the powers of 2 under each digit from the right (1, 2, 4, 8, 16…) and add the ones where the digit is 1. For 101101: 32 + 8 + 4 + 1 = 45." },
        { question: "What is 11111111 in decimal?", answer: "255 as an unsigned 8-bit number (2^8 − 1). Read as a signed 8-bit two's complement value it is −1." },
        { question: "How do I convert a negative binary number?", answer: "If the binary uses two's complement, choose its bit width. When the top bit is 1, the signed value is the unsigned value minus 2^n, so 11110110 in 8 bits is 246 − 256 = −10." },
        { question: "Can I convert binary fractions like 0.101?", answer: "No, this converter handles whole numbers only, exactly. For 0.101, add the negative powers of two by hand: 0.5 + 0.125 = 0.625." },
      ],
      keywords: ["binary to decimal", "binary to decimal converter", "convert binary to decimal", "binary number to decimal", "base 2 to base 10", "signed binary to decimal"],
    },
  },
  {
    slug: "decimal-to-binary",
    baseToolId: "number-base-converter",
    label: "Decimal to binary",
    toolProps: { from: 10, to: 2 },
    definition: {
      name: "Decimal to Binary Converter",
      description: "Convert decimal numbers to binary, including negatives as two's complement at 8–128 bits.",
      seoTitle: "Decimal to Binary Converter",
      seoDescription:
        "Convert decimal to binary instantly, including big numbers and negatives in two's complement at 8, 16, 32 or 64 bits. Free and exact, and runs in your browser.",
      seoH1: "Decimal to Binary Converter",
      introParagraph:
        "Type an ordinary number into the Decimal row and its binary form appears straight away, with octal, hexadecimal and base 36 alongside. Turn on Group digits to split the bits into nibbles of four, which makes long patterns easy to read and compare with documentation. Large values stay exact, so 18446744073709551615 becomes sixty-four 1s rather than a rounded approximation. Negative numbers have two answers, and you get both: the plain form with a minus sign, and the two's complement bit pattern computers actually store, at the bit width you choose in the Two's complement panel or the smallest one that fits. That is the value you need for bit masks, embedded registers, network protocols and exam questions about signed integers. Need the reverse? Edit the binary row and the decimal updates, so one page covers both directions.",
      howTo: {
        name: "How to Convert Decimal to Binary",
        description: "Convert in two steps.",
        steps: [
          { name: "Enter the decimal number", text: "Type it into the Decimal row. A minus sign and digit separators are accepted." },
          { name: "Copy the binary", text: "Copy the Binary row. For negative numbers, pick a Bit width in Two's complement and copy the pattern." },
        ],
      },
      faqs: [
        { question: "How do you convert decimal to binary by hand?", answer: "Divide by 2 repeatedly and write down each remainder. Read the remainders from last to first. For 13: 13→6 r1, 6→3 r0, 3→1 r1, 1→0 r1, so 13 is 1101." },
        { question: "How is a negative number written in binary?", answer: "Computers use two's complement: invert every bit of the positive value and add 1. In 8 bits, 5 is 00000101, so −5 is 11111010 + 1 = 11111011." },
        { question: "How many bits do I need for a number?", answer: "An unsigned number n needs floor(log2 n) + 1 bits, so 255 needs 8 and 256 needs 9. A signed number needs one more bit for the sign. The converter shows the bits needed." },
        { question: "What is 1000 in binary?", answer: "1111101000. That is 512 + 256 + 128 + 64 + 32 + 8 = 1000." },
      ],
      keywords: ["decimal to binary", "decimal to binary converter", "convert decimal to binary", "number to binary", "negative decimal to binary", "base 10 to base 2"],
    },
  },
  {
    slug: "hex-to-decimal",
    baseToolId: "number-base-converter",
    label: "Hex to decimal",
    toolProps: { from: 16, to: 10 },
    definition: {
      name: "Hex to Decimal Converter",
      description: "Convert hexadecimal to decimal exactly, with signed readings for 8–128-bit values.",
      seoTitle: "Hex to Decimal Converter",
      seoDescription:
        "Convert hex to decimal instantly and exactly, with 0x prefixes, any length and signed two's complement values for 8 to 128 bits. Free and private, in-browser.",
      seoH1: "Hex to Decimal Converter",
      introParagraph:
        "Paste a hexadecimal value, from a memory address, a colour channel, an error code like 0x80070005 or a 64-bit ID, into the Hexadecimal row and read its decimal value instantly. Upper and lower case digits, a 0x prefix and spaces between bytes are all accepted. Because the conversion uses arbitrary-precision integers, long values such as hash prefixes or 128-bit identifiers convert exactly, digit for digit. Hex values from low-level code are often signed: a Windows HRESULT, a status register or a two-byte sensor reading. Pick the width in the Two's complement panel and see the value read as both signed and unsigned, so 0xFFFE becomes 65534 or −2 depending on how the field is defined. The same page shows binary, octal and base 36, and you can type into the decimal row to convert decimal back to hex.",
      howTo: {
        name: "How to Convert Hex to Decimal",
        description: "Convert in two steps.",
        steps: [
          { name: "Enter the hex value", text: "Type or paste it into the Hexadecimal row, with or without 0x." },
          { name: "Read the decimal", text: "The Decimal row shows the value. For signed fields, choose a Bit width in the Two's complement panel and read As signed." },
        ],
      },
      faqs: [
        { question: "How do you convert hex to decimal?", answer: "Multiply each hex digit by 16 raised to its position from the right and add them, with A=10 through F=15. For 1F4: 1×256 + 15×16 + 4 = 500." },
        { question: "What is 0xFF in decimal?", answer: "255. Each hex digit is 4 bits, so FF is 8 bits all set to 1. As a signed 8-bit value it is −1." },
        { question: "Why is my hex value negative in some tools?", answer: "Those tools read it as a signed two's complement number. If the top bit of the chosen width is 1, the signed value is the unsigned value minus 2^n. Choose the width that matches your data type." },
        { question: "Is hex case-sensitive?", answer: "No. 0xff, 0xFF and 0xFf are the same number. Uppercase letters is just a display preference." },
      ],
      keywords: ["hex to decimal", "hex to decimal converter", "hexadecimal to decimal", "convert hex to decimal", "0x to decimal", "signed hex to decimal"],
    },
  },
  {
    slug: "decimal-to-hex",
    baseToolId: "number-base-converter",
    label: "Decimal to hex",
    toolProps: { from: 10, to: 16 },
    definition: {
      name: "Decimal to Hex Converter",
      description: "Convert decimal numbers to hexadecimal, including negatives as fixed-width two's complement.",
      seoTitle: "Decimal to Hex Converter",
      seoDescription:
        "Convert decimal to hexadecimal instantly, for huge numbers and for negatives as 8 to 128-bit two's complement, in upper or lower case. Free and private.",
      seoH1: "Decimal to Hex Converter",
      introParagraph:
        "Enter a decimal number and get its hexadecimal form at once, ready to paste into code, a colour value, a hex editor or a packet definition. Choose uppercase or lowercase letters, and group digits in pairs so each byte stands out. Values of any size convert exactly, from a single byte to a 128-bit number. For negative numbers, the Two's complement panel gives the fixed-width hex that a computer stores, such as FFFFFFD6 for −42 in 32 bits, which is what you need when writing bit masks, reading disassembly or filling a protocol field. Binary, octal and base 36 are shown at the same time, and the custom row covers any base up to 36. All rows can be edited, so if you later have a hex value to decode, type it into the Hexadecimal row and the decimal updates.",
      howTo: {
        name: "How to Convert Decimal to Hex",
        description: "Convert in two steps.",
        steps: [
          { name: "Enter the decimal number", text: "Type it into the Decimal row. Commas and spaces are ignored." },
          { name: "Copy the hex", text: "Copy the Hexadecimal row. For negatives, pick a Bit width in Two's complement and copy the Hex pattern." },
        ],
      },
      faqs: [
        { question: "How do you convert decimal to hex by hand?", answer: "Divide by 16 repeatedly and note the remainders, using A–F for 10–15. Read them from last to first. For 500: 500→31 r4, 31→1 r15 (F), 1→0 r1, so 500 is 1F4." },
        { question: "How do I write a negative number in hex?", answer: "Use two's complement at a fixed width: add 2^n to the negative number. −1 in 32 bits is 2^32 − 1 = FFFFFFFF, and −42 is FFFFFFD6." },
        { question: "Why are hex colours written as six digits?", answer: "A colour like #FF8800 is three bytes, one each for red, green and blue, from 0 to 255 (00 to FF). Convert each channel's decimal value to two hex digits." },
        { question: "What is 255 in hex?", answer: "FF. 256 is 100, which is why byte values stop at FF." },
      ],
      keywords: ["decimal to hex", "decimal to hexadecimal", "decimal to hex converter", "convert decimal to hex", "number to hex", "negative decimal to hex"],
    },
  },
  {
    slug: "uuid-v7-generator",
    baseToolId: "uuid-generator",
    label: "UUID v7",
    toolProps: { version: "v7" },
    definition: {
      name: "UUID v7 Generator",
      description: "Generate time-ordered UUID v7 IDs in bulk and decode the timestamp inside any v7.",
      seoTitle: "UUID v7 Generator (Time-Ordered UUIDs)",
      seoDescription:
        "Generate UUID v7 IDs that sort by creation time, in bulk and in any format, and decode the millisecond timestamp in any v7. Free, per RFC 9562, in your browser.",
      seoH1: "UUID v7 Generator",
      introParagraph:
        "UUID version 7, standardised in RFC 9562 in 2024, puts a 48-bit Unix timestamp in milliseconds at the front of the ID and fills the rest with random bits. The result is still a normal 128-bit UUID that fits any uuid column, but new IDs sort after old ones. That matters for databases: inserting random v4 keys scatters writes across a B-tree index, while v7 keys append near the end, which keeps indexes smaller and inserts faster in databases such as PostgreSQL and MySQL. This generator follows the RFC's monotonic counter method, so a batch of up to 500 IDs made in the same millisecond is still in strict order. Format them in lowercase or UPPERCASE, with or without hyphens, in braces or with a urn:uuid: prefix. Paste any v7 into the decoder to read back the exact time it was created, which is also a reminder that v7 IDs reveal their creation time.",
      howTo: {
        name: "How to Generate UUID v7",
        description: "Generate time-ordered UUIDs in three steps.",
        steps: [
          { name: "Keep v7 selected", text: "Version is set to v7 time-ordered. Choose How many you need." },
          { name: "Format them", text: "Tick UPPERCASE, Hyphens, {Braces} or urn:uuid: prefix as required." },
          { name: "Copy and check", text: "Copy all or Download. Paste one into Validate or decode a UUID to see its timestamp." },
        ],
      },
      faqs: [
        { question: "What is UUID v7?", answer: "A UUID layout from RFC 9562: 48 bits of Unix time in milliseconds, 4 version bits (0111), 12 bits of random or counter data, 2 variant bits and 62 random bits. It sorts by creation time while staying unique." },
        { question: "Is UUID v7 better than v4 for primary keys?", answer: "Usually yes. Time-ordered keys keep B-tree indexes compact and reduce page splits, so inserts are faster and indexes smaller. Use v4 if you must not reveal when a record was created." },
        { question: "Do databases support UUID v7?", answer: "Any database with a UUID or 16-byte binary column stores v7, because it is the same 128-bit format. PostgreSQL 18 adds a built-in uuidv7() function, and libraries exist for most languages." },
        { question: "Can two v7 UUIDs made in the same millisecond collide?", answer: "Very unlikely. Each still has at least 62 random bits, plus up to 12 more in the counter field, and this generator uses that counter within a millisecond so a batch keeps its order." },
      ],
      keywords: ["uuid v7 generator", "uuidv7", "generate uuid v7", "time ordered uuid", "sortable uuid", "uuid v7 online", "rfc 9562 uuid"],
    },
  },
  {
    slug: "md5-generator",
    baseToolId: "hash-generator",
    label: "MD5",
    toolProps: { alg: "md5" },
    definition: {
      name: "MD5 Hash Generator",
      description: "Generate the MD5 hash of any text, with HMAC-MD5 and a checksum comparison.",
      seoTitle: "MD5 Hash Generator Online",
      seoDescription:
        "Generate an MD5 hash of any text instantly as hex or Base64, with HMAC-MD5 and a check against an expected checksum. Free, private and runs in your browser.",
      seoH1: "MD5 Hash Generator",
      introParagraph:
        "MD5 turns any text into a 128-bit fingerprint, written as 32 hex characters. It is still everywhere: download checksums, cache keys, ETags, Gravatar URLs, deduplication and older APIs that sign requests with it. Type or paste text and the MD5 appears at the top of the list as you type, with SHA-1, SHA-256, SHA-384 and SHA-512 underneath in case you need to compare. Text is encoded as UTF-8 before hashing, so the result matches md5sum on a file containing the same text, PHP's md5() and Python's hashlib.md5 on UTF-8 bytes. Switch Input is to Hex bytes or Base64 to hash binary data, and pick hex, HEX, Base64 or Base64URL output. HMAC-MD5 is one tick away for legacy request signing. Paste a known checksum into the compare box to confirm a match. Keep in mind that MD5 is broken for security, so use it only where nobody is trying to forge a collision.",
      howTo: {
        name: "How to Generate an MD5 Hash",
        description: "Create an MD5 hash in three steps.",
        steps: [
          { name: "Enter text", text: "Type or paste into Text to hash, or click Sample." },
          { name: "Choose the format", text: "Pick hex, HEX, Base64 or Base64URL. Tick HMAC (keyed hash) for HMAC-MD5." },
          { name: "Copy or verify", text: "Copy the MD5 row, or paste an expected value into Compare with expected hash." },
        ],
      },
      faqs: [
        { question: "Can an MD5 hash be decrypted?", answer: "No. MD5 is a one-way hash, not encryption. Sites that claim to decrypt MD5 look the hash up in tables of common inputs, which works only for short or common strings." },
        { question: "Is MD5 secure?", answer: "No. Researchers have produced MD5 collisions on purpose since 2004 and forged certificates with them. Use it only for non-security checksums. For security use SHA-256 or better, and bcrypt or Argon2 for passwords." },
        { question: "What is the MD5 of an empty string?", answer: "d41d8cd98f00b204e9800998ecf8427e. If you see this value, the input you hashed was empty." },
        { question: "Why does md5sum give a different result for my text?", answer: "echo adds a newline. Use echo -n \"text\" | md5sum, or make sure the file has no trailing newline. Also check the file is saved as UTF-8." },
      ],
      keywords: ["md5 generator", "md5 hash generator", "md5 online", "generate md5 hash", "string to md5", "md5 checksum", "hmac md5"],
    },
  },
  {
    slug: "sha256-generator",
    baseToolId: "hash-generator",
    label: "SHA-256",
    toolProps: { alg: "sha256" },
    definition: {
      name: "SHA-256 Hash Generator",
      description: "Generate the SHA-256 hash of any text, with HMAC-SHA256 and expected-hash comparison.",
      seoTitle: "SHA-256 Hash Generator Online",
      seoDescription:
        "Generate a SHA-256 hash of any text as hex or Base64, with HMAC-SHA256 for webhooks and a check against an expected hash. Free, private and in your browser.",
      seoH1: "SHA-256 Hash Generator",
      introParagraph:
        "SHA-256 is the workhorse hash of modern software: it secures TLS certificates, Git's newer object format, Bitcoin, package lockfiles, Subresource Integrity and countless API signatures. Enter any text and its 64-character SHA-256 digest appears instantly, computed by your browser's built-in Web Crypto, with MD5, SHA-1, SHA-384 and SHA-512 listed underneath for comparison. The input is hashed as UTF-8, matching sha256sum, Python's hashlib.sha256 and Node's createHash on UTF-8 text, and you can hash raw hex or Base64 bytes instead. Choose hex for checksums, or Base64 for formats such as Subresource Integrity attributes. Tick HMAC to produce HMAC-SHA256, the scheme used to sign webhooks and API requests, with a key given as text, hex or Base64. Paste the signature you received into Compare with expected hash to confirm it matches, without your secret or data leaving your device.",
      howTo: {
        name: "How to Generate a SHA-256 Hash",
        description: "Create a SHA-256 or HMAC-SHA256 in three steps.",
        steps: [
          { name: "Enter text", text: "Type or paste into Text to hash. Use Input is for hex or Base64 bytes." },
          { name: "Set options", text: "Pick the Output format. Tick HMAC (keyed hash) and enter the Secret key for HMAC-SHA256." },
          { name: "Copy or compare", text: "Copy the SHA-256 row, or paste a value into Compare with expected hash." },
        ],
      },
      faqs: [
        { question: "How long is a SHA-256 hash?", answer: "256 bits, which is 32 bytes, written as 64 hexadecimal characters or 44 Base64 characters with padding." },
        { question: "Can SHA-256 be reversed?", answer: "No. There is no known way to get the input back from a SHA-256 digest other than guessing inputs and hashing them, which is impractical for anything that is not short or predictable." },
        { question: "How do I verify a webhook's HMAC-SHA256 signature?", answer: "Hash the raw request body exactly as received, using HMAC-SHA256 with your webhook secret, and compare it with the signature header in the encoding the provider uses, usually hex or Base64. Any change to the body, even whitespace, changes the result." },
        { question: "Is SHA-256 good for storing passwords?", answer: "Not on its own. It is designed to be fast, which helps attackers try billions of guesses. Store passwords with a slow, salted algorithm such as Argon2id, scrypt or bcrypt." },
      ],
      keywords: ["sha256 generator", "sha256 hash generator", "sha256 online", "sha-256 hash", "string to sha256", "hmac sha256 generator", "sha256 checksum"],
    },
  },
  {
    slug: "hmac-generator",
    baseToolId: "hash-generator",
    label: "HMAC",
    toolProps: { alg: "sha256", hmac: true },
    definition: {
      name: "HMAC Generator",
      description: "Compute HMAC-SHA256, SHA-512, SHA-1 or MD5 of a message with a secret key.",
      seoTitle: "HMAC Generator: SHA256, SHA512, MD5",
      seoDescription:
        "Generate HMAC-SHA256, HMAC-SHA512, HMAC-SHA1 and HMAC-MD5 with a text, hex or Base64 key, and verify webhook signatures. Free; your key stays in your browser.",
      seoH1: "HMAC Generator",
      introParagraph:
        "An HMAC is a hash that only someone holding the secret key can produce, which is why payment gateways, chat platforms and cloud APIs use it to sign webhooks and requests. Enter the message and your secret key and you get the HMAC with SHA-256, SHA-512, SHA-384, SHA-1 and MD5 at the same time, so you can see which one a provider uses without guessing. Keys can be typed as plain text or pasted as hex or Base64, which matters because many services hand out secrets in an encoded form and expect the decoded bytes. Choose hex, HEX, Base64 or Base64URL output to match the signature header you are comparing against, then paste that header into Compare with expected hash to confirm it. The message is hashed as UTF-8, exactly as most server libraries do. Everything runs in your browser (Web Crypto for the SHA family, a bundled library for MD5), so the secret key never leaves your device.",
      howTo: {
        name: "How to Generate an HMAC",
        description: "Compute and verify an HMAC in three steps.",
        steps: [
          { name: "Enter the message", text: "Paste the exact message or request body into Text to hash." },
          { name: "Add the secret key", text: "Type it into Secret key and set Key is to Text, Hex or Base64 to match how the key was given to you." },
          { name: "Compare", text: "Pick the Output format and paste the received signature into Compare with expected hash." },
        ],
      },
      faqs: [
        { question: "What is the difference between a hash and an HMAC?", answer: "Anyone can compute a plain hash of a message, so it only detects accidental changes. An HMAC (RFC 2104) also needs the secret key, so it proves the message came from someone who has the key and was not altered." },
        { question: "Why doesn't my HMAC match the provider's signature?", answer: "Check four things: you hashed the raw body byte for byte (not re-serialised JSON), the key is in the right form (text vs Base64 or hex), the algorithm matches, and the output encoding (hex vs Base64) matches the header." },
        { question: "How long should an HMAC key be?", answer: "At least as long as the hash output: 32 random bytes for HMAC-SHA256 and 64 for HMAC-SHA512. Longer keys than the hash's block size are hashed first and add no strength." },
        { question: "Is HMAC-MD5 or HMAC-SHA1 still safe?", answer: "HMAC remains secure even with MD5 and SHA-1 because its security does not depend on collision resistance, but both are deprecated. Prefer HMAC-SHA256 for anything new." },
      ],
      keywords: ["hmac generator", "hmac sha256 generator", "hmac online", "hmac sha512", "generate hmac", "hmac calculator", "verify hmac signature"],
    },
  },
];
