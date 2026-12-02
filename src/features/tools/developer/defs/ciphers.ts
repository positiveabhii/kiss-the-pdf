import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

export const defs: ToolDefinition[] = [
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
      "Convert text to Unicode escape sequences for JavaScript, Python, JSON, HTML or CSS, and decode \\u escapes back to readable text. Free and runs in your browser.",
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
      "Convert text to Unicode code points in U+ notation, hex or decimal, with UTF-8 and UTF-16 bytes for each character, or turn code points back into text. Free.",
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
      "Base32 encoder and decoder for RFC 4648, Base32hex and Crockford alphabets. UTF-8 text or hex bytes, padding on or off, runs privately in your browser. Free.",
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
          "Standard RFC 4648 Base32 uses A–Z and 2–7, plus = for padding. Digits 0, 1, 8 and 9 are left out because they look like O, I, B and g. Base32hex uses 0–9 and A–V instead.",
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
      "Encode and decode ROT13 instantly, plus Caesar shifts 1–25, ROT5 digits, ROT18 and ROT47. Includes a brute-force view of every shift. Free, works in your browser.",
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
          "No. ROT13 has no key and anyone can reverse it instantly. It is meant to hide spoilers or puzzle answers from a casual glance, not to protect information. Use real encryption for secrets.",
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
    relatedTools: ["caesar-cipher", "morse-code-translator", "base64-encoder", "password-generator"],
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
      "Translate text to Morse code and Morse to text, play it as sound at 5–40 WPM with Farnsworth spacing, and download the audio as WAV. Free, works offline.",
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
        { name: "Listen", text: "Press Play to hear the code and watch the lamp. Change Speed (WPM), Tone (Hz) or turn on Farnsworth spacing." },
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
];

export const variants: ToolVariant[] = [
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
        "Decode Base32 to readable text or hex bytes. Handles RFC 4648, Base32hex and Crockford, missing padding, spaces and lowercase. Free and private, in your browser.",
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
            "Standard Base32 uses only capital letters and the digits 2–7, and its padded length is a multiple of 8. [Base64](/base64-decoder) mixes upper and lower case, uses all ten digits and + / or - _, and its padded length is a multiple of 4.",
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
        "Encrypt and decrypt a Caesar cipher with any shift from 1 to 25, or crack an unknown shift by viewing all 25 with the likeliest highlighted. Free, in your browser.",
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
];
