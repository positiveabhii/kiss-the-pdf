import type { BlogPost } from "./types";

export const developerDataPosts: BlogPost[] = [
  // ---------------------------------------------------------------------------
  // 1. What is a JWT
  // ---------------------------------------------------------------------------
  {
    slug: "what-is-a-jwt",
    category: "Explainers",
    title: "What Is a JWT? JSON Web Tokens Explained Simply",
    seoTitle: "What Is a JWT? JSON Web Tokens Explained",
    description:
      "A JWT is a signed token with a header, payload and signature. Learn how the three parts work, what exp, iat and sub mean, and why decoding is not verifying.",
    summary:
      "A JWT (JSON Web Token) is a compact, URL-safe string with three parts separated by dots: a header, a payload of claims and a signature. The header and payload are just Base64url-encoded JSON, so anyone can read them. The signature lets a server check that the token was issued by someone holding the key and has not been changed since.",
    coverLine: "Header, payload, signature: what a JWT really is",
    tags: ["developers", "security", "json", "privacy"],
    keywords: ["what is a jwt", "jwt explained", "json web token", "jwt decode", "hs256 vs rs256", "jwt claims"],
    published: "2026-11-24",
    sections: [
      {
        heading: "What is a JWT, in plain terms?",
        blocks: [
          {
            type: "p",
            text: "A JSON Web Token is a small piece of text that carries a few facts about a user or a client, plus proof of who wrote those facts. It is defined in **RFC 7519**. After you log in, many APIs hand your app a JWT, and your app sends it back on every request, usually in the header **Authorization: Bearer <token>**. The server reads the facts inside and checks the signature instead of looking up a session in a database.",
          },
          {
            type: "p",
            text: "A real token looks like three blocks of random characters joined by dots: **xxxxx.yyyyy.zzzzz**. The first block is the header, the second is the payload and the third is the signature. You can paste one into the [JWT Decoder](/jwt-decoder) to see all three parts laid out, with time claims converted to dates.",
          },
          {
            type: "tip",
            text: "**The most important fact about JWTs:** a normal signed JWT is not encrypted. Anyone who has the token can read its payload. Never put passwords, card numbers or anything secret inside one.",
          },
        ],
      },
      {
        heading: "The three parts: header, payload and signature",
        blocks: [
          {
            type: "table",
            caption: "Anatomy of a JWT",
            headers: ["Part", "What it contains", "Example (decoded)"],
            rows: [
              ["Header", "The signing algorithm and token type, sometimes a key ID (kid)", "{\"alg\": \"HS256\", \"typ\": \"JWT\"}"],
              ["Payload", "The claims: who the token is about, who issued it, when it expires, plus any custom fields", "{\"sub\": \"user_42\", \"exp\": 1767225600}"],
              ["Signature", "A cryptographic signature over the first two parts, made with a secret or a private key", "Binary bytes, shown as Base64url"],
            ],
          },
          {
            type: "p",
            text: "The header and payload are JSON objects encoded with **Base64url**, a variant of Base64 that swaps + and / for - and _ and usually drops the = padding, so the token is safe inside URLs and HTTP headers. Base64url is an encoding, not a lock: reversing it takes one function call. Our [Base64 explainer](/blog/what-is-base64-encoding) covers why.",
          },
          {
            type: "p",
            text: "The signature is computed over the exact text **header.payload**. Change a single character in the payload, say a user ID or a role, and the signature no longer matches. That is the whole security model: the content is readable, but it cannot be altered without the key.",
          },
        ],
      },
      {
        heading: "What do exp, iat, sub and aud mean?",
        blocks: [
          {
            type: "p",
            text: "RFC 7519 registers a handful of short claim names. None are mandatory, but most identity providers use them, and libraries check several automatically.",
          },
          {
            type: "table",
            headers: ["Claim", "Name", "Meaning"],
            rows: [
              ["iss", "Issuer", "Who created the token, often the URL of the login server"],
              ["sub", "Subject", "Who the token is about, usually a user ID"],
              ["aud", "Audience", "Which API or app the token is meant for; a server should reject tokens meant for someone else"],
              ["exp", "Expiration time", "After this moment the token must be rejected"],
              ["nbf", "Not before", "Before this moment the token must be rejected"],
              ["iat", "Issued at", "When the token was created"],
              ["jti", "JWT ID", "A unique ID, useful for blocking a specific token"],
            ],
          },
          {
            type: "p",
            text: "The time claims are **Unix timestamps in seconds**, not milliseconds. An exp of 1767225600 means 1 January 2026, 00:00 UTC. If you have ever seen a token rejected as expired the moment it was issued, a milliseconds-vs-seconds mix-up is a likely cause; see [Unix timestamps explained](/blog/unix-timestamp-explained) or check the number in the [Timestamp Converter](/timestamp-converter).",
          },
        ],
      },
      {
        heading: "HS256 vs RS256: which signing algorithm?",
        blocks: [
          {
            type: "p",
            text: "The alg field in the header says how the signature was made. The two you will meet most are HS256 and RS256, and the difference is who holds which key.",
          },
          {
            type: "table",
            headers: ["", "HS256", "RS256"],
            rows: [
              ["Type", "HMAC with SHA-256 (symmetric)", "RSA signature with SHA-256 (asymmetric)"],
              ["Keys", "One shared secret signs and verifies", "A private key signs; a public key verifies"],
              ["Who can verify", "Only parties that know the secret, who could also forge tokens", "Anyone with the public key, who still cannot forge tokens"],
              ["Typical use", "A single backend that issues and checks its own tokens", "Identity providers (OAuth, OpenID Connect) whose tokens many services check"],
            ],
          },
          {
            type: "p",
            text: "ES256 (elliptic curve) and EdDSA (Ed25519) are asymmetric like RS256 but with much shorter keys and signatures. For HS256, the secret must be long and random: RFC 7518 requires a key at least as long as the hash output, which is 256 bits for HS256. A short, guessable secret can be brute-forced offline from a single captured token.",
          },
        ],
      },
      {
        heading: "Decoding a JWT is not the same as verifying it",
        blocks: [
          {
            type: "p",
            text: "Decoding means reading the header and payload. It needs no key and proves nothing. Verifying means recomputing the signature with the secret or public key and checking it matches, then checking exp, nbf, iss and aud. Only a verified token should be trusted.",
          },
          {
            type: "list",
            items: [
              "**Never trust a decoded payload on the server.** Use a maintained JWT library and call its verify function, not a decode helper.",
              "**Pin the algorithm.** Tell the library which alg you expect. Historic bugs let attackers send alg: none, or swap RS256 for HS256 and sign with the public key as the HMAC secret.",
              "**Keep tokens short-lived.** A JWT cannot easily be revoked before exp, so access tokens commonly live minutes, not days, with refresh tokens for longer sessions.",
              "**Store them carefully in browsers.** Anything readable by JavaScript, such as localStorage, can be stolen by a cross-site scripting bug. Many teams prefer HttpOnly cookies.",
            ],
          },
        ],
      },
      {
        heading: "How to decode a JWT safely",
        blocks: [
          {
            type: "p",
            text: "A JWT from production is a live credential: whoever holds it can call the API as that user until it expires. Pasting it into a website that sends it to a server hands it to a stranger. Use a tool that decodes locally.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Copy the token",
                text: "Take it from the Authorization header in your browser's DevTools Network tab, a cookie, or a log line. Copy only the token, without the word Bearer.",
              },
              {
                title: "Paste it into the decoder",
                text: "Open the [JWT Decoder](/jwt-decoder). The header, payload and a claims table appear at once, with exp, nbf and iat shown as UTC dates and a banner saying whether the token is valid now or expired.",
              },
              {
                title: "Verify the signature if you need to",
                text: "Enter the HMAC secret for HS tokens, or paste the issuer's public key (PEM, certificate or JWK) for RS, PS, ES or EdDSA tokens. Verification uses your browser's Web Crypto, so the key stays on your device.",
              },
            ],
          },
          {
            type: "p",
            text: "To create test tokens for a local API or to reproduce an auth bug, the [JWT Generator](/jwt-generator) signs tokens with any of the standard algorithms and can generate a random secret or a test key pair. On the command line, splitting the token on dots and Base64url-decoding the middle part also works; the decoder just saves the steps. More browser-only tools are in our [developer tools roundup](/blog/free-developer-tools-that-run-in-your-browser).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is a JWT encrypted?",
        answer:
          "Usually not. A standard JWT is signed (JWS), which protects it from changes but leaves the header and payload readable by anyone who holds the token. Encrypted tokens exist as JWE, but most login and API tokens are signed only, so they should never contain secrets.",
      },
      {
        question: "What is the difference between a JWT and a session cookie?",
        answer:
          "A classic session cookie holds a random ID that the server looks up in its own store. A JWT carries the user data and expiry inside the token, so the server can check it without a lookup. The trade-off is that a JWT is hard to revoke before it expires.",
      },
      {
        question: "Can I decode a JWT without the secret?",
        answer:
          "Yes. The header and payload are Base64url-encoded JSON, so any decoder can read them without a key. The secret or public key is needed only to verify the signature, which is what proves the token is genuine and unchanged.",
      },
      {
        question: "Is it safe to paste a JWT into an online decoder?",
        answer:
          "Only if the decoder works entirely in your browser. A production token is a working credential until it expires, so sending it to a third-party server is a risk. KissThePDF's JWT Decoder decodes and verifies locally and does not upload the token.",
      },
    ],
    relatedTools: ["jwt-decoder", "jwt-generator", "base64-encoder", "timestamp-converter", "hash-generator"],
    relatedPosts: ["what-is-base64-encoding", "unix-timestamp-explained", "free-developer-tools-that-run-in-your-browser"],
  },

  // ---------------------------------------------------------------------------
  // 2. How to format JSON safely
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-format-json-safely",
    category: "How-To",
    title: "How to Format JSON Online Without Leaking Secrets",
    seoTitle: "JSON Formatter Online: How to Format JSON Safely",
    description:
      "Format, validate and minify JSON without pasting API keys into someone else's server. Why upload-based formatters are risky and how to format JSON locally.",
    summary:
      "To format JSON safely, use a formatter that runs entirely in your browser or on your own machine, such as KissThePDF's JSON Formatter, jq, Python's json.tool or your code editor. Paste the JSON, pick an indent, and fix any error at the reported line and column. Avoid tools that upload or save your input, because API responses often contain tokens and personal data.",
    coverLine: "Pretty-print JSON without handing over your keys",
    tags: ["json", "developers", "privacy", "free-tools", "security"],
    keywords: ["json formatter online", "format json", "json beautifier", "json pretty print", "is it safe to use online json formatter"],
    published: "2026-11-24",
    sections: [
      {
        heading: "The quick way to format JSON",
        blocks: [
          {
            type: "p",
            text: "Formatting (or pretty-printing) JSON means adding line breaks and indentation so that each key and nested object sits on its own line. The data does not change, only the whitespace. Any good formatter will also tell you when the input is not valid JSON, which is often the real reason you opened one.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Paste or open the JSON",
                text: "Open the [JSON Formatter](/json-formatter) and paste an API response, config file or log line, or open a .json file.",
              },
              {
                title: "Pick the indent",
                text: "Choose 2 spaces, 4 spaces or tabs. Turn on Sort keys if you want every object alphabetized, which makes two responses easier to compare.",
              },
              {
                title: "Fix errors, then copy",
                text: "If the JSON is broken, the formatter shows the line, the column and the cause, such as a trailing comma or a missing quote. Fix it, then copy or download the result.",
              },
            ],
          },
          {
            type: "p",
            text: "All of this runs in your browser. The JSON is parsed by your own device and never uploaded, which is the point of the rest of this article.",
          },
        ],
      },
      {
        heading: "Why pasting JSON into an online formatter can be risky",
        blocks: [
          {
            type: "p",
            text: "The JSON people format is rarely harmless sample data. It is a response copied from DevTools while debugging, a config file, or a webhook payload. Those regularly contain:",
          },
          {
            type: "list",
            items: [
              "**Access tokens and API keys**: bearer tokens, session IDs, cloud credentials in config files.",
              "**Personal data**: names, emails, phone numbers and addresses of real customers, which privacy laws such as the GDPR or India's DPDP Act expect you to protect.",
              "**Internal details**: hostnames, database IDs, feature flags and error traces that help an attacker map your systems.",
            ],
          },
          {
            type: "p",
            text: "Many web formatters send your input to their server to process it, and some offer a save or share button that stores the JSON under a URL. Security researchers have reported cases where such saved snippets were publicly browsable and contained live credentials. Even when a site is well run, you cannot see its logs, its retention policy in practice, or who else can read them.",
          },
          {
            type: "tip",
            text: "**A simple rule:** if the JSON came from production, treat it like a password. Format it somewhere that cannot send it anywhere, and rotate any key you suspect has been pasted into an unknown site.",
          },
        ],
      },
      {
        heading: "How to tell whether a formatter uploads your data",
        blocks: [
          {
            type: "p",
            text: "Privacy claims on a web page are easy to write. You can check the behaviour yourself in about a minute.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Open DevTools before you paste",
                text: "Press F12 (or Cmd+Option+I on a Mac), open the Network tab and clear it.",
              },
              {
                title: "Paste some harmless test JSON and format it",
                text: "Watch for new requests. A local tool makes none, or only loads its own scripts. A request that carries your JSON in its payload means the data left your machine.",
              },
              {
                title: "Try it offline",
                text: "Once the page has loaded, disconnect from the network and format again. A browser-only tool keeps working; a server-based one fails.",
              },
              {
                title: "Avoid share and save buttons",
                text: "Any feature that gives you a link to your JSON has, by definition, stored it somewhere.",
              },
            ],
          },
          {
            type: "p",
            text: "We explain how in-browser processing works in [how browser-based tools work](/blog/how-browser-based-pdf-tools-work); the same approach applies to JSON. Our [privacy page](/docs/privacy) lists exactly what the site does and does not collect.",
          },
        ],
      },
      {
        heading: "Format, validate, minify, view and compare JSON locally",
        blocks: [
          {
            type: "p",
            text: "Formatting is one job among several. These KissThePDF tools all run in the browser:",
          },
          {
            type: "table",
            headers: ["Tool", "Use it when", "What it does"],
            rows: [
              ["[JSON Formatter](/json-formatter)", "You need readable JSON", "Beautifies with 2 or 4 spaces or tabs, sorts keys, reports errors by line and column"],
              ["[JSON Validator](/json-validator)", "The JSON will not parse", "Explains the error in plain words and offers a Fix JSON button for single quotes, comments, trailing commas and Python True/False/None"],
              ["[JSON Minifier](/json-minifier)", "You need one compact line", "Removes all unneeded whitespace and shows the bytes saved"],
              ["[JSON Viewer](/json-viewer)", "The document is large or deep", "Collapsible tree with search and copyable JSONPath or JSON Pointer paths"],
              ["[JSON Diff](/json-diff)", "Two responses look different", "Compares by meaning, ignoring key order and whitespace, and lists every changed path"],
            ],
          },
          {
            type: "p",
            text: "If your JSON is headed for a spreadsheet, see [how to convert CSV to JSON](/blog/how-to-convert-csv-to-json), which also covers the reverse direction.",
          },
        ],
      },
      {
        heading: "Formatting JSON without any website",
        blocks: [
          {
            type: "p",
            text: "You may not need a web tool at all. These built-in options are just as private and often faster if you already live in a terminal or editor:",
          },
          {
            type: "list",
            items: [
              "**jq**: jq . data.json pretty-prints a file, and jq -c . minifies it. jq is also the best choice for filtering and reshaping large JSON.",
              "**Python**: python -m json.tool data.json formats a file with nothing to install beyond Python itself.",
              "**Node.js**: JSON.stringify(value, null, 2) produces 2-space indented output.",
              "**VS Code**: open a .json file and run Format Document (Shift+Alt+F on Windows and Linux, Shift+Option+F on macOS).",
              "**Firefox**: open a JSON URL or file and its built-in viewer shows a collapsible tree and a Pretty Print button.",
            ],
          },
          {
            type: "p",
            text: "A browser tool earns its place when you want error explanations, a one-click repair of almost-JSON, a searchable tree or a semantic diff without installing anything, or when you are on a machine that is not yours.",
          },
        ],
      },
      {
        heading: "Common JSON errors and how to fix them",
        blocks: [
          {
            type: "table",
            headers: ["Error", "Example", "Fix"],
            rows: [
              ["Trailing comma", "{\"a\": 1,}", "Remove the comma before the closing bracket"],
              ["Single quotes", "{'a': 1}", "JSON strings and keys need double quotes"],
              ["Unquoted key", "{a: 1}", "Quote the key: {\"a\": 1}"],
              ["Comments", "// note", "Strict JSON has no comments; remove them or use JSON5 or YAML"],
              ["Python literals", "True, None", "Use true, false and null"],
              ["Unescaped character", "A raw line break inside a string", "Escape it as \\n, or use the [JSON Escape](/json-escape) tool"],
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is it safe to use an online JSON formatter?",
        answer:
          "It depends on where the formatting happens. A formatter that runs entirely in your browser never sends the JSON anywhere. One that processes or saves input on a server can expose tokens and personal data. Check the Network tab in DevTools, and avoid share or save features for real data.",
      },
      {
        question: "Does formatting JSON change the data?",
        answer:
          "No. Formatting and minifying only add or remove whitespace between tokens, which JSON parsers ignore. Keys, values and array order stay exactly the same. Sorting keys changes the order of keys inside objects, which also does not change their meaning for standard parsers.",
      },
      {
        question: "What is the difference between a JSON formatter and a JSON validator?",
        answer:
          "A formatter rewrites valid JSON with indentation, and stops at the first error it meets. A validator focuses on correctness: it explains what is wrong, where, and can warn about issues such as duplicate keys. KissThePDF's JSON Validator can also repair common almost-JSON mistakes.",
      },
      {
        question: "How do I format JSON on the command line?",
        answer:
          "Use jq . file.json to pretty-print with jq, or python -m json.tool file.json if Python is installed. Both run locally. Add jq -c . to print compact single-line output instead.",
      },
    ],
    relatedTools: ["json-formatter", "json-validator", "json-viewer", "json-diff", "json-escape"],
    relatedPosts: ["free-developer-tools-that-run-in-your-browser", "how-to-convert-csv-to-json", "are-online-file-converters-safe"],
  },

  // ---------------------------------------------------------------------------
  // 3. Regex cheat sheet
  // ---------------------------------------------------------------------------
  {
    slug: "regex-cheat-sheet-for-beginners",
    category: "Explainers",
    title: "Regex Cheat Sheet for Beginners: Tokens, Flags and Patterns",
    seoTitle: "Regex Cheat Sheet for Beginners (With Examples)",
    description:
      "A regex cheat sheet for beginners: character classes, quantifiers, anchors, groups, flags and ready patterns, plus how JavaScript regex differs from others.",
    summary:
      "A regular expression is a pattern for finding text. The essentials are character classes such as \\d for a digit and \\w for a word character, quantifiers such as + (one or more) and ? (optional), anchors ^ and $ for the start and end, groups in parentheses, and flags such as g (global) and i (ignore case). Test each pattern against real examples before using it.",
    coverLine: "The regex tokens you actually need, on one page",
    tags: ["developers", "free-tools", "productivity", "data"],
    keywords: ["regex cheat sheet", "regular expression cheat sheet", "regex for beginners", "regex examples", "javascript regex"],
    published: "2026-11-25",
    sections: [
      {
        heading: "How to read a regular expression",
        blocks: [
          {
            type: "p",
            text: "A regex is read left to right, one token at a time. Most characters match themselves: the pattern cat finds the letters c, a, t in that order. A small set of characters have special meaning, and those are what this cheat sheet is about. Take ^\\d{3}-\\d{4}$: start of the string, exactly three digits, a hyphen, exactly four digits, end of the string. It matches 555-1234 and nothing longer.",
          },
          {
            type: "p",
            text: "The fastest way to learn is to type a pattern and watch it match. The [Regex Tester](/regex-tester) highlights every match and capture group live and explains invalid patterns in plain English.",
          },
        ],
      },
      {
        heading: "Character classes and special characters",
        blocks: [
          {
            type: "table",
            caption: "Matching single characters",
            headers: ["Token", "Matches", "Example"],
            rows: [
              [".", "Any character except a line break (unless the s flag is on)", "c.t matches cat, cot, c9t"],
              ["\\d", "A digit 0-9", "\\d\\d matches 42"],
              ["\\w", "A word character: letter, digit or underscore", "\\w+ matches user_01"],
              ["\\s", "Whitespace: space, tab, line break", "a\\sb matches a b"],
              ["\\D, \\W, \\S", "The opposite of \\d, \\w, \\s", "\\D matches any non-digit"],
              ["[abc]", "One of the listed characters", "gr[ae]y matches gray and grey"],
              ["[a-z]", "One character in the range", "[0-9a-f] matches one hex digit"],
              ["[^abc]", "Any character not listed", "[^,] matches anything but a comma"],
              ["\\", "Escapes a special character", "\\. matches a literal dot"],
            ],
          },
          {
            type: "p",
            text: "The characters that need a backslash to be matched literally are . * + ? ^ $ { } ( ) [ ] | / and the backslash itself. When you build a pattern from user input, escape it first; the [Regex Escape](/regex-escape) tool does this for JavaScript, Python, POSIX or inside a character class.",
          },
        ],
      },
      {
        heading: "Quantifiers, anchors and groups",
        blocks: [
          {
            type: "table",
            caption: "How many, where, and grouping",
            headers: ["Token", "Meaning", "Example"],
            rows: [
              ["*", "Zero or more of the previous item", "ab*c matches ac, abc, abbbc"],
              ["+", "One or more", "\\d+ matches 7 and 2026"],
              ["?", "Zero or one (optional)", "colou?r matches color and colour"],
              ["{n}", "Exactly n", "\\d{6} matches a 6-digit PIN code"],
              ["{n,m}", "Between n and m", "\\w{3,16} matches 3 to 16 word characters"],
              ["*? +? ??", "Lazy versions: match as little as possible", "<.+?> matches one HTML tag, not the whole line"],
              ["^", "Start of the string (or line, with the m flag)", "^Hello"],
              ["$", "End of the string (or line, with the m flag)", "\\.pdf$"],
              ["\\b", "Word boundary", "\\bcat\\b matches cat but not catalog"],
              ["(abc)", "Capturing group, numbered from 1", "(\\d{4})-(\\d{2}) captures year and month"],
              ["(?:abc)", "Non-capturing group", "(?:jpg|png) groups without capturing"],
              ["(?<name>abc)", "Named group", "(?<year>\\d{4})"],
              ["a|b", "Either a or b", "cat|dog"],
              ["(?=x) (?!x)", "Lookahead: followed by x, not followed by x", "\\d+(?=px) matches 12 in 12px"],
              ["(?<=x) (?<!x)", "Lookbehind: preceded by x, not preceded by x", "(?<=₹)\\d+ matches 500 in ₹500"],
            ],
          },
          {
            type: "tip",
            text: "**Greedy by default.** Quantifiers grab as much as they can, then give back. If a pattern matches far more than you expected, try the lazy form (add ?) or a negated class such as [^\"]* instead of .*.",
          },
        ],
      },
      {
        heading: "Regex flags explained",
        blocks: [
          {
            type: "table",
            caption: "JavaScript flags (most also exist elsewhere, sometimes under other names)",
            headers: ["Flag", "Name", "Effect"],
            rows: [
              ["g", "Global", "Find all matches, not just the first"],
              ["i", "Ignore case", "A matches a"],
              ["m", "Multiline", "^ and $ match at the start and end of every line"],
              ["s", "Dot-all", ". also matches line breaks"],
              ["u", "Unicode", "Treats emoji and other astral characters as one character and enables \\p{...} classes"],
              ["v", "Unicode sets", "A stricter u with set operations inside classes (newer engines only)"],
              ["y", "Sticky", "Match only at the exact position of lastIndex"],
              ["d", "Indices", "Reports start and end positions of each group"],
            ],
          },
        ],
      },
      {
        heading: "Common regex patterns you can copy",
        blocks: [
          {
            type: "p",
            text: "These are deliberately simple and readable. Real validation often needs more than a regex; for example, a regex cannot tell that 31 April does not exist.",
          },
          {
            type: "table",
            headers: ["Purpose", "Pattern", "Notes"],
            rows: [
              ["Digits only", "^\\d+$", "Rejects empty strings, spaces and signs"],
              ["Simple email shape", "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", "Checks the shape only; confirm by sending an email"],
              ["ISO date", "^\\d{4}-\\d{2}-\\d{2}$", "Shape only, so 2026-13-45 passes"],
              ["Indian mobile number", "^[6-9]\\d{9}$", "10 digits starting 6-9, without +91"],
              ["Indian PIN code", "^[1-9]\\d{5}$", "6 digits, first not zero"],
              ["Hex colour", "^#?(?:[0-9a-fA-F]{3}){1,2}$", "Matches #fff and #1a2b3c"],
              ["Trailing whitespace", "[ \\t]+$", "Use with the m flag to clean every line"],
              ["Two or more spaces", " {2,}", "Replace with a single space"],
            ],
          },
          {
            type: "p",
            text: "For tested patterns covering URLs, IP addresses, UUIDs, PAN, GSTIN, IFSC and more, with code for five languages, browse the [Regex Library](/regex-library). To run a search-and-replace with $1 or named groups and see the result before touching your code, use [Regex Replace](/regex-replace).",
          },
        ],
      },
      {
        heading: "How JavaScript regex differs from Python, PCRE and grep",
        blocks: [
          {
            type: "p",
            text: "The core syntax above is shared by almost every engine, but the details differ. If a pattern from Stack Overflow fails, check which flavour it was written for.",
          },
          {
            type: "list",
            items: [
              "**Named groups**: JavaScript and PCRE use (?<name>...). Python's re module has long used (?P<name>...), and replacements refer to groups as $<name> in JavaScript but \\g<name> in Python.",
              "**Lookbehind**: modern JavaScript engines accept variable-length lookbehind; Python's re requires fixed width.",
              "**Missing features in JavaScript**: no possessive quantifiers, no inline modifiers in older engines, and no \\A or \\Z anchors (use ^ and $ without the m flag).",
              "**grep and sed**: basic POSIX regex treats + ? { } ( ) | as literal unless escaped. Use grep -E (extended) or grep -P (Perl-compatible, where available) to get the familiar syntax.",
              "**Flags**: Python passes flags as arguments such as re.IGNORECASE instead of trailing letters.",
            ],
          },
          {
            type: "p",
            text: "The KissThePDF tester runs your browser's own JavaScript engine, so what you see is what Node.js and the browser will do. Other text and data tools are listed in our [developer tools roundup](/blog/free-developer-tools-that-run-in-your-browser).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What does .* mean in regex?",
        answer:
          "The dot matches any single character except a line break, and the star repeats it zero or more times, so .* matches any run of characters on a line, including nothing. Because it is greedy, it often matches more than intended; .*? is the lazy version.",
      },
      {
        question: "What is the difference between + and * in regex?",
        answer:
          "Both repeat the previous item. The plus sign needs at least one occurrence, while the star also accepts zero. So a+ matches a and aaa but not an empty string, whereas a* matches all three.",
      },
      {
        question: "How do I match a literal dot or bracket?",
        answer:
          "Put a backslash before it: \\. matches a dot and \\[ matches an opening square bracket. Inside a character class, most special characters lose their meaning, so [.] also matches a literal dot.",
      },
      {
        question: "Is regex the same in every programming language?",
        answer:
          "The basics are shared, but each engine differs in details such as named group syntax, lookbehind support, available flags and Unicode handling. Test a pattern in the same engine your code uses. A JavaScript tester shows exactly what browsers and Node.js will do.",
      },
    ],
    relatedTools: ["regex-tester", "regex-library", "regex-escape", "regex-match-extractor", "regex-splitter"],
    relatedPosts: ["free-developer-tools-that-run-in-your-browser", "how-to-remove-duplicate-rows-from-csv"],
  },

  // ---------------------------------------------------------------------------
  // 4. cURL to fetch and Python
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-convert-curl-to-fetch-and-python",
    category: "How-To",
    title: "How to Convert cURL to fetch, Axios and Python requests",
    seoTitle: "How to Convert cURL to Python requests and fetch",
    description:
      "Turn a cURL command into JavaScript fetch, Axios or Python requests code. See how -X, -H, -d, -u, -F and -L map to each language, with short examples.",
    summary:
      "To convert cURL to code, map each option to the language's equivalent: -X sets the method, -H adds headers, -d or --json sets the body, -u becomes basic auth and -L means follow redirects. A cURL converter does this automatically: paste the command, choose fetch, Axios or Python requests, check any warnings, and copy the generated code.",
    coverLine: "From a cURL command to working fetch or Python code",
    tags: ["developers", "free-tools", "privacy", "json"],
    keywords: ["convert curl to python requests", "curl to fetch", "curl to python", "curl to axios", "curl converter"],
    published: "2026-11-25",
    sections: [
      {
        heading: "The fastest way to convert a cURL command",
        blocks: [
          {
            type: "p",
            text: "API documentation and browser DevTools both hand you requests as cURL commands. Your app needs the same request in JavaScript or Python. You can translate it by hand, but a converter is quicker and catches the awkward bits such as quoting, form uploads and basic auth.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Copy the command",
                text: "From API docs, or from DevTools: Network tab, right-click a request, Copy, Copy as cURL.",
              },
              {
                title: "Paste it into the converter",
                text: "Open the [cURL Converter](/curl-converter) and paste. It reads the command the way a shell does, including single and double quotes, backslash line breaks and the ^ escapes of Windows cmd.",
              },
              {
                title: "Pick a target and copy",
                text: "Choose fetch, Node.js, Axios, Python, Go, PHP or HTTPie. Read any warnings about options that could not be carried over, then copy or download the code.",
              },
            ],
          },
          {
            type: "tip",
            text: "**Commands copied from DevTools include your cookies and auth headers.** The KissThePDF converter parses the command in your browser and never executes the request, so those values stay on your device. Still, strip real tokens before pasting code into tickets or chat.",
          },
        ],
      },
      {
        heading: "How cURL options map to fetch and Python requests",
        blocks: [
          {
            type: "table",
            caption: "The options you will meet most often",
            headers: ["cURL", "Meaning", "JavaScript fetch", "Python requests"],
            rows: [
              ["-X POST", "HTTP method", "method: \"POST\"", "requests.post(...)"],
              ["-H \"Key: value\"", "Request header", "headers: { Key: \"value\" }", "headers={\"Key\": \"value\"}"],
              ["-d 'a=1&b=2'", "Form body; implies POST and form content type", "body: new URLSearchParams(...)", "data={\"a\": \"1\", \"b\": \"2\"}"],
              ["--json '{...}'", "JSON body with JSON headers", "body: JSON.stringify(obj)", "json=obj"],
              ["-u user:pass", "Basic authentication", "Authorization: Basic header with btoa", "auth=(\"user\", \"pass\")"],
              ["-F file=@a.png", "Multipart upload", "body: formData", "files={\"file\": open(...)}"],
              ["-G with -d", "Send data as query string", "Append to the URL", "params={...}"],
              ["-L", "Follow redirects", "Followed by default", "Followed by default for most methods"],
              ["-k", "Skip TLS verification", "Not possible in browsers", "verify=False (testing only)"],
            ],
          },
          {
            type: "p",
            text: "Two defaults trip people up. Plain curl does **not** follow redirects unless you pass -L, while fetch and requests do. And curl -d without a Content-Type header sends application/x-www-form-urlencoded, not JSON, even if the body looks like JSON.",
          },
        ],
      },
      {
        heading: "Example: cURL to JavaScript fetch",
        blocks: [
          {
            type: "p",
            text: "Take a typical POST with a bearer token and a JSON body:",
          },
          {
            type: "p",
            text: "curl -X POST https://api.example.com/v1/items -H \"Authorization: Bearer TOKEN\" -H \"Content-Type: application/json\" -d '{\"name\":\"pen\",\"qty\":2}'",
          },
          {
            type: "p",
            text: "In fetch, the URL is the first argument and everything else goes in an options object: await fetch(\"https://api.example.com/v1/items\", { method: \"POST\", headers: { Authorization: \"Bearer TOKEN\", \"Content-Type\": \"application/json\" }, body: JSON.stringify({ name: \"pen\", qty: 2 }) }).",
          },
          {
            type: "list",
            items: [
              "Writing the body as an object and calling JSON.stringify is easier to edit than an escaped string, and the converter does this for you.",
              "fetch does not throw on 4xx or 5xx responses. Check response.ok before reading await response.json().",
              "In a browser, the request is subject to CORS; curl is not. If the API does not allow your origin, the same request that works in a terminal will fail in the page.",
            ],
          },
          {
            type: "p",
            text: "If you prefer Axios, the same request is axios.post(url, { name: \"pen\", qty: 2 }, { headers: { Authorization: \"Bearer TOKEN\" } }). Axios serializes the object to JSON and sets the content type, and it does throw on error status codes.",
          },
        ],
      },
      {
        heading: "Example: cURL to Python requests",
        blocks: [
          {
            type: "p",
            text: "The same command in Python requests is shorter, because the json= argument serializes the body and sets the Content-Type header for you:",
          },
          {
            type: "p",
            text: "r = requests.post(\"https://api.example.com/v1/items\", headers={\"Authorization\": \"Bearer TOKEN\"}, json={\"name\": \"pen\", \"qty\": 2}, timeout=10)",
          },
          {
            type: "list",
            items: [
              "Use **json=** for JSON bodies and **data=** for form bodies. Passing a JSON string to data= sends it, but without the JSON content type unless you set the header.",
              "requests has **no default timeout**, so a stuck server can hang your script. Always pass timeout=.",
              "Call r.raise_for_status() to turn 4xx and 5xx responses into exceptions, and r.json() to parse the reply.",
              "Basic auth from -u becomes auth=(\"user\", \"pass\"); cookies from -b become cookies={...}.",
            ],
          },
        ],
      },
      {
        heading: "Generating code without a cURL command",
        blocks: [
          {
            type: "p",
            text: "Sometimes there is no command to start from, only a description in API docs. The [HTTP Request Code Generator](/http-request-code-generator) lets you fill in the method, URL, query parameters, headers, Basic or Bearer auth and a JSON, form, multipart or raw body, and writes the request in cURL, fetch, Node.js, Axios, HTTPie, Python, Go and PHP at once. Shortcuts open it on one language: the [fetch code generator](/fetch-code-generator), the [Axios code generator](/axios-code-generator) and the [cURL command generator](/curl-command-generator).",
          },
          {
            type: "p",
            text: "Nothing is sent from these pages, so there are no CORS errors and you can type real tokens safely. Run the generated code yourself. If the response is a wall of JSON, paste it into the [JSON Formatter](/json-formatter); our guide to [formatting JSON safely](/blog/how-to-format-json-safely) explains why it matters where you paste it.",
          },
        ],
      },
      {
        heading: "When a hand-written conversion is better",
        blocks: [
          {
            type: "p",
            text: "Converters translate what the command says, not what your app needs. A few things are worth doing by hand afterwards:",
          },
          {
            type: "list",
            items: [
              "Move tokens and API keys into environment variables instead of leaving them in code.",
              "Remove headers copied from the browser that the API does not need, such as sec-ch-ua, user-agent and accept-language.",
              "Add retries, timeouts and error handling that suit your app.",
              "Options with no equivalent, such as a proxy, a connection timeout or a body read from a file with -d @file, are listed as warnings by the converter rather than silently dropped. Handle them in your own code.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert a cURL command to Python requests?",
        answer:
          "Map -X to the requests function (requests.post, requests.get), -H to headers=, a JSON body to json=, a form body to data=, -u to auth= and -k to verify=False. A cURL converter does this automatically: paste the command, choose Python and copy the generated code.",
      },
      {
        question: "Does fetch follow redirects like curl -L?",
        answer:
          "Yes. fetch follows redirects by default, while plain curl does not follow them unless you add -L. Python requests and Axios in Node.js also follow redirects by default for normal requests.",
      },
      {
        question: "Why does my request work in curl but fail with fetch in the browser?",
        answer:
          "Usually because of CORS. Browsers only let a page read a response from another origin if that server allows it with Access-Control-Allow-Origin headers. curl ignores CORS entirely. Call the API from your own backend, or ask the API owner to allow your origin.",
      },
      {
        question: "Is it safe to paste a cURL command with my token into a converter?",
        answer:
          "Only into one that works in your browser. KissThePDF's cURL Converter parses the command locally and never runs or uploads it. Commands copied from DevTools often include session cookies, so avoid server-based converters and remove secrets before sharing the generated code.",
      },
    ],
    relatedTools: ["curl-converter", "http-request-code-generator", "json-formatter", "url-parser", "http-headers-reference"],
    relatedPosts: ["how-to-format-json-safely", "what-is-a-jwt", "free-developer-tools-that-run-in-your-browser"],
  },

  // ---------------------------------------------------------------------------
  // 5. Unix timestamp explained
  // ---------------------------------------------------------------------------
  {
    slug: "unix-timestamp-explained",
    category: "Explainers",
    title: "What Is a Unix Timestamp? Epoch Time Explained",
    seoTitle: "What Is a Unix Timestamp? Epoch Time Explained",
    description:
      "A Unix timestamp counts seconds since 1 January 1970 UTC. Learn seconds vs milliseconds, time zones, the Year 2038 problem and how to convert it to a date.",
    summary:
      "A Unix timestamp, also called epoch time, is the number of seconds that have passed since 00:00:00 UTC on 1 January 1970, not counting leap seconds. For example, 1700000000 is 14 November 2023, 22:13:20 UTC. It has no time zone of its own. JavaScript and many APIs use milliseconds instead, which gives a 13-digit number rather than 10 digits.",
    coverLine: "Seconds since 1970, and why that matters",
    tags: ["developers", "data", "free-tools", "productivity"],
    keywords: ["what is a unix timestamp", "epoch time", "unix time to date", "timestamp seconds vs milliseconds", "year 2038 problem"],
    published: "2026-11-26",
    sections: [
      {
        heading: "Unix time in one minute",
        blocks: [
          {
            type: "p",
            text: "Computers need a simple way to store a moment in time that is the same everywhere. Unix systems chose a single number: how many seconds have elapsed since a fixed starting point, the **Unix epoch**, 1 January 1970 at 00:00:00 UTC. That number is the Unix timestamp. Zero is the epoch itself, 86400 is exactly one day later, and negative numbers are moments before 1970.",
          },
          {
            type: "table",
            caption: "Some reference timestamps (UTC)",
            headers: ["Timestamp (seconds)", "Date and time (UTC)"],
            rows: [
              ["0", "1 January 1970, 00:00:00"],
              ["1000000000", "9 September 2001, 01:46:40"],
              ["1700000000", "14 November 2023, 22:13:20"],
              ["1767225600", "1 January 2026, 00:00:00"],
              ["2147483647", "19 January 2038, 03:14:07 (largest signed 32-bit value)"],
            ],
          },
          {
            type: "p",
            text: "To turn any timestamp into a date, or a date into a timestamp, paste it into the [Timestamp Converter](/timestamp-converter). It also shows a live clock of the current epoch time.",
          },
        ],
      },
      {
        heading: "Seconds vs milliseconds: how to tell them apart",
        blocks: [
          {
            type: "p",
            text: "The single most common timestamp bug is mixing up units. Unix tools, most databases, JWTs and many APIs count seconds. JavaScript's Date.now() and Java's System.currentTimeMillis() count milliseconds. Some systems go finer still.",
          },
          {
            type: "table",
            headers: ["Unit", "Digits today", "Example for the same moment", "Common in"],
            rows: [
              ["Seconds", "10", "1767225600", "Unix shells, PHP time(), Python int(time.time()), JWT exp and iat"],
              ["Milliseconds", "13", "1767225600000", "JavaScript, Java, many JSON APIs"],
              ["Microseconds", "16", "1767225600000000", "Some databases and Python datetime internals"],
              ["Nanoseconds", "19", "1767225600000000000", "Go time.UnixNano, some logging systems"],
            ],
          },
          {
            type: "p",
            text: "The digit count is a reliable clue. A seconds timestamp has had 10 digits since September 2001 and will keep 10 until the year 2286. If you read a milliseconds value as seconds, you get a date tens of thousands of years in the future; the reverse lands you in January 1970. The KissThePDF converter guesses the unit from the length, and you can override it.",
          },
          {
            type: "tip",
            text: "**Converting between them:** divide milliseconds by 1000 to get seconds (and round down), multiply seconds by 1000 to get milliseconds. In JavaScript, Math.floor(Date.now() / 1000) gives the current Unix time in seconds.",
          },
        ],
      },
      {
        heading: "Do Unix timestamps have a time zone?",
        blocks: [
          {
            type: "p",
            text: "No. A Unix timestamp identifies one instant, the same everywhere on Earth. 1767225600 is midnight on 1 January 2026 in London, 05:30 the same morning in India (IST is UTC+5:30), and 19:00 on 31 December 2025 in New York. The number does not change; only the way you display it does.",
          },
          {
            type: "p",
            text: "Time zones matter only when you convert to or from a human-readable date. Most bugs come from code that formats a timestamp in the server's local zone when the user expected their own, or that parses a date string without a zone and silently assumes one. When you schedule things around zones, also watch daylight saving time: some local times are skipped or happen twice. Our post on [scheduling meetings across time zones](/blog/how-to-schedule-meetings-across-time-zones) covers the human side of that.",
          },
        ],
      },
      {
        heading: "Unix timestamp vs ISO 8601",
        blocks: [
          {
            type: "p",
            text: "ISO 8601 is the standard text format for dates, such as **2026-01-01T00:00:00Z** (the Z means UTC) or **2026-01-01T05:30:00+05:30**. Both formats can describe the same instant. Which to use depends on who reads it.",
          },
          {
            type: "table",
            headers: ["", "Unix timestamp", "ISO 8601 string"],
            rows: [
              ["Readable by people", "No", "Yes"],
              ["Size", "Small integer", "Around 20-30 characters"],
              ["Sorting and arithmetic", "Trivial: subtract to get seconds", "Sorts correctly only in UTC with a fixed format"],
              ["Time zone", "None (always an absolute instant)", "Explicit offset or Z, if the writer includes one"],
              ["Ambiguity", "Unit (seconds or ms) is not stated", "A string without an offset is ambiguous"],
            ],
          },
          {
            type: "p",
            text: "Many APIs store timestamps internally and send ISO 8601 strings in JSON, which is a good compromise. If you are reading tokens, note that JWT time claims such as exp are always seconds; see [what is a JWT](/blog/what-is-a-jwt).",
          },
        ],
      },
      {
        heading: "What is the Year 2038 problem?",
        blocks: [
          {
            type: "p",
            text: "Older systems store Unix time in a **signed 32-bit integer**, whose largest value is 2,147,483,647. That second is 03:14:07 UTC on 19 January 2038. One second later the counter overflows and wraps to a large negative number, which those systems interpret as December 1901.",
          },
          {
            type: "list",
            items: [
              "Modern 64-bit operating systems, and recent versions of Linux and glibc on 32-bit hardware, use a 64-bit time value that will not overflow for billions of years.",
              "The risk lives in old embedded devices, legacy file formats, database columns declared as 32-bit integers and code that casts time to int.",
              "Anything that already handles dates far in the future, such as 30-year loans or certificates, can hit the limit before 2038.",
            ],
          },
          {
            type: "p",
            text: "To check your own data, try converting 2147483648 in your system and see whether it comes back as a 2038 date.",
          },
        ],
      },
      {
        heading: "How to convert a Unix timestamp to a date",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Paste the number",
                text: "Open the [Unix Timestamp Converter](/unix-timestamp-converter) (or the [Epoch Converter](/epoch-converter) shortcut) and paste the timestamp. Seconds, milliseconds, microseconds and nanoseconds are detected by length.",
              },
              {
                title: "Pick a time zone",
                text: "Results show UTC, your chosen zone, ISO 8601, RFC 2822, a relative time such as 3 days ago, and the ISO week.",
              },
              {
                title: "Go the other way if needed",
                text: "Use Date to timestamp to enter a date and time in any zone and get seconds and milliseconds. The tool warns when daylight saving makes a time skipped or repeated.",
              },
            ],
          },
          {
            type: "p",
            text: "From a terminal, date -d @1700000000 works on Linux (GNU date) and date -r 1700000000 on macOS. In Python, datetime.fromtimestamp(ts, tz=timezone.utc) avoids local-time surprises. In JavaScript, new Date(ts * 1000).toISOString() converts seconds. The browser tool is handy when you are reading logs and want every format at once. More tools like it are in our [browser-based developer tools roundup](/blog/free-developer-tools-that-run-in-your-browser).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is epoch time?",
        answer:
          "Epoch time is another name for Unix time: the number of seconds elapsed since the Unix epoch, 00:00:00 UTC on 1 January 1970, not counting leap seconds. The terms Unix timestamp, epoch timestamp and POSIX time all refer to the same value.",
      },
      {
        question: "How do I know if a timestamp is in seconds or milliseconds?",
        answer:
          "Count the digits. Present-day timestamps in seconds have 10 digits and those in milliseconds have 13. If converting gives a date in 1970, you probably treated milliseconds as seconds the wrong way round, or vice versa if the year is absurdly far in the future.",
      },
      {
        question: "Does a Unix timestamp include leap seconds?",
        answer:
          "No. Unix time treats every day as exactly 86,400 seconds, so leap seconds are not counted. This keeps date arithmetic simple; systems handle a leap second by repeating or smearing a second rather than changing the count.",
      },
      {
        question: "Will the Year 2038 problem affect my computer?",
        answer:
          "Almost certainly not if it runs a current 64-bit operating system, which stores time in 64 bits. The problem affects legacy software, some embedded devices and data stored as 32-bit integers, which overflow at 03:14:07 UTC on 19 January 2038.",
      },
    ],
    relatedTools: ["timestamp-converter", "jwt-decoder", "cron-expression-generator", "uuid-generator"],
    relatedPosts: ["what-is-a-jwt", "cron-expression-examples", "how-to-schedule-meetings-across-time-zones"],
  },

  // ---------------------------------------------------------------------------
  // 6. What is Base64 encoding
  // ---------------------------------------------------------------------------
  {
    slug: "what-is-base64-encoding",
    category: "Explainers",
    title: "What Is Base64 Encoding? How It Works and When to Use It",
    seoTitle: "What Is Base64 Encoding? How It Works",
    description:
      "Base64 turns binary data into 64 safe text characters. See how 3 bytes become 4, why files grow by a third, what = padding means and why it is not encryption.",
    summary:
      "Base64 is a way to represent any binary data, such as an image or a key, using only 64 printable characters: A-Z, a-z, 0-9, + and /. Every 3 bytes become 4 characters, so encoded data is about 33% larger. It exists so binary can travel through systems built for text, like email, JSON and URLs. It is an encoding, not encryption.",
    coverLine: "64 characters, 3 bytes in, 4 characters out",
    tags: ["developers", "encryption", "security", "free-tools"],
    keywords: ["what is base64 encoding", "base64 explained", "base64 decode", "base64 vs encryption", "base64url"],
    published: "2026-11-26",
    sections: [
      {
        heading: "What Base64 is for",
        blocks: [
          {
            type: "p",
            text: "Many systems were designed to carry text, not arbitrary bytes. Email bodies, JSON strings, XML, HTTP headers and URLs can all corrupt or reject raw binary: a zero byte may end a string, a line-break byte may be rewritten, and non-printable bytes may be stripped. Base64 sidesteps this by re-expressing the bytes using only characters every text system handles safely.",
          },
          {
            type: "p",
            text: "You meet it everywhere: email attachments (MIME), images embedded in HTML or CSS as data URIs, PEM certificates and SSH keys, the parts of a [JSON Web Token](/blog/what-is-a-jwt), HTTP Basic authentication headers, and binary fields in JSON APIs. To encode or decode some yourself, use the [Base64 Encoder](/base64-encoder) or the [Base64 Decoder](/base64-decoder).",
          },
        ],
      },
      {
        heading: "How Base64 encoding works, step by step",
        blocks: [
          {
            type: "p",
            text: "Base64 works on groups of 3 bytes, which is 24 bits. It splits those 24 bits into four groups of 6 bits. Six bits can hold 64 different values (0 to 63), and each value is mapped to one character of the alphabet: 0-25 are A-Z, 26-51 are a-z, 52-61 are 0-9, 62 is + and 63 is /.",
          },
          {
            type: "table",
            caption: "Encoding the word Man",
            headers: ["Step", "Result"],
            rows: [
              ["Input text", "Man (3 bytes)"],
              ["Byte values", "77, 97, 110"],
              ["As 24 bits", "01001101 01100001 01101110"],
              ["Split into four 6-bit groups", "010011 010110 000101 101110"],
              ["Group values", "19, 22, 5, 46"],
              ["Look up each value in the alphabet", "T, W, F, u"],
              ["Base64 output", "TWFu (4 characters)"],
            ],
          },
          {
            type: "p",
            text: "So three characters of input became four characters of output. That ratio, 3 to 4, is the whole story of Base64's size.",
          },
        ],
      },
      {
        heading: "Why Base64 makes data about 33% bigger",
        blocks: [
          {
            type: "p",
            text: "Every 3 bytes of input produce 4 bytes of output, so the encoded data is 4/3 of the original, roughly a third larger. A 30 KB image becomes about 40 KB of Base64. MIME email adds a line break every 76 characters, which adds a little more.",
          },
          {
            type: "list",
            items: [
              "**Small assets**: inlining a tiny icon as a data URI can save a network request, which may be worth the extra bytes.",
              "**Large files**: a 2 MB photo inlined in HTML or JSON costs about 2.7 MB, cannot be cached separately and blocks parsing. Serve it as a normal file instead.",
              "**Compression helps a little**: gzip or Brotli on the page shrinks Base64 text somewhat, but it never fully wins back the overhead of already-compressed formats such as JPEG or PNG.",
            ],
          },
          {
            type: "p",
            text: "The [Image to Base64](/image-to-base64) tool shows exactly how much larger the data URI is than the file and warns when an image is too big to be worth inlining.",
          },
        ],
      },
      {
        heading: "What does the = padding at the end mean?",
        blocks: [
          {
            type: "p",
            text: "Input does not always divide into neat groups of 3 bytes. When 1 or 2 bytes are left over, the encoder pads the output with = so the length stays a multiple of 4.",
          },
          {
            type: "table",
            headers: ["Input", "Bytes", "Base64", "Padding"],
            rows: [
              ["Man", "3", "TWFu", "None"],
              ["Ma", "2", "TWE=", "One ="],
              ["M", "1", "TQ==", "Two ="],
            ],
          },
          {
            type: "p",
            text: "Padding carries no data, so some formats drop it. JWTs, for example, use unpadded Base64url. Good decoders accept input with or without it.",
          },
        ],
      },
      {
        heading: "Base64 vs Base64url and other variants",
        blocks: [
          {
            type: "p",
            text: "Standard Base64 uses + and /, which have special meanings in URLs and file names. RFC 4648 therefore defines a **URL-safe alphabet**, usually called Base64url, that uses - and _ instead. You will see it in JWTs, many web APIs and some file-name schemes.",
          },
          {
            type: "table",
            headers: ["Variant", "Characters 62 and 63", "Padding", "Line breaks", "Used in"],
            rows: [
              ["Standard (RFC 4648)", "+ /", "Yes", "No", "JSON APIs, data URIs, general use"],
              ["URL-safe (Base64url)", "- _", "Often omitted", "No", "JWTs, URLs, file names"],
              ["MIME", "+ /", "Yes", "Every 76 characters", "Email attachments"],
              ["PEM", "+ /", "Yes", "Every 64 characters", "Certificates and keys"],
            ],
          },
          {
            type: "p",
            text: "If a decoder rejects your input, check for - or _ (it is Base64url), missing padding, or stray spaces and line breaks. The KissThePDF decoder accepts all these variants and points to the exact position of any invalid character. Related encodings such as [Base32](/base32-encoder) and [hex](/text-to-hex) trade more size for a smaller, simpler alphabet.",
          },
        ],
      },
      {
        heading: "Base64 is not encryption",
        blocks: [
          {
            type: "p",
            text: "This is the misunderstanding that causes real security incidents. Base64 has no key and no secret. Anyone can decode it instantly, in any browser console or programming language. A password or API key stored in Base64 is stored in plain text, just in a different spelling.",
          },
          {
            type: "list",
            items: [
              "HTTP Basic authentication sends user:password in Base64. It is only safe over HTTPS, which does the actual encrypting.",
              "Kubernetes Secrets are Base64-encoded by default, which is not the same as encrypted.",
              "To actually protect data, use encryption with a key, for example the [Encrypt Text](/encrypt-text) tool, or [hash](/hash-generator) a value when you only need to compare it.",
            ],
          },
          {
            type: "tip",
            text: "**Text gotcha:** the browser function btoa() only accepts characters in the Latin-1 range, so accented letters, Hindi or emoji make it throw. Text must be converted to UTF-8 bytes first. The Base64 Encoder does this for you, so non-English text survives the round trip.",
          },
        ],
      },
      {
        heading: "Base64 data URIs for images",
        blocks: [
          {
            type: "p",
            text: "A data URI puts a whole file inside a URL: data:image/png;base64, followed by the encoded bytes. Browsers display it like any image, which is handy for small icons, email signatures and single-file HTML pages. To make one, drop an image into [Image to Base64](/image-to-base64) and copy the data URI, a CSS background rule or an img tag with width and height. To turn a data URI from someone else's code back into a file, use [Base64 to Image](/base64-to-image), which detects the real format from the first bytes. Both run in your browser. More of these tools are in our [browser-based developer tools roundup](/blog/free-developer-tools-that-run-in-your-browser).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is Base64 encryption?",
        answer:
          "No. Base64 is a reversible encoding with no key, so anyone can decode it instantly. It only changes how bytes are written, not who can read them. Use real encryption, such as AES, to keep data secret, and HTTPS to protect data in transit.",
      },
      {
        question: "Why does Base64 end with = or ==?",
        answer:
          "The equals signs are padding. Base64 encodes 3 bytes at a time into 4 characters. When the input length is not a multiple of 3, one or two = characters are added so the output length is a multiple of 4. They carry no data.",
      },
      {
        question: "How much bigger is Base64 than the original file?",
        answer:
          "About 33% bigger, because every 3 bytes become 4 characters. A 300 KB file becomes roughly 400 KB of Base64 text. MIME line breaks add a little more.",
      },
      {
        question: "What is the difference between Base64 and Base64url?",
        answer:
          "Base64url replaces the + and / characters with - and _ so the result is safe in URLs and file names, and usually leaves out the = padding. It is defined in RFC 4648 and used by JSON Web Tokens.",
      },
    ],
    relatedTools: ["base64-encoder", "image-to-base64", "base32-encoder", "jwt-decoder", "hash-generator"],
    relatedPosts: ["what-is-a-jwt", "free-developer-tools-that-run-in-your-browser", "how-to-encrypt-a-file-before-sending"],
  },

  // ---------------------------------------------------------------------------
  // 7. How to convert CSV to JSON
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-convert-csv-to-json",
    category: "How-To",
    title: "How to Convert CSV to JSON (and Avoid the Common Pitfalls)",
    seoTitle: "How to Convert CSV to JSON Without Breaking Data",
    description:
      "Convert CSV to JSON in your browser, or with Python or Excel. Avoid the classic traps: commas in quotes, lost leading zeros, encodings, headers and numbers.",
    summary:
      "To convert CSV to JSON, use the header row as keys and turn each following row into an object, giving an array of objects. A converter does this in seconds: paste or open the CSV, check the detected delimiter and headers, choose types and output shape, then copy or download the JSON. Watch for quoted commas, leading zeros and file encoding.",
    coverLine: "Rows to objects, without losing a single zero",
    tags: ["csv", "json", "data", "conversion", "privacy"],
    keywords: ["convert csv to json", "csv to json", "csv to json online", "csv to json python", "json to csv"],
    published: "2026-11-27",
    sections: [
      {
        heading: "What CSV to JSON conversion actually does",
        blocks: [
          {
            type: "p",
            text: "A CSV file is a table: one header row and many data rows, with cells separated by commas. JSON is structured data. The usual conversion turns each data row into an object whose keys come from the header row. So a file with the header id,name,city and the row 1,Asha,\"Pune, Maharashtra\" becomes an array containing {\"id\": 1, \"name\": \"Asha\", \"city\": \"Pune, Maharashtra\"}.",
          },
          {
            type: "p",
            text: "That sounds trivial, and for clean data it is. The trouble is that real CSV files are rarely clean, and a naive split-on-commas script will quietly corrupt them. The pitfalls section below is the part worth reading even if you already know how to convert.",
          },
        ],
      },
      {
        heading: "How to convert CSV to JSON in your browser",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Open the file",
                text: "Open [CSV to JSON](/csv-to-json) and paste the data or open a .csv or .tsv file. The delimiter (comma, semicolon, tab or pipe) is detected automatically.",
              },
              {
                title: "Choose the shape",
                text: "Pick an array of objects (the usual choice for APIs), an array of arrays, or one object keyed by a column such as id.",
              },
              {
                title: "Set the types",
                text: "With type detection on, 42 becomes a number and true a boolean. Decide whether empty cells become null, an empty string or are left out.",
              },
              {
                title: "Copy or download",
                text: "Copy the JSON or download it. Switch to JSON Lines if the target is a log or streaming tool that expects one record per line.",
              },
            ],
          },
          {
            type: "p",
            text: "The file is read by your browser and never uploaded, which matters for customer lists and financial exports. If you are going the other way, [JSON to CSV](/json-to-csv) flattens nested objects into columns such as user.address.city and lets you choose which columns to keep.",
          },
        ],
      },
      {
        heading: "CSV to JSON pitfalls (and how to avoid them)",
        blocks: [
          {
            type: "table",
            headers: ["Pitfall", "What goes wrong", "How to avoid it"],
            rows: [
              ["Commas inside quotes", "\"Pune, Maharashtra\" splits into two cells and every later column shifts", "Use a real CSV parser that follows RFC 4180 quoting, never split(',')"],
              ["Quotes inside quotes", "A value like 6\" pipe is written as \"6\"\" pipe\" and breaks naive parsers", "A proper parser turns doubled quotes back into one"],
              ["Line breaks in cells", "A multi-line address becomes several broken rows", "A parser that understands quoted line breaks keeps it as one cell"],
              ["Leading zeros", "00123 or 0412 becomes the number 123 or 412", "Keep ID, PIN, ZIP and phone columns as text"],
              ["Huge integers", "Long account or order numbers lose digits beyond 2^53 in JavaScript", "Keep them as strings"],
              ["Semicolon delimiters", "Excel in many European locales saves CSV with ; so everything lands in one column", "Detect the delimiter, or convert it first"],
              ["Encoding", "Accented names show as Ã© or similar garbage", "Save as UTF-8; Windows exports are sometimes in a legacy code page"],
              ["Duplicate or blank headers", "Keys overwrite each other or become empty strings", "Rename headers before converting"],
            ],
          },
          {
            type: "p",
            text: "Before converting a file you did not create, run it through the [CSV Validator](/csv-validator). It lists ragged rows, unclosed quotes, duplicate headers and numeric columns containing text, each with a line number. A semicolon or tab file can be normalised with the [CSV Delimiter Converter](/csv-delimiter-converter), and duplicates removed as described in [how to remove duplicate rows from a CSV](/blog/how-to-remove-duplicate-rows-from-csv).",
          },
        ],
      },
      {
        heading: "Numbers vs strings: getting the types right",
        blocks: [
          {
            type: "p",
            text: "CSV has no types; every cell is text. JSON distinguishes 42 from \"42\", and the code that reads your JSON may care. A good rule: convert to numbers only values you will do arithmetic on. Identifiers that happen to be made of digits, such as PIN codes, phone numbers, invoice numbers and bank account numbers, should stay strings.",
          },
          {
            type: "list",
            items: [
              "KissThePDF's converter keeps a whole column as text if any cell in it has a leading zero, so 00123 is not turned into 123 in some rows and kept in others.",
              "Integers too long for JavaScript to represent exactly keep all their digits instead of being rounded.",
              "Booleans are recognised from true and false. Values such as yes, no, Y and N stay text, because their meaning varies between files.",
              "Dates stay as strings. JSON has no date type, so convert them in your application where you know the format and time zone.",
            ],
          },
        ],
      },
      {
        heading: "Nested JSON from flat CSV columns",
        blocks: [
          {
            type: "p",
            text: "CSV is flat, but you can still produce nested JSON by naming columns with dots. A header address.city becomes {\"address\": {\"city\": ...}}, and tags.0, tags.1 become an array. This is the same dot-notation that [JSON Flatten](/json-flatten) produces, so you can round-trip nested data through a spreadsheet: flatten, edit the CSV, then convert back.",
          },
        ],
      },
      {
        heading: "Other ways to convert CSV to JSON",
        blocks: [
          {
            type: "list",
            items: [
              "**Python**: csv.DictReader reads each row as a dictionary, and json.dump writes the list. pandas does it in two lines with read_csv and to_json(orient=\"records\"), but pass dtype=str for ID columns or pandas will drop leading zeros.",
              "**Command line**: Miller converts with mlr --icsv --ojson cat file.csv and handles quoting correctly.",
              "**Excel**: there is no direct Save as JSON. Power Query can load JSON, and scripts or add-ins can export it, but for a one-off conversion a dedicated tool is quicker.",
              "**Your own code**: use a maintained CSV library (Papa Parse in JavaScript, the csv module in Python). Do not split lines on commas yourself.",
            ],
          },
          {
            type: "p",
            text: "Scripts are the right choice for repeated or automated jobs. A browser converter is faster for one-off files and when you want to see the result before trusting it. Once you have JSON, the [JSON Formatter](/json-formatter) makes it readable; see [how to format JSON safely](/blog/how-to-format-json-safely). All the data tools are on the [Data tools page](/tools/data).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert a CSV file to JSON?",
        answer:
          "Use the first row as keys and turn every other row into an object with those keys, producing an array of objects. A CSV to JSON converter does this automatically: open the file, check the delimiter and types, and download the JSON. In Python, csv.DictReader and json.dump do the same.",
      },
      {
        question: "Why are leading zeros removed when I convert CSV to JSON?",
        answer:
          "Because the converter treated the column as numbers, and numbers cannot have leading zeros. Keep columns such as PIN codes, ZIP codes, phone numbers and IDs as strings. Opening the CSV in Excel first can also strip the zeros before conversion even starts.",
      },
      {
        question: "Can I convert JSON back to CSV?",
        answer:
          "Yes, if the JSON is an array of records. Each key becomes a column and nested objects are flattened into dot-separated column names. Arrays can be written as JSON text, joined with a separator or split into numbered columns.",
      },
      {
        question: "Is it safe to convert a CSV with customer data online?",
        answer:
          "Only with a tool that processes the file in your browser. KissThePDF's CSV to JSON converter reads the file locally and does not upload it. Upload-based converters store your file on a server, at least briefly, which may break your privacy obligations.",
      },
    ],
    relatedTools: ["csv-to-json", "json-to-csv", "csv-validator", "csv-delimiter-converter", "json-formatter"],
    relatedPosts: ["how-to-remove-duplicate-rows-from-csv", "how-to-format-json-safely", "are-online-file-converters-safe"],
  },

  // ---------------------------------------------------------------------------
  // 8. Remove duplicate rows from CSV
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-remove-duplicate-rows-from-csv",
    category: "How-To",
    title: "How to Remove Duplicate Rows from a CSV File",
    seoTitle: "How to Remove Duplicate Rows from a CSV File",
    description:
      "Remove duplicate rows from a CSV by whole row or by a key column like email. Steps for a free browser tool, Excel, Google Sheets, the command line and pandas.",
    summary:
      "To remove duplicate rows from a CSV, decide what counts as a duplicate (the whole row, or a key column such as email), then use a tool that compares rows and keeps one copy. In a browser deduplicator, open the file, pick the key columns, choose first or last copy, review the highlighted duplicates and export. Excel and Google Sheets have built-in Remove duplicates commands too.",
    coverLine: "One row per customer, not three",
    tags: ["csv", "data", "free-tools", "privacy", "productivity"],
    keywords: ["remove duplicate rows csv", "remove duplicates from csv", "csv deduplicate", "remove duplicates excel", "remove duplicates google sheets"],
    published: "2026-11-28",
    sections: [
      {
        heading: "First decide what counts as a duplicate",
        blocks: [
          {
            type: "p",
            text: "Duplicates creep in when two exports are merged, a form is submitted twice or a sync job runs again. Before removing anything, decide which kind you have, because the answer changes the result:",
          },
          {
            type: "table",
            headers: ["Kind", "Example", "Compare on"],
            rows: [
              ["Exact duplicates", "The same row appears twice, every cell identical", "Whole row"],
              ["Same record, different details", "Same email, but a different signup time or source", "Key columns, such as email"],
              ["Near duplicates", "ada@example.com and Ada@Example.com with a trailing space", "Key columns, ignoring case and spaces"],
            ],
          },
          {
            type: "p",
            text: "Also decide **which copy to keep**. Keeping the first occurrence preserves the original record; keeping the last is usually right for exports sorted by date, where the bottom row is the most recent.",
          },
        ],
      },
      {
        heading: "Remove duplicate rows from a CSV in your browser",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Open the CSV",
                text: "Open [Remove Duplicate Rows](/remove-duplicate-rows) and drop the file on the page or paste the data. Duplicates are found and highlighted straight away, with a count of affected rows and groups.",
              },
              {
                title: "Choose what counts as a duplicate",
                text: "Leave Whole row, or tick only the key columns such as email or order number. Keep Ignore upper/lower case and Ignore surrounding spaces on to catch near duplicates, and choose First copy or Last copy.",
              },
              {
                title: "Review before deleting",
                text: "Click Show only duplicates to check the rows that will go. This is the step people skip and regret.",
              },
              {
                title: "Remove and export",
                text: "Click Remove duplicates. If the result looks wrong, Undo puts the rows back. Export the clean file as CSV, TSV or JSON.",
              },
            ],
          },
          {
            type: "p",
            text: "Remove Duplicate Rows is a preset of the [CSV Cleaner](/csv-cleaner), so after deduplicating you can also trim spaces, fix capitalisation, split or merge columns and fill blanks, each step undoable. The file is processed in your browser and never uploaded, which matters for customer and contact lists.",
          },
        ],
      },
      {
        heading: "How to remove duplicates in Excel",
        blocks: [
          {
            type: "p",
            text: "Excel's built-in command is quick and good for one-off jobs on files you already work with in Excel.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Select the data",
                text: "Click any cell in the table, or select the range.",
              },
              {
                title: "Run Remove Duplicates",
                text: "On the Data tab, in the Data Tools group, click Remove Duplicates. Tick My data has headers, then tick the columns to compare on.",
              },
              {
                title: "Read the summary",
                text: "Excel deletes the extra rows, keeps the first occurrence of each, and reports how many duplicates were removed.",
              },
            ],
          },
          {
            type: "list",
            items: [
              "Excel always keeps the first copy. To keep the most recent, sort by date descending first.",
              "Stray spaces make otherwise identical values different. Clean them with TRIM in a helper column first.",
              "In Microsoft 365 and Excel 2021, =UNIQUE(range) returns the distinct rows in a new place without changing the original.",
              "Opening a CSV directly in Excel can strip leading zeros from IDs and reformat dates. Use Data > From Text/CSV and set those columns to Text if that matters.",
            ],
          },
        ],
      },
      {
        heading: "How to remove duplicates in Google Sheets",
        blocks: [
          {
            type: "p",
            text: "Import the CSV with File > Import, select the data, then choose **Data > Data cleanup > Remove duplicates**. Tick Data has header row, pick the columns to analyse and click Remove duplicates. Sheets keeps the first occurrence and tells you how many rows it removed. The same Data cleanup menu has Trim whitespace, which is worth running first. For a non-destructive version, =UNIQUE(A:D) in an empty sheet lists distinct rows.",
          },
          {
            type: "p",
            text: "Both spreadsheet methods work well. Their limits are that they cannot ignore case on demand, offer no preview of what will be deleted, and keep only the first copy. The trade-off with Google Sheets is that the data is uploaded to Google's servers, which may or may not be acceptable for your data.",
          },
        ],
      },
      {
        heading: "Remove duplicates from the command line or Python",
        blocks: [
          {
            type: "list",
            items: [
              "**Exact duplicate lines, keeping order**: awk '!seen[$0]++' input.csv > output.csv keeps the first occurrence of each line and preserves the header and order.",
              "**sort -u**: sort -u input.csv removes exact duplicates but also sorts the file, header included, so it is only suitable for files without a header or when order does not matter.",
              "**pandas**: df.drop_duplicates(subset=[\"email\"], keep=\"last\") compares on chosen columns and keeps the last copy. Read the file with dtype=str to protect leading zeros.",
            ],
          },
          {
            type: "tip",
            text: "**Line-based tools do not understand CSV.** awk and sort compare raw lines, so a quoted cell containing a line break, or the same row written with different quoting, will not be handled correctly. For messy files, use a CSV-aware tool.",
          },
        ],
      },
      {
        heading: "After deduplicating: check, sort and convert",
        blocks: [
          {
            type: "p",
            text: "A deduplicated file is a good moment to tidy up. The [CSV Viewer](/csv-viewer) lets you scroll and search large files without Excel changing your data, and the [Sort and Filter CSV](/sort-and-filter-csv) preset keeps only the rows you need. To check the structure before importing elsewhere, use the [CSV Validator](/csv-validator). If the file is going to an API, see [how to convert CSV to JSON](/blog/how-to-convert-csv-to-json). For pattern-based clean-up, such as normalising phone numbers, the [regex cheat sheet](/blog/regex-cheat-sheet-for-beginners) helps with find and replace.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do I remove duplicates based on one column in a CSV?",
        answer:
          "Compare only that column. In KissThePDF's Remove Duplicate Rows, untick every column except the key, such as email. In Excel's Remove Duplicates dialog, tick only that column. In pandas, use drop_duplicates with subset set to the column name.",
      },
      {
        question: "Which duplicate row is kept?",
        answer:
          "Usually the first occurrence. Excel and Google Sheets always keep the first. KissThePDF's tool and pandas let you keep the last copy instead, which is useful when the file is sorted by date and the latest row is the most up to date.",
      },
      {
        question: "Why are some duplicates not detected?",
        answer:
          "Because the values are not exactly equal: different capitalisation, a trailing space, a non-breaking space or a different date format. Trim and normalise case first, or use a tool that ignores case and surrounding spaces when comparing.",
      },
      {
        question: "Can I see the duplicates before deleting them?",
        answer:
          "Yes. KissThePDF highlights duplicate rows and has a Show only duplicates filter. In Excel, Conditional Formatting > Highlight Cells Rules > Duplicate Values highlights repeated values in a column before you remove anything.",
      },
    ],
    relatedTools: ["csv-cleaner", "csv-viewer", "csv-validator", "csv-to-json", "csv-analyzer"],
    relatedPosts: ["how-to-convert-csv-to-json", "regex-cheat-sheet-for-beginners", "are-online-file-converters-safe"],
  },

  // ---------------------------------------------------------------------------
  // 9. Cron expression examples
  // ---------------------------------------------------------------------------
  {
    slug: "cron-expression-examples",
    category: "Explainers",
    title: "Cron Expression Examples: 20 Schedules Explained",
    seoTitle: "Cron Expression Examples: 20 Common Schedules",
    description:
      "Copy-ready cron expression examples, from every 5 minutes to the first Monday of the month, plus the five fields, special characters, Quartz and time zones.",
    summary:
      "A cron expression has five fields: minute, hour, day of month, month and day of week. For example, */5 * * * * runs every 5 minutes, 0 9 * * 1-5 runs at 9:00 on weekdays, and 0 0 1 * * runs at midnight on the 1st of each month. Times follow the scheduler's time zone, often UTC, so check it before relying on a schedule.",
    coverLine: "Every 5 minutes, weekdays at 9, and 18 more",
    tags: ["developers", "productivity", "free-tools", "linux"],
    keywords: ["cron expression examples", "cron every 5 minutes", "cron syntax", "crontab examples", "cron expression generator"],
    published: "2026-11-29",
    sections: [
      {
        heading: "The five fields of a cron expression",
        blocks: [
          {
            type: "p",
            text: "Standard cron, as used by crontab on Linux and macOS, GitHub Actions and Kubernetes CronJobs, reads five space-separated fields from left to right. A job runs whenever the current time matches all of them (with one exception for the two day fields, covered below).",
          },
          {
            type: "table",
            headers: ["Position", "Field", "Allowed values"],
            rows: [
              ["1", "Minute", "0-59"],
              ["2", "Hour", "0-23"],
              ["3", "Day of month", "1-31"],
              ["4", "Month", "1-12 or JAN-DEC"],
              ["5", "Day of week", "0-7 or SUN-SAT (0 and 7 are both Sunday)"],
            ],
          },
          {
            type: "p",
            text: "So 30 2 * * 1 reads as: minute 30, hour 2, any day of month, any month, Monday, meaning 02:30 every Monday. Paste any expression into the [Cron Expression Explainer](/cron-expression-explainer) to read it in plain English with its next 10 run times.",
          },
        ],
      },
      {
        heading: "20 cron expression examples",
        blocks: [
          {
            type: "table",
            caption: "Standard five-field cron (times in the scheduler's time zone)",
            headers: ["Expression", "Runs"],
            rows: [
              ["* * * * *", "Every minute"],
              ["*/5 * * * *", "Every 5 minutes (:00, :05, :10 ...)"],
              ["*/15 * * * *", "Every 15 minutes"],
              ["0,30 * * * *", "Every half hour, on the hour and half past"],
              ["0 * * * *", "Every hour, on the hour"],
              ["0 */2 * * *", "Every 2 hours (00:00, 02:00, 04:00 ...)"],
              ["0 0 * * *", "Every day at midnight"],
              ["30 2 * * *", "Every day at 02:30"],
              ["0 0,12 * * *", "Twice a day, at midnight and noon"],
              ["0 9 * * 1-5", "Weekdays (Monday to Friday) at 09:00"],
              ["*/10 9-17 * * 1-5", "Every 10 minutes from 09:00 to 17:50 on weekdays"],
              ["0 9-17 * * 1-5", "Every hour from 09:00 to 17:00 on weekdays"],
              ["0 18 * * 5", "Fridays at 18:00"],
              ["0 10 * * 6,0", "Saturdays and Sundays at 10:00"],
              ["0 0 * * 0", "Every Sunday at midnight (weekly)"],
              ["0 0 1 * *", "Midnight on the 1st of every month"],
              ["0 12 15 * *", "Noon on the 15th of every month"],
              ["0 0 1,15 * *", "Midnight on the 1st and 15th"],
              ["0 0 1 */3 *", "Quarterly: 1 January, April, July and October"],
              ["0 0 1 1 *", "Once a year, at midnight on 1 January"],
            ],
          },
          {
            type: "p",
            text: "To build your own, the [Cron Expression Generator](/cron-expression-generator) has presets and a field-by-field builder, and lists the next 10 runs in any time zone so you can confirm the schedule before it reaches production.",
          },
        ],
      },
      {
        heading: "Special characters: * , - / and the shortcuts",
        blocks: [
          {
            type: "table",
            headers: ["Character", "Meaning", "Example"],
            rows: [
              ["*", "Every value in the field", "* in the hour field means every hour"],
              [",", "A list of values", "1,15 in day of month: the 1st and 15th"],
              ["-", "A range", "1-5 in day of week: Monday to Friday"],
              ["/", "A step", "*/10 in minute: every 10 minutes; 5-59/15: 5, 20, 35, 50"],
            ],
          },
          {
            type: "p",
            text: "Most cron daemons also accept named shortcuts: **@hourly** (0 * * * *), **@daily** or **@midnight** (0 0 * * *), **@weekly** (0 0 * * 0), **@monthly** (0 0 1 * *), **@yearly** or **@annually** (0 0 1 1 *), and **@reboot**, which runs once when the cron daemon starts.",
          },
          {
            type: "tip",
            text: "**A step is not an interval from now.** */7 in the minute field runs at minutes 0, 7, 14 ... 56, then again at 0, so the gap between 56 and the next run is 4 minutes. Steps that do not divide 60 (or 24 for hours) are uneven.",
          },
        ],
      },
      {
        heading: "Gotchas: day fields, the last day of the month and %",
        blocks: [
          {
            type: "list",
            items: [
              "**Day of month OR day of week.** When both day fields are restricted, standard cron runs the job when either matches. 0 0 1 * 1 runs on the 1st of every month and on every Monday, not only on Mondays that fall on the 1st.",
              "**No last day of the month in standard cron.** The L character is a Quartz extension. In crontab, a common workaround is to schedule 0 23 28-31 * * and have the command check that tomorrow is the 1st.",
              "**First Monday of the month** needs the same trick: schedule 0 9 1-7 * * and test the weekday in the command, because 0 9 1-7 * 1 would run on days 1-7 and every Monday. Quartz writes it as 2#1 in its day-of-week field.",
              "**Escape % in crontab.** An unescaped % in a crontab command is turned into a newline. Write \\% in commands such as date +\\%F.",
              "**Minimum frequency.** Standard cron cannot run more often than once a minute. GitHub Actions does not run schedules more often than every 5 minutes, and runs can be delayed when load is high.",
            ],
          },
        ],
      },
      {
        heading: "Six-field cron: Quartz, Spring and seconds",
        blocks: [
          {
            type: "p",
            text: "Some schedulers add a seconds field at the start, and sometimes a year at the end. An expression that works in crontab can mean something quite different there.",
          },
          {
            type: "table",
            headers: ["System", "Fields", "Every day at 09:00"],
            rows: [
              ["crontab, GitHub Actions, Kubernetes", "minute hour day month weekday", "0 9 * * *"],
              ["Quartz (Java)", "second minute hour day month weekday [year]", "0 0 9 * * ?"],
              ["Spring @Scheduled", "second minute hour day month weekday", "0 0 9 * * *"],
              ["AWS EventBridge", "minute hour day month weekday year", "cron(0 9 * * ? *)"],
            ],
          },
          {
            type: "list",
            items: [
              "Quartz and EventBridge require ? in one of the two day fields to mean no specific value.",
              "Quartz numbers days of the week 1-7 starting with Sunday (1 = SUN), unlike crontab's 0-6. Use names such as MON-FRI to avoid confusion.",
              "Quartz adds L (last), W (nearest weekday) and # (nth weekday of the month).",
            ],
          },
          {
            type: "p",
            text: "The KissThePDF generator and explainer support an optional seconds field and the L and # extensions, so you can check six-field expressions too.",
          },
        ],
      },
      {
        heading: "Which time zone does cron use?",
        blocks: [
          {
            type: "p",
            text: "This is the most common reason a job runs at the wrong time. Classic cron uses the server's local time zone, and cloud servers and containers are usually set to UTC. GitHub Actions schedules always run in UTC. Kubernetes CronJobs use the controller's zone unless you set spec.timeZone. A job written as 0 9 * * * on a UTC server runs at 14:30 in India (IST is UTC+5:30), not 09:00.",
          },
          {
            type: "p",
            text: "Daylight saving adds another trap in zones that use it: a 02:30 job may be skipped or run twice on the night the clocks change. Scheduling in UTC avoids that. Pick your server's zone in the generator to see the real run times, and see [Unix timestamps explained](/blog/unix-timestamp-explained) for how UTC fits in. Other browser tools for this kind of work are in our [developer tools roundup](/blog/free-developer-tools-that-run-in-your-browser).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the cron expression for every 5 minutes?",
        answer:
          "*/5 * * * * runs every 5 minutes, at minute 0, 5, 10 and so on of every hour. In a six-field scheduler with seconds, such as Spring, the equivalent is 0 */5 * * * *.",
      },
      {
        question: "What does * * * * * mean in cron?",
        answer:
          "It means every minute of every hour of every day. Each asterisk matches every value of its field: minute, hour, day of month, month and day of week. It is the most frequent schedule standard cron supports.",
      },
      {
        question: "How do I run a cron job on weekdays only?",
        answer:
          "Put 1-5 in the fifth (day of week) field, which covers Monday to Friday. For example, 0 9 * * 1-5 runs at 09:00 every weekday, and 0 9 * * MON-FRI is the same with names.",
      },
      {
        question: "Does cron use UTC or local time?",
        answer:
          "Classic cron uses the server's local time zone, which on most cloud servers is UTC. GitHub Actions always uses UTC, and Kubernetes CronJobs use the controller's zone unless spec.timeZone is set. Always confirm the zone before relying on a schedule.",
      },
    ],
    relatedTools: ["cron-expression-generator", "timestamp-converter", "chmod-calculator", "git-cheat-sheet"],
    relatedPosts: ["unix-timestamp-explained", "free-developer-tools-that-run-in-your-browser", "how-to-schedule-meetings-across-time-zones"],
  },

  // ---------------------------------------------------------------------------
  // 10. Free developer tools that run in your browser
  // ---------------------------------------------------------------------------
  {
    slug: "free-developer-tools-that-run-in-your-browser",
    category: "Tools & Privacy",
    title: "Free Online Developer Tools That Don't Upload Your Data",
    seoTitle: "Free Developer Tools That Don't Upload Your Data",
    description:
      "Format JSON, decode JWTs, test regex, convert cURL and hash text with free developer tools that run in your browser, so tokens and code stay on your device.",
    summary:
      "Developer tools that run in your browser process your input with JavaScript on your own device, so API responses, tokens, keys and code are never sent to a server. KissThePDF has free browser-based formatters, encoders, JWT, hash and UUID tools, regex testers, timestamp and cron tools, cURL converters, diff checkers and network calculators. You can verify the no-upload claim yourself in DevTools.",
    coverLine: "Formatters, decoders and converters, no upload",
    tags: ["developers", "privacy", "free-tools", "security", "json"],
    keywords: ["online developer tools that don't upload data", "free developer tools online", "browser based developer tools", "offline json formatter", "private developer tools"],
    published: "2026-12-02",
    sections: [
      {
        heading: "Why it matters where developer tools run",
        blocks: [
          {
            type: "p",
            text: "The things developers paste into quick online tools are often the most sensitive data they touch all day: a production API response, a bearer token, a webhook secret, a private key, a customer CSV, a chunk of proprietary code. Many web utilities send that input to a server to process. Some keep it in logs or offer share links that store it. You usually cannot tell which from the page.",
          },
          {
            type: "p",
            text: "A tool that runs entirely in the browser removes the question. The page loads its code once, then the work happens on your device with JavaScript and APIs such as Web Crypto. Your input is never part of a network request. Every tool below works this way. We describe the approach in [how browser-based tools work](/blog/how-browser-based-pdf-tools-work), and what the site does collect (page-visit analytics, never your input) is on the [privacy page](/docs/privacy).",
          },
        ],
      },
      {
        heading: "JSON, YAML, SQL and other formatters",
        blocks: [
          {
            type: "table",
            headers: ["Tool", "What it does"],
            rows: [
              ["[JSON Formatter](/json-formatter)", "Beautifies or minifies JSON with error line and column; optional key sorting"],
              ["[JSON Validator](/json-validator)", "Explains JSON errors in plain words and repairs almost-JSON such as single quotes and trailing commas"],
              ["[JSON Diff](/json-diff)", "Compares two JSON documents by meaning and lists changed paths"],
              ["[YAML Formatter](/yaml-formatter)", "Validates YAML with line and column errors and re-indents it, keeping comments"],
              ["[SQL Formatter](/sql-formatter)", "Beautifies or minifies SQL for 20 dialects"],
              ["[XML Formatter](/xml-formatter)", "Pretty-prints, minifies and checks XML"],
            ],
          },
          {
            type: "p",
            text: "Why the location matters most here is covered in [how to format JSON safely](/blog/how-to-format-json-safely).",
          },
        ],
      },
      {
        heading: "Encoders, decoders, tokens and hashes",
        blocks: [
          {
            type: "table",
            headers: ["Tool", "What it does"],
            rows: [
              ["[Base64 Encoder](/base64-encoder)", "Text and files to Base64 and back, with URL-safe, MIME and data URL options"],
              ["[URL Encoder](/url-encoder)", "Percent-encodes and decodes URLs and query values"],
              ["[JWT Decoder](/jwt-decoder)", "Reads a token's header and claims and verifies the signature with a secret or public key"],
              ["[JWT Generator](/jwt-generator)", "Signs test tokens with HS, RS, PS, ES or EdDSA algorithms"],
              ["[Hash Generator](/hash-generator)", "MD5, SHA-1, SHA-256, SHA-384 and SHA-512, with HMAC"],
              ["[UUID Generator](/uuid-generator)", "UUID v4 or time-ordered v7 in bulk, plus a decoder"],
              ["[Password Generator](/password-generator)", "Strong random passwords with a strength and entropy estimate"],
            ],
          },
          {
            type: "p",
            text: "Tokens and secrets are where local processing matters most: a pasted production JWT works as a login until it expires. Background reading: [what is a JWT](/blog/what-is-a-jwt) and [what is Base64 encoding](/blog/what-is-base64-encoding). For keys and file integrity there is also an [SSH key generator](/ssh-key-generator) and a [file checksum calculator](/file-checksum-calculator); see [how to verify a file checksum](/blog/how-to-verify-a-file-checksum).",
          },
        ],
      },
      {
        heading: "Regex, text diff, time and scheduling",
        blocks: [
          {
            type: "list",
            items: [
              "[Regex Tester](/regex-tester): live highlighting of matches and groups, a replace preview and plain-English errors, using your browser's JavaScript engine. Pair it with the [regex cheat sheet](/blog/regex-cheat-sheet-for-beginners).",
              "[Diff Checker](/diff-checker): compare two texts by line, word or character and download a patch, useful for config files and contracts you would rather not upload.",
              "[Timestamp Converter](/timestamp-converter): Unix time in seconds, milliseconds or finer to dates in any zone, and back. Background in [Unix timestamps explained](/blog/unix-timestamp-explained).",
              "[Cron Expression Generator](/cron-expression-generator): build a schedule, read it in English and see the next 10 runs in any zone. Examples in [cron expression examples](/blog/cron-expression-examples).",
            ],
          },
        ],
      },
      {
        heading: "HTTP, networking and data tools",
        blocks: [
          {
            type: "list",
            items: [
              "[cURL Converter](/curl-converter): paste a command copied from DevTools, cookies and all, and get fetch, Axios, Python, Go, PHP or Node code. The request is never executed. Walkthrough in [how to convert cURL to fetch and Python](/blog/how-to-convert-curl-to-fetch-and-python).",
              "[Subnet Calculator](/subnet-calculator): network, broadcast and host range for an IPv4 CIDR, plus splitting and VLSM.",
              "[Chmod Calculator](/chmod-calculator): Linux permissions as checkboxes, octal and symbolic notation.",
              "[CSV to JSON](/csv-to-json) and [Remove Duplicate Rows](/remove-duplicate-rows): data clean-up for exports you should not upload. Guides: [CSV to JSON](/blog/how-to-convert-csv-to-json) and [removing duplicates](/blog/how-to-remove-duplicate-rows-from-csv).",
            ],
          },
          {
            type: "p",
            text: "The full lists are on the [Developer tools](/tools/developer) and [Data tools](/tools/data) pages.",
          },
        ],
      },
      {
        heading: "How to check that a tool really doesn't upload your data",
        blocks: [
          {
            type: "p",
            text: "You should not have to take any site's word for it, including ours. This check takes a minute:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Open DevTools on the tool page",
                text: "Press F12 (Cmd+Option+I on a Mac), go to the Network tab and clear the list.",
              },
              {
                title: "Use the tool with dummy data",
                text: "Paste something recognisable, like test-123, and run the tool. Look for any new request whose payload contains your text.",
              },
              {
                title: "Go offline and try again",
                text: "Disconnect your network and repeat. A browser-only tool keeps working on the already-loaded page.",
              },
            ],
          },
          {
            type: "p",
            text: "Analytics requests that count page views may still appear on many sites; what matters is that your input is never in them.",
          },
        ],
      },
      {
        heading: "Good alternatives worth knowing",
        blocks: [
          {
            type: "p",
            text: "Browser tools are not the only private option, and sometimes not the best one:",
          },
          {
            type: "list",
            items: [
              "**Command-line tools** such as jq, openssl, base64, sha256sum and date are already on most developer machines and are scriptable, which a web page is not.",
              "**CyberChef**, a free, open-source tool published by GCHQ, also runs in the browser and chains hundreds of operations together. It is more powerful for multi-step data transformation, with a steeper learning curve.",
              "**DevToys** is a free desktop app for Windows, macOS and Linux that bundles many of the same utilities and works fully offline.",
              "**Your editor**: VS Code and JetBrains IDEs format JSON, compare files and test regex with extensions or built-in features.",
            ],
          },
          {
            type: "p",
            text: "A browser tool is most useful when you are on a machine you do not control, want a visual result fast, or need something you would otherwise install once and forget. If a tool you need is missing, tell us through the [contact page](/contact).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Are online developer tools safe to use with real data?",
        answer:
          "Only if they process data in your browser. Tools that send input to a server can log or store it, and share-link features keep it by design. Check the Network tab in DevTools while using a tool, and never paste production secrets into one you have not checked.",
      },
      {
        question: "How can a website process data without uploading it?",
        answer:
          "The page downloads its code once, then runs it in your browser with JavaScript, WebAssembly and built-in APIs such as Web Crypto. Formatting, encoding, hashing and parsing all happen on your device, so the input never needs to travel over the network.",
      },
      {
        question: "Do KissThePDF developer tools work offline?",
        answer:
          "Once a tool's page has loaded, its processing happens locally, so in most cases it keeps working if your connection drops. Loading a page for the first time still needs an internet connection.",
      },
      {
        question: "Are these developer tools free?",
        answer:
          "Yes. The developer and data tools on KissThePDF are free to use without an account or sign-up. There are no per-file limits imposed by a server, because the work happens on your own device.",
      },
    ],
    relatedTools: ["json-formatter", "jwt-decoder", "regex-tester", "curl-converter", "hash-generator", "diff-checker"],
    relatedPosts: ["how-to-format-json-safely", "what-is-a-jwt", "how-browser-based-pdf-tools-work"],
  },
];
