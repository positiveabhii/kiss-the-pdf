import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const securityVariants: ToolVariant[] = [
  // <generators>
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
        "Need an SSH key on a machine where you can't run ssh-keygen, or want to see exactly what it produces? This generator creates an Ed25519 key by default, the type GitHub and current OpenSSH recommend, and can switch to ECDSA P-256, P-384 or RSA 2048 to 4096 for older servers. You get two files in OpenSSH's own format: the public key as a single authorized_keys line with your comment, and the private key as an id_ed25519, id_ecdsa or id_rsa file that begins with BEGIN OPENSSH PRIVATE KEY. The output was verified against ssh-keygen, which loads these files and signs with them. The SHA-256 fingerprint matches what ssh-keygen -lf and GitHub display. Keys come from your browser's Web Crypto and never leave the tab. The private key has no passphrase, so add one with ssh-keygen -p after saving it, and keep it out of chats, email and repositories.",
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
  // </images>
  // <files>
  // </files>
];
