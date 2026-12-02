import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

export const defs: ToolDefinition[] = [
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
      "Decode any JWT to see its header, payload and expiry in plain time, then verify the signature with HS, RS, PS, ES or EdDSA keys. Free and private, in-browser.",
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
      "Create a signed JWT with HS256, RS256, ES256, PS256 or EdDSA. Edit claims, set expiry in one click and generate test keys. Free; keys never leave your browser.",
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
      "Convert a Unix timestamp to a date or a date to a timestamp in any time zone. Handles seconds, ms, µs and ns, ISO 8601 and RFC 2822. Free, runs in your browser.",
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
      "Convert numbers between binary, octal, decimal, hexadecimal and any base from 2 to 36. Exact for huge numbers, with two's complement. Free and in your browser.",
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
      "Generate random UUID v4 or sortable v7 IDs in bulk, in any format, and decode any UUID's version and timestamp. Free, secure, and nothing leaves your browser.",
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
      "Generate Nano IDs with any length and alphabet and see how long until a collision becomes likely. Secure, unbiased randomness. Free and private in your browser.",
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
      "Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text at once, with HMAC and a check against an expected hash. Free and private, in your browser.",
    keywords: ["hash generator", "sha256 hash generator", "md5 hash generator", "sha512 generator", "online hash calculator", "hmac generator", "sha1 hash", "text to hash"],
    seoH1: "Hash Generator",
    seoH2s: ["How to Generate a Hash", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type or paste text and get its MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests side by side, updated as you type. Text is hashed as UTF-8, the same bytes that most programming languages and command-line tools hash, so the results match echo -n, Python's hashlib and Node's crypto. You can also hash raw bytes by switching Input is to Hex bytes or Base64. Show the output as lowercase hex, uppercase HEX, Base64 or Base64URL. Turn on HMAC to compute keyed hashes for webhook signatures and API request signing, with the key as text, hex or Base64. Paste a published checksum into Compare with expected hash and the matching algorithm lights up, ignoring case and spaces. SHA hashes use your browser's Web Crypto and MD5 a bundled library, so the text never leaves your device. For large files, use the File Checksum Calculator, which streams them.",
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
      { question: "Why doesn't my hash match the one from another tool?", answer: "Almost always the input bytes differ. Common causes are a trailing newline (echo adds one unless you use echo -n), a different text encoding than UTF-8, Windows CRLF line endings, or a hex string being hashed as text instead of as bytes." },
      { question: "Can a hash be reversed to get the text back?", answer: "No. Hash functions are one-way. Short or common inputs can be found by guessing and comparing (lookup tables), which is why passwords must be stored with a slow, salted hash such as bcrypt or Argon2, not plain SHA-256 or MD5." },
      { question: "Is MD5 still safe to use?", answer: "Not for security. Practical collision attacks on MD5 have existed since 2004 and on SHA-1 since 2017. They are still fine for non-adversarial checksums and cache keys. Use SHA-256 or stronger for signatures, integrity checks against attackers and new designs." },
      { question: "What is HMAC and when do I need it?", answer: "HMAC (RFC 2104) mixes a secret key into the hash so only someone with the key can produce or check it. Webhooks from services like payment gateways sign their payloads with HMAC-SHA256, and you verify them by recomputing it with your secret." },
      { question: "What is the difference between SHA-256 and SHA-512?", answer: "Both are SHA-2. SHA-256 gives a 256-bit (64 hex character) digest and SHA-512 a 512-bit (128 hex character) one. SHA-512 is often faster on 64-bit CPUs; SHA-256 is the more widely expected default." },
    ],
    relatedTools: ["file-checksum-calculator", "jwt-generator", "base64-encoder", "password-generator", "uuid-generator"],
  },
];

export const variants: ToolVariant[] = [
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
        "UUID version 7, standardised in RFC 9562 in 2024, puts a 48-bit Unix timestamp in milliseconds at the front of the ID and fills the rest with random bits. The result is still a normal 128-bit UUID that fits any uuid column, but new IDs sort after old ones. That matters for databases: inserting random v4 keys scatters writes across a B-tree index, while v7 keys append near the end, which keeps indexes smaller and inserts faster in PostgreSQL, MySQL and SQL Server. This generator follows the RFC's monotonic counter method, so a batch of up to 500 IDs made in the same millisecond is still in strict order. Format them in lowercase or UPPERCASE, with or without hyphens, in braces or with a urn:uuid: prefix. Paste any v7 into the decoder to read back the exact time it was created, which is also a reminder that v7 IDs reveal their creation time.",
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
        { question: "Can two v7 UUIDs made in the same millisecond collide?", answer: "Very unlikely. Each still has 74 bits of randomness, and this generator also uses a counter within a millisecond so a batch keeps its order." },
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
        "SHA-256 is the workhorse hash of modern software: it secures TLS certificates, Git's newer object format, Bitcoin, package lockfiles, Subresource Integrity and countless API signatures. Enter any text and its 64-character SHA-256 digest appears instantly, computed by your browser's built-in Web Crypto, with MD5, SHA-1, SHA-384 and SHA-512 listed underneath for comparison. The input is hashed as UTF-8, matching sha256sum, Python's hashlib.sha256 and Node's createHash on UTF-8 text, and you can hash raw hex or Base64 bytes instead. Choose hex for checksums, or Base64 for formats such as SRI attributes and AWS signatures. Tick HMAC to produce HMAC-SHA256, the scheme used to sign webhooks and API requests, with a key given as text, hex or Base64. Paste the signature you received into Compare with expected hash to confirm it matches, without your secret or data leaving your device.",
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
        "An HMAC is a hash that only someone holding the secret key can produce, which is why payment gateways, chat platforms and cloud APIs use it to sign webhooks and requests. Enter the message and your secret key and you get the HMAC with SHA-256, SHA-512, SHA-384, SHA-1 and MD5 at the same time, so you can see which one a provider uses without guessing. Keys can be typed as plain text or pasted as hex or Base64, which matters because many services hand out secrets in an encoded form and expect the decoded bytes. Choose hex, HEX, Base64 or Base64URL output to match the signature header you are comparing against, then paste that header into Compare with expected hash to confirm it. The message is hashed as UTF-8, exactly as most server libraries do. Everything runs on Web Crypto in your browser, so the secret key never leaves your device.",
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
