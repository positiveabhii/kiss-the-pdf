import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const securityVariants: ToolVariant[] = [
  // <generators>
  {
    slug: "random-hex-generator",
    baseToolId: "secret-key-generator",
    label: "Hex",
    toolProps: { encoding: "hex" },
    definition: {
      name: "Random Hex Generator",
      description: "Secure random hexadecimal strings from 128 to 1024 bits.",
      seoTitle: "Random Hex Generator (Secure Hex Strings)",
      seoDescription:
        "Generate cryptographically secure random hex strings: 16 to 128 bytes, lowercase hexadecimal, one or many at once, as raw values or .env lines. Free, no upload.",
      keywords: ["random hex generator", "random hex string generator", "hex key generator", "generate random hex", "random hexadecimal generator", "openssl rand -hex online", "32 byte hex key"],
      seoH1: "Random Hex Generator",
      introParagraph:
        "Need a random hex value for an encryption key, a token, a salt, a test fixture or a config file? This generator produces lowercase hexadecimal strings from your browser's cryptographically secure random generator, the same quality as openssl rand -hex. Choose the size in bits (128, 192, 256, 384, 512 or 1024) and you get exactly twice as many hex digits as there are bytes: a 256-bit key is 64 characters. Make up to 50 at once, copy one or all, or download them. Switch Output to .env line to get NAME=value lines ready for an environment file. Hex is the format OpenSSL's -K and -iv options, most database tools and many frameworks expect for raw keys, and it survives copy and paste anywhere. If you need a shorter text form, switch the encoding to Base64. Values are generated on your device and never leave it.",
      howTo: {
        name: "How to Generate Random Hex",
        description: "Create random hex strings in three steps.",
        steps: [
          { name: "Choose the size", text: "Pick a Key size: 128-bit gives 32 hex digits, 256-bit gives 64." },
          { name: "Keep Hex selected", text: "Leave Encoding on Hex, and choose Key only or .env line." },
          { name: "Copy", text: "Copy a value, Copy all, or Download the list." },
        ],
      },
      faqs: [
        { question: "How many hex characters is a 256-bit key?", answer: "64. Each byte is two hex digits, and 256 bits is 32 bytes." },
        { question: "Is this the same as openssl rand -hex 32?", answer: "Yes in format and quality: 32 cryptographically random bytes printed as 64 lowercase hex digits. Here they come from crypto.getRandomValues, which the operating system seeds." },
        { question: "Can I get uppercase hex?", answer: "The output is lowercase, which every parser accepts. Hex is case-insensitive, so you can uppercase it in your editor if a system insists." },
        { question: "Is a random hex string a good password?", answer: "It is strong but awkward to type. A 32-digit hex string has 128 bits of entropy. For passwords people type, a passphrase is friendlier." },
      ],
    },
  },
  {
    slug: "random-base64-generator",
    baseToolId: "secret-key-generator",
    label: "Base64",
    toolProps: { encoding: "base64" },
    definition: {
      name: "Random Base64 Generator",
      description: "Secure random bytes encoded as Base64 or URL-safe Base64url.",
      seoTitle: "Random Base64 Generator (Secure Keys)",
      seoDescription:
        "Generate secure random Base64 strings for secrets, tokens and keys: 16 to 128 random bytes as standard Base64 or URL-safe Base64url. Free, runs in your browser.",
      keywords: ["random base64 generator", "random base64 string", "base64 key generator", "generate random base64", "openssl rand -base64 online", "base64url random string", "random secret base64"],
      seoH1: "Random Base64 Generator",
      introParagraph:
        "Many tools ask for a random secret in Base64: NextAuth and Auth.js AUTH_SECRET, Rails and Laravel app keys, Kubernetes secrets, WireGuard-style keys and countless .env files. This generator takes cryptographically secure random bytes from your browser and encodes them as standard Base64 with = padding, the same output as openssl rand -base64, or as URL-safe Base64url without padding for JWTs, JWK files, query strings and HTTP headers. Choose 128 to 1024 bits; the panel shows the exact byte and character count (32 bytes become 44 Base64 characters, or 43 in Base64url). Generate up to 50 at once, and switch Output to .env line to get NAME=value lines to paste straight into a config file. Base64 packs more randomness into fewer characters than hex, so keys stay short. Everything is generated locally and nothing is sent or stored.",
      howTo: {
        name: "How to Generate Random Base64",
        description: "Create random Base64 strings in three steps.",
        steps: [
          { name: "Choose the size", text: "Pick a Key size. 256-bit (32 bytes) suits most app secrets." },
          { name: "Choose the variant", text: "Leave Encoding on Base64, or pick Base64url for URLs and JWTs." },
          { name: "Copy", text: "Copy a value, Copy all, or Download the list." },
        ],
      },
      faqs: [
        { question: "Is this the same as openssl rand -base64 32?", answer: "Yes: 32 cryptographically random bytes encoded as 44 Base64 characters, ending in =. The bytes come from crypto.getRandomValues." },
        { question: "What is the difference between Base64 and Base64url?", answer: "Base64url replaces + with - and / with _ and drops the = padding, so the value can go in URLs, file names and JWTs without escaping. The random bytes are the same." },
        { question: "How long should a Base64 secret be?", answer: "At least 32 random bytes (256 bits), which is 44 characters of Base64. That is what openssl rand -base64 32, the command many framework docs suggest, produces." },
        { question: "Is the generated secret stored anywhere?", answer: "No. It exists only in this page until you close it." },
      ],
    },
  },
  // </generators>
  // <crypto>
  // </crypto>
  // <keys>
  {
    slug: "ssh-key-generator",
    baseToolId: "key-pair-generator",
    label: "SSH key",
    toolProps: { algorithm: "ed25519", format: "openssh" },
    definition: {
      name: "SSH Key Generator",
      description: "Ed25519, ECDSA or RSA SSH keys with an authorized_keys line and an id_* private key file.",
      seoTitle: "SSH Key Generator Online (Ed25519 & RSA)",
      seoDescription:
        "Generate an SSH key pair online: Ed25519, ECDSA or RSA, as an authorized_keys line and an OpenSSH private key, with its fingerprint. Free; nothing is uploaded.",
      keywords: ["ssh key generator", "ssh key generator online", "generate ssh key", "ed25519 ssh key generator", "ssh-keygen online", "github ssh key generator", "create ssh key pair", "rsa ssh key generator"],
      seoH1: "SSH Key Generator",
      introParagraph:
        "Need an SSH key on a machine where you can't run ssh-keygen, or want to see exactly what it produces? This generator creates an Ed25519 key by default, the type GitHub and current OpenSSH recommend, and can switch to ECDSA P-256, P-384 or RSA 2048 to 4096 for older servers. You get two files in OpenSSH's own format: the public key as a single authorized_keys line with your comment, and the private key as an id_ed25519, id_ecdsa or id_rsa file that begins with BEGIN OPENSSH PRIVATE KEY. The encoder is tested against ssh-keygen: for a known key, ssh-keygen reads the private key file and prints the same public key and fingerprint. The SHA-256 fingerprint matches what ssh-keygen -lf and GitHub display. Keys come from your browser's Web Crypto and never leave the tab. The private key has no passphrase, so add one with ssh-keygen -p after saving it, and keep it out of chats, email and repositories.",
      howTo: {
        name: "How to Generate an SSH Key",
        description: "Create an SSH key pair and add it to a server or Git host.",
        steps: [
          { name: "Pick the algorithm", text: "Ed25519 is selected. Choose RSA 3072 or 4096 only if the server is too old for Ed25519." },
          { name: "Add a comment", text: "Type a Comment such as you@laptop so you can recognise the key later." },
          { name: "Save the files", text: "Download the private key and public key into ~/.ssh/ and run chmod 600 on the private key." },
          { name: "Install the public key", text: "Paste the public key into GitHub or GitLab settings, or append it to ~/.ssh/authorized_keys on the server." },
        ],
      },
      faqs: [
        { question: "Ed25519 or RSA for SSH?", answer: "Ed25519. It is faster, the keys are short, and it has been supported since OpenSSH 6.5 (2014). Use RSA of at least 3072 bits only for very old servers or devices that don't accept Ed25519." },
        { question: "Where do I put the SSH key files?", answer: "On Linux and macOS, in ~/.ssh/ as id_ed25519 (private) and id_ed25519.pub (public), with chmod 600 on the private file. On Windows, in C:\\Users\\you\\.ssh\\. ssh picks up these names automatically." },
        { question: "How do I add a passphrase to the key?", answer: "Run ssh-keygen -p -f ~/.ssh/id_ed25519 and enter a passphrase. The file is re-encrypted in place; the public key and fingerprint stay the same." },
        { question: "Is it safe to generate an SSH key online?", answer: "Here the key is created by your own browser with Web Crypto and nothing is uploaded, so no server ever sees it. Still, generate keys on a device you trust, and use ssh-keygen when it's available." },
        { question: "How do I check which key a server or GitHub has?", answer: "Compare fingerprints. The SHA256: value shown here is the same one ssh-keygen -lf prints and GitHub lists under SSH keys." },
      ],
    },
  },
  {
    slug: "rsa-key-generator",
    baseToolId: "key-pair-generator",
    label: "RSA",
    toolProps: { algorithm: "rsa4096", format: "pem" },
    definition: {
      name: "RSA Key Generator",
      description: "RSA 2048, 3072 or 4096-bit key pairs as PEM, JWK or OpenSSH, generated locally.",
      seoTitle: "RSA Key Generator: 2048 to 4096-bit PEM",
      seoDescription:
        "Generate an RSA key pair online at 2048, 3072 or 4096 bits. Export PEM (SPKI and PKCS#8), JWK or OpenSSH with a fingerprint. Free; keys stay in your browser.",
      keywords: ["rsa key generator", "rsa key pair generator", "generate rsa key online", "rsa 4096 key generator", "rsa 2048 key generator", "rsa public private key generator", "pem key generator", "openssl genrsa online"],
      seoH1: "RSA Key Generator",
      introParagraph:
        "Generate an RSA public and private key for TLS testing, JWT RS256 signing, encrypting with RSA-OAEP or legacy SSH access. It opens on RSA 4096 in PEM format: the public key as SPKI (BEGIN PUBLIC KEY) and the private key as unencrypted PKCS#8 (BEGIN PRIVATE KEY), the same output as openssl genpkey, readable by OpenSSL, Node.js crypto, Java, Go and Python's cryptography package. Switch to 2048 or 3072 bits for faster operations, or export as JWK for JOSE libraries or OpenSSH for authorized_keys. Every key uses the public exponent 65537. Large keys take a few seconds because the browser must find two random primes; the button shows when it is working. Generation runs in your browser's Web Crypto implementation with the operating system's secure random source, so the private key never touches a network. For new systems consider Ed25519 or ECDSA P-256, which are faster and shorter at equal strength.",
      howTo: {
        name: "How to Generate an RSA Key Pair",
        description: "Create an RSA key in PEM format in three steps.",
        steps: [
          { name: "Choose the size", text: "RSA 4096 is selected. Pick RSA 2048 or RSA 3072 if you need faster signing or smaller keys." },
          { name: "Choose the format", text: "Keep PEM for OpenSSL and most libraries, or switch to JWK or OpenSSH." },
          { name: "Save the keys", text: "Download public.pem and private.pem. Click Generate new key pair for another key." },
        ],
      },
      faqs: [
        { question: "Which RSA key size should I use?", answer: "3072 bits gives about 128-bit security and is the NIST recommendation beyond 2030. 2048 is still the minimum accepted today; 4096 is stronger but slower to generate and use." },
        { question: "Why does RSA 4096 take so long?", answer: "Generating RSA means searching for two large random primes, which takes many trial tests. A 4096-bit key can take several seconds in a browser; elliptic-curve keys are instant." },
        { question: "Can I use this key for encryption as well as signing?", answer: "Yes. The key material is the same; it is tagged RS256 in JWK, but you can import the PEM for RSA-OAEP encryption or RSA-PSS signatures in your library. Use separate keys for signing and encryption in production." },
        { question: "What is the difference between PKCS#1 and PKCS#8?", answer: "PKCS#1 (BEGIN RSA PRIVATE KEY) is RSA-only; PKCS#8 (BEGIN PRIVATE KEY) wraps any key type with an algorithm identifier. Convert with openssl pkey -in private.pem -traditional if a tool needs PKCS#1." },
      ],
    },
  },
  // </keys>
  // <images>
  {
    slug: "image-metadata-viewer",
    baseToolId: "exif-viewer",
    label: "All metadata",
    toolProps: { initialTab: "tags" },
    definition: {
      name: "Image Metadata Viewer",
      description: "List every metadata tag in an image: EXIF, GPS, XMP, IPTC, ICC and more.",
      seoTitle: "Image Metadata Viewer: Read All Tags Online",
      seoDescription:
        "See all the metadata inside an image: EXIF, GPS, XMP, IPTC, ICC profile and PNG text, in one table with CSV export. Free and private, no upload.",
      keywords: ["image metadata viewer", "view image metadata", "photo metadata online", "check image metadata", "xmp viewer", "iptc viewer", "png metadata viewer", "image info viewer"],
      seoH1: "Image Metadata Viewer",
      introParagraph:
        "Need to know exactly what an image file contains? This viewer opens straight to the complete list of metadata tags, grouped by the block they live in: the main image directory, EXIF camera data, GPS, the thumbnail directory, XMP from editing software, IPTC captions and credits, the ICC colour profile, JFIF and PNG header fields. Nested XMP structures are flattened into readable names, dates are shown in a consistent format, and binary fields show their size instead of filling the screen. It reads JPEG, PNG, WebP, HEIC, AVIF and TIFF. Useful for photographers checking copyright and credit fields before delivery, developers debugging image pipelines, and anyone verifying that a file was properly cleaned. Download the whole table as CSV, or switch to the Summary for camera settings, location and a privacy check. The file is read in your browser and nothing is uploaded.",
      howTo: {
        name: "How to View Image Metadata",
        description: "List every metadata tag in an image in three steps.",
        steps: [
          { name: "Choose an image", text: "Drop a JPEG, PNG, WebP, HEIC or TIFF file onto the page, or click Choose a photo." },
          { name: "Read the tags", text: "The All tags table lists each tag with its group and value. Scroll inside the table to see more." },
          { name: "Export or summarise", text: "Click CSV to download the table, or switch to Summary for camera details, GPS and the privacy check." },
        ],
      },
      faqs: [
        { question: "What is the difference between EXIF, XMP and IPTC?", answer: "EXIF is written by the camera (settings, date, GPS). XMP is an XML block used by editing software for ratings, edits and rights. IPTC holds captions, keywords, credits and copyright used by news and stock agencies." },
        { question: "Can PNG and WebP images have metadata?", answer: "Yes. PNG can hold text chunks, an eXIf chunk and XMP; WebP can hold EXIF and XMP chunks. Screenshots usually have very little, but exported photos can carry full camera data." },
        { question: "Why are some values shown as bytes of binary data?", answer: "Some tags, such as maker notes, thumbnails and colour profiles, are binary rather than text. The viewer shows their size instead of unreadable characters." },
        { question: "Is my image uploaded?", answer: "No. Everything is read in your browser and the file never leaves your device. To remove what you find, use the [EXIF Remover](/exif-remover)." },
      ],
    },
  },
  {
    slug: "remove-photo-location",
    baseToolId: "exif-remover",
    label: "Location only",
    toolProps: { mode: "location" },
    definition: {
      name: "Remove Location from Photo",
      description: "Delete GPS coordinates from photos while keeping camera details and dates.",
      seoTitle: "Remove Location from Photo (GPS, No Upload)",
      seoDescription:
        "Remove GPS location from photos before you share them. Keeps camera details and quality, works on JPEG, PNG and WebP in batches. Free and runs in your browser.",
      keywords: ["remove location from photo", "remove gps from photo", "delete photo location", "remove geotag from photo", "strip gps data", "remove location data from picture", "how to remove location from photo"],
      seoH1: "Remove Location from a Photo",
      introParagraph:
        "A photo taken with location services on stores the exact spot where it was taken, often accurate to a few metres. Share it from home and you may be sharing your address. This tool removes only the location: it deletes the GPS block from the photo's EXIF data and drops the XMP and IPTC blocks, which can also hold coordinates and place names such as city or street. Everything else stays, including camera model, lens, exposure settings, capture date and rotation, so photographers keep the details they rely on. No re-compression happens: the picture data is copied unchanged, so quality is unchanged and the file only shrinks by the metadata removed. Clean a single photo or a batch of JPEG, PNG and WebP files, see a checked result for each one, and download them individually or as a ZIP. Want to remove everything instead? Switch to All metadata. Your photos are processed on your device and never uploaded.",
      howTo: {
        name: "How to Remove Location from a Photo",
        description: "Delete GPS data from photos in three steps.",
        steps: [
          { name: "Keep Location only selected", text: "Under Remove, Location only is selected. Switch to All metadata if you want to strip everything." },
          { name: "Choose photos", text: "Drop one or more JPEG, PNG or WebP photos onto the page." },
          { name: "Download", text: "Each photo shows Location removed (checked). Click Download, or Download all (ZIP)." },
        ],
      },
      faqs: [
        { question: "How do I know if my photo has a location?", answer: "Open it in the [EXIF Viewer](/exif-viewer). If it has GPS data you'll see the coordinates and a link to the spot on a map." },
        { question: "What is kept when I remove only the location?", answer: "Camera make and model, lens, exposure, aperture, ISO, date and time, and rotation. GPS, XMP and IPTC blocks are removed, because the last two can hold place names or coordinates too." },
        { question: "How do I stop my phone adding location to photos?", answer: "On iPhone: Settings > Privacy & Security > Location Services > Camera > Never. On Android: open the Camera app settings and turn off Location tags (the name varies by maker)." },
        { question: "Does it work on HEIC photos from an iPhone?", answer: "Not yet. Export HEIC photos as JPEG first, then remove the location here. Sharing from the Photos app with Options > Location turned off also removes it." },
        { question: "Are my photos uploaded?", answer: "No. The GPS data is removed in your browser and the photos never leave your device." },
      ],
    },
  },
  // </images>
  // <files>
  {
    slug: "sha256-checksum",
    baseToolId: "file-checksum-calculator",
    label: "SHA-256",
    toolProps: { algorithms: "sha256" },
    definition: {
      name: "SHA-256 Checksum",
      description: "SHA-256 checksum of any file, verified against the published value.",
      seoTitle: "SHA-256 Checksum Online: Verify a File Hash",
      seoDescription:
        "Get the SHA-256 checksum of any file, including multi-GB ISOs, and check it against the published hash or a SHA256SUMS file. Free, private, nothing uploaded.",
      keywords: ["sha256 checksum", "sha256 checksum online", "sha256 file hash", "verify sha256 checksum", "sha256sum online", "check sha256 of file", "get file sha256 hash"],
      seoH1: "SHA-256 Checksum of a File",
      introParagraph:
        "Software projects, Linux distributions and firmware vendors publish a SHA-256 value next to each download so you can confirm the file you got is the one they released. This page calculates that value for any file, from a small installer to a multi-gigabyte ISO, by reading it in 4 MB pieces in a background worker so the browser stays responsive, with a progress bar and a cancel button. Paste the expected checksum, a line copied from a terminal or the full SHA256SUMS file and each file gets a clear Match or No match, with names matched to the right line. The result is exactly what sha256sum on Linux, shasum -a 256 on macOS or Get-FileHash on Windows would print, so you can check files on any computer without opening a terminal. Need MD5, SHA-1 or SHA-512 too? Tick them under Algorithms. Files are hashed on your device and never uploaded.",
      howTo: {
        name: "How to Check a SHA-256 Checksum",
        description: "Verify a download with SHA-256 in three steps.",
        steps: [
          { name: "Choose the file", text: "Drop the downloaded file on the page or click Choose files. Its SHA-256 is calculated straight away." },
          { name: "Paste the expected value", text: "Copy the SHA-256 from the download page into Expected hash. A whole SHA256SUMS file works too." },
          { name: "Read the verdict", text: "Match means the file is intact. No match means it is corrupted, modified or a different version: download it again." },
        ],
      },
      faqs: [
        { question: "What is a SHA-256 checksum?", answer: "A 256-bit value, shown as 64 hexadecimal characters, computed from every byte of a file with the SHA-256 algorithm (FIPS 180-4). Changing a single bit gives a completely different checksum." },
        { question: "How do I check SHA-256 on Windows, macOS or Linux?", answer: "Windows: Get-FileHash file -Algorithm SHA256 in PowerShell. macOS: shasum -a 256 file. Linux: sha256sum file. This page gives the same result without a terminal." },
        { question: "Is SHA-256 still secure?", answer: "Yes. No practical way to create two files with the same SHA-256 is known, which is why it replaced MD5 and SHA-1 for verifying downloads and signing software." },
        { question: "The checksum doesn't match. What now?", answer: "Download the file again, ideally from the official site. Check you picked the right version and architecture, since each has its own checksum. If it still differs, don't run it." },
        { question: "Is my file uploaded?", answer: "No. It is hashed in your browser and never leaves your device." },
      ],
    },
  },
  // </files>
];
