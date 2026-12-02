import type { ToolDefinition } from "@/types";
import { colorDefs } from "@/features/tools/design/defs.color";
import { cssDefs } from "@/features/tools/design/defs.css";
import { typeDefs } from "@/features/tools/design/defs.type";
import { svgDefs } from "@/features/tools/design/defs.svg";
import { iconsDefs } from "@/features/tools/design/defs.icons";

/** Tool definitions (SEO copy included) for this category. See src/features/tools/kit/README.md. */
export const designTools: ToolDefinition[] = [
  {
    id: "gradient-generator",
    name: "CSS Gradient Generator",
    description: "Linear, radial and conic CSS gradients with a live preview.",
    category: "Design",
    href: "/gradient-generator",
    icon: "Blend",
    status: "implemented",
    seoTitle: "CSS Gradient Generator (Linear, Radial, Conic)",
    seoDescription:
      "Create beautiful CSS gradients with a live preview. Linear, radial and conic, up to six colour stops, presets, and copy-ready CSS or Tailwind. Free and in your browser.",
    keywords: ["css gradient generator", "gradient generator", "linear gradient css", "radial gradient css", "conic gradient", "background gradient generator", "tailwind gradient"],
    seoH1: "CSS Gradient Generator",
    seoH2s: ["How to Make a CSS Gradient", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Design a gradient visually and take the code with you. Choose linear, radial or conic, set the angle, and add up to six colour stops, each with its own colour and position. The preview updates as you drag, so you can tune soft brand backgrounds, bold hero sections or subtle card fills by eye instead of by guesswork. Start from a preset, or shuffle random colours for inspiration. The output is clean, standards-based CSS with a solid-colour fallback for very old browsers, plus an arbitrary-value class for Tailwind CSS. Copy it straight into your stylesheet, component or design system. Gradients are built entirely in your browser with no sign-up and no watermark.",
    howTo: {
      name: "How to Create a CSS Gradient",
      description: "Design a gradient and copy its CSS in three steps.",
      steps: [
        { name: "Pick a type", text: "Choose linear, radial or conic, and set the angle for linear and conic gradients." },
        { name: "Set colour stops", text: "Pick colours and drag each stop's position, add stops or start from a preset." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind class and paste it into your project." },
      ],
    },
    faqs: [
      { question: "Which browsers support CSS gradients?", answer: "Linear and radial gradients work in every current browser. Conic gradients work in all modern browsers released since 2020. The generated code includes a solid-colour fallback line." },
      { question: "How do I use the gradient in Tailwind CSS?", answer: "Switch to the Tailwind tab and copy the bg-[…] class. It uses Tailwind's arbitrary-value syntax, so it works without changing your config." },
      { question: "How do I make a hard colour edge instead of a blend?", answer: "Put two stops at the same position, for example red at 50% and blue at 50%. The colours then switch sharply at that point." },
      { question: "Can I animate a gradient?", answer: "Gradients can't be transitioned directly, but you can animate background-position on an oversized gradient, or animate a custom property registered with @property." },
    ],
    relatedTools: ["password-generator", "json-formatter", "emi-calculator"],
  },
  ...colorDefs,
  ...cssDefs,
  ...typeDefs,
  ...svgDefs,
  ...iconsDefs,
];
