import type { ToolDefinition } from "@/types";

/**
 * General security & privacy tools (password generators, hashes, encryption,
 * keys, metadata). They join the existing PDF tools in the Security category.
 * See src/features/tools/kit/README.md.
 */
export const securityKitTools: ToolDefinition[] = [
  {
    id: "password-generator",
    name: "Password Generator",
    description: "Strong random passwords with a live strength and entropy estimate.",
    category: "Security",
    href: "/password-generator",
    icon: "KeyRound",
    status: "implemented",
    seoTitle: "Strong Password Generator (Secure & Free)",
    seoDescription:
      "Generate strong, random passwords with your browser's secure random generator. Choose length and character types, see the strength, and copy. Nothing is sent or stored.",
    keywords: ["password generator", "strong password generator", "random password generator", "secure password generator", "generate password", "password creator", "complex password generator"],
    seoH1: "Strong Password Generator",
    seoH2s: ["How to Generate a Strong Password", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Make passwords that are actually hard to crack. Choose a length from 6 to 128 characters and which characters to include (uppercase, lowercase, numbers and symbols), and the generator creates a batch of passwords using your browser's cryptographically secure random generator, the same Web Crypto source used for encryption keys. Every password is guaranteed to include at least one character from each type you picked, and you can leave out look-alike characters such as O and 0 or l and 1 for passwords you need to read or type by hand. A strength meter shows the entropy in bits and roughly how long a fast offline attack would need to guess one. Copy one, copy them all or download the list. Passwords are created on your device and never leave it: nothing is transmitted, logged or saved.",
    howTo: {
      name: "How to Generate a Strong Password",
      description: "Create secure random passwords in three steps.",
      steps: [
        { name: "Set the length", text: "Drag the length slider. 16 characters or more is a good default for accounts." },
        { name: "Pick character types", text: "Choose uppercase, lowercase, numbers and symbols, and optionally avoid look-alike characters." },
        { name: "Copy and save", text: "Copy a password into your password manager, or click Regenerate for a new batch." },
      ],
    },
    faqs: [
      { question: "How long should a password be?", answer: "At least 12 characters, and 16 or more for important accounts. Length adds more strength than complexity: each extra character multiplies the number of possible passwords." },
      { question: "Are these passwords truly random?", answer: "Yes. They come from crypto.getRandomValues, the browser's cryptographically secure random number generator, with unbiased sampling so no character is more likely than another." },
      { question: "Do you see or store the passwords?", answer: "No. Passwords are generated on your device and are never sent anywhere. Close the tab and they are gone." },
      { question: "What does entropy mean?", answer: "Entropy, in bits, measures how unpredictable a password is. Each bit doubles the guesses needed. Around 60 bits is strong for online accounts; 80 bits or more resists even large offline attacks." },
      { question: "Should I use a passphrase instead?", answer: "A long passphrase of random words is easier to remember and type and can be just as strong. Use random passwords for anything stored in a password manager." },
    ],
    relatedTools: ["protect-pdf", "encrypt-pdf", "json-formatter"],
  },
  // <generators>
  // </generators>
  // <crypto>
  {
    id: "encrypt-file",
    name: "Encrypt File",
    description: "Lock any file with a password using AES-256-GCM, right in your browser.",
    category: "Security",
    href: "/encrypt-file",
    icon: "FileLock2",
    status: "implemented",
    seoTitle: "Encrypt File with Password (AES-256, Free)",
    seoDescription:
      "Encrypt any file with a password using AES-256-GCM, in your browser. Works with photos, documents, ZIPs and large files. Free, and nothing is ever uploaded.",
    keywords: ["encrypt file", "encrypt file with password", "password protect file", "file encryption online", "aes 256 file encryption", "encrypt file online free", "how to encrypt a file", "lock file with password"],
    seoH1: "Encrypt a File with a Password",
    seoH2s: ["How to Encrypt a File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Lock any file behind a password before you email it, put it on a USB stick or leave it in cloud storage. Encrypt File works with every format: photos, spreadsheets, ZIP archives, videos, backups. It uses AES-256-GCM, the authenticated cipher behind HTTPS and disk encryption, with a key stretched from your password by PBKDF2-SHA-256 over 600,000 rounds, so each password guess is expensive for an attacker. Every file gets a fresh random salt and nonce. The original file name and type are sealed inside, so you can also hide the name from the outside. Large files are processed in 4 MB pieces with a progress bar and a cancel button, and every piece is authenticated: if a single byte is changed, or the file is cut short, decryption refuses instead of returning damaged data. The format is documented, versioned and opened with our Decrypt File tool. Encryption happens entirely in your browser with the Web Crypto API. Neither the file nor the password ever leaves your device.",
    howTo: {
      name: "How to Encrypt a File",
      description: "Protect any file with a password in four steps.",
      steps: [
        { name: "Choose a file", text: "Drop any file on the page or click Choose file." },
        { name: "Set a password", text: "Type a strong password in Password and again in Confirm password. Tick Hide the file name if the name itself is sensitive." },
        { name: "Encrypt", text: "Click Encrypt file and wait for the progress bar to finish." },
        { name: "Download and keep the password", text: "Click Download encrypted file to save the .ktpv file, and store the password somewhere safe, such as a password manager." },
      ],
    },
    faqs: [
      { question: "How secure is this file encryption?", answer: "Files are encrypted with AES-256-GCM. The key comes from your password through PBKDF2-SHA-256 with 600,000 iterations (the OWASP recommendation) and a random 16-byte salt. With a long, unique password, the file can't be opened without it. The weak point is a short or reused password, which can be guessed offline." },
      { question: "What if I forget the password?", answer: "The file can't be recovered. There is no back door, reset link or master key, and we never see your password. Save it in a password manager before you delete the original." },
      { question: "What does the encrypted file reveal?", answer: "Only its approximate size and that it was made with this tool (it starts with the bytes KTPV). The contents, the original file name and the file type are encrypted. Tick Hide the file name so the outer name gives nothing away either." },
      { question: "What is the .ktpv file format?", answer: "A 42-byte header (the letters KTPV, version, PBKDF2 iteration count, chunk size, salt and nonce), then an encrypted block holding the file name, type and size, then the file in 4 MB AES-256-GCM chunks. Each chunk is bound to the header and its position, and the last chunk is marked as final, so tampering, reordering and truncation are all detected." },
      { question: "Can I encrypt large files?", answer: "Yes. Files are read and encrypted 4 MB at a time, so a multi-gigabyte file works on most computers. The finished file is held in memory until you save it, so very large files need enough free RAM." },
      { question: "Is the file uploaded to a server?", answer: "No. Encryption runs in your browser with the built-in Web Crypto API. The file and the password never leave your device, and you can disconnect from the internet after the page loads. To protect a PDF so it still opens in any PDF reader, use [Protect PDF](/protect-pdf) instead." },
    ],
    relatedTools: ["decrypt-file", "encrypt-text", "protect-pdf", "password-generator"],
  },
  {
    id: "decrypt-file",
    name: "Decrypt File",
    description: "Open a file you encrypted with Encrypt File, with its original name.",
    category: "Security",
    href: "/decrypt-file",
    icon: "FileKey2",
    status: "implemented",
    seoTitle: "Decrypt File with Password (AES-256, Free)",
    seoDescription:
      "Decrypt a .ktpv file made with our Encrypt File tool. Enter the password to restore the original file and name, checked for tampering. Private, no upload.",
    keywords: ["decrypt file", "decrypt file online", "decrypt file with password", "open encrypted file", "aes file decryption", "unlock encrypted file", "ktpv file", "decrypt aes 256 file"],
    seoH1: "Decrypt a Password-Protected File",
    seoH2s: ["How to Decrypt a File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Got a .ktpv file from a colleague, or one you encrypted yourself months ago? Drop it here, type the password and you get back the exact original file, with its original name and type, ready to save. Before asking for the password, the tool reads the file's header and tells you whether it really is a KissThePDF encrypted file, which format version it uses and how many key-derivation rounds protect it. Decryption runs in 4 MB pieces with a progress bar, so large archives and videos work too, and every piece is checked with AES-GCM's built-in authentication. If anything was changed, swapped or cut off since encryption, you get a clear error instead of a silently corrupted file. The same check means a wrong password is caught immediately. Everything happens locally in your browser using the Web Crypto API: the encrypted file, the password and the decrypted result never touch a server, and nothing is stored after you close the tab.",
    howTo: {
      name: "How to Decrypt a File",
      description: "Restore an encrypted file in three steps.",
      steps: [
        { name: "Choose the encrypted file", text: "Drop the .ktpv file on the page or click Choose file. The header is checked straight away." },
        { name: "Enter the password", text: "Type the password used when the file was encrypted and click Decrypt file." },
        { name: "Download the original", text: "Click Download file to save it under its original name." },
      ],
    },
    faqs: [
      { question: "Why does it say wrong password or the file was changed?", answer: "AES-GCM verifies every chunk with an authentication tag. A wrong password and a modified file both make that check fail, and the cipher can't tell which happened. Check Caps Lock and the keyboard layout first, then make sure the file downloaded completely." },
      { question: "Can it open files encrypted by other programs?", answer: "No. It reads the KTPV format made by [Encrypt File](/encrypt-file) and [Encrypt Text](/encrypt-text) on this site. Files from 7-Zip, WinRAR, GPG, VeraCrypt or Office use their own formats and need those programs. For password-protected PDFs, use [Remove PDF Password](/remove-pdf-password)." },
      { question: "Can a forgotten password be recovered?", answer: "No. There is no master key or reset. The only way in is the original password; for a long random password that is practically impossible to guess." },
      { question: "Is the decrypted file exactly the same as the original?", answer: "Yes, byte for byte. The tool also checks that the decrypted size matches the size recorded inside the encrypted file before it offers the download." },
      { question: "Is my file or password sent anywhere?", answer: "No. Decryption runs entirely in your browser. Nothing is uploaded, logged or saved." },
    ],
    relatedTools: ["encrypt-file", "decrypt-text", "remove-pdf-password", "decrypt-pdf"],
  },
  {
    id: "encrypt-text",
    name: "Encrypt Text",
    description: "Turn a message into password-protected AES-256 ciphertext you can paste anywhere.",
    category: "Security",
    href: "/encrypt-text",
    icon: "LockKeyhole",
    status: "implemented",
    seoTitle: "Encrypt Text with Password Online (AES-256)",
    seoDescription:
      "Encrypt text or a message with a password using AES-256-GCM. Get Base64 to paste into email or chat; only the password opens it. Free, in your browser.",
    keywords: ["encrypt text", "encrypt text with password", "text encryption online", "encrypt message", "aes text encryption", "encrypt text online free", "password protect text", "secret message encoder"],
    seoH1: "Encrypt Text with a Password",
    seoH2s: ["How to Encrypt Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Need to send a Wi-Fi password, a bank detail or a private note through a channel you don't fully trust? Encrypt Text turns any message into a block of Base64 characters that is meaningless without the password. Paste the block into an email, a chat, a ticket or a sticky note, then share the password another way, such as in person or by phone. The message is encrypted with AES-256-GCM using a key derived from your password with PBKDF2-SHA-256 and 600,000 iterations, and a new random salt and nonce every time, so encrypting the same message twice gives completely different output. Because GCM authenticates the data, the recipient's Decrypt Text page will notice if even one character was altered. Any language and emoji work, since text is stored as UTF-8. Unlike Base64 or ROT13 \"encoders\", this is real encryption. It runs in your browser with the Web Crypto API; the message and password are never uploaded.",
    howTo: {
      name: "How to Encrypt Text",
      description: "Encrypt a message in four steps.",
      steps: [
        { name: "Write the message", text: "Type or paste your text into the Message box." },
        { name: "Choose a password", text: "Enter it in Password and again in Confirm password." },
        { name: "Encrypt", text: "Click Encrypt text. The Base64 result appears under Encrypted text." },
        { name: "Share it safely", text: "Copy or download the encrypted text and send it. Give the password to the recipient through a different channel." },
      ],
    },
    faqs: [
      { question: "Is this real encryption or just encoding?", answer: "Real encryption. The text is encrypted with AES-256-GCM using a key derived from your password (PBKDF2-SHA-256, 600,000 iterations). Base64 is only used afterwards so the binary result can be pasted as plain text." },
      { question: "How does the recipient read it?", answer: "They open [Decrypt Text](/decrypt-text), paste the block and type the password. It works in any modern browser, with nothing to install." },
      { question: "Why is the output different every time?", answer: "Each encryption uses a new random salt and nonce. That is deliberate: someone watching can't tell whether two messages are the same." },
      { question: "How should I share the password?", answer: "Never in the same message as the encrypted text. Say it in person or on a call, or send it through a different app. Use a long passphrase; short passwords can be guessed offline." },
      { question: "What does encrypted text not hide?", answer: "Roughly how long the message is, and that you sent something. It also can't protect a message that is read on an infected device or seen over your shoulder." },
    ],
    relatedTools: ["decrypt-text", "encrypt-file", "password-generator", "protect-pdf"],
  },
  {
    id: "decrypt-text",
    name: "Decrypt Text",
    description: "Read a message encrypted with Encrypt Text by entering its password.",
    category: "Security",
    href: "/decrypt-text",
    icon: "LockKeyholeOpen",
    status: "implemented",
    seoTitle: "Decrypt Text with Password Online (AES-256)",
    seoDescription:
      "Decrypt text encrypted with our Encrypt Text tool. Paste the Base64 block, enter the password and read the message, verified as unaltered. Free and private.",
    keywords: ["decrypt text", "decrypt text online", "decrypt message with password", "aes text decryption", "decode encrypted message", "decrypt text with key", "decrypt base64 text"],
    seoH1: "Decrypt Text with a Password",
    seoH2s: ["How to Decrypt Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Someone sent you a block of characters starting with S1RQV and a password? Paste it here to read the message. Decrypt Text reverses Encrypt Text: it decodes the Base64, reads the header to find the salt, nonce and number of PBKDF2 rounds, derives the key from your password and decrypts with AES-256-GCM. Because GCM is authenticated, a successful result proves the message is exactly what the sender wrote: no character was changed, added or removed on the way. Line breaks and spaces that email clients sometimes insert are ignored, and both standard and URL-safe Base64 are accepted. If the password is wrong or the text was altered, you get a clear message rather than gibberish. Try the Sample button to see how it works with a known password. The whole process runs in your browser through the Web Crypto API, so the encrypted text, the password and the decrypted message never leave your device and nothing is kept after you close the page.",
    howTo: {
      name: "How to Decrypt Text",
      description: "Read an encrypted message in three steps.",
      steps: [
        { name: "Paste the encrypted text", text: "Paste the whole Base64 block into the Encrypted text box, or click Sample to try it." },
        { name: "Enter the password", text: "Type the password the sender gave you and click Decrypt text." },
        { name: "Read or save", text: "The message appears under Decrypted message. Copy it or download it as a .txt file." },
      ],
    },
    faqs: [
      { question: "Why do I get \"wrong password, or the file was changed\"?", answer: "Either the password is not the one used to encrypt, or the text was altered or cut short when it was copied. AES-GCM rejects both the same way. Check Caps Lock, then copy the whole block again, including the last characters." },
      { question: "Can I decrypt text from other encryption websites?", answer: "No. Every tool uses its own format. This page reads text made with [Encrypt Text](/encrypt-text) and files made with [Encrypt File](/encrypt-file) (opened with [Decrypt File](/decrypt-file))." },
      { question: "Can you recover the message without the password?", answer: "No. There is no master key, and with a strong password the message can't be read without it. That is the point of encryption." },
      { question: "Is the message sent to your server?", answer: "No. Decryption happens in your browser. The text and password are never uploaded or stored." },
    ],
    relatedTools: ["encrypt-text", "decrypt-file", "password-generator", "decrypt-pdf"],
  },
  // </crypto>
  // <keys>
  {
    id: "totp-generator",
    name: "TOTP Generator",
    description: "Live 2FA codes from a secret key or otpauth:// link, and new secrets with a setup QR code.",
    category: "Security",
    href: "/totp-generator",
    icon: "Timer",
    status: "implemented",
    seoTitle: "TOTP Generator: 2FA Codes Online, Private",
    seoDescription:
      "Generate TOTP 2FA codes from a secret key or otpauth:// link, or create a new secret with a setup QR code. Free and private: it runs entirely in your browser.",
    keywords: ["totp generator", "2fa code generator", "totp code generator online", "authenticator code generator", "google authenticator online", "otpauth qr code generator", "generate 2fa secret key", "one time password generator"],
    seoH1: "TOTP Generator (2FA Codes)",
    seoH2s: ["How to Generate TOTP Codes", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "See the six-digit code an authenticator app would show, without the app. Paste a Base32 secret key or a complete otpauth://totp/ link and the generator shows the current time-based one-time password with a countdown ring, plus the previous and next codes so you can tell whether a rejected code is a clock problem. It follows RFC 6238 exactly: HMAC-SHA-1, SHA-256 or SHA-512, 6 or 8 digits and any period, and settings inside an otpauth link are picked up automatically. Developers adding two-factor login can switch to Create a new secret to get a 160-bit random key, an otpauth link with issuer and account, and a QR code to scan with Google Authenticator, Microsoft Authenticator, Authy or a password manager. Codes are computed with your browser's Web Crypto API and the QR code is drawn locally. The secret never leaves this tab and is not stored, but treat it like a password: anyone who has it can produce your codes.",
    howTo: {
      name: "How to Generate TOTP Codes",
      description: "Get live two-factor codes from a secret key in three steps.",
      steps: [
        { name: "Enter the secret", text: "Under Use my secret, paste the Base32 secret key or the full otpauth:// link. Spaces and lowercase are fine." },
        { name: "Check the settings", text: "Leave Algorithm on SHA-1, Digits on 6 and Period on 30 seconds unless the service says otherwise. Links set these for you." },
        { name: "Copy the code", text: "Copy the current code before the countdown runs out, or use the next code if you are close to the end." },
        { name: "Or create a new secret", text: "Choose Create a new secret, add an issuer and account, and scan the QR code with your authenticator app." },
      ],
    },
    faqs: [
      { question: "What is a TOTP code?", answer: "A time-based one-time password (RFC 6238). The code is HMAC(secret, floor(Unix time ÷ 30)) truncated to 6 digits, so the server and your app produce the same number without talking to each other, and it changes every 30 seconds." },
      { question: "Why doesn't my code match the authenticator app?", answer: "Almost always the clock: TOTP depends on the device time, so set it to update automatically. Also check the algorithm, digits and period. Some services use SHA-256 or 8 digits, and an otpauth link states which." },
      { question: "Is it safe to paste my 2FA secret here?", answer: "The code is computed in your browser with Web Crypto and nothing is sent, logged or saved. Still, the secret is as sensitive as a password, so only paste it on a device you trust and close the tab afterwards." },
      { question: "Where do I find my secret key?", answer: "When you turn on two-factor login, most services offer a \"can't scan the code?\" option that shows the key as text. The QR code itself contains an otpauth:// link with the same key." },
      { question: "Can I use this instead of an authenticator app?", answer: "It is meant for testing, recovery checks and developers. For daily logins keep the secret in an authenticator app or password manager rather than a browser tab." },
      { question: "How long should a TOTP secret be?", answer: "RFC 4226 requires at least 128 bits and recommends 160 bits, which is what Create a new secret generates: 20 random bytes shown as 32 Base32 characters." },
    ],
    relatedTools: ["password-generator", "key-pair-generator", "protect-pdf"],
  },
  {
    id: "key-pair-generator",
    name: "Key Pair Generator",
    description: "Ed25519, ECDSA and RSA key pairs in OpenSSH, PEM and JWK formats, generated in your browser.",
    category: "Security",
    href: "/key-pair-generator",
    icon: "KeySquare",
    status: "implemented",
    seoTitle: "Key Pair Generator: Ed25519, ECDSA & RSA",
    seoDescription:
      "Generate Ed25519, ECDSA P-256/P-384 or RSA 2048–4096 key pairs and export OpenSSH, PEM or JWK, with the SHA-256 fingerprint. Free: keys stay in your browser.",
    keywords: ["key pair generator", "public private key generator", "ed25519 key generator", "ecdsa key generator", "generate public and private key online", "pem key generator", "jwk generator", "ssh key pair generator"],
    seoH1: "Public/Private Key Pair Generator",
    seoH2s: ["How to Generate a Key Pair", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Create a fresh public and private key without installing OpenSSL. Pick Ed25519, ECDSA on the P-256 or P-384 curve, or RSA at 2048, 3072 or 4096 bits, and the key pair is generated by your browser's Web Crypto API. Export it the way your software expects: OpenSSH (an authorized_keys line and an id_ed25519-style private key file), PEM (SPKI public key and PKCS#8 private key, as used by OpenSSL, Node.js, Java and TLS tooling) or JSON Web Key for JWT and JOSE libraries. The SHA-256 fingerprint is shown in the same form as ssh-keygen and GitHub, so you can confirm the right key was added. Our OpenSSH encoder was checked against ssh-keygen, which reads and signs with the files it writes. Nothing is uploaded: the private key exists only in this tab until you copy or download it. Private keys are exported unencrypted, so add a passphrase or store them in a secrets manager before you rely on them.",
    howTo: {
      name: "How to Generate a Key Pair",
      description: "Create and save a public/private key pair in four steps.",
      steps: [
        { name: "Choose the algorithm", text: "Pick Ed25519 for SSH and signatures, ECDSA P-256 for ES256 JWTs, or RSA when older systems need it." },
        { name: "Choose the format", text: "Select OpenSSH, PEM or JWK. For OpenSSH, add a Comment such as you@laptop." },
        { name: "Generate", text: "A key pair is created as soon as you pick the algorithm. Click Generate new key pair for another one." },
        { name: "Save both keys", text: "Copy or download the public key and the private key. Keep the private key secret and never share it." },
      ],
    },
    faqs: [
      { question: "Which key type should I choose?", answer: "Ed25519 for SSH and new signing systems: it is fast, short and resistant to implementation mistakes. ECDSA P-256 for JWT ES256 and TLS. RSA 3072 or 4096 only when a system doesn't support elliptic curves." },
      { question: "Are keys generated in the browser secure?", answer: "Yes. Web Crypto uses the operating system's cryptographically secure random generator and the browser's audited crypto library, the same code that protects HTTPS. The keys are never sent anywhere." },
      { question: "What is the difference between PEM, OpenSSH and JWK?", answer: "They are encodings of the same key. PEM wraps DER (SPKI for public, PKCS#8 for private) in Base64 armour; OpenSSH uses its own wire format for authorized_keys and id_* files; JWK is JSON (RFC 7517) for web token libraries." },
      { question: "Is the private key encrypted?", answer: "No, it is exported in plain form so every tool can read it. Protect it afterwards, for example with ssh-keygen -p for OpenSSH keys or openssl pkcs8 -topk8 -v2 aes-256-cbc for PEM keys." },
      { question: "How is the fingerprint calculated?", answer: "SHA-256 of the OpenSSH public key blob, Base64-encoded without padding and prefixed with SHA256:, exactly as ssh-keygen -lf and GitHub's SSH keys page display it." },
    ],
    relatedTools: ["password-generator", "totp-generator", "encrypt-pdf"],
  },
  // </keys>
  // <images>
  {
    id: "exif-viewer",
    name: "EXIF Viewer",
    description: "See a photo's hidden EXIF, GPS, XMP and IPTC data, with a privacy check.",
    category: "Security",
    href: "/exif-viewer",
    icon: "ScanEye",
    status: "implemented",
    seoTitle: "EXIF Viewer: See Photo Metadata & GPS Online",
    seoDescription:
      "Free EXIF viewer: see the camera, lens, settings, date and GPS location hidden in a photo, plus every tag and a privacy check. Runs in your browser, no upload.",
    keywords: ["exif viewer", "exif data viewer", "view exif data online", "photo metadata viewer", "check photo location", "exif reader", "where was this photo taken", "gps from photo"],
    seoH1: "EXIF Viewer",
    seoH2s: ["How to View EXIF Data", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Photos carry far more than pixels. Most phones and cameras write EXIF data into every picture: the device model, lens, shutter speed, aperture, ISO, the exact time it was taken and, often, GPS coordinates precise enough to find a house. Editing apps add XMP and IPTC fields with names, captions and software history. This viewer reads all of it from JPEG, PNG, WebP, HEIC, AVIF and TIFF files and shows it three ways: a summary of the camera details people usually look for, the location in decimal degrees and degrees-minutes-seconds with an optional OpenStreetMap link, and a full table of every tag grouped by where it is stored, which you can export as CSV. A privacy check ranks what the file gives away, from exact location and serial numbers down to software names. The photo is read entirely in your browser; it is not uploaded and no map service is contacted unless you click the link yourself.",
    howTo: {
      name: "How to View EXIF Data",
      description: "Read a photo's hidden metadata in three steps.",
      steps: [
        { name: "Choose a photo", text: "Drop a JPEG, PNG, WebP, HEIC or TIFF image onto the page, or click Choose a photo." },
        { name: "Read the summary", text: "Check the camera details, the Location panel and the Privacy check for anything you'd rather not share." },
        { name: "See every tag", text: "Open All tags for the full list, grouped by EXIF, GPS, XMP and IPTC, and download it as CSV if you need it." },
      ],
    },
    faqs: [
      { question: "What is EXIF data?", answer: "EXIF (Exchangeable Image File Format) is a block of information a camera or phone stores inside a photo: device make and model, exposure settings, date and time, orientation and, if location services were on, GPS coordinates." },
      { question: "Can a photo reveal where it was taken?", answer: "Yes, if it contains GPS tags. Phones add them when the camera app has location access. The coordinates are often accurate to a few metres, which is why photos taken at home can reveal an address." },
      { question: "Why does my photo show no EXIF data?", answer: "Many services remove metadata when you upload or send a photo, including most social networks and messaging apps. Screenshots and images exported for the web usually have none either." },
      { question: "Is my photo uploaded to read the metadata?", answer: "No. The file is read by JavaScript in your browser. Nothing is sent anywhere, and the map link is only a link: no map is loaded unless you open it." },
      { question: "How do I remove EXIF data from a photo?", answer: "Use the [EXIF Remover](/exif-remover). It deletes EXIF, GPS, XMP and IPTC data from JPEG, PNG and WebP files without re-compressing the image." },
    ],
    relatedTools: ["exif-remover", "image-redact", "remove-pdf-metadata", "edit-pdf-metadata"],
  },
  {
    id: "exif-remover",
    name: "EXIF Remover",
    description: "Strip EXIF, GPS, XMP and IPTC data from photos without losing quality.",
    category: "Security",
    href: "/exif-remover",
    icon: "ImageMinus",
    status: "implemented",
    seoTitle: "Remove EXIF Data from Photos (Lossless, Free)",
    seoDescription:
      "Remove EXIF data, GPS location and other metadata from JPEG, PNG and WebP photos without re-compressing them. Batch and ZIP download. Free and fully in-browser.",
    keywords: ["remove exif data", "exif remover", "strip metadata from photo", "remove metadata from image", "delete exif online", "remove gps from photo", "exif scrubber", "remove exif data online free"],
    seoH1: "Remove EXIF Data from Photos",
    seoH2s: ["How to Remove EXIF Data", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Before you post a photo, sell something online or send pictures to a stranger, strip out the data your camera hid inside them. This tool removes EXIF (camera, settings, dates and GPS), XMP, IPTC and Photoshop blocks, comments, embedded thumbnails and extra data appended after the image, such as depth maps or motion-photo video. It works losslessly: the metadata segments are cut out of the file and the compressed picture data is copied byte for byte, so there is no re-encoding and no quality loss. You can keep the colour profile so colours look the same, and keep just the rotation flag so portrait photos don't turn sideways. Prefer to keep camera details? Switch to Location only. Clean one photo or a whole batch, see exactly what was removed from each file with sizes, and download them one by one or as a ZIP. Each result is double-checked with an independent metadata reader, and nothing is uploaded.",
    howTo: {
      name: "How to Remove EXIF Data",
      description: "Clean photo metadata in three steps.",
      steps: [
        { name: "Pick what to remove", text: "Choose All metadata or Location only, and decide whether to keep the colour profile and rotation." },
        { name: "Choose photos", text: "Drop one or more JPEG, PNG or WebP files onto the page. Each is cleaned straight away." },
        { name: "Download", text: "Check the list of removed items for each photo, then click Download, or Download all (ZIP) for a batch." },
      ],
    },
    faqs: [
      { question: "Does removing EXIF data reduce image quality?", answer: "No. This tool doesn't decode or re-save the image. It removes the metadata segments and copies the compressed picture data unchanged, so the pixels are identical." },
      { question: "Why might my photo look rotated after removing EXIF?", answer: "Phones often save photos sideways and add an Orientation tag telling apps to rotate them. Keep rotation (on by default) keeps only that one harmless tag so the photo still displays the right way up." },
      { question: "Does it work with iPhone HEIC photos?", answer: "Not yet: HEIC metadata can't be removed losslessly in a browser. Export the photo as JPEG first (in the Photos app or with Settings > Camera > Formats > Most Compatible), then clean it here." },
      { question: "Do social networks remove EXIF data anyway?", answer: "Many do, but not all, and not in every case: files shared by email, cloud links, marketplaces or as documents usually keep their metadata. Removing it yourself means you don't have to rely on the service." },
      { question: "Is anything uploaded?", answer: "No. The photos are processed in your browser and never leave your device. You can check what a photo contains first with the [EXIF Viewer](/exif-viewer)." },
    ],
    relatedTools: ["exif-viewer", "image-redact", "remove-pdf-metadata", "redact-pdf"],
  },
  {
    id: "image-redact",
    name: "Image Redaction",
    description: "Black out, pixelate or blur parts of a photo or screenshot and save it clean.",
    category: "Security",
    href: "/image-redact",
    icon: "SquareDashed",
    status: "implemented",
    seoTitle: "Redact Image Online: Blur, Pixelate, Black Out",
    seoDescription:
      "Redact images online: draw boxes to black out, pixelate or blur names, faces and numbers in photos or screenshots, then save as PNG or JPG. Free, no upload.",
    keywords: ["redact image", "blur part of image", "pixelate image online", "black out text in image", "censor screenshot", "hide information in screenshot", "redact screenshot", "blur faces in photo"],
    seoH1: "Redact an Image",
    seoH2s: ["How to Redact an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Screenshots and photos often show more than you meant to share: an email address in a browser tab, a card number on a receipt, a face in the background, a house number or a licence plate. Draw a box over each area and choose how to hide it: a solid black box, coarse pixelation, or a heavy blur. Every area can have its own style, and you can move boxes by dragging, nudge or resize them with the keyboard, undo mistakes and switch between fit-to-screen and actual size for precise work. The redaction is destructive: covered pixels are replaced in the saved file, not hidden under a layer someone could remove. Pixelation and blur use deliberately large blocks, because fine pixelation of text can sometimes be reversed; for text, black boxes are the safest. The image is saved as a new PNG or JPG, which also leaves out EXIF, GPS and other metadata from the original. Everything happens in your browser.",
    howTo: {
      name: "How to Redact an Image",
      description: "Hide sensitive parts of an image in four steps.",
      steps: [
        { name: "Choose an image", text: "Drop a screenshot or photo (PNG, JPEG or WebP) onto the page, or click Choose an image." },
        { name: "Pick a style", text: "Under Style for new areas, choose Black box, Pixelate or Blur." },
        { name: "Draw the areas", text: "Drag over each part you want to hide. Drag a box to move it, change its style in the Areas list, or press Delete to remove it." },
        { name: "Download", text: "Choose PNG or JPG under Save as, then click Download redacted image." },
      ],
    },
    faqs: [
      { question: "Is blurring or pixelating text safe?", answer: "Not always. Light blur or small pixel blocks over text can sometimes be reversed by comparing against rendered fonts. This tool uses coarse blocks, but for passwords, account numbers and similar text a solid black box is the safe choice." },
      { question: "Can someone remove the redaction from the saved image?", answer: "No. The covered pixels are overwritten in the exported file. There are no layers or hidden originals, unlike drawing a shape over an image in some editors and saving in their own format." },
      { question: "Does the redacted image keep the original metadata?", answer: "No. The download is encoded fresh from the edited pixels, so EXIF, GPS location, camera details and thumbnails from the original are not carried over. Check any image with the [EXIF Viewer](/exif-viewer)." },
      { question: "PNG or JPG: which should I save as?", answer: "PNG for screenshots and text, since it keeps edges sharp and has no compression artefacts. JPG for photos, where it gives much smaller files." },
      { question: "Can I redact a PDF the same way?", answer: "Yes, use [Redact PDF](/redact-pdf), which removes the text under each box as well as covering it." },
    ],
    relatedTools: ["redact-pdf", "exif-remover", "exif-viewer", "remove-pdf-metadata"],
  },
  // </images>
  // <files>
  {
    id: "file-checksum-calculator",
    name: "File Checksum Calculator",
    description: "MD5, SHA-1, SHA-256, SHA-384 and SHA-512 of any file, checked against the published hash.",
    category: "Security",
    href: "/file-checksum-calculator",
    icon: "FileCheck2",
    status: "implemented",
    seoTitle: "File Checksum Calculator: MD5, SHA-256 & More",
    seoDescription:
      "Calculate MD5, SHA-1, SHA-256, SHA-384 or SHA-512 checksums of any file, even several GB, and compare with the expected hash. Free, private, no upload.",
    keywords: ["file checksum calculator", "checksum calculator", "file hash calculator", "md5 checksum online", "sha256 file hash", "verify file checksum", "calculate file hash online", "sha512 checksum"],
    seoH1: "File Checksum Calculator",
    seoH2s: ["How to Calculate a File Checksum", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A checksum is a file's fingerprint: change one byte and it changes completely. Use this calculator to confirm that a download, an ISO image, a firmware update or a backup arrived exactly as published. Drop one file or a whole batch and choose MD5, SHA-1, SHA-256, SHA-384 and SHA-512 in any combination. Files are read in 4 MB pieces in a background worker, so multi-gigabyte disk images work without freezing the page, with a progress bar and a cancel button for each run. Paste the expected value from the download page and every file gets a clear Match or No match verdict; you can paste a bare hash, a line from sha256sum, a BSD-style line or a whole SHA256SUMS file, and names are matched automatically. Results copy with one click or save as a checksum file that sha256sum -c can read. Hashing happens entirely in your browser. Your files are never uploaded.",
    howTo: {
      name: "How to Calculate a File Checksum",
      description: "Hash a file and verify it in three steps.",
      steps: [
        { name: "Pick algorithms", text: "Under Algorithms, tick the hashes you need. SHA-256 is the usual choice for verifying downloads." },
        { name: "Choose files", text: "Drop one or more files on the page or click Choose files. Hashing starts at once, with progress for large files." },
        { name: "Compare", text: "Paste the published value into Expected hash to get Match or No match, then copy the results or click Save for a checksum file." },
      ],
    },
    faqs: [
      { question: "What is a file checksum used for?", answer: "To check that a file is exactly the one the publisher released. If your result equals the checksum on the download page, the file is complete and unchanged; any corruption or modification gives a completely different value." },
      { question: "Which algorithm should I use?", answer: "SHA-256, unless the publisher lists something else. MD5 and SHA-1 still detect accidental corruption, but attackers can craft two different files with the same MD5 or SHA-1, so they shouldn't be trusted against tampering." },
      { question: "Can it handle very large files?", answer: "Yes. The file is read in 4 MB chunks by a background worker and hashed incrementally, so memory use stays small and the page stays responsive, even for files of tens of gigabytes." },
      { question: "How do I compare against a SHA256SUMS file?", answer: "Paste the whole file into Expected hash. Each line names a file, and every file you add is matched to its own line by name. Lines in BSD format, such as SHA256 (file.iso) = …, work too." },
      { question: "Is the checksum the same as on Windows, macOS and Linux?", answer: "Yes. It equals Get-FileHash and certutil on Windows, shasum -a 256 on macOS and sha256sum on Linux for the same file. Hex case doesn't matter when comparing." },
      { question: "Are my files uploaded?", answer: "No. Hashing runs in your browser, using the built-in Web Crypto API and tested local code for files too large to hold in memory. Nothing is sent anywhere. To identify what a file really is, try the [File Type Checker](/file-type-checker)." },
    ],
    relatedTools: ["file-type-checker", "password-generator", "protect-pdf", "remove-pdf-metadata"],
  },
  {
    id: "file-type-checker",
    name: "File Type Checker",
    description: "Find out what a file really is from its bytes, and spot a fake extension.",
    category: "Security",
    href: "/file-type-checker",
    icon: "FileSearch",
    status: "implemented",
    seoTitle: "File Type Checker: Detect Real File Format",
    seoDescription:
      "Check what a file really is from its magic bytes, not its name. Spot fake extensions and disguised executables, with a hex view and SHA-256. Free, no upload.",
    keywords: ["file type checker", "check file type", "what type of file is this", "file format identifier", "magic bytes checker", "detect file type online", "fake file extension", "identify unknown file"],
    seoH1: "File Type Checker",
    seoH2s: ["How to Check a File's Real Type", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A file name can say anything; its first bytes can't lie as easily. This checker reads each file's signature (its magic bytes) and tells you what the content actually is, then compares that with the extension. It recognises more than 60 formats, including PDF, JPEG, PNG, WebP, HEIC and AVIF, ZIP and the formats built on it (DOCX, XLSX, PPTX, EPUB, APK and JAR, told apart by looking inside the archive), RAR, 7-Zip, audio and video containers, fonts, databases, and Windows, macOS and Linux programs. It warns loudly about the tricks used in phishing attachments: an executable named .pdf, double extensions like invoice.pdf.exe, invisible right-to-left characters that reverse the end of a name, and Office files that contain macros. Unknown downloads without an extension get identified too. Each result shows the size, the SHA-256 and MD5 hashes and a hex and ASCII dump of the first bytes. Files are only read locally; nothing is uploaded, and this is not a virus scanner.",
    howTo: {
      name: "How to Check a File's Real Type",
      description: "Identify files by their content in three steps.",
      steps: [
        { name: "Choose files", text: "Drop one or more files on the page, or click Choose files. Any type and size works." },
        { name: "Read the verdict", text: "Each file shows Matches, Mismatch, Suspicious or Unconfirmed, with what was detected and the extension it should have." },
        { name: "Inspect the details", text: "Check the warnings, copy the SHA-256 or MD5, and switch the hex view between 128 B and 256 B to see the header yourself." },
      ],
    },
    faqs: [
      { question: "How can I tell what type a file really is?", answer: "Most formats start with a fixed signature: PDFs begin with %PDF-, PNGs with the bytes 89 50 4E 47, ZIP files with PK, Windows programs with MZ. This tool reads those bytes, so a renamed file is still identified correctly." },
      { question: "Why is a mismatched extension dangerous?", answer: "Attackers rename programs to look like documents, for example invoice.pdf.exe, or use invisible characters so a name ending in exe displays as .pdf. If the content is a program or script, opening it runs code on your computer." },
      { question: "Does a matching type mean the file is safe?", answer: "No. A real PDF or Word file can still contain malicious content, and this is not an antivirus. It tells you what the file is so you can decide whether to open it, and with what." },
      { question: "Why does it say Unconfirmed for my file?", answer: "Some formats have no signature at all, such as CSV, plain text or many code files, and a few rare formats aren't in the list. The file may well be fine; the checker just can't prove what it is." },
      { question: "Is my file uploaded?", answer: "No. Only the first and last few kilobytes are read to identify it (plus the whole file for the hashes), all inside your browser. For full checksum verification use the [File Checksum Calculator](/file-checksum-calculator)." },
    ],
    relatedTools: ["file-checksum-calculator", "text-redactor", "remove-pdf-metadata", "protect-pdf"],
  },
  {
    id: "change-pdf-password",
    name: "Change PDF Password",
    description: "Replace a PDF's password with a new one, and update its restrictions, using AES-256.",
    category: "Security",
    href: "/change-pdf-password",
    icon: "FileKey2",
    status: "implemented",
    seoTitle: "Change PDF Password Online (AES-256, Free)",
    seoDescription:
      "Change the password of a protected PDF: enter the current one, set a new one and optionally update print or copy restrictions. AES-256, free, no upload.",
    keywords: ["change pdf password", "change password on pdf", "reset pdf password", "update pdf password", "change pdf password online", "replace pdf password", "change pdf security settings", "how to change password on pdf file"],
    seoH1: "Change a PDF Password",
    seoH2s: ["How to Change a PDF Password", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Shared a protected PDF's password with too many people, or need to hand a file over with a password of its own? Change PDF Password replaces the password in one step. Open the file with its current password (either the one used to open it or the owner password), type a new one twice, and download a copy that only the new password opens. The tool first reads how the PDF is protected and shows its current restrictions; they carry over unless you change them, and you can turn printing, copying, editing, comments and page assembly on or off at the same time. Files that only carry restrictions, with no open password, can be updated without any password. The new file is always encrypted with AES-256, even if the original used weaker RC4 or AES-128, and the result is verified by reopening it before you download. Everything runs in your browser with qpdf compiled to WebAssembly, so your document and passwords stay on your device.",
    howTo: {
      name: "How to Change a PDF Password",
      description: "Replace a PDF password in four steps.",
      steps: [
        { name: "Choose the PDF", text: "Drop the password-protected PDF on the page or click to choose it. Its current protection is checked automatically." },
        { name: "Enter the current password", text: "Type it under Current password. The owner password works too." },
        { name: "Set the new password", text: "Enter it in New password and Confirm new password. Under Restrictions, keep or change what readers may do." },
        { name: "Change and download", text: "Click Change password, check the verification report, then click Download PDF." },
      ],
    },
    faqs: [
      { question: "Can I change a PDF password without knowing the current one?", answer: "No. The PDF's contents are encrypted with a key derived from its password, so the current password is needed to decrypt it before it can be re-encrypted. Files that open without a password and only have restrictions are the exception." },
      { question: "Will the old password still work?", answer: "No. The file is fully decrypted and encrypted again with a new key, so the downloaded copy opens only with the new password (or the owner password). Copies of the old file you already sent are not affected." },
      { question: "What is the difference between the open password and the owner password?", answer: "The open (user) password is needed to view the PDF. The owner password lifts restrictions such as printing or copying. If you don't set one, a strong random owner password is generated and shown so you can keep it." },
      { question: "Does it change the encryption strength?", answer: "Yes, for the better: the new file always uses AES-256 (PDF 2.0, revision 6), even when the original used 40-bit RC4 or AES-128." },
      { question: "How do I remove the password completely?", answer: "Use [Remove PDF Password](/remove-pdf-password). To add a password to an unprotected file, use [Protect PDF](/protect-pdf)." },
    ],
    relatedTools: ["protect-pdf", "remove-pdf-password", "pdf-permissions", "password-generator"],
  },
  {
    id: "text-redactor",
    name: "Text Redactor",
    description: "Mask emails, phone numbers, card numbers, IDs and API keys in text before you share it.",
    category: "Security",
    href: "/text-redactor",
    icon: "EyeOff",
    status: "implemented",
    seoTitle: "Text Redactor: Mask Personal Data & Secrets",
    seoDescription:
      "Redact emails, phone numbers, card numbers, IBANs, Aadhaar, PAN, SSNs, IPs and API keys from text or logs, with checksum validation. Free, nothing uploaded.",
    keywords: ["text redactor", "redact text online", "remove personal information from text", "mask sensitive data", "pii redaction tool", "anonymize text", "redact api keys from logs", "hide email and phone in text"],
    seoH1: "Text Redactor",
    seoH2s: ["How to Redact Text", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Before you paste a support ticket into a chatbot, post a log file in a forum or forward a customer email, take out the personal data and secrets. The Text Redactor finds email addresses, phone numbers in international, Indian and US formats, payment card numbers, IBANs, Aadhaar and PAN numbers, US Social Security numbers, IPv4 and IPv6 addresses, and API keys from AWS, GitHub, Slack, Stripe, Google, OpenAI and others, plus JWTs, private key blocks, password assignments and long random tokens. Numbers are validated, not just pattern-matched: cards must pass the Luhn check, IBANs the mod-97 check and Aadhaar numbers the Verhoeff check, so order numbers and dates are left alone. Choose type labels, numbered placeholders that keep the same value consistent, [REDACTED], solid blocks or partial masking that keeps the last four characters. Add your own words or a regular expression, review every match in the list, then copy or download the result. It all runs in your browser tab.",
    howTo: {
      name: "How to Redact Text",
      description: "Mask sensitive data in text in four steps.",
      steps: [
        { name: "Paste your text", text: "Paste it into Original text, or click Sample to see how it works." },
        { name: "Choose what to find", text: "Toggle the types under Find, and add Custom words or a Custom regex for anything specific to you." },
        { name: "Pick a mask style", text: "Choose a Mask style, such as Type label or Numbered, and review the highlighted result and the What was found list." },
        { name: "Copy the result", text: "Copy or download the redacted text, after reading it through for anything the patterns missed." },
      ],
    },
    faqs: [
      { question: "What can the text redactor detect?", answer: "Emails, phone numbers, card numbers (Luhn-checked), IBANs (mod-97), Aadhaar (Verhoeff-checked), PAN, US SSNs, IPv4 and IPv6 addresses, common API key formats, JWTs, PEM private keys, values assigned to password, secret or token fields, and long random strings." },
      { question: "Can it find names and addresses?", answer: "No. Names, street addresses and other free-form details have no fixed pattern, so reliable detection needs language models and still makes mistakes. Add known names as Custom words and always read the output before sharing." },
      { question: "Why wasn't a number I typed detected?", answer: "Card, IBAN and Aadhaar numbers carry check digits. A number that fails the check isn't a real one (often a typo), so it is skipped to avoid masking order IDs and dates. Use a Custom regex to catch it anyway." },
      { question: "What is the numbered mask style for?", answer: "It replaces each distinct value with a stable placeholder such as [EMAIL_1] or [EMAIL_2]. The text stays readable, so you can still see that two messages came from the same person, without revealing who." },
      { question: "Is my text sent anywhere?", answer: "No. Detection and masking run in your browser. Nothing is uploaded, logged or stored. To black out parts of a PDF instead, use [Redact PDF](/redact-pdf)." },
    ],
    relatedTools: ["redact-pdf", "file-type-checker", "remove-pdf-metadata", "password-generator"],
  },
  // </files>
];
