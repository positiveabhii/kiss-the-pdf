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
  // </crypto>
  // <keys>
  // </keys>
  // <images>
  // </images>
  // <files>
  // </files>
];
