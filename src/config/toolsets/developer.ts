import type { ToolDefinition } from "@/types";
import { defs as encodersDefs, variants as encodersVariants } from "@/features/tools/developer/defs/encoders";
import { defs as ciphersDefs, variants as ciphersVariants } from "@/features/tools/developer/defs/ciphers";
import { defs as textDefs, variants as textVariants } from "@/features/tools/developer/defs/text";
import { defs as regexDefs, variants as regexVariants } from "@/features/tools/developer/defs/regex";
import { defs as cryptoDefs, variants as cryptoVariants } from "@/features/tools/developer/defs/crypto";

/** Tool definitions (SEO copy included) for this category. See src/features/tools/kit/README.md. */
export const developerTools: ToolDefinition[] = [
  {
    id: "json-formatter",
    name: "JSON Formatter",
    description: "Beautify, minify and validate JSON with exact error locations.",
    category: "Developer",
    href: "/json-formatter",
    icon: "Braces",
    status: "implemented",
    seoTitle: "JSON Formatter & Validator Online (Free)",
    seoDescription:
      "Format, beautify, minify and validate JSON instantly. Pinpoints errors by line and column, sorts keys, and runs 100% in your browser so API data stays private.",
    keywords: ["json formatter", "json beautifier", "json validator", "format json online", "json pretty print", "minify json", "json lint", "json viewer online"],
    seoH1: "JSON Formatter & Validator",
    seoH2s: ["How to Format JSON", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste JSON from an API response, a config file or a log line and get it back neatly indented, with every nested object and array on its own line. Pick 2 spaces, 4 spaces or tabs, or switch to Minify to strip every unnecessary space before shipping a payload. If the JSON is broken, the formatter tells you exactly where: the line, the column and what went wrong, such as a trailing comma, a missing quote or an unescaped character, so you can fix it in seconds instead of hunting through a wall of text. Turn on Sort keys to alphabetize every object at every level, which makes two responses easy to compare. You can open a .json file, download the result, and see how much smaller or larger the output is. Everything runs in your browser, so tokens, customer records and internal API payloads are never uploaded or logged anywhere.",
    howTo: {
      name: "How to Format and Validate JSON",
      description: "Beautify or minify JSON in three steps.",
      steps: [
        { name: "Paste or open JSON", text: "Paste JSON into the left pane, drop a .json file onto it, or click Sample to try it." },
        { name: "Choose the style", text: "Pick 2 spaces, 4 spaces, Tabs or Minify, and turn on Sort keys if you want alphabetical keys." },
        { name: "Copy or download", text: "Fix any error shown with its line and column, then copy the formatted JSON or download it as a file." },
      ],
    },
    faqs: [
      { question: "How do I find the error in invalid JSON?", answer: "The formatter shows the exact line and column of the first error and what it is, for example an unexpected token or a missing comma. Common causes are trailing commas, single quotes instead of double quotes, and comments, which plain JSON does not allow." },
      { question: "What is the difference between beautify and minify?", answer: "Beautify adds indentation and line breaks so people can read the structure. Minify removes all optional whitespace so the payload is as small as possible for storage or network transfer. Both keep the data identical." },
      { question: "Is it safe to paste API keys or customer data?", answer: "Yes. Parsing and formatting happen entirely in your browser. Nothing you paste is sent to a server, stored or logged." },
      { question: "Can it handle large JSON files?", answer: "Yes. Files of several megabytes format in a moment on a normal laptop, because there is no upload and no server queue." },
      { question: "Does sorting keys change my data?", answer: "No. Object key order has no meaning in JSON, so sorting only changes the order they are written in. Arrays keep their original order." },
    ],
    relatedTools: ["emi-calculator", "password-generator", "gradient-generator"],
  },
  ...encodersDefs,
  ...ciphersDefs,
  ...textDefs,
  ...regexDefs,
  ...cryptoDefs,
];
