import type { ToolVariant } from "@/config/tool-variants";
import { FAMILY_COPY, FONTS } from "@/features/tools/fonts/catalog";
import { PREMIUM_FONTS } from "@/features/tools/fonts/premium-data";
import { FANCY_VARIANTS } from "@/features/tools/fonts/fancy-variants";

/** One landing page per library family: /<slug>-font opens the library on that family. */
const familyVariants: ToolVariant[] = FONTS.filter((f) => FAMILY_COPY[f.slug]).map((f) => {
  const c = FAMILY_COPY[f.slug];
  return {
    slug: `${f.slug}-font`,
    baseToolId: "free-fonts",
    label: f.family,
    toolProps: { family: f.slug },
    definition: {
      name: `${f.family} Font`,
      description: c.summary,
      seoTitle: c.seoTitle,
      seoDescription: c.seoDescription,
      // Searches pair the family with "font" and "download" ("montserrat font download free"), so the H1 says both.
      seoH1: `${f.family} Font: Free Download`,
      introParagraph: c.intro,
      keywords: c.keywords,
      faqs: [
        ...c.faqs,
        {
          question: `Where can I find more free fonts like ${f.family}?`,
          answer: `${f.family} is one of the [${FONTS.length} free fonts for commercial use](/free-fonts) in this library. Filter them by category, script or number of weights, or find a matching heading or body font with [Font Pairing](/font-pairing).`,
        },
      ],
      howTo: {
        name: `How to Download ${f.family}`,
        description: `Preview ${f.family} with your own text and download it with its licence.`,
        steps: [
          { name: "Type your text", text: `Enter your words in Your text on the Type tester tab to see them in ${f.family}, and set the size and weight.` },
          { name: "Check weights and glyphs", text: "Open the Weights and Glyphs tabs to make sure the family has the styles and characters you need." },
          { name: "Download ZIP", text: `Click Download ZIP to get the ${f.family} TTF files, web fonts, CSS and the ${f.licenseName} text.` },
          { name: "Install or self-host", text: "Double-click a TTF to install it, or copy the CSS from the Web & CSS tab to use it on a website." },
        ],
      },
    },
  };
});

/** One landing page per paid typeface: free look-alikes, never the paid font itself. */
const premiumVariants: ToolVariant[] = PREMIUM_FONTS.map((p) => ({
  slug: p.slug,
  baseToolId: "premium-font-alternatives",
  label: p.name,
  toolProps: { font: p.id },
  definition: {
    name: `${p.name} Alternatives`,
    description: `Free fonts similar to ${p.name}, compared side by side.`,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    seoH1: `Free Alternatives to ${p.name}`,
    introParagraph: p.intro,
    keywords: p.keywords,
    faqs: [
      ...p.faqs,
      {
        question: "Where can I browse all the free fonts?",
        answer: `Every alternative on this page comes from the [${FONTS.length} free fonts for commercial use](/free-fonts) library, where you can preview them with your own text and download each one with its licence. For other paid typefaces, see [Premium Font Alternatives](/premium-font-alternatives).`,
      },
    ],
    howTo: {
      name: `How to Find a Free ${p.name} Alternative`,
      description: `Compare free fonts that resemble ${p.name} and download one.`,
      steps: [
        { name: "Type your text", text: "Enter a headline or brand name in the text box." },
        { name: "Compare", text: `See each free alternative to ${p.name} side by side with its match rating and notes.` },
        { name: "Download", text: "Click Download ZIP on the font you prefer, or Open to see all its weights." },
      ],
    },
  },
}));

/** Preset pages of the font tools. */
export const fontsVariants: ToolVariant[] = [...familyVariants, ...premiumVariants, ...FANCY_VARIANTS];
