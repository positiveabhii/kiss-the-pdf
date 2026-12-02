import type { ToolVariant } from "@/config/tool-variants";
import { defs as encodersDefs, variants as encodersVariants } from "@/features/tools/developer/defs/encoders";
import { defs as ciphersDefs, variants as ciphersVariants } from "@/features/tools/developer/defs/ciphers";
import { defs as textDefs, variants as textVariants } from "@/features/tools/developer/defs/text";
import { defs as regexDefs, variants as regexVariants } from "@/features/tools/developer/defs/regex";
import { defs as cryptoDefs, variants as cryptoVariants } from "@/features/tools/developer/defs/crypto";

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
        "Shrink JSON before you send it over the network, store it in a database column or embed it in a config. The minifier removes every space, tab and line break that JSON doesn't need, keeping the data exactly the same, and tells you how many bytes you saved. It validates the input at the same time: if anything is wrong, you get the line and column of the problem instead of silently broken output. You can also sort keys alphabetically, open a .json file and download the result. Switch to 2 spaces, 4 spaces or Tabs at any time to pretty-print it again. Everything runs in your browser, so payloads, tokens and customer data are never uploaded.",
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
  ...encodersVariants,
  ...ciphersVariants,
  ...textVariants,
  ...regexVariants,
  ...cryptoVariants,
];
