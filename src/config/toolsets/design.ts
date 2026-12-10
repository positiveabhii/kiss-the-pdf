import type { ToolDefinition } from "@/types";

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
      "Create CSS gradients with a live preview: linear, radial or conic, up to six colour stops, presets, and copy-ready CSS or Tailwind. Free and in your browser.",
    keywords: ["css gradient generator", "gradient generator", "linear gradient css", "radial gradient css", "conic gradient", "background gradient generator", "tailwind gradient"],
    seoH1: "CSS Gradient Generator",
    seoH2s: ["How to Make a CSS Gradient", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Design a gradient visually and take the code with you. Choose linear, radial or conic, set the angle, and add up to six colour stops, each with its own colour and position. The preview updates as you drag, so you can tune soft brand backgrounds, bold hero sections or subtle card fills by eye instead of by guesswork. Start from a preset, or shuffle random colours for inspiration. The output is clean, standards-based CSS with a solid-colour fallback for very old browsers, plus an arbitrary-value class for Tailwind CSS. Copy it straight into your stylesheet, component or design system. Gradients are built entirely in your browser with no sign-up and no watermark. Or start from 26 named gradient templates grouped by mood, from SaaS heroes and sunsets to pastels and dark premium tones. Optional AI assist can also turn a description such as \"calm fintech brand\" into a starting gradient, using your own AI key.",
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
      { question: "Can AI help me design a gradient?", answer: "Yes, optionally. Click AI, describe a mood, brand or scene, and apply the suggested stops, type and angle, then keep editing. It uses your own AI key (Claude, OpenAI, Gemini and others); only your description and the current stops are sent, straight from your browser to that provider. Without a key the generator works exactly the same." },
      { question: "Are there ready-made gradient templates?", answer: "Yes. The gallery has 26 named gradients grouped by mood: product and SaaS, warm sunsets, cool ocean tones, nature, pastels, vivid and dark premium. Each thumbnail is the real gradient; click one to load its type, angle and stops, then edit anything." },
    ],
    relatedTools: ["mesh-gradient-generator", "background-generator", "color-palette-generator", "box-shadow-generator"],
  },

  /* ---------------------------------------------------- Colour */
  {
    id: "color-converter",
    name: "Color Picker & Converter",
    description: "Pick a colour and convert it between HEX, RGB, HSL, HSV, OKLCH, CMYK and CSS names.",
    category: "Design",
    href: "/color-converter",
    icon: "Pipette",
    status: "implemented",
    seoTitle: "Color Converter: HEX, RGB, HSL, OKLCH, CMYK",
    seoDescription:
      "Convert any colour between HEX, RGB, HSL, HSV, OKLCH, CMYK and CSS names, pick from the screen and copy each format. Free, private.",
    keywords: ["color converter", "color picker", "hex to rgb", "rgb to hex", "hex to hsl", "oklch converter", "rgb to cmyk", "color code converter", "html color picker"],
    seoH1: "Color Picker and Converter",
    seoH2s: ["How to Convert a Colour", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type or paste a colour in whatever form you have it, such as #5b3df5, rgb(91 61 245), hsl(250 90% 60%), oklch(55% 0.24 280), cmyk(63%, 75%, 0%, 4%) or a CSS name like tomato, and every other format appears at once with its own copy button. Besides the web formats you also get HSV for design apps, the nearest CSS colour name, a 0xAARRGGBB value for Android and Flutter, and a SwiftUI initialiser. Use the native colour picker, or on Chrome and Edge pick any pixel on your screen with the eyedropper. Sliders for hue, saturation, lightness and opacity let you fine-tune the colour, and a row of tints and shades helps you find a lighter or darker neighbour. The contrast ratio against white and black tells you straight away whether it works for text. OKLCH values follow the CSS Color 4 maths and out-of-range colours are brought back into sRGB. Everything runs in your browser.",
    howTo: {
      name: "How to Convert a Colour Code",
      description: "Convert a colour to every format in three steps.",
      steps: [
        { name: "Enter a colour", text: "Type or paste any colour into Enter any colour, use the Picker, or press Pick from screen." },
        { name: "Adjust it", text: "Move the Hue, Saturation, Lightness and Opacity sliders, or click a tint or shade." },
        { name: "Copy a format", text: "Press the copy icon next to HEX, RGB, HSL, OKLCH, CMYK or any other format." },
      ],
    },
    faqs: [
      { question: "What is a HEX color code?", answer: "A HEX color code is a # followed by six hexadecimal digits: two each for red, green and blue, from 00 (none) to FF (full). #FF0000 is pure red, and #5B3DF5 is rgb(91, 61, 245). Two more digits, as in #5B3DF580, set the opacity. Paste any code above to see it in RGB, HSL, OKLCH and CMYK, or use [HEX to RGB](/hex-to-rgb) for that one conversion." },
      { question: "How do I convert HEX to RGB?", answer: "Split the six hex digits into three pairs and convert each from base 16 to base 10. For #5B3DF5: 5B = 91, 3D = 61, F5 = 245, so the colour is rgb(91, 61, 245). Paste any hex code above to do it instantly." },
      { question: "What is OKLCH and why use it?", answer: "OKLCH describes a colour by perceived lightness (L), chroma (C) and hue (H). Unlike HSL, equal steps in L look equally different to the eye, which makes it ideal for building palettes and adjusting colours in CSS with oklch()." },
      { question: "Is the CMYK value accurate for print?", answer: "It's the standard mathematical conversion, which is fine as a starting point. Real print colour depends on the paper, ink and ICC profile, so ask your printer for a proofed value for brand-critical work." },
      { question: "How do I pick a colour from my screen?", answer: "Press Pick from screen and click anywhere, including outside the browser window. This uses the EyeDropper API, which is available in Chrome, Edge and Opera on desktop. In other browsers, use the Picker swatch instead." },
      { question: "What is the difference between HSL and HSV?", answer: "Both use hue and saturation. HSL's lightness goes from black through the pure colour to white, while HSV's value goes from black to the pure colour. Design apps such as Photoshop and Figma often call HSV 'HSB'." },
    ],
    relatedTools: ["color-palette-generator", "color-contrast-checker", "color-extractor", "gradient-generator"],
  },
  {
    id: "color-palette-generator",
    name: "Color Palette Generator",
    description: "Colour harmonies, tints and shades and a 50–950 scale, exported as CSS, Tailwind, JSON or PNG.",
    category: "Design",
    href: "/color-palette-generator",
    icon: "Palette",
    status: "implemented",
    seoTitle: "Color Palette Generator: Harmonies & Tailwind",
    seoDescription:
      "Build a colour palette from one colour: harmonies, tints, shades and a 50–950 scale. Export CSS variables, Tailwind, JSON or PNG.",
    keywords: ["color palette generator", "colour palette generator", "tailwind color generator", "color scheme generator", "complementary colors", "tints and shades generator", "color shades generator", "analogous colors"],
    seoH1: "Color Palette Generator",
    seoH2s: ["How to Generate a Colour Palette", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Start from one brand colour and get a complete, usable palette. Pick a harmony (complementary, analogous, triadic, split complementary, tetradic, square or monochrome) to find colours that work alongside it on the colour wheel. Below that, a 50–950 scale gives you eleven steps from near-white to near-black in the style of Tailwind CSS. It is built in the OKLCH colour space, so the steps look evenly spaced to the eye and keep their hue instead of drifting grey or purple, and your exact colour is placed on the step it fits best. Plain tints and shades are there too for quick lighter and darker variants. Click any swatch to make it the new base and keep exploring. When you're happy, export the palette as CSS custom properties, a Tailwind v4 @theme block, a Tailwind v3 config, SCSS variables, JSON, or a PNG of labelled swatches for a style guide. Nothing leaves your browser. Or start from 25 brand palette templates by industry, each with named primary, secondary, accent, surface and ink roles. Optional AI assist can pick the base colour and harmony from a brand or mood description, using your own AI key.",
    howTo: {
      name: "How to Create a Colour Palette",
      description: "Build and export a palette in four steps.",
      steps: [
        { name: "Choose a base colour", text: "Enter your brand colour in Base colour, or press Random base." },
        { name: "Pick a harmony", text: "Choose a Harmony such as Complementary or Triadic and click any swatch to explore from it." },
        { name: "Name the palette", text: "Set the Palette name used for variables, for example brand gives --brand-500." },
        { name: "Export", text: "Choose CSS, Tailwind v4, Tailwind v3, SCSS or JSON and copy or download it, or download the PNG swatches." },
      ],
    },
    faqs: [
      { question: "How do I make a color palette from one color?", answer: "Enter your brand colour, pick a harmony such as complementary, analogous or triadic for colours that work beside it, and use the 50–950 scale for lighter and darker steps of the same hue. Click any swatch to make it the new base. Then export the palette as CSS variables, Tailwind, SCSS, JSON or a labelled PNG. To start from a photo instead, use the [Color Extractor](/color-extractor)." },
      { question: "What are complementary colours?", answer: "Complementary colours sit opposite each other on the colour wheel, 180° apart, such as blue and orange. They give the strongest contrast, so use one as the main colour and the other sparingly for accents." },
      { question: "How is the 50–950 scale calculated?", answer: "Each step has a target lightness in OKLCH (from about 97% at 50 to 26% at 950), with chroma that peaks in the middle and tapers at the ends, keeping your hue. Your own colour sits on the step whose lightness is closest, or on the step you choose, and the other steps are stretched so the ramp stays smooth." },
      { question: "How do I use the palette in Tailwind CSS?", answer: "For Tailwind v4, paste the @theme block into your main CSS file and use classes like bg-brand-500. For Tailwind v3, merge the colors object into theme.extend in tailwind.config.js." },
      { question: "Are the generated colours accessible?", answer: "A palette doesn't guarantee accessibility by itself. Check text and background pairs in the [Color Contrast Checker](/color-contrast-checker); as a rule of thumb, text from 700 and up passes on 50 to 100 backgrounds." },
      { question: "Can AI help me choose a colour palette?", answer: "Yes, optionally. Click AI and describe the brand or mood; you get a base colour, a harmony, named swatches and usage notes, and applying it rebuilds the scale. It runs on your own AI key, and only your description and current settings are sent, directly from your browser to your provider. Always check text pairs for contrast." },
      { question: "Are there ready-made brand palettes?", answer: "Yes. Pick one of 25 palette templates grouped by industry and mood. Each sets the base colour and harmony and adds five named roles (primary, secondary, accent, surface and ink) to every export; the ink colour always passes WCAG AA on the surface colour." },
    ],
    relatedTools: ["color-converter", "color-contrast-checker", "color-extractor", "gradient-generator", "color-blindness-simulator"],
  },
  {
    id: "color-contrast-checker",
    name: "Color Contrast Checker",
    description: "Check WCAG 2.2 AA and AAA contrast for text and UI, and get the nearest passing colour.",
    category: "Design",
    href: "/color-contrast-checker",
    icon: "Contrast",
    status: "implemented",
    seoTitle: "Color Contrast Checker (WCAG 2.2 AA & AAA)",
    seoDescription:
      "Check text and background contrast against WCAG 2.2 AA and AAA, and get the nearest passing colour if it fails. Free and private.",
    keywords: ["color contrast checker", "contrast checker", "wcag contrast checker", "contrast ratio calculator", "accessibility color checker", "aa contrast ratio", "colour contrast checker", "text contrast checker"],
    seoH1: "Color Contrast Checker",
    seoH2s: ["How to Check Colour Contrast", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Enter a text colour and a background colour to see their contrast ratio and every WCAG 2.2 result that depends on it: AA and AAA for normal text, AA and AAA for large text, and the 3:1 minimum for icons, borders, focus rings and other user-interface parts. Ratios are compared exactly as the standard says, without rounding up, so 4.49:1 is correctly a fail. If a pair fails, the checker suggests the nearest colour that passes each level, for the text or for the background. It only changes lightness in the OKLCH colour space, so the suggestion keeps your hue and still looks like your brand. Click a suggestion to apply it. A live preview shows large text, body text, small print, buttons and an icon in your colours, so you can judge readability by eye as well as by number. Colours can be entered as HEX, RGB, HSL, OKLCH or CSS names, and everything is calculated in your browser.",
    howTo: {
      name: "How to Check Colour Contrast for Accessibility",
      description: "Test a colour pair against WCAG in three steps.",
      steps: [
        { name: "Enter the colours", text: "Set the Text colour and Background colour, or press Swap colours or try a preset pair." },
        { name: "Read the results", text: "See the contrast ratio and the Pass or Fail result for AA, AAA and UI graphics." },
        { name: "Fix a failing pair", text: "Under Nearest passing colours, click a text or background suggestion to apply it." },
      ],
    },
    faqs: [
      { question: "How do I fix colours that fail a contrast check?", answer: "Darken the text or lighten the background (the reverse on dark themes) until the ratio reaches at least 4.5:1 for body text, the WCAG AA minimum. This checker finds the change for you: when a pair fails, it suggests the nearest text or background colour that passes each level, changing only lightness so the hue stays on brand. Click a suggestion to apply it, then rebuild your scale in the [Color Palette Generator](/color-palette-generator)." },
      { question: "What contrast ratio does WCAG require?", answer: "WCAG 2.2 AA needs at least 4.5:1 for normal text and 3:1 for large text and for UI components and graphics. AAA needs 7:1 for normal text and 4.5:1 for large text." },
      { question: "What counts as large text?", answer: "Text that is at least 24 CSS pixels (18pt) regular, or at least 18.66 CSS pixels (14pt) bold. Everything smaller is normal text." },
      { question: "How is the contrast ratio calculated?", answer: "Ratio = (L1 + 0.05) / (L2 + 0.05), where L1 and L2 are the relative luminances of the lighter and darker colour. Luminance is 0.2126 R + 0.7152 G + 0.0722 B using linearised sRGB channels. The result runs from 1:1 to 21:1." },
      { question: "Is #767676 on white accessible?", answer: "Yes, just. #767676 on white is 4.54:1, the lightest grey that passes AA for normal text. #777777 is 4.48:1 and fails." },
      { question: "What about APCA and WCAG 3?", answer: "APCA is a newer contrast method proposed for WCAG 3, which is still a draft. Laws and audits today reference WCAG 2.x ratios, which is what this checker uses." },
    ],
    relatedTools: ["color-converter", "color-palette-generator", "color-blindness-simulator", "type-scale-generator"],
  },
  {
    id: "random-color-generator",
    name: "Random Color Generator",
    description: "Random colours in any style (vibrant, pastel, dark, warm…) as HEX, RGB, HSL or OKLCH.",
    category: "Design",
    href: "/random-color-generator",
    icon: "Dices",
    status: "implemented",
    seoTitle: "Random Color Generator (HEX, RGB, Pastel)",
    seoDescription:
      "Generate random colours in HEX, RGB, HSL or OKLCH: vibrant, pastel, muted, dark, warm or cool. Copy one or all as CSS variables.",
    keywords: ["random color generator", "random colour generator", "random hex color", "random pastel color generator", "random color picker", "generate random colors", "random rgb color"],
    seoH1: "Random Color Generator",
    seoH2s: ["How to Generate Random Colours", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Need a colour for a placeholder, a test fixture, a chart series or just a spark of inspiration? Generate up to 40 random colours at once and copy any of them with one click. Fully random colours pick every RGB value with equal chance, which often gives muddy results, so you can also choose a style: vibrant, pastel, muted, light, dark, warm, cool or greyscale. Each style keeps hue random but limits saturation and lightness to a range that looks right for it. Colours come in your choice of HEX, RGB, HSL or OKLCH, and the whole batch is shown as a palette strip that you can copy as CSS custom properties. Randomness comes from your browser's cryptographic generator, so batches don't repeat in patterns. Press New colours for a fresh set at any time, download the list as a text file, and nothing is sent anywhere.",
    howTo: {
      name: "How to Generate a Random Colour",
      description: "Get random colours in three steps.",
      steps: [
        { name: "Set the options", text: "Choose How many, a Style such as Pastel, and a Format." },
        { name: "Generate", text: "Press New colours until you like the set." },
        { name: "Copy", text: "Copy a single colour, Copy all, or Copy CSS variables from the palette strip." },
      ],
    },
    faqs: [
      { question: "How do I generate a random hex colour in JavaScript?", answer: "One common way is '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0'). The padStart matters: without it, small numbers give invalid five-digit codes." },
      { question: "How are pastel colours generated?", answer: "Pastels use a random hue with fairly high saturation (60–95%) and high lightness (80–90%) in HSL, which gives soft, light colours that still have a clear hue." },
      { question: "How many colours can a hex code represent?", answer: "16,777,216: each of red, green and blue has 256 levels, and 256 × 256 × 256 = 16,777,216." },
      { question: "Can I get a palette instead of unrelated colours?", answer: "For colours that work together, use the [Color Palette Generator](/color-palette-generator), which builds harmonies and scales from one colour." },
    ],
    relatedTools: ["color-palette-generator", "color-converter", "gradient-generator", "color-contrast-checker"],
  },
  {
    id: "color-blindness-simulator",
    name: "Color Blindness Simulator",
    description: "See an image or palette as people with protanopia, deuteranopia, tritanopia and more see it.",
    category: "Design",
    href: "/color-blindness-simulator",
    icon: "Eye",
    status: "implemented",
    seoTitle: "Color Blindness Simulator for Images & Palettes",
    seoDescription:
      "Simulate protanopia, deuteranopia, tritanopia and achromatopsia on any image or palette, side by side, and spot clashing colours.",
    keywords: ["color blindness simulator", "colour blindness simulator", "color blind simulator", "deuteranopia simulator", "protanopia simulator", "color blind test image", "colorblind palette checker", "tritanopia simulator"],
    seoH1: "Color Blindness Simulator",
    seoH2s: ["How to Simulate Colour Blindness", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "About one in twelve men and one in two hundred women have some form of colour vision deficiency, so a chart or interface that relies on red versus green can lose its meaning for a large share of your audience. Drop a screenshot, chart, map, photo or UI mock-up to see it next to simulations of protanopia, deuteranopia and tritanopia, the milder protanomaly, deuteranomaly and tritanomaly with adjustable severity, and complete colour blindness. Each view can be downloaded as a full-resolution PNG for a design review. Switch to palette mode to paste a list of colours: you get a table of how each colour appears under every type, plus a list of the pairs that become hard to tell apart, which is exactly what you need when choosing chart or status colours. The simulation uses the widely cited Machado, Oliveira and Fernandes model in linear RGB. Your image is processed in the browser and never uploaded.",
    howTo: {
      name: "How to Check an Image for Colour Blindness",
      description: "Simulate colour vision deficiency in three steps.",
      steps: [
        { name: "Add an image or palette", text: "Under Check, choose An image and drop a file, or choose A palette and paste colours." },
        { name: "Choose vision types", text: "Tick the Vision types to compare, and set Severity for the anomaly types." },
        { name: "Review and download", text: "Compare the views side by side, check the hard-to-tell-apart pairs, and download any view as PNG." },
      ],
    },
    faqs: [
      { question: "What is the most common type of colour blindness?", answer: "Deuteranomaly (reduced green sensitivity) is the most common, affecting about 5% of men. Together, the red-green types affect about 8% of men and 0.5% of women." },
      { question: "What's the difference between deuteranopia and deuteranomaly?", answer: "Deuteranopia means the green-sensitive cones are missing, while deuteranomaly means they work but are shifted, so colours are confused less strongly. The severity slider controls how strong the anomaly is." },
      { question: "Which colours should I avoid together?", answer: "Red with green, green with brown, blue with purple, and light green with yellow are the pairs most often confused. Use the palette mode to test your exact colours, and never rely on colour alone to carry meaning." },
      { question: "How accurate is the simulation?", answer: "It uses the Machado et al. (2009) physiological model, which is a standard reference in accessibility tools. Real perception varies by person, screen and lighting, so treat it as a strong guide rather than an exact copy." },
      { question: "Is my image uploaded?", answer: "No. It is processed with a canvas in your browser and never leaves your device." },
    ],
    relatedTools: ["color-contrast-checker", "color-palette-generator", "color-converter", "color-extractor"],
  },
  {
    id: "color-extractor",
    name: "Color Extractor from Image",
    description: "Extract the dominant colours from any image and copy them as HEX, RGB or CSS variables.",
    category: "Design",
    href: "/color-extractor",
    icon: "SwatchBook",
    status: "implemented",
    seoTitle: "Color Extractor: Get Colors from an Image",
    seoDescription:
      "Extract the dominant colours from an image with their share of the picture, pick any pixel, and export HEX, CSS variables or Tailwind.",
    keywords: ["color extractor", "extract colors from image", "image color picker", "get color from image", "color picker from image", "dominant color from image", "photo color palette", "colour extractor"],
    seoH1: "Color Extractor from Image",
    seoH2s: ["How to Extract Colours from an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Drop a photo, logo, illustration or screenshot to find its main colours. The extractor groups similar pixels with k-means clustering in the perceptual OKLab colour space, so the colours it finds match what your eye sees as the main tones rather than just the most frequent exact pixel values. You choose how many colours to extract, from 2 to 16, and see each one with its share of the image in a proportional bar. Sort them by how much they're used, by lightness or by hue. Every swatch can be copied as HEX or RGB, and the whole set exports as CSS custom properties, a Tailwind v4 @theme block, JSON or a plain HEX list. Need one exact colour instead? Click anywhere on the image to pick that pixel. Transparent areas of PNG logos are ignored, and the same image always gives the same palette. The image is analysed in your browser and never uploaded.",
    howTo: {
      name: "How to Get the Colours from an Image",
      description: "Extract a palette from an image in three steps.",
      steps: [
        { name: "Add an image", text: "Drop an image or choose one, or press Try a sample image." },
        { name: "Tune the palette", text: "Set the Number of colours and choose how to Sort by." },
        { name: "Copy or export", text: "Copy any HEX or RGB value, click the image to pick a pixel, or export CSS, Tailwind, JSON or a HEX list." },
      ],
    },
    faqs: [
      { question: "How does the colour extractor choose colours?", answer: "It samples the image, converts pixels to OKLab and runs k-means clustering, which groups pixels into the number of colours you ask for. Each colour shown is the average of the real pixels in its group, with its share of the image." },
      { question: "How do I get the exact colour of one pixel?", answer: "Click the image on the left. The pixel's HEX and RGB values appear underneath, ready to copy." },
      { question: "Why does the palette change when I ask for more colours?", answer: "With more groups, large areas split into finer shades, so earlier colours can shift slightly. Pick the count that best describes the image." },
      { question: "Can I turn the palette into a full colour system?", answer: "Yes. Copy a colour into the [Color Palette Generator](/color-palette-generator) to build harmonies and a 50–950 scale from it." },
      { question: "Is my image uploaded?", answer: "No. The analysis runs in your browser and the image never leaves your device." },
    ],
    relatedTools: ["color-palette-generator", "color-converter", "color-blindness-simulator", "gradient-generator"],
  },

  /* ---------------------------------------------------- CSS effects */
  {
    id: "box-shadow-generator",
    name: "Box Shadow Generator",
    description: "Layered CSS box shadows with inset, presets and a live preview.",
    category: "Design",
    href: "/box-shadow-generator",
    icon: "Layers",
    status: "implemented",
    seoTitle: "CSS Box Shadow Generator (Layered, Inset)",
    seoDescription:
      "Build soft, layered or hard CSS box shadows with a live preview: up to eight layers, inset shadows and presets. Copy CSS or Tailwind.",
    keywords: ["box shadow generator", "css box shadow generator", "box-shadow css", "layered box shadow", "inset box shadow", "tailwind shadow generator", "soft shadow css", "drop shadow css"],
    seoH1: "CSS Box Shadow Generator",
    seoH2s: ["How to Make a CSS Box Shadow", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Realistic shadows are rarely a single layer. This generator lets you stack up to eight box-shadow layers, each with its own horizontal and vertical offset, blur, spread, colour, opacity and inset switch, and shows the result on a card as you drag. Start from a preset such as Subtle, Soft, Elevated (five stacked layers for a smooth, natural fall-off), Floating, Hard offset, Inner, Glow or Ring, then fine-tune it. Change the card colour, page background and corner radius to check the shadow in context, because the same shadow looks very different on white and on a tinted background. The output is a single box-shadow declaration with rgba colours, plus a ready-made Tailwind CSS arbitrary class, so you can paste it into a stylesheet, a component or a design token. Duplicate a layer to build variations quickly, or remove layers you don't need. Everything is calculated in your browser, with no sign-up and nothing uploaded. A template gallery of 24 shadows covers a full elevation scale, coloured glows, focus rings, inset states and dark-mode depth. Optional AI assist can turn a description like \"soft floating card\" into layers, using your own AI key.",
    howTo: {
      name: "How to Create a CSS Box Shadow",
      description: "Design a layered shadow and copy the code.",
      steps: [
        { name: "Pick a preset", text: "Choose a preset such as Soft or Elevated, or keep the default." },
        { name: "Edit the layers", text: "Select a layer and adjust its offsets, blur, spread, colour, opacity and Inset setting. Add, duplicate or remove layers." },
        { name: "Check the preview", text: "Change the box colour, background and corner radius to see the shadow in context." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind class from the output panel." },
      ],
    },
    faqs: [
      { question: "What do the four box-shadow numbers mean?", answer: "In order: horizontal offset, vertical offset, blur radius and spread radius, followed by the colour. Positive offsets move the shadow right and down; a negative spread makes the shadow smaller than the element." },
      { question: "How do I make a shadow look more natural?", answer: "Stack several layers with increasing offset and blur and low opacity each, for example 1px, 2px, 4px, 8px and 16px at about 8% black. The Elevated preset does exactly this." },
      { question: "Does box-shadow affect layout or performance?", answer: "Shadows never change layout or element size. Very large blur values on many elements can slow scrolling on low-end phones, so keep big blurs for a few key elements." },
      { question: "How do I use the shadow in Tailwind CSS?", answer: "Copy the Tailwind tab. It uses an arbitrary value, shadow-[…], with spaces replaced by underscores, so it works without editing your Tailwind config." },
      { question: "Can AI help me create a box shadow?", answer: "Yes, optionally. Click AI, describe the look (for example a soft floating card or a purple glow), and apply the suggested layers; every value stays editable and is kept within the slider ranges. It uses your own AI key, and only your description and the current layers are sent, straight to your provider." },
      { question: "Which shadow templates are included?", answer: "24 templates: a six-step elevation scale (hairline to overlay), natural layered and floating shadows, brand-tinted glows, focus and error rings, pressed insets, hard neo-brutal offsets and dark-mode shadows. Picking one also sets a matching box colour, background and radius." },
    ],
    relatedTools: ["text-shadow-generator", "neumorphism-generator", "border-radius-generator", "gradient-generator"],
  },
  {
    id: "border-radius-generator",
    name: "Border Radius Generator",
    description: "Per-corner and elliptical CSS border-radius, including blob shapes.",
    category: "Design",
    href: "/border-radius-generator",
    icon: "SquareRoundCorner",
    status: "implemented",
    seoTitle: "CSS Border Radius Generator (Blob Shapes)",
    seoDescription:
      "Set each corner's radius, including elliptical X and Y values, to make pills, leaves and blobs. Live preview, copy CSS or Tailwind.",
    keywords: ["border radius generator", "css border radius generator", "border-radius css", "elliptical border radius", "fancy border radius", "css blob shape", "rounded corners css", "tailwind rounded generator"],
    seoH1: "CSS Border Radius Generator",
    seoH2s: ["How to Make a Custom Border Radius", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "border-radius can do far more than round corners. Each corner takes two radii, one horizontal and one vertical, and when they differ you get elliptical curves that turn a plain box into a leaf, an egg, a drop or an organic blob. This generator gives you a slider for every one of those eight values, in percent or pixels, with switches to link all four corners or keep each curve circular. Presets cover the common shapes (rounded, pill, circle, leaf, drop, egg, ticket) and a Random blob button makes new organic shapes in which opposite edges add up to 100%, so the outline stays smooth. Resize the preview box and change its fill to see how the shape reacts to different proportions. The output is the shortest correct shorthand, using the slash syntax only when needed, plus a Tailwind arbitrary class. It all runs locally in your browser. Choose from 21 shape templates such as cards, pills, bottom sheets, chat bubbles, tickets, squircles, arches and organic blobs.",
    howTo: {
      name: "How to Create a Custom Border Radius",
      description: "Shape the corners and copy the CSS.",
      steps: [
        { name: "Choose a starting shape", text: "Pick a preset or press Random blob." },
        { name: "Adjust the corners", text: "Choose % or px, then drag the Horizontal and Vertical sliders for each corner. Tick Same for all corners to change them together." },
        { name: "Copy the code", text: "Copy the border-radius CSS or the Tailwind class." },
      ],
    },
    faqs: [
      { question: "What does the slash in border-radius mean?", answer: "Values before the slash are the horizontal radii and values after it are the vertical radii, listed top-left, top-right, bottom-right, bottom-left. border-radius: 30% 70% / 70% 30% gives elliptical corners." },
      { question: "How do I make a perfect circle with CSS?", answer: "Give an element equal width and height and set border-radius: 50%." },
      { question: "How do I make a pill-shaped button?", answer: "Use a very large pixel radius such as 9999px. The browser caps it at half the element's height, so the ends are always fully round whatever the width." },
      { question: "Should I use % or px for border-radius?", answer: "Pixels keep the same curve at any size, which suits cards and buttons. Percentages scale with the element and are needed for circles and blob shapes." },
      { question: "Can I animate border-radius?", answer: "Yes. border-radius transitions smoothly, so morphing blobs are often made by animating between two eight-value radii." },
      { question: "Which border-radius templates are included?", answer: "21 shapes in four groups: UI components (input, card, modal, pill, bottom sheet, tab, corner cut), chat and badges (message bubbles, ticket, price tag), avatars and media (circle, squircle, arch, pebble) and organic shapes (leaf, drop, blob, egg, petal)." },
    ],
    relatedTools: ["box-shadow-generator", "neo-brutalism-generator", "css-button-generator", "gradient-generator"],
  },
  {
    id: "text-shadow-generator",
    name: "Text Shadow Generator",
    description: "Layered CSS text shadows: soft, 3D, neon, long shadow, outline and more.",
    category: "Design",
    href: "/text-shadow-generator",
    icon: "CaseSensitive",
    status: "implemented",
    seoTitle: "CSS Text Shadow Generator: 3D, Neon & More",
    seoDescription:
      "Layer CSS text shadows with a live preview. Presets for 3D, neon glow, long shadow, outline, retro and neo-brutal text. Free.",
    keywords: ["text shadow generator", "css text shadow generator", "text-shadow css", "neon text css", "3d text css", "long shadow css", "text outline css", "glowing text css"],
    seoH1: "CSS Text Shadow Generator",
    seoH2s: ["How to Make a CSS Text Shadow", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "text-shadow accepts any number of layers, and stacking them is how designers make 3D lettering, neon signs, long flat shadows and outlined text without images. This generator gives you those effects as starting points: Soft, Lifted, 3D extrusion, Neon glow, Long shadow (forty one-pixel steps), Neo-brutal, Outline, Retro double offset and Letterpress. Pick one, then select any layer to change its offsets, blur, colour and opacity, add more layers or delete ones you don't want. Type your own preview text and set its size, weight, colour and background so you judge the effect on the real headline. The CSS output includes the text colour and the full text-shadow value, and the Tailwind tab gives an arbitrary-property class. Text shadows are pure CSS, so the text stays selectable, searchable and accessible. Everything runs in your browser with nothing uploaded. Start from 22 effect templates such as neon signs, extruded 3D, letterpress, comic outlines and readable hero text on photos.",
    howTo: {
      name: "How to Create a CSS Text Shadow",
      description: "Style a headline with text shadows in a few steps.",
      steps: [
        { name: "Pick a preset", text: "Choose an effect such as 3D, Neon or Long shadow." },
        { name: "Edit layers", text: "Select a layer to change its offsets, blur, colour and opacity, or add and remove layers." },
        { name: "Set the text", text: "Type your preview text and adjust the font size, weight, text colour and background." },
        { name: "Copy the CSS", text: "Copy the CSS or Tailwind output." },
      ],
    },
    faqs: [
      { question: "What is the text-shadow syntax?", answer: "text-shadow: x-offset y-offset blur colour. Separate several shadows with commas; the first one is drawn on top." },
      { question: "How do I make neon text in CSS?", answer: "Use light text and several shadows with zero offset and growing blur in the glow colour, for example 0 0 10px, 0 0 21px and 0 0 42px. The Neon preset sets this up." },
      { question: "How do I add an outline to text with CSS?", answer: "-webkit-text-stroke draws a true outline but is not standard. A text-shadow outline uses eight one-direction shadows with no blur and works everywhere; the Outline preset generates it." },
      { question: "Does text-shadow hurt accessibility?", answer: "Shadows can lower legibility if they blur the letter edges. Keep body text plain, check contrast with the [Colour Contrast Checker](/color-contrast-checker), and save heavy effects for large headings." },
      { question: "Is there a limit to the number of layers?", answer: "CSS has no fixed limit. Long shadows use dozens of layers and render fine, but hundreds of blurred layers on lots of text can slow down older devices." },
      { question: "What text effect templates are there?", answer: "22 templates in groups: readability (soft halo for text on photos, caption outline), neon and glow, 3D and retro (extrusion, long shadow, anaglyph), print effects (letterpress, emboss, stamp), outlines and soft dreamy blurs. Each sets the layers, colours and weight; your preview text is kept." },
    ],
    relatedTools: ["box-shadow-generator", "gradient-generator", "color-contrast-checker", "type-scale-generator"],
  },
  {
    id: "glassmorphism-generator",
    name: "Glassmorphism Generator",
    description: "Frosted-glass CSS with backdrop blur, tint, border and live preview.",
    category: "Design",
    href: "/glassmorphism-generator",
    icon: "GlassWater",
    status: "implemented",
    seoTitle: "Glassmorphism CSS Generator (Frosted Glass)",
    seoDescription:
      "Make frosted-glass UI with CSS backdrop-filter: set blur, tint, saturation, border and radius over colourful backdrops. Copy CSS.",
    keywords: ["glassmorphism generator", "glassmorphism css", "frosted glass css", "backdrop filter blur", "glass effect css", "glassmorphism tailwind", "css glass card"],
    seoH1: "Glassmorphism CSS Generator",
    seoH2s: ["How to Make a Glassmorphism Effect", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Glassmorphism is the frosted-glass look used in modern operating systems and dashboards: a translucent panel that blurs whatever sits behind it, edged with a faint light border. The effect depends on four things working together, and this generator puts each on a slider: the tint colour and its opacity, the backdrop blur, a saturation boost that keeps the colours behind the glass vivid, and the border opacity, plus corner radius and an optional soft shadow. Presets give you Frosted, Clear, Heavy, Dark and Tinted glass to start from. Switch the preview backdrop between gradients and stripes, because glass only reads as glass when there is something interesting behind it. The CSS includes the -webkit- prefix Safari still needs, and the Tailwind tab gives the matching backdrop-blur and backdrop-saturate classes. All of it is generated in your browser. Pick from 22 glass templates for cards, navbars, docks, widgets, login panels and modals, each shown on a backdrop that suits it.",
    howTo: {
      name: "How to Create a Glassmorphism Card",
      description: "Design frosted glass and copy the CSS.",
      steps: [
        { name: "Start from a preset", text: "Choose Frosted, Clear, Heavy, Dark or Tinted." },
        { name: "Tune the glass", text: "Adjust the tint, tint opacity, blur, saturation, border opacity and corner radius." },
        { name: "Test the backdrop", text: "Switch the preview backdrop to see how the glass looks over different content." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "How does glassmorphism work in CSS?", answer: "A semi-transparent background (for example rgba(255, 255, 255, 0.2)) is combined with backdrop-filter: blur(), which blurs the content behind the element. A thin light border and soft shadow complete the effect." },
      { question: "Does backdrop-filter work in all browsers?", answer: "It works in all current browsers. Safari needs the -webkit-backdrop-filter prefix, which the generated CSS includes. Firefox has supported it by default since version 103." },
      { question: "Why doesn't my glass card look blurred?", answer: "The blur only affects content behind the element. If the background behind it is a flat colour, there is nothing to blur. Place it over an image, gradient or shapes." },
      { question: "Is glassmorphism accessible?", answer: "It can be if the text keeps enough contrast. Increase the tint opacity for busy backgrounds and check text contrast with the [Colour Contrast Checker](/color-contrast-checker)." },
      { question: "Are there glassmorphism templates?", answer: "Yes, 22 of them, grouped by component: cards, navigation, widgets, forms and modals, tinted glass and minimal styles. Each sets the tint, opacity, blur, saturation, border and radius and switches the preview to a backdrop that shows the effect well." },
    ],
    relatedTools: ["neumorphism-generator", "gradient-generator", "mesh-gradient-generator", "box-shadow-generator"],
  },
  {
    id: "neumorphism-generator",
    name: "Neumorphism Generator",
    description: "Soft UI (neumorphic) CSS: flat, concave, convex and pressed shapes.",
    category: "Design",
    href: "/neumorphism-generator",
    icon: "Squircle",
    status: "implemented",
    seoTitle: "Neumorphism CSS Generator (Soft UI)",
    seoDescription:
      "Generate neumorphic soft UI shadows in CSS: flat, concave, convex or pressed, with light source, distance, blur and intensity.",
    keywords: ["neumorphism generator", "neumorphism css", "soft ui generator", "neumorphic button css", "neumorphism shadow", "neumorphic design css", "inset neumorphism"],
    seoH1: "Neumorphism CSS Generator",
    seoH2s: ["How to Create a Neumorphic Element", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Neumorphism, or soft UI, makes elements look as if they are pressed out of the page itself. The trick is two shadows on a surface the same colour as the background: a darker one on the side away from the light and a lighter one on the side facing it. This generator works out both shades from your surface colour and an intensity setting, so the effect stays balanced whether you use classic light grey, pastel or a dark theme. Choose the shape (flat, concave or convex, which add a subtle gradient, or pressed, which flips the shadows inward), pick one of four light directions, and adjust size, corner radius, distance and blur. The output is a small CSS block with the matching page background colour, plus a Tailwind version. A reminder about contrast is built in, because soft UI looks best when buttons still have clear labels and focus states. Everything is computed in your browser. Start from 21 soft UI templates for cards, round buttons, pressed states, input wells, dials and coloured surfaces.",
    howTo: {
      name: "How to Generate Neumorphism CSS",
      description: "Create a soft UI shape and copy its CSS.",
      steps: [
        { name: "Pick a surface colour", text: "Choose the surface colour; the page background should use the same colour." },
        { name: "Choose shape and light", text: "Select Flat, Concave, Convex or Pressed, and the light source corner." },
        { name: "Adjust the depth", text: "Set the size, corner radius, distance, blur and intensity." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "What is neumorphism in web design?", answer: "A style where elements share the background colour and are defined only by a light and a dark shadow, so they look extruded from or pressed into the surface." },
      { question: "How do I make a pressed neumorphic button?", answer: "Use the same two shadows with the inset keyword. Choose Pressed, or switch between Flat and Pressed on :active to make a button that pushes in when clicked." },
      { question: "Why does neumorphism look wrong on white?", answer: "Pure white leaves no room for a lighter highlight. Use a slightly darker surface such as #e0e5ec so both the light and the dark shadow are visible." },
      { question: "Is neumorphism accessible?", answer: "On its own it has low contrast. Add clear text or icons, strong focus outlines and enough contrast for labels, and avoid using the effect as the only sign of a control's state." },
      { question: "Are there neumorphism templates?", answer: "Yes. 21 templates cover raised and pressed cards, round and pill buttons, toggles and input wells, concave dials, pastel and dark surfaces, and different light directions. Each sets the colour, shape, size, distance, blur and intensity so you can fine-tune from there." },
    ],
    relatedTools: ["glassmorphism-generator", "box-shadow-generator", "css-button-generator", "color-palette-generator"],
  },
  {
    id: "neo-brutalism-generator",
    name: "Neo-Brutalism Generator",
    description: "Bold borders, hard offset shadows and flat colour, as CSS or Tailwind.",
    category: "Design",
    href: "/neo-brutalism-generator",
    icon: "SquareStack",
    status: "implemented",
    seoTitle: "Neo-Brutalism CSS Generator (Neubrutalism)",
    seoDescription:
      "Design neo-brutalist cards and buttons with thick borders, hard offset shadows, bold colour and hover effects. Copy CSS or Tailwind.",
    keywords: ["neo brutalism generator", "neubrutalism css", "neo brutalism css", "brutalist button css", "hard shadow css", "neo brutalism tailwind", "neubrutalism generator"],
    seoH1: "Neo-Brutalism CSS Generator",
    seoH2s: ["How to Create a Neo-Brutalist Style", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Neo-brutalism, also called neubrutalism, is the loud, flat style of thick black outlines, solid offset shadows with no blur and bright fills. It is easy to get slightly wrong: the shadow must have zero blur, the border and shadow usually share a colour, and the hover state should feel physical. This generator handles those details. Pick a fill from the swatches or any colour, set the text, border and shadow colours, the border width, the shadow's X and Y offset and the corner radius. With the hover effect on, the element lifts towards the viewer and its shadow grows on hover, then snaps down flat when pressed, which is the interaction people expect from this style. The preview shows a card and a button together on a page background you choose. Copy plain CSS with hover and active rules, or a single string of Tailwind classes. It runs entirely in your browser. Begin with 21 templates for cards, call-to-action buttons, dark mode, coloured shadows and heavy poster styles.",
    howTo: {
      name: "How to Make a Neo-Brutalist Card or Button",
      description: "Design the style and copy the code.",
      steps: [
        { name: "Choose colours", text: "Pick a fill swatch, then set the text, border and shadow colours." },
        { name: "Set borders and shadow", text: "Adjust the border width, shadow offsets and corner radius." },
        { name: "Add interaction", text: "Keep Hover lift and press effect on for an interactive element, or turn it off for static cards." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "What is neo-brutalism in web design?", answer: "A visual style built from raw, high-contrast elements: thick outlines, hard shadows without blur, flat saturated colours and bold type. It deliberately avoids gradients and soft depth." },
      { question: "How do I make a hard shadow in CSS?", answer: "Set the blur to zero: box-shadow: 6px 6px 0 0 #111. The shadow is then a solid offset copy of the element's shape." },
      { question: "How is it different from neumorphism?", answer: "Neumorphism uses soft, blurred light and dark shadows in the background colour. Neo-brutalism uses solid black outlines and hard shadows in contrasting colours." },
      { question: "Is neo-brutalism good for accessibility?", answer: "Usually, yes. Strong outlines and high contrast make controls easy to see. Still check text colours against the fill with the [Colour Contrast Checker](/color-contrast-checker)." },
      { question: "Are there neo-brutalism templates?", answer: "Yes. 21 templates cover cards, buttons, dark mode, coloured hard shadows, heavy poster styles and lighter outline-only variants. Each sets fill, text, border, shadow offset and radius plus a matching page background, and card text always passes WCAG AA contrast." },
    ],
    relatedTools: ["css-button-generator", "box-shadow-generator", "border-radius-generator", "neumorphism-generator"],
  },
  {
    id: "css-button-generator",
    name: "CSS Button Generator",
    description: "Design a button with hover, active and focus states; get CSS, Tailwind and HTML.",
    category: "Design",
    href: "/css-button-generator",
    icon: "MousePointerClick",
    status: "implemented",
    seoTitle: "CSS Button Generator with Hover & Focus",
    seoDescription:
      "Design CSS buttons with normal, hover, active and focus-visible states side by side, then copy CSS, Tailwind or HTML. Free.",
    keywords: ["css button generator", "button generator", "css button hover effect", "button css code", "tailwind button generator", "focus visible button css", "custom button css", "html button generator"],
    seoH1: "CSS Button Generator",
    seoH2s: ["How to Create a CSS Button", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A good button is four designs in one: its normal look, what happens on hover, how it reacts when pressed, and a clear focus ring for keyboard users. This generator lets you edit each state separately and shows all four side by side, along with a live button you can hover, click and tab to. For normal, hover and active you set the background, text and border colours, a shadow style (soft, medium, hard offset or a glow in the fill colour) and a lift that moves the button up or down. The focus tab sets the outline colour, width and offset for :focus-visible. Shared settings cover padding, corner radius up to a full pill, border width, font size, weight, uppercase and transition speed. Presets include Primary, Outline, Pill, Brutal, Glow and Soft. The CSS only repeats properties that actually change in each state, and you also get Tailwind classes and HTML. Nothing leaves your browser. A gallery of 24 button templates, from primary and outline to destructive, terminal and luxury, sets every state at once while keeping your label. Optional AI assist can style every state from a brand description, using your own AI key.",
    howTo: {
      name: "How to Generate a CSS Button",
      description: "Design every state of a button and copy the code.",
      steps: [
        { name: "Pick a preset", text: "Start from Primary, Outline, Pill, Brutal, Glow or Soft, and type your button text." },
        { name: "Edit each state", text: "Use Edit state to switch between Normal, Hover, Active and Focus, and adjust the colours, shadow, lift and focus ring." },
        { name: "Set shape and type", text: "Adjust padding, corner radius, border width, font size, weight and transition." },
        { name: "Copy the code", text: "Copy the CSS, Tailwind classes or HTML, or download the CSS file." },
      ],
    },
    faqs: [
      { question: "What is the difference between :focus and :focus-visible?", answer: ":focus applies whenever the button has focus, including after a mouse click. :focus-visible applies only when the browser decides a visible indicator helps, mainly keyboard navigation, so mouse users don't see a ring after clicking." },
      { question: "How do I add a hover effect to a button in CSS?", answer: "Add a .btn:hover rule that changes the background, shadow or transform, and a transition on the base rule so the change animates. The generator writes both." },
      { question: "Why do buttons need a visible focus style?", answer: "Keyboard and switch users need to see which control is active. WCAG 2.2 requires a visible focus indicator, and removing outlines without a replacement fails it." },
      { question: "How do I make a pill-shaped button?", answer: "Drag the corner radius to the end of the slider (pill). It sets a very large radius, which the browser caps at half the button's height." },
      { question: "Can AI help me design a button?", answer: "Yes, optionally. Click AI and describe the brand or style; it suggests colours for each state, shape and type settings and a label, which you apply and then fine-tune. It runs on your own AI key; only your description and current settings are sent, directly from your browser to your provider. Check the text contrast before shipping." },
      { question: "Are there ready-made button styles?", answer: "Yes, 24 templates grouped like a UI kit: primary, secondary (outline, soft, ghost, neutral), status (destructive, success, warning), expressive, dark mode, compact and premium. Each defines normal, hover, active and focus states, keeps your own button text, and every state passes WCAG AA text contrast." },
    ],
    relatedTools: ["neo-brutalism-generator", "box-shadow-generator", "color-contrast-checker", "border-radius-generator"],
  },
  {
    id: "css-clamp-generator",
    name: "CSS Clamp Generator",
    description: "Fluid clamp() values between two viewports for type and spacing.",
    category: "Design",
    href: "/css-clamp-generator",
    icon: "MoveHorizontal",
    status: "implemented",
    seoTitle: "CSS Clamp Generator for Fluid Type & Spacing",
    seoDescription:
      "Generate fluid CSS clamp() values that scale between two viewport widths, in rem or px, for any property or a full type scale.",
    keywords: ["css clamp generator", "clamp calculator", "css clamp font size", "fluid typography calculator", "clamp() css", "fluid spacing css", "responsive font size css", "clamp vw rem"],
    seoH1: "CSS Clamp Generator",
    seoH2s: ["How to Generate a CSS clamp() Value", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "CSS clamp() lets a size grow smoothly with the screen instead of jumping at breakpoints. You give a minimum, a preferred value that mixes a fixed amount with vw, and a maximum. Working out that preferred value by hand means solving a straight-line equation, which this tool does for you. Enter the viewport widths where scaling should start and stop and the sizes you want at each end, choose the property (font-size, padding, margin, gap, width or border-radius) and pick rem or px output. You get the clamp() value, the CSS declaration and a Tailwind arbitrary class, and a table shows the exact size at common widths from 320 to 1920 px. Drag the preview slider to see the result at any width. Switch to Fluid type scale to generate a whole set of headings from a base size and a ratio at each end, exported as CSS variables, a Tailwind v4 theme block or JSON. It all runs in your browser.",
    howTo: {
      name: "How to Create a Fluid clamp() Value",
      description: "Get a fluid size in three steps.",
      steps: [
        { name: "Set the viewport range", text: "Enter the Min viewport and Max viewport widths in pixels." },
        { name: "Enter the sizes", text: "Choose a property and enter the size at the minimum and maximum viewport, or switch to Fluid type scale and set a base size and ratio for each end." },
        { name: "Check and copy", text: "Drag the preview slider, review the table, and copy the CSS, Tailwind or variables." },
      ],
    },
    faqs: [
      { question: "How is the clamp() value calculated?", answer: "slope = (max size − min size) ÷ (max viewport − min viewport); intercept = min size − slope × min viewport. The preferred value is intercept + slope × 100vw, and clamp(min, preferred, max) stops it at both ends." },
      { question: "Why use rem in clamp() instead of px?", answer: "A rem-based minimum, maximum and intercept scale with the visitor's browser font setting and zoom. Pure vw values ignore text zoom, which is an accessibility problem (WCAG 1.4.4)." },
      { question: "Is clamp() supported in all browsers?", answer: "Yes. clamp() works in every current browser and has since 2020." },
      { question: "Can I use clamp() for spacing as well as fonts?", answer: "Yes. It works with any length property, such as padding, margin, gap, width and border-radius. Choose the property in Single value mode." },
      { question: "What is a fluid type scale?", answer: "A set of font sizes (small, base, large, headings) where both the base size and the ratio between steps change with the viewport, so headings grow faster than body text on large screens." },
    ],
    relatedTools: ["type-scale-generator", "px-to-rem-converter", "spacing-scale-generator", "css-button-generator"],
  },

  /* ---------------------------------------------------- Typography and layout */
  {
    id: "type-scale-generator",
    name: "Type Scale Generator",
    description: "Modular type scale with ratio presets, a live specimen and CSS or Tailwind output.",
    category: "Design",
    href: "/type-scale-generator",
    icon: "ALargeSmall",
    status: "implemented",
    seoTitle: "Type Scale Generator: Modular Font Sizes",
    seoDescription:
      "Build a modular type scale from a base size and ratio, preview each step, and copy CSS variables, Tailwind fontSize or JSON. Free.",
    keywords: ["type scale generator", "modular scale", "typography scale", "font size scale", "type scale calculator", "tailwind font size scale", "major third type scale", "golden ratio typography"],
    seoH1: "Type Scale Generator",
    seoH2s: ["How to Create a Type Scale", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A type scale is a set of font sizes that grow by the same ratio, so headings, body text and captions feel related instead of picked at random. Enter your body size, choose a ratio from the musical presets (minor second through octave, including the golden ratio) or type your own, and decide how many steps you need above and below the base. Every size is shown as a live specimen in the font of your choice with its pixel and rem value and a suggested line height, which tightens as text gets larger. When it looks right, copy the scale as CSS custom properties, a Tailwind v4 @theme block, a Tailwind v3 fontSize config with line heights, or JSON for design tokens. You can switch between rem and px output and set the root size if your project doesn't use 16px. Step names follow the familiar sm, base, lg, xl, 2xl pattern so they drop straight into existing code. Everything is calculated in your browser. Or start from 23 type system templates for SaaS apps, dashboards, landing pages, blogs, magazines, slides and posters.",
    howTo: {
      name: "How to Create a Modular Type Scale",
      description: "Pick a base and ratio, check the specimen, copy the code.",
      steps: [
        { name: "Set the base size", text: "Enter the base size (your body text, usually 16px) and the root size used for rem." },
        { name: "Choose a ratio", text: "Pick a scale ratio such as Major third (1.25) or enter a custom ratio, then set the steps above and below the base." },
        { name: "Check the specimen", text: "Read each step in the specimen, change the preview font and text, and adjust until the hierarchy feels right." },
        { name: "Copy the code", text: "Switch between CSS variables, Tailwind v4, Tailwind v3 and JSON, choose rem or px, and copy or download." },
      ],
    },
    faqs: [
      { question: "How is a modular type scale calculated?", answer: "Each size is the base size multiplied by the ratio raised to the step number: size = base × ratio^step. With a 16px base and a 1.25 ratio, step 1 is 20px, step 2 is 25px and step −1 is 12.8px." },
      { question: "Which type scale ratio should I use?", answer: "Smaller ratios such as 1.125 or 1.2 suit dense interfaces and apps where many levels sit close together. Larger ratios such as 1.333 or 1.5 suit marketing pages and editorial layouts with big, dramatic headings. Many teams use a smaller ratio on mobile and a larger one on desktop." },
      { question: "Should font sizes be in rem or px?", answer: "Use rem for font sizes. Rem values follow the visitor's browser font-size setting, so text scales for people who need larger type, while px ignores that preference." },
      { question: "How do I make the scale fluid between screen sizes?", answer: "Generate one scale for mobile and one for desktop, then interpolate each step with CSS clamp(). The [CSS Clamp Generator](/css-clamp-generator) builds those clamp() values for you." },
      { question: "What line height should headings use?", answer: "Large text needs less line height than body text. This tool suggests 1.5 for body sizes, 1.3 around 20–31px, 1.2 around 32–47px and 1.1 from 48px up, which you can adjust to taste." },
      { question: "Are there type scale presets?", answer: "Yes. 23 templates set the base size, ratio, number of steps and preview font for a use: SaaS and admin apps, mobile, design systems and docs, landing pages and e-commerce, blogs, magazines and newsletters, slides and print, plus playful, luxury and monospace looks." },
    ],
    relatedTools: ["spacing-scale-generator", "font-viewer", "px-to-rem-converter", "css-clamp-generator", "color-palette-generator"],
  },
  {
    id: "spacing-scale-generator",
    name: "Spacing Scale Generator",
    description: "Spacing tokens on a 4 or 8-pt grid, t-shirt sizes or a ratio, as CSS variables or Tailwind.",
    category: "Design",
    href: "/spacing-scale-generator",
    icon: "Space",
    status: "implemented",
    seoTitle: "Spacing Scale Generator: 8-Point Tokens",
    seoDescription:
      "Generate spacing tokens on a 4 or 8-point grid, as t-shirt sizes or by ratio, and copy CSS variables, Tailwind spacing or JSON.",
    keywords: ["spacing scale generator", "spacing tokens", "8 point grid spacing", "design tokens spacing", "tailwind spacing scale", "css spacing variables", "spacing system design"],
    seoH1: "Spacing Scale Generator",
    seoH2s: ["How to Build a Spacing Scale", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Consistent spacing is what makes a layout feel calm. Instead of choosing padding and margins one component at a time, define a small set of spacing tokens and use only those. This generator builds that set three ways. Linear gives you multiples of a base unit, the classic 8-point grid where 1 is 8px, 2 is 16px and so on. T-shirt sizes give a curated range from 3xs to 7xl built from the base unit, with small steps at the low end where fine adjustments matter and big jumps at the top for section spacing. Ratio grows each step by a factor such as 1.5 for a geometric scale. Each token is drawn as a bar so you can see the rhythm, and any value that falls off the 4px grid is flagged. Copy the result as CSS custom properties with your own prefix, as a Tailwind spacing config, or as JSON for a design token pipeline, in rem or px. Nothing leaves your browser. Templates cover 21 spacing systems, including 4-pt and 8-pt grids, t-shirt tokens, modular ratios and product presets.",
    howTo: {
      name: "How to Generate Spacing Tokens",
      description: "Choose a scale type, tune it and copy the tokens.",
      steps: [
        { name: "Pick a scale type", text: "Choose Linear (n × base), T-shirt sizes or Ratio." },
        { name: "Set the base unit", text: "Use the 4-pt or 8-pt button or type a base unit, then choose how many steps you need." },
        { name: "Review the bars", text: "Check the visual bars and look for any value marked off-grid." },
        { name: "Copy the output", text: "Choose rem or px and a variable prefix, then copy CSS variables, Tailwind or JSON." },
      ],
    },
    faqs: [
      { question: "What is the 8-point grid?", answer: "It's a convention where every size and spacing value is a multiple of 8px (with 4px allowed for small details). Most screen sizes divide evenly by 8, so layouts scale cleanly and designers and developers share one predictable set of numbers." },
      { question: "Should spacing tokens be in rem or px?", answer: "Rem spacing grows with the visitor's font-size setting, keeping text and space in proportion. Px spacing stays fixed. Many design systems use rem for padding around text and px for borders and hairlines." },
      { question: "How many spacing tokens do I need?", answer: "Most products manage with 8 to 12. Too few and people invent one-off values; too many and the choice between neighbouring tokens becomes arbitrary." },
      { question: "How do I use the tokens in Tailwind CSS?", answer: "Copy the Tailwind output into theme.extend.spacing. Every token then works with p-, m-, gap-, space- and size utilities, for example p-md or gap-3." },
      { question: "Are there spacing scale templates?", answer: "Yes. 21 templates set the scale type, base unit, step count, ratio and variable prefix: 4, 6, 8 and 10-pt grids, t-shirt token sets for apps, marketing and email, golden, fifth, fourth and octave ratios, and presets for dashboards, mobile, print and layout sections." },
    ],
    relatedTools: ["type-scale-generator", "grid-calculator", "px-to-rem-converter", "box-shadow-generator"],
  },
  {
    id: "font-viewer",
    name: "Font Viewer",
    description: "Open TTF, OTF, WOFF or WOFF2 fonts: specimen, waterfall, glyph map and font info.",
    category: "Design",
    href: "/font-viewer",
    icon: "FileType",
    status: "implemented",
    seoTitle: "Font Viewer Online: Preview TTF, OTF, WOFF",
    seoDescription:
      "Preview TTF, OTF, WOFF and WOFF2 fonts without installing: custom text, a waterfall, every glyph and font info. Free, no upload.",
    keywords: ["font viewer", "font viewer online", "ttf viewer", "otf viewer", "woff viewer", "preview font file", "font glyph viewer", "view font without installing"],
    seoH1: "Online Font Viewer",
    seoH2s: ["How to Preview a Font File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Look inside a font file without installing it. Drop one or more TTF, OTF, WOFF or WOFF2 files and each one loads straight into the page, ready to compare. The Specimen tab shows your own text at any size alongside the full alphabet, numerals and a paragraph of running text. Waterfall sets the same line from 12px to 96px so you can check how the design holds up small and large. Glyphs lists every character the font actually contains, read from its character map, grouped by Unicode block, and clicking one shows it large with its code point and HTML entity ready to copy. Info reads the font's own name table: family, style, version, designer, manufacturer, glyph count, units per em, weight class and licence text. Variable fonts get a slider for each axis, such as weight or width. Fonts are opened locally with the browser's FontFace API and are never uploaded, which matters for licensed or unreleased typefaces.",
    howTo: {
      name: "How to View a Font File Online",
      description: "Open a font and inspect it in four views.",
      steps: [
        { name: "Drop font files", text: "Drop TTF, OTF, WOFF or WOFF2 files onto the page, or click to choose them." },
        { name: "Type your text", text: "Enter preview text and adjust size, line height, letter spacing and any variable axes." },
        { name: "Switch views", text: "Use the Specimen, Waterfall, Glyphs and Info tabs. Click a glyph to see its code point and copy it." },
      ],
    },
    faqs: [
      { question: "Can I preview a font without installing it?", answer: "Yes. The font is loaded into this page only, using the browser's FontFace API. It isn't installed on your system and disappears when you close the tab." },
      { question: "Why can't I see the details of a WOFF2 file?", answer: "WOFF2 compresses the font with Brotli and transforms some tables, and browsers don't give pages a way to undo that. The font still previews and shows text, but names, metrics and the exact glyph list are only read from TTF, OTF and WOFF files." },
      { question: "What is the difference between TTF, OTF, WOFF and WOFF2?", answer: "TTF and OTF are desktop font formats; OTF files may contain PostScript (CFF) outlines. WOFF and WOFF2 wrap the same data with compression for the web, and WOFF2 is the smallest, so use it on websites." },
      { question: "How do I check which languages a font supports?", answer: "Open the Glyphs tab. The summary line counts characters per Unicode block, such as Latin, Greek, Cyrillic or Devanagari, so you can see which scripts are covered." },
      { question: "Is my font uploaded anywhere?", answer: "No. The file is read in your browser and never sent to a server." },
    ],
    relatedTools: ["type-scale-generator", "spacing-scale-generator", "px-to-rem-converter", "css-clamp-generator"],
  },
  {
    id: "px-to-rem-converter",
    name: "PX to REM Converter",
    description: "Convert px to rem and back, see a reference table and convert whole stylesheets.",
    category: "Design",
    href: "/px-to-rem-converter",
    icon: "ArrowLeftRight",
    status: "implemented",
    seoTitle: "PX to REM Converter (and REM to PX)",
    seoDescription:
      "Convert px to rem with any base font size, both ways, with a table of common sizes and a whole-CSS-file converter. Free, private.",
    keywords: ["px to rem", "px to rem converter", "convert px to rem", "rem calculator", "pixels to rem", "px to rem css", "16px to rem", "rem to px"],
    seoH1: "PX to REM Converter",
    seoH2s: ["How to Convert PX to REM", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Rem units make a site respect the reader's font-size setting, but designs usually arrive in pixels. This converter handles both directions. Type into either the pixel or the rem box and the other updates instantly, using the base font size you set (16px unless your project changes the root size). A reference table lists common sizes from 1px to 128px at your base, ready to download as CSV. For bigger jobs, paste a stylesheet and every px value is rewritten to rem in one go, with the count of values changed. Comments, strings and url() paths are left alone, 1px hairline borders can be kept as pixels, and media query conditions can be left in px, which is what most teams want. Choose 2 to 5 decimal places, switch the direction to turn rem back into px, or switch to em when you're working with sizes relative to a parent element. Copy or download the converted CSS. All of it runs locally.",
    howTo: {
      name: "How to Convert PX to REM",
      description: "Convert single values or a whole stylesheet.",
      steps: [
        { name: "Set the base font size", text: "Enter the base font size. Browsers default to 16px for the root element." },
        { name: "Convert a value", text: "Type a number into Pixels or rem; the other box updates. Copy the result." },
        { name: "Convert a stylesheet", text: "Paste CSS under Convert a stylesheet, choose the direction and options, then copy or download the converted CSS." },
      ],
    },
    faqs: [
      { question: "How do I convert px to rem?", answer: "Divide the pixel value by the root font size: rem = px ÷ base. With the default 16px base, 24px ÷ 16 = 1.5rem and 14px ÷ 16 = 0.875rem." },
      { question: "How many pixels is 1rem?", answer: "1rem equals the font size of the root html element, which is 16px in every major browser unless the user or your CSS changes it." },
      { question: "What is the difference between rem and em?", answer: "Rem is relative to the root font size, so it's the same everywhere on the page. Em is relative to the current element's font size, so it compounds when elements are nested. Use the [PX to EM Converter](/px-to-em-converter) for em values." },
      { question: "Should I set html { font-size: 62.5% }?", answer: "That trick makes 1rem equal 10px for easier maths, but it means every component must set its own font size. With a converter, it's simpler to keep the default 16px and convert." },
      { question: "Should media queries use rem or px?", answer: "Media queries in em or rem respond to zoom more consistently in some browsers, but px works fine in modern ones. This tool leaves media query conditions alone by default so breakpoints don't change unexpectedly." },
    ],
    relatedTools: ["type-scale-generator", "viewport-unit-calculator", "css-clamp-generator", "spacing-scale-generator"],
  },
  {
    id: "viewport-unit-calculator",
    name: "Viewport Unit Calculator",
    description: "Convert px to vw, vh, vmin and vmax for any screen size, and back.",
    category: "Design",
    href: "/viewport-unit-calculator",
    icon: "Monitor",
    status: "implemented",
    seoTitle: "PX to VW Calculator: Viewport Units",
    seoDescription:
      "Convert px to vw, vh, vmin and vmax for any viewport, or viewport units back to pixels, with device presets. Free and private.",
    keywords: ["px to vw", "vw to px", "viewport unit calculator", "px to vh", "vw calculator", "vh to px", "vmin vmax calculator", "viewport width converter"],
    seoH1: "Viewport Unit Calculator (px ⇄ vw, vh)",
    seoH2s: ["How to Convert PX to VW", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Viewport units size things relative to the browser window: 1vw is one hundredth of its width and 1vh one hundredth of its height. That's handy for full-bleed sections and fluid type, but designs come in pixels at a fixed artboard size. This calculator converts in both directions. Enter a pixel value and a viewport (pick a preset such as a 1440 × 900 desktop, a 390 × 844 iPhone or a 768 × 1024 iPad portrait, or enter your own size) and you get the equivalent in vw, vh, vmin and vmax, plus a table showing what that vw value turns into on other screen widths, so you can spot text that becomes tiny on phones or huge on wide monitors. Switch direction to turn a vw, vh, vmin or vmax value into pixels on each common screen. Notes explain how the mobile-friendly dvh, svh and lvh units relate, and how to combine vw with rem inside clamp() so fluid text still respects zoom. Everything runs locally.",
    howTo: {
      name: "How to Convert Pixels to Viewport Units",
      description: "Pick a direction and viewport, then read the result.",
      steps: [
        { name: "Choose a direction", text: "Select px → vw / vh or vw / vh → px." },
        { name: "Enter the value", text: "Type the pixel value, or the viewport value and its unit." },
        { name: "Pick a viewport", text: "Choose a device preset or Custom size and enter its width and height." },
        { name: "Copy the result", text: "Copy the value you need and check the table for other screens." },
      ],
    },
    faqs: [
      { question: "How do I convert px to vw?", answer: "Divide the pixels by the viewport width and multiply by 100: vw = px ÷ viewport width × 100. On a 1440px-wide design, 72px is 72 ÷ 1440 × 100 = 5vw." },
      { question: "What is the difference between vh and dvh?", answer: "On mobile, the browser's address bar shows and hides. vh (and lvh) use the largest visible height, svh the smallest and dvh the current one, which changes as the bar moves. Use dvh or svh for full-height sections on phones." },
      { question: "What are vmin and vmax?", answer: "vmin is 1% of the smaller side of the viewport and vmax 1% of the larger side. They keep sizes consistent when the device rotates." },
      { question: "Is it OK to set font size in vw?", answer: "Not on its own: vw text doesn't grow when people zoom, which fails accessibility guidelines. Combine vw with rem inside clamp() to keep text fluid and zoomable. The [CSS Clamp Generator](/css-clamp-generator) does this for you." },
      { question: "Does 100vw include the scrollbar?", answer: "Yes. On desktop browsers with visible scrollbars, 100vw is slightly wider than the visible content area, which can cause a horizontal scrollbar. Use 100% for widths inside the page." },
    ],
    relatedTools: ["px-to-rem-converter", "css-clamp-generator", "aspect-ratio-calculator", "grid-calculator"],
  },
  {
    id: "grid-calculator",
    name: "Grid Calculator",
    description: "Column width, spans and CSS for a column grid on an 8-point baseline.",
    category: "Design",
    href: "/grid-calculator",
    icon: "Columns3",
    status: "implemented",
    seoTitle: "Grid Calculator: Columns, Gutters, 8-Point",
    seoDescription:
      "Work out column widths and spans from container, columns, gutter and margin, check the 8-point grid and copy CSS grid or Tailwind.",
    keywords: ["grid calculator", "column grid calculator", "8 point grid calculator", "layout grid calculator", "css grid calculator", "gutter width calculator", "12 column grid"],
    seoH1: "Grid Calculator",
    seoH2s: ["How to Calculate a Column Grid", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Set up a layout grid you can actually build. Enter the container width, number of columns, gutter and outer margin, and the calculator gives you the exact column width, the content width, and the width of common spans such as 3, 4 or 6 columns, so components snap to the grid in design files and in code. Start from presets for desktop (1440px, 12 columns), laptop, tablet (8 columns) and mobile (4 columns). With a 4-pt or 8-pt baseline selected, it tells you whether columns land on the baseline and suggests the nearest container width that makes them land exactly, and it warns when a gutter or margin is off-grid. A small snapping tool rounds any value to the nearest, lower or higher multiple of your unit. A scaled preview shows the columns, and the code tabs give you a CSS grid rule, CSS custom properties, or a Tailwind snippet with the same values. Everything is calculated instantly in your browser.",
    howTo: {
      name: "How to Calculate Grid Column Widths",
      description: "Enter the grid settings and copy the layout code.",
      steps: [
        { name: "Choose a preset or enter values", text: "Pick Desktop, Laptop, Tablet or Mobile, or enter container width, columns, gutter and outer margin." },
        { name: "Pick a baseline", text: "Choose the 4-pt or 8-pt baseline unit to check that values stay on the grid." },
        { name: "Read the results", text: "See the column width, content width and span widths, and follow the suggestion if columns are off-grid." },
        { name: "Copy the code", text: "Copy the CSS grid rule, CSS variables or Tailwind snippet." },
      ],
    },
    faqs: [
      { question: "How do you calculate column width?", answer: "Column width = (container − 2 × margin − (columns − 1) × gutter) ÷ columns. A 1440px container with 72px margins, 12 columns and 24px gutters gives (1440 − 144 − 264) ÷ 12 = 86px columns." },
      { question: "Why use a 12-column grid?", answer: "Twelve divides evenly into halves, thirds, quarters and sixths, so most layouts fit without awkward spans. Tablets commonly use 8 columns and phones 4." },
      { question: "Do columns need to be a multiple of 8?", answer: "Not strictly. Gutters, margins and component spacing matter most. Whole-pixel columns avoid blurry edges, and the calculator suggests a container width that makes columns land on your baseline if you want that precision." },
      { question: "How do I build this grid in CSS?", answer: "Use display: grid with grid-template-columns: repeat(12, minmax(0, 1fr)), set column-gap to the gutter and padding-inline to the margin, as in the CSS output. Children span columns with grid-column: span n." },
    ],
    relatedTools: ["spacing-scale-generator", "golden-ratio-calculator", "aspect-ratio-calculator", "viewport-unit-calculator"],
  },
  {
    id: "golden-ratio-calculator",
    name: "Golden Ratio Calculator",
    description: "Split a length in the golden ratio or find the matching part, with a φ sequence.",
    category: "Design",
    href: "/golden-ratio-calculator",
    icon: "Proportions",
    status: "implemented",
    seoTitle: "Golden Ratio Calculator (1.618) for Design",
    seoDescription:
      "Split any length into golden ratio (1.618) parts or find the matching side, with a golden sequence for sizes and spacing. Free.",
    keywords: ["golden ratio calculator", "golden ratio", "phi calculator", "1.618 calculator", "golden ratio layout", "golden rectangle calculator", "golden ratio typography"],
    seoH1: "Golden Ratio Calculator",
    seoH2s: ["How to Use the Golden Ratio", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "The golden ratio, about 1.618 and written φ (phi), divides a length so that the whole relates to the longer part exactly as the longer part relates to the shorter one. Designers use it to split layouts into a main column and sidebar, to proportion cards and images, and to step font sizes. This calculator works from whatever you already know. Enter a total and it splits it into the longer part a and the shorter part b; enter the longer part and it finds the shorter part and the total; or enter the shorter part and it works upwards. A bar shows the proportion visually, and you also get the height of a golden rectangle for the width. A golden sequence table multiplies your value by φ up and down three steps, which gives a ready-made set of related sizes for headings or spacing. Values work in any unit, from pixels to millimetres, and you can choose how many decimals to show. Everything is worked out in your browser.",
    howTo: {
      name: "How to Calculate the Golden Ratio",
      description: "Enter one length and get the golden ratio parts.",
      steps: [
        { name: "Choose what you know", text: "Select Total (a + b), Longer part (a) or Shorter part (b)." },
        { name: "Enter the value", text: "Type the length in any unit and choose the number of decimals." },
        { name: "Use the results", text: "Copy the parts, the golden rectangle height or values from the golden sequence." },
      ],
    },
    faqs: [
      { question: "What is the golden ratio?", answer: "It's the number φ = (1 + √5) ÷ 2 ≈ 1.6180339887. Two lengths a > b are in the golden ratio when a ÷ b = (a + b) ÷ a." },
      { question: "How do I split a width using the golden ratio?", answer: "Divide the total by 1.618 to get the longer part, then subtract it from the total for the shorter part. A 960px layout splits into about 593.31px and 366.69px." },
      { question: "How is the golden ratio used in web design?", answer: "Common uses are content-to-sidebar widths, image and card proportions, and type scales where each heading is 1.618 times the size below. It's a guide for pleasing proportion, not a rule." },
      { question: "Is the golden ratio the same as the Fibonacci sequence?", answer: "They're related: the ratio between consecutive Fibonacci numbers (8/5, 13/8, 21/13…) gets closer and closer to φ. Fibonacci numbers are a handy whole-number approximation." },
    ],
    relatedTools: ["type-scale-generator", "aspect-ratio-calculator", "grid-calculator", "color-palette-generator"],
  },
  {
    id: "aspect-ratio-calculator",
    name: "Aspect Ratio Calculator",
    description: "Simplify a ratio, resize while keeping proportions and get CSS aspect-ratio.",
    category: "Design",
    href: "/aspect-ratio-calculator",
    icon: "Ratio",
    status: "implemented",
    seoTitle: "Aspect Ratio Calculator: Resize & Simplify",
    seoDescription:
      "Find the aspect ratio of any size, resize without distortion and copy CSS aspect-ratio. Presets for 16:9, 4:5, 9:16 and more.",
    keywords: ["aspect ratio calculator", "16:9 calculator", "resize image aspect ratio", "calculate aspect ratio", "ratio calculator pixels", "aspect ratio css", "16 9 resolution calculator"],
    seoH1: "Aspect Ratio Calculator",
    seoH2s: ["How to Calculate an Aspect Ratio", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Resize an image, video or frame without stretching it. Enter the original width and height (or pick a preset ratio such as 16:9 video, 4:5 Instagram portrait, 9:16 Stories, 1.91:1 link cards, 21:9 ultrawide or A-series paper) and the calculator reduces it to the simplest whole-number ratio, so 1920 × 1080 becomes 16:9. Then choose whether you know the new width or the new height and it fills in the other side, rounded to whole pixels or kept exact. For awkward sizes it names the closest common ratio and how far off it is: 1366 × 768 is 683:384, within a fraction of a percent of 16:9. You also get the decimal ratio, a ready CSS aspect-ratio declaration, and the padding-top percentage for older layouts. A table lists standard widths from 320 to 3840 pixels with matching heights and flags which ones divide exactly. Copy any value or export the table as CSV. It all runs in your browser.",
    howTo: {
      name: "How to Calculate and Keep an Aspect Ratio",
      description: "Get the ratio and the missing side.",
      steps: [
        { name: "Enter the original size", text: "Type the original width and height, or pick a ratio preset." },
        { name: "Choose what to resize by", text: "Select New width or New height and type the value." },
        { name: "Read the results", text: "See the simplified ratio, the resized dimensions, the CSS aspect-ratio value and the table of common sizes." },
      ],
    },
    faqs: [
      { question: "How do I calculate an aspect ratio?", answer: "Divide the width and height by their greatest common divisor. For 1920 × 1080 the GCD is 120, so the ratio is 16:9." },
      { question: "How do I calculate the new height for a width?", answer: "New height = new width × original height ÷ original width. Resizing 1920 × 1080 to 1280 wide gives 1280 × 1080 ÷ 1920 = 720." },
      { question: "What sizes are 16:9?", answer: "Common 16:9 resolutions are 1280 × 720 (HD), 1920 × 1080 (Full HD), 2560 × 1440 (QHD) and 3840 × 2160 (4K UHD)." },
      { question: "How do I keep an aspect ratio in CSS?", answer: "Use aspect-ratio: 16 / 9 on the element and set only its width. In very old browsers, the padding-top percentage technique (56.25% for 16:9) does the same job." },
      { question: "What aspect ratio should social images use?", answer: "Instagram feed posts work best at 4:5 or 1:1, Stories and Reels at 9:16, and link preview cards at 1.91:1 (1200 × 630)." },
    ],
    relatedTools: ["image-resolution-calculator", "dpi-calculator", "placeholder-image-generator", "golden-ratio-calculator"],
  },
  {
    id: "dpi-calculator",
    name: "DPI Calculator",
    description: "Pixels to print size at any DPI, print size to pixels, and screen PPI.",
    category: "Design",
    href: "/dpi-calculator",
    icon: "Printer",
    status: "implemented",
    seoTitle: "DPI Calculator: Pixels to Print Size & PPI",
    seoDescription:
      "Convert pixels to print size in inches, cm or mm at any DPI, find the pixels a print needs, or work out a screen's PPI. Free.",
    keywords: ["dpi calculator", "pixels to inches", "print size calculator", "ppi calculator", "pixels to cm", "300 dpi calculator", "image dpi calculator", "screen ppi calculator"],
    seoH1: "DPI Calculator",
    seoH2s: ["How to Calculate Print Size from DPI", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "DPI ties pixels to physical size. This calculator answers the three questions people actually ask. Pixels to print size: enter an image's width and height in pixels and a print resolution, and see how large it prints in inches, centimetres or millimetres, with a table for 72, 150, 200, 300 and 600 DPI and what each is typically used for. Print size to pixels: enter the size you want to print, such as 8.5 × 11 inches or A4 in millimetres, and get the pixel dimensions needed at your chosen DPI, at 150 and 300 DPI, and with a 3 mm bleed added for edge-to-edge printing. Screen PPI: enter a display's resolution and diagonal to find its pixel density, its physical width and height, its dot pitch and roughly how far away you need to sit before individual pixels disappear. A note explains why changing the DPI value stored in a file doesn't make it sharper. All maths runs in your browser.",
    howTo: {
      name: "How to Use the DPI Calculator",
      description: "Choose a calculation and enter the sizes.",
      steps: [
        { name: "Choose a calculation", text: "Select Pixels → print size, Print size → pixels or Screen PPI." },
        { name: "Enter the values", text: "Type the pixel size and DPI, the print size and units, or the screen resolution and diagonal." },
        { name: "Read the results", text: "See the print size, the pixels needed or the screen density, and compare DPI options in the table." },
      ],
    },
    faqs: [
      { question: "How do I convert pixels to inches?", answer: "Divide the pixels by the DPI: inches = pixels ÷ DPI. A 3000px-wide image prints 10 inches wide at 300 DPI. Multiply inches by 2.54 for centimetres." },
      { question: "What DPI do I need for printing?", answer: "300 DPI is the standard for photos and anything viewed up close. 150–200 DPI is fine for posters and large prints viewed from a distance. Text and line art benefit from 600 DPI." },
      { question: "What is the difference between DPI and PPI?", answer: "PPI (pixels per inch) describes images and screens; DPI (dots per inch) originally described printers. In everyday use both mean how many pixels map to one inch of print." },
      { question: "Does changing an image's DPI make it better quality?", answer: "No. DPI in the file is just a label telling software how large to print. Quality depends on the number of pixels, so only a higher-resolution original gives a sharper print." },
      { question: "How do I calculate a screen's PPI?", answer: "PPI = √(width² + height²) ÷ diagonal in inches. A 27-inch 2560 × 1440 monitor is about 108.8 PPI." },
    ],
    relatedTools: ["image-resolution-calculator", "aspect-ratio-calculator", "px-to-rem-converter", "placeholder-image-generator"],
  },
  {
    id: "image-resolution-calculator",
    name: "Image Resolution Calculator",
    description: "Megapixels, maximum print sizes and estimated file sizes from pixel dimensions.",
    category: "Design",
    href: "/image-resolution-calculator",
    icon: "Scaling",
    status: "implemented",
    seoTitle: "Image Resolution Calculator: Megapixels",
    seoDescription:
      "Get megapixels, the largest print at 150 and 300 DPI, the paper sizes it fills and estimated JPEG, WebP and PNG file sizes.",
    keywords: ["image resolution calculator", "megapixel calculator", "megapixels to print size", "photo print size calculator", "image file size calculator", "resolution calculator", "how many megapixels"],
    seoH1: "Image Resolution Calculator",
    seoH2s: ["How to Calculate Megapixels and Print Size", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Find out what an image's pixel dimensions mean in practice. Enter the width and height and you get the resolution in megapixels and the aspect ratio, the largest print you can make at photo quality (300 DPI) and at poster quality (150 DPI), and a checklist of standard paper sizes from 4 × 6 inches and A4 up to 24 × 36 inches showing which ones the image can fill at 300, 200 and 150 DPI. It also estimates file size: the exact uncompressed size at 8, 24, 32 or 48-bit colour, which is what the image takes in memory or as a TIFF, plus typical ranges for JPEG, WebP and PNG photos. Those compressed figures are realistic ranges rather than promises, because detail and noise change compression a lot. It's useful when buying a camera, preparing artwork for a print shop, checking whether a stock photo is big enough, or planning storage. Nothing is uploaded: you type numbers and the maths runs in your browser.",
    howTo: {
      name: "How to Calculate Image Resolution",
      description: "Enter the pixel size and read the results.",
      steps: [
        { name: "Enter the dimensions", text: "Type the image width and height in pixels." },
        { name: "Choose colour depth", text: "Pick 8-bit greyscale, 24-bit RGB, 32-bit RGBA or 48-bit RGB for the uncompressed size." },
        { name: "Read the results", text: "See megapixels, the maximum print sizes, file size estimates and the paper sizes the image can fill." },
      ],
    },
    faqs: [
      { question: "How do I calculate megapixels?", answer: "Multiply width by height and divide by one million. A 6000 × 4000 image is 24,000,000 pixels, or 24 megapixels." },
      { question: "How big can I print a 12 MP photo?", answer: "A typical 12 MP photo is 4000 × 3000 pixels, which prints at about 13.3 × 10 inches at 300 DPI or 26.7 × 20 inches at 150 DPI." },
      { question: "How many pixels do I need for an A4 print?", answer: "A4 is 210 × 297 mm, so at 300 DPI you need about 2480 × 3508 pixels, roughly 8.7 megapixels." },
      { question: "How large is an uncompressed image?", answer: "Width × height × bits per pixel ÷ 8. A 24 MP photo in 24-bit RGB is 72,000,000 bytes, about 68.7 MB." },
      { question: "Do more megapixels mean a better photo?", answer: "Not by themselves. More megapixels allow larger prints and more cropping, but sensor size, lens quality and light matter more for image quality." },
    ],
    relatedTools: ["dpi-calculator", "aspect-ratio-calculator", "svg-to-png", "placeholder-image-generator"],
  },

  /* ---------------------------------------------------- SVG and generated images */
  {
    id: "svg-viewer",
    name: "SVG Viewer",
    description: "Preview any SVG safely and inspect its size, colours, elements and security risks.",
    category: "Design",
    href: "/svg-viewer",
    icon: "ScanSearch",
    status: "implemented",
    seoTitle: "SVG Viewer: Preview & Inspect SVG Files Online",
    seoDescription:
      "Open or paste an SVG to preview it safely and see its viewBox, size, colours, fonts and element counts, with a script check. Free.",
    keywords: ["svg viewer", "svg viewer online", "open svg file", "view svg online", "svg preview", "svg file viewer", "preview svg code", "how to open an svg file"],
    seoH1: "SVG Viewer",
    seoH2s: ["How to View an SVG File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Drop an SVG file or paste its code to see it rendered at once, on a transparency grid, a light background or a dark one, scaled to fit or at its real 1:1 size. The code stays editable on the left, so you can tweak a fill or a path and watch the preview update. Switch to the inspector report for the details a designer or developer needs: file size, rendered size and aspect ratio, the viewBox and width/height attributes, how many elements of each type the file contains, every colour it declares with a one-click copy, and the fonts its text depends on. The report also runs a safety check that flags script elements, inline event handlers, javascript: links, embedded HTML and external references that can track views, which matters when an SVG comes from a stranger or a user upload. The preview is drawn as an image, so nothing inside the file can run, and the file never leaves your browser.",
    howTo: {
      name: "How to View and Inspect an SVG",
      description: "Preview an SVG and read its report in three steps.",
      steps: [
        { name: "Open the SVG", text: "Drop an .svg file, click to choose one, or paste SVG code and press Use code." },
        { name: "Check the preview", text: "Switch between Grid, Light and Dark backgrounds, or press 1:1 to see the real size." },
        { name: "Read the report", text: "Open the Inspector report tab for size, viewBox, colours, fonts, element counts and the safety check." },
      ],
    },
    faqs: [
      { question: "How do I open an SVG file without Illustrator?", answer: "Any modern browser can display SVG. Drop the file here to preview it, edit its code and see its details, with no design software or account needed." },
      { question: "Is it safe to open an SVG from an unknown source?", answer: "An SVG can contain JavaScript that runs when the file is opened directly in a browser tab or pasted into a web page. This viewer draws it as an image, where scripts never run, and the safety check lists anything risky it finds." },
      { question: "What is the viewBox in an SVG?", answer: "The viewBox sets the SVG's internal coordinate system as min-x, min-y, width and height. With a viewBox, the drawing scales cleanly to any width and height; without one it can't scale proportionally." },
      { question: "Why does my SVG show at the wrong size?", answer: "Size comes from the width and height attributes. If they're missing, the browser uses the viewBox or falls back to 300 × 150 pixels. The report shows which values the file actually sets." },
      { question: "Can I convert the SVG after viewing it?", answer: "Yes. Use [SVG to PNG](/svg-to-png) for a raster image, [SVG Optimizer](/svg-optimizer) to shrink and clean the code, or [SVG to PDF](/svg-to-pdf) for a document." },
    ],
    relatedTools: ["svg-optimizer", "svg-to-png", "svg-to-pdf", "color-converter"],
  },
  {
    id: "svg-optimizer",
    name: "SVG Optimizer",
    description: "Minify and clean SVG files with SVGO: smaller files, same look, side-by-side check.",
    category: "Design",
    href: "/svg-optimizer",
    icon: "Minimize2",
    status: "implemented",
    seoTitle: "SVG Optimizer: Minify & Compress SVG Online",
    seoDescription:
      "Minify SVG files with SVGO in your browser: choose cleanups, compare before and after, copy code or download a ZIP. Free, no upload.",
    keywords: ["svg optimizer", "optimize svg", "svg minifier", "compress svg", "svgo online", "reduce svg file size", "svg cleaner", "minify svg online"],
    seoH1: "SVG Optimizer",
    seoH2s: ["How to Optimize an SVG", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "SVG exported from Illustrator, Figma, Inkscape or Sketch carries a lot of weight a browser never needs: editor metadata, comments, hidden layers, default attributes, over-precise coordinates and long colour values. This optimizer runs SVGO, the standard open-source SVG optimizer, directly in your browser to strip all of that, which often makes exported icons and illustrations much smaller. You stay in control of what changes. Set the number precision, keep ids when your CSS or JavaScript targets them, keep the description for accessibility, remove width and height so the graphic scales with CSS, or pretty-print the result for reading. Scripts and event handlers are removed by default, which makes untrusted uploads safer to inline. Before and after previews sit side by side so you can confirm nothing shifted, and the saving is shown in bytes and percent. Drop many files at once and download them all as a ZIP. Nothing is uploaded.",
    howTo: {
      name: "How to Optimize SVG Files",
      description: "Make SVGs smaller in three steps.",
      steps: [
        { name: "Add SVG files", text: "Drop one or more .svg files, or paste SVG code and press Use code." },
        { name: "Choose options", text: "Set the number precision and tick the cleanups you want. The result updates instantly." },
        { name: "Compare and save", text: "Check the before and after previews, then copy the code, download the file, or download all files as a ZIP." },
      ],
    },
    faqs: [
      { question: "Will optimizing change how my SVG looks?", answer: "With the default settings it shouldn't. Very low precision (0–1 decimals) can move points on small icons, so compare the before and after previews and raise the precision if anything shifts." },
      { question: "What is SVGO?", answer: "SVGO is the widely used open-source Node.js tool for optimizing SVG. This page runs its browser build, so you get the same results without installing anything." },
      { question: "Should I remove width and height?", answer: "Remove them when you want the SVG to size itself from CSS, for example an icon that fills its container. The viewBox is kept, so it still scales correctly." },
      { question: "Why keep ids?", answer: "Optimization shortens or removes ids that the file doesn't reference itself. If your stylesheet, JavaScript or a <use> element in another file targets an id, keep ids on." },
      { question: "Does it remove malicious code?", answer: "Remove scripts and event handlers is on by default and strips <script> elements, on… attributes and javascript: links. Check the result in the [SVG Viewer](/svg-viewer) for a full safety report." },
    ],
    relatedTools: ["svg-viewer", "svg-to-png", "svg-to-pdf", "favicon-generator"],
  },
  {
    id: "svg-to-png",
    name: "SVG to PNG",
    description: "Convert SVG to PNG, JPG or WebP at any scale or exact size, with or without a background.",
    category: "Design",
    href: "/svg-to-png",
    icon: "ImageDown",
    status: "implemented",
    seoTitle: "SVG to PNG Converter (Any Size, Transparent)",
    seoDescription:
      "Convert SVG to PNG at 1×, 2×, 4× or an exact size, with a transparent or coloured background. Batch to ZIP, also JPG and WebP.",
    keywords: ["svg to png", "convert svg to png", "svg to png converter", "svg to png high resolution", "svg to png transparent", "svg to png online free", "export svg as png", "svg to image"],
    seoH1: "SVG to PNG Converter",
    seoH2s: ["How to Convert SVG to PNG", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Vector graphics stay sharp at any size, but many places still want a bitmap: app stores, slide decks, email signatures, social posts and older software. This converter renders your SVG with the browser's own engine and saves it as PNG, JPG or WebP at the size you need. Scale it by 1×, 2×, 3×, 4× or 8× for crisp retina assets, set an exact width or height and keep the aspect ratio, or fit it into an exact box such as 512 × 512 with even padding. Keep the background transparent for logos and icons, or fill it with any colour. JPG and WebP have a quality slider. Drop several SVGs at once to convert them with the same settings and download a single ZIP, with file names like logo@2x.png. The preview shows the exact pixel size and file size before you download. Conversion happens on your device, so unreleased logos and client artwork are never uploaded.",
    howTo: {
      name: "How to Convert an SVG to PNG",
      description: "Turn vector SVG into a PNG image in three steps.",
      steps: [
        { name: "Add your SVG", text: "Drop one or more .svg files, or paste SVG code and press Use code." },
        { name: "Pick format and size", text: "Choose PNG, JPG or WebP, then a scale such as 2×, or an exact width, height or box." },
        { name: "Download", text: "Set a transparent or coloured background, check the preview, then download the image or all images as a ZIP." },
      ],
    },
    faqs: [
      { question: "Does converting SVG to PNG lose quality?", answer: "Not if you export at the size you need. A PNG stores a fixed grid of pixels, so it stays sharp only up to the size it was rendered at, while the SVG scales without limit. Choose 2× or 4× for retina screens, or type the exact width, up to 16,384 px per side. Keep the SVG as your master file and shrink it for the web with the [SVG Optimizer](/svg-optimizer)." },
      { question: "How do I convert SVG to PNG with a transparent background?", answer: "Keep PNG selected and leave Transparent background ticked. Areas the SVG doesn't paint stay transparent in the PNG. JPG doesn't support transparency, so it always gets a background colour." },
      { question: "How do I get a high-resolution PNG from an SVG?", answer: "Because SVG is vector, you can render it at any size without blur. Choose a scale of 4× or 8×, or enter the exact width you need, for example 3000 px." },
      { question: "Why does the text in my PNG look different?", answer: "If the SVG uses a web font that isn't embedded or installed on your device, the browser substitutes a fallback font. Convert text to outlines in your design app, or install the font, before converting." },
      { question: "Why are some images in the SVG missing?", answer: "For safety, browsers don't load external files referenced by an SVG during conversion. Embed linked images in the SVG, or check the file with the [SVG Viewer](/svg-viewer) to see what it references." },
      { question: "What is the largest size I can export?", answer: "Up to 16,384 px per side and about 100 megapixels in total, which is the practical limit of browser canvases." },
    ],
    relatedTools: ["svg-optimizer", "svg-viewer", "svg-to-pdf", "favicon-generator", "png-to-pdf"],
  },
  {
    id: "blob-generator",
    name: "Blob Generator",
    description: "Random organic SVG blob shapes with gradients, as SVG, PNG or CSS border-radius.",
    category: "Design",
    href: "/blob-generator",
    icon: "Shell",
    status: "implemented",
    seoTitle: "SVG Blob Generator: Organic Shapes, Free",
    seoDescription:
      "Generate smooth, organic SVG blob shapes with set complexity, randomness and gradient fills. Download SVG or PNG, or copy CSS.",
    keywords: ["blob generator", "svg blob generator", "blob maker", "organic shape generator", "random blob shape", "css blob", "blob svg", "fancy border radius generator"],
    seoH1: "SVG Blob Generator",
    seoH2s: ["How to Make a Blob Shape", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Soft, irregular blobs are a quick way to add personality behind a hero image, an avatar, a testimonial card or a section divider. This generator draws them as true SVG paths: points are spread around a circle, nudged inwards at random, and joined with a smooth closed curve so there are never sharp corners. Choose how many points the shape has for gentle or wiggly outlines, and how random it is, from a perfect circle to something much more organic. Fill it with a solid colour or a two-colour gradient at any angle, and add an outline if you want one. Every shape comes from a seed number, so you can note a seed and recreate the exact same blob later. Download the SVG, export a PNG up to 4096 px, copy just the path data, or copy a CSS border-radius version that turns any div into a blob without an image file. Everything is generated locally in your browser. Start from 22 blob templates for hero accents, avatar backdrops, stickers and badges, section corners and vivid gradients.",
    howTo: {
      name: "How to Generate a Blob",
      description: "Create an organic blob shape in three steps.",
      steps: [
        { name: "Shape it", text: "Press New shape until you like the outline, then fine-tune Points and Randomness." },
        { name: "Colour it", text: "Choose a solid or gradient fill, pick colours and set the gradient angle and outline." },
        { name: "Export it", text: "Download SVG or PNG, or copy the SVG, the CSS border-radius or the path from the code tabs." },
      ],
    },
    faqs: [
      { question: "How do I make a blob shape in CSS?", answer: "Use an eight-value border-radius such as 30% 70% 70% 30% / 30% 30% 70% 70% on a square element. The CSS border-radius tab gives you a matching value for the current seed." },
      { question: "Can I get the same blob again later?", answer: "Yes. Each shape is generated from the seed number with the same points and randomness settings. Enter the seed again to get an identical blob." },
      { question: "Is the SVG blob editable?", answer: "It's a single path with smooth cubic Bézier curves, so you can open it in Figma, Illustrator or Inkscape and edit the points like any other vector." },
      { question: "Can I animate a blob?", answer: "Animate between two border-radius values with a CSS transition or keyframes for a morphing effect. For SVG paths, morph between two blobs with the same number of points." },
      { question: "Are there blob templates?", answer: "Yes. 22 templates set the seed, complexity, randomness, fill and outline for a use: hero accents, avatar backdrops, outlined stickers and badges, quiet section corners and bold gradients. Each thumbnail is the real SVG you will download." },
    ],
    relatedTools: ["gradient-generator", "pattern-generator", "mesh-gradient-generator", "svg-optimizer"],
  },
  {
    id: "noise-texture-generator",
    name: "Noise Texture Generator",
    description: "Grain and noise textures as a PNG tile or a tiny inline SVG for CSS.",
    category: "Design",
    href: "/noise-texture-generator",
    icon: "AudioWaveform",
    status: "implemented",
    seoTitle: "Noise Texture Generator: Grain PNG & CSS",
    seoDescription:
      "Make noise and film grain textures for backgrounds. Tune frequency, detail and opacity, then download a PNG tile or copy SVG CSS.",
    keywords: ["noise texture generator", "grain texture generator", "noise generator png", "grainy gradient", "film grain texture", "noise background", "svg noise texture", "add noise to background css"],
    seoH1: "Noise Texture Generator",
    seoH2s: ["How to Make a Noise Texture", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A touch of noise makes flat colours and gradients feel printed and tactile, and it hides the banding that smooth gradients often show on large screens. This tool makes noise in two ways. Soft noise uses the SVG feTurbulence filter, where frequency controls how fine the grain is, octaves add detail and the fractal or turbulence algorithm changes its character; it can be copied as a few hundred bytes of inline SVG CSS with nothing extra to host. Film grain generates random pixels for the crisp, photographic grain popular in modern web design and exports a seamless PNG tile. Both can be monochrome or coloured, at any opacity, over a background colour or transparent so you can layer them on existing designs. A seed lets you regenerate the same texture. The preview tiles the texture exactly as the CSS will, and everything is created in your browser. Templates include 22 ready textures: film grain overlays, paper, concrete, smoke, marble veins, coloured grain and risograph effects.",
    howTo: {
      name: "How to Create a Grain Texture",
      description: "Make and export a noise texture in three steps.",
      steps: [
        { name: "Pick a noise type", text: "Choose Soft (SVG turbulence) or Film grain (pixels)." },
        { name: "Tune it", text: "Adjust frequency, octaves or grain spread, opacity, tile size, monochrome and the background colour." },
        { name: "Export", text: "Copy the CSS, or download a PNG or SVG tile to use as a repeating background." },
      ],
    },
    faqs: [
      { question: "How do I add a grain effect to a CSS gradient?", answer: "Layer the noise above the gradient: background-image: url(noise.svg), linear-gradient(…). Keep the noise at 5–20% opacity so the colours show through." },
      { question: "SVG noise or PNG grain: which should I use?", answer: "Inline SVG noise is tiny and needs no extra file, but browsers re-render it, which can cost performance on huge areas. A PNG tile is a fixed image that's cheap to draw. For full-page backgrounds a small PNG tile is often the better choice." },
      { question: "What does baseFrequency do?", answer: "It sets the scale of the noise pattern in feTurbulence. Low values (0.05–0.3) give cloudy, large features; high values (0.7–1.5) give fine grain." },
      { question: "Will the texture tile without seams?", answer: "Yes. The SVG uses stitchTiles so its edges match, and the film grain is random per pixel, so repeats aren't visible." },
      { question: "What texture templates are included?", answer: "22 templates: transparent grain and noise overlays, papers (cream, newsprint, kraft, cold-press), surfaces (concrete, slate, sand, smoke, marble veins), brand-coloured grain and effects such as risograph, TV static and velvet. Each sets the engine, frequency, detail, opacity and background." },
    ],
    relatedTools: ["mesh-gradient-generator", "gradient-generator", "background-generator", "pattern-generator"],
  },
  {
    id: "pattern-generator",
    name: "Pattern Generator",
    description: "Seamless SVG background patterns (dots, grid, stripes, waves, hexagons…) as SVG, PNG or CSS.",
    category: "Design",
    href: "/pattern-generator",
    icon: "Grid3x3",
    status: "implemented",
    seoTitle: "SVG Pattern Generator: Seamless Backgrounds",
    seoDescription:
      "Create seamless SVG background patterns: dots, grids, stripes, waves, zigzags, hexagons. Set colours, scale and angle. SVG, PNG or CSS.",
    keywords: ["pattern generator", "svg pattern generator", "background pattern generator", "seamless pattern generator", "dot pattern background", "grid pattern svg", "geometric pattern maker", "hexagon pattern svg"],
    seoH1: "SVG Pattern Generator",
    seoH2s: ["How to Make a Seamless Pattern", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Repeating geometric patterns are an easy way to give a hero section, a card or a slide some texture without a heavy image. Pick from twelve seamless patterns, including polka dots, a square grid, stripes, diagonal lines, a checkerboard, waves, zigzags, triangles, crosses, a honeycomb of hexagons, diamonds and rings. Set the scale, line width or dot radius, rotation and opacity, choose the pattern and background colours, or make the background transparent so the pattern can sit on top of other designs. The result is pure vector, so it stays sharp on any screen. Copy CSS that embeds the pattern as a data URI, with no image file to host, or download an SVG that fills any area, a single repeatable tile, or a PNG at any size such as 1920 × 1080. Tiles are built so edges line up exactly, with no seams. Everything is generated locally in your browser. Pick from 24 pattern templates such as notebook grids, blueprints, gingham, pinstripes, polka dots, honeycombs and transparent overlays.",
    howTo: {
      name: "How to Create a Background Pattern",
      description: "Design a seamless pattern in three steps.",
      steps: [
        { name: "Choose a pattern", text: "Click one of the pattern thumbnails, such as Dots, Grid, Waves or Hexagons." },
        { name: "Style it", text: "Adjust scale, line width, rotation and opacity, and pick the pattern and background colours." },
        { name: "Use it", text: "Copy the CSS or SVG from the code tabs, or download a PNG at the size you set." },
      ],
    },
    faqs: [
      { question: "How do I use an SVG pattern as a CSS background?", answer: "Copy the CSS tab. It sets background-image to the SVG as a data URI and background-size to one tile, so the browser repeats it across the element." },
      { question: "Will the pattern have visible seams?", answer: "No. Every tile is built so shapes that cross an edge continue on the opposite side, so repeats join exactly." },
      { question: "Why does the rotated pattern use a full-size SVG?", answer: "A single rotated tile can't repeat seamlessly in CSS. With rotation, the CSS uses an SVG pattern element that fills the whole element at that angle instead." },
      { question: "Can I use these patterns commercially?", answer: "Yes. The patterns are generated from simple geometry on your device and are yours to use in any project." },
      { question: "Are there pattern templates?", answer: "Yes. 24 templates in six groups: paper and stationery, website backgrounds, textiles, playful, premium and transparent overlays. Each sets the pattern, scale, line width, rotation, opacity and colours, and exports as SVG, CSS or PNG like any pattern you build." },
    ],
    relatedTools: ["background-generator", "noise-texture-generator", "gradient-generator", "blob-generator"],
  },
  {
    id: "mesh-gradient-generator",
    name: "Mesh Gradient Generator",
    description: "Soft multi-colour mesh gradients with draggable points, as PNG or CSS.",
    category: "Design",
    href: "/mesh-gradient-generator",
    icon: "Rainbow",
    status: "implemented",
    seoTitle: "Mesh Gradient Generator: PNG & CSS, Free",
    seoDescription:
      "Make soft, multi-colour mesh gradients by dragging colour points, adding softness and grain. Download PNG at any size or copy CSS.",
    keywords: ["mesh gradient generator", "mesh gradient", "css mesh gradient", "gradient background generator", "aurora gradient", "blurry gradient background", "mesh gradient png", "multi color gradient"],
    seoH1: "Mesh Gradient Generator",
    seoH2s: ["How to Make a Mesh Gradient", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Mesh gradients blend several colours from different points into one soft, flowing surface, the dreamy look used for app backgrounds, product launches and wallpapers. Place up to eight colour points and drag them around the preview, or move them with the arrow keys, and watch the colours merge in real time. Colours blend in the OKLab colour space, which keeps mixes vivid instead of turning grey or muddy in the middle. Softness controls how far each colour spreads, and a little grain adds texture and prevents the banding that smooth gradients can show on big displays. Press Randomise for harmonious palettes generated around a random hue. Export a PNG at a preset size such as 1920 × 1080, 4K or a 1080 × 1920 phone wallpaper, or any custom size. You also get CSS made of layered radial gradients that approximates the mesh for live web backgrounds. Rendering happens locally in your browser. Or start from 24 mesh templates for product heroes, creator posts, wellness brands, dark moody scenes and minimal backgrounds. Optional AI assist can place the colour points from a mood description, using your own AI key.",
    howTo: {
      name: "How to Create a Mesh Gradient",
      description: "Design and export a mesh gradient in three steps.",
      steps: [
        { name: "Set the colours", text: "Pick a colour for each point, add points, or press Randomise for a new palette." },
        { name: "Arrange it", text: "Drag the points in the preview and adjust Softness and Grain." },
        { name: "Export", text: "Choose an image size and download the PNG, or copy the CSS approximation." },
      ],
    },
    faqs: [
      { question: "Can CSS make a true mesh gradient?", answer: "Not yet. CSS has no mesh gradient function, but layering several radial-gradient() backgrounds at different positions gives a close approximation, which is what the CSS tab provides. For an exact result, use the PNG." },
      { question: "Why add grain to a gradient?", answer: "Smooth gradients can show visible steps (banding) on 8-bit screens. A few percent of grain dithers those steps away and adds a tactile finish." },
      { question: "What size should a wallpaper be?", answer: "Match the screen: 1920 × 1080 for Full HD, 2560 × 1440 for QHD, 3840 × 2160 for 4K, and around 1179 × 2556 for recent iPhones. The size presets cover the common ones." },
      { question: "Why do the colours stay bright where they mix?", answer: "Blending happens in OKLab, a perceptual colour space, rather than in RGB, so mixes between saturated colours don't pass through dull greys." },
      { question: "Can AI help me make a mesh gradient?", answer: "Yes, optionally. Click AI, describe a mood such as \"dreamy pastel dawn\", and apply the suggested colour points, softness and grain, then drag the points to adjust. It uses your own AI key; only your description and the current points are sent, straight from your browser to the provider you chose." },
      { question: "Are there mesh gradient templates?", answer: "Yes, 24 hand-placed meshes grouped by use: product heroes, social and creator graphics, calm and wellness, dark and moody, bold and vivid, and minimal. Picking one loads its colour points, softness and grain; drag any point to make it your own." },
    ],
    relatedTools: ["gradient-generator", "background-generator", "noise-texture-generator", "color-palette-generator"],
  },
  {
    id: "background-generator",
    name: "Background Generator",
    description: "Wallpapers and backgrounds from gradients, mesh, patterns and grain, at phone, desktop, 4K and social sizes.",
    category: "Design",
    href: "/background-generator",
    icon: "Wallpaper",
    status: "implemented",
    seoTitle: "Background & Wallpaper Generator (4K, Phone)",
    seoDescription:
      "Design wallpapers from gradients, mesh colour, patterns and grain, and export PNG or JPG for phone, desktop, 4K or social banners.",
    keywords: ["background generator", "wallpaper generator", "gradient wallpaper maker", "4k wallpaper generator", "phone wallpaper maker", "abstract background generator", "banner background maker", "zoom background maker"],
    seoH1: "Background and Wallpaper Generator",
    seoH2s: ["How to Make a Custom Wallpaper", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Make a clean, abstract background in a minute for a desktop, a phone lock screen, a video call, a slide or a social banner. Start with a base of soft mesh colour, a linear or radial gradient, or a solid colour, using one of the ready-made themes or your own three colours. Layer a subtle pattern on top, such as dots, a grid, waves or hexagons, at any size and opacity, then finish with film grain and an optional vignette for depth. Size presets cover iPhone and Android screens, Full HD, QHD, MacBook and 4K desktops, square and story posts, X and LinkedIn headers, YouTube banners and video-call backgrounds, or you can type any width and height up to 8192 px. The preview keeps the exact proportions of the final image, and you can download it as a lossless PNG or a smaller JPG. All rendering happens on your device with no watermark. Templates give you 24 ready wallpapers and banners for phones, desktops, video calls, social posts and profile headers, each at the right size.",
    howTo: {
      name: "How to Generate a Background Image",
      description: "Create and download a wallpaper in four steps.",
      steps: [
        { name: "Pick a size", text: "Choose a preset such as 4K, iPhone or LinkedIn banner, or type a width and height." },
        { name: "Choose the base", text: "Select Mesh, Linear, Radial or Solid, then a theme or your own colours." },
        { name: "Add texture", text: "Optionally add a pattern overlay, grain and a vignette." },
        { name: "Download", text: "Choose PNG or JPG and download the image." },
      ],
    },
    faqs: [
      { question: "What resolution should my desktop wallpaper be?", answer: "Use your screen's native resolution: 1920 × 1080 for Full HD, 2560 × 1440 for QHD, 2880 × 1800 for a 15-inch MacBook, or 3840 × 2160 for 4K. A larger image is scaled down cleanly." },
      { question: "What size is a phone wallpaper?", answer: "Recent iPhones use about 1179 × 2556 pixels and most Android phones 1080 × 2400. Leave the top and bottom fairly plain, since the clock and dock cover them." },
      { question: "PNG or JPG?", answer: "PNG is lossless and best for flat colours and fine patterns. JPG files are smaller and fine for soft gradients and photos. Some sites, such as video-call apps, only accept JPG." },
      { question: "Can I use the backgrounds commercially?", answer: "Yes. The images are generated from your own settings on your device, with no watermark or attribution required." },
      { question: "Are there wallpaper templates?", answer: "Yes. 24 templates for phone and desktop wallpapers, video call backgrounds, social posts and stories, profile banners and slides. Each sets the right pixel size for its platform along with the base, colours, pattern, grain and vignette." },
    ],
    relatedTools: ["mesh-gradient-generator", "pattern-generator", "noise-texture-generator", "og-image-generator", "gradient-generator"],
  },

  /* ---------------------------------------------------- Icons and images */
  {
    id: "favicon-generator",
    name: "Favicon Generator",
    description: "Make favicon.ico, PNG, Apple and Android icons plus a web manifest from a logo or letters.",
    category: "Design",
    href: "/favicon-generator",
    icon: "AppWindow",
    status: "implemented",
    seoTitle: "Favicon Generator: ICO, PNG & Manifest (Free)",
    seoDescription:
      "Create a full favicon set from a logo, SVG or letters: favicon.ico, PNG sizes, Apple touch and Android icons and a manifest in a ZIP.",
    keywords: [
      "favicon generator",
      "favicon maker",
      "favicon ico generator",
      "png to ico favicon",
      "svg to favicon",
      "apple touch icon generator",
      "site.webmanifest generator",
      "how to add a favicon to a website",
    ],
    seoH1: "Favicon Generator",
    seoH2s: ["How to Make a Favicon", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A favicon is the small icon browsers show in tabs, bookmarks and history, and phones use larger versions of it when someone saves your site to their home screen. This generator builds the whole set from one source. Choose a logo as PNG, JPG, WebP or SVG, or type one to three letters or an emoji. Choose a transparent or coloured background, a square, rounded or circular shape, and padding, and the preview shows every size, including how the icon looks in a browser tab at 16 pixels. One click downloads a ZIP with a real multi-size favicon.ico (16, 32 and 48 px), favicon-16x16 and 32x32 PNGs, a 180 px apple-touch-icon on a solid background, 192 and 512 px Android icons, an optional maskable icon with a safe-zone margin, favicon.svg when you start from an SVG, and a ready site.webmanifest. The HTML tags to paste into your page's head are generated for the folder you choose. Everything is drawn and packed in your browser, so your logo is never uploaded. Or pick one of 24 icon templates: letter marks, monograms, gradient badges, emoji and ring outlines, which keep your own letters.",
    howTo: {
      name: "How to Create a Favicon for Your Website",
      description: "Build every favicon file and the HTML tags in four steps.",
      steps: [
        { name: "Choose a source", text: "Pick Image or SVG and choose your logo, or pick Letters or emoji and type up to three characters." },
        { name: "Style it", text: "Set the background, shape, corner radius and padding, and check the 16 px preview in the browser tab." },
        { name: "Fill in the manifest", text: "Enter your site name, theme colour and the folder where the icons will live." },
        { name: "Download and paste", text: "Click Download ZIP, upload the files to your site and paste the HTML tags into your page's head." },
      ],
    },
    faqs: [
      {
        question: "How do I make a favicon from my logo?",
        answer:
          "Choose your logo as a PNG, JPG, WebP or SVG, set the background, shape and padding, and check the 16 px browser-tab preview. Click Download ZIP, upload the files to your site's root folder and paste the generated tags into the head of every page. A square logo of at least 512 px gives the sharpest results. For a favicon made of letters only, try the [Text Favicon Generator](/text-favicon-generator).",
      },
      {
        question: "What size should a favicon be?",
        answer:
          "Browsers use 16×16 and 32×32 in tabs, Windows uses 48×48, iPhones use a 180×180 apple-touch-icon and Android uses 192×192 and 512×512. Start from a square image of at least 512 px and the generator makes every size.",
      },
      {
        question: "Do I still need favicon.ico?",
        answer:
          "Yes. Browsers request /favicon.ico automatically, and some tools and older browsers only read ICO. The file here holds 16, 32 and 48 px PNG images in one .ico, which every current browser and Windows supports.",
      },
      {
        question: "How do I add the favicon to my website?",
        answer:
          "Unzip the files into your site's root folder (or the folder you entered), then paste the generated link and meta tags inside the <head> of every page. Hard-refresh the browser, because favicons are cached aggressively.",
      },
      {
        question: "What is a maskable icon?",
        answer:
          "Android crops app icons into circles, squircles or rounded squares. A maskable icon keeps the artwork inside the central 80% safe zone and fills the edges with your background colour, so nothing important is cut off.",
      },
      {
        question: "Why does the Apple touch icon have a background?",
        answer:
          "iOS fills transparent areas of a home-screen icon with black, so the 180 px apple-touch-icon is always drawn on a solid colour. iOS also rounds the corners itself, so the file stays square.",
      },
      { question: "Are there favicon templates?", answer: "Yes. 24 icon styles: letter marks, two-letter monograms, gradient badges, emoji, ring outlines and a transparent letter. Picking one sets the font, colours, gradient, shape and padding; if you have typed your own letters they are kept (emoji templates use their emoji). Everything, including a logo you add, stays on your device." },
    ],
    relatedTools: ["app-icon-generator", "og-image-generator", "placeholder-image-generator", "svg-to-png", "color-palette-generator"],
  },
  {
    id: "app-icon-generator",
    name: "App Icon Generator",
    description: "Every iOS and Android launcher icon size from one image, with Contents.json and adaptive icon XML.",
    category: "Design",
    href: "/app-icon-generator",
    icon: "Smartphone",
    status: "implemented",
    seoTitle: "App Icon Generator for iOS & Android (Free)",
    seoDescription:
      "Generate every iOS and Android app icon size from one image: AppIcon.appiconset, Android mipmaps, adaptive and Play Store icons.",
    keywords: [
      "app icon generator",
      "ios app icon generator",
      "android icon generator",
      "appiconset generator",
      "adaptive icon generator",
      "mipmap icon generator",
      "app icon sizes",
      "play store icon 512x512",
    ],
    seoH1: "App Icon Generator for iOS and Android",
    seoH2s: ["How to Generate App Icons", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Shipping an app means exporting the same icon at dozens of sizes, naming each file exactly as Xcode and Android Studio expect, and writing the JSON and XML that tie them together. This generator does it from one image. Choose a square artwork file (1024×1024 px or an SVG is ideal), decide whether it should fill the square or fit inside it, and pick a background colour for transparent areas. For iOS and iPadOS you get a complete AppIcon.appiconset folder with all 18 slots, from 20 pt notifications to the 1024 px App Store icon, plus a correct Contents.json, all flattened onto your background because Apple rejects transparent icons. For Android you get ic_launcher and ic_launcher_round in every mipmap density from mdpi to xxxhdpi, adaptive icon foreground layers scaled into the 66 dp safe zone, the anydpi-v26 XML, a background colour resource and a 512 px Play Store icon. Live previews show the icon on an iOS home screen and under Android's circle, squircle and rounded-square masks. Everything runs in your browser. No artwork yet? Start from 24 icon templates with letters, monograms, gradients or emoji.",
    howTo: {
      name: "How to Generate iOS and Android App Icons",
      description: "Export a full app icon set in four steps.",
      steps: [
        { name: "Choose your artwork", text: "Choose a square PNG, JPG, WebP or SVG, ideally 1024×1024 px with square corners." },
        { name: "Adjust fit and background", text: "Pick Fill and crop or Fit whole image, set the background colour and padding." },
        { name: "Pick platforms", text: "Tick iOS and iPadOS, Android, or both, and set the Android adaptive background colour." },
        { name: "Download the ZIP", text: "Click Download ZIP, then drag AppIcon.appiconset into Assets.xcassets and copy the res folders into your Android project." },
      ],
    },
    faqs: [
      {
        question: "What size should an app icon be?",
        answer:
          "Design it at 1024×1024 px. That is the App Store size, and every smaller iOS and Android size is scaled down from it. The Google Play Store listing uses 512×512 px.",
      },
      {
        question: "Should I round the corners of my iOS icon?",
        answer:
          "No. Provide a square, fully opaque image. iOS applies its own rounded mask, and App Store Connect rejects icons with transparency or an alpha channel.",
      },
      {
        question: "What are Android adaptive icons?",
        answer:
          "Since Android 8, launcher icons are two 108 dp layers (foreground and background) that the device masks into its own shape. Only the centre 66 dp is guaranteed to show, so the generator shrinks your artwork into that safe zone.",
      },
      {
        question: "Where do the files go in my project?",
        answer:
          "Replace ios/…/Assets.xcassets/AppIcon.appiconset with the generated folder. Copy the mipmap-*, mipmap-anydpi-v26 and values folders into android/app/src/main/res, merging with what is already there.",
      },
      {
        question: "Does this work for React Native, Flutter and Expo?",
        answer:
          "Yes. They use the same native folders: ios/Runner/Assets.xcassets in Flutter, ios/<App>/Images.xcassets in React Native, and android/app/src/main/res for both. Expo projects can use the 1024 px icon directly.",
      },
      { question: "Can I make an app icon without a logo?", answer: "Yes. Switch Artwork to Letters or emoji, or pick one of 24 icon templates (letter marks, monograms, gradient badges, emoji, rings). They are drawn full-bleed because iOS and Android apply their own corner masks, and they export to the same iOS and Android sizes." },
    ],
    relatedTools: ["favicon-generator", "svg-to-png", "placeholder-image-generator", "color-palette-generator"],
  },
  {
    id: "sprite-sheet-generator",
    name: "Sprite Sheet Generator",
    description: "Pack images into one PNG sprite sheet with CSS classes and a JSON atlas.",
    category: "Design",
    href: "/sprite-sheet-generator",
    icon: "LayoutGrid",
    status: "implemented",
    seoTitle: "Sprite Sheet Generator: PNG + CSS + JSON",
    seoDescription:
      "Combine images into one sprite sheet in packed, grid, row or column layouts. Get the PNG, CSS background-position classes and JSON.",
    keywords: [
      "sprite sheet generator",
      "css sprite generator",
      "sprite sheet maker",
      "texture atlas generator",
      "image sprite generator online",
      "combine images into sprite sheet",
      "sprite sheet packer",
    ],
    seoH1: "Sprite Sheet Generator",
    seoH2s: ["How to Make a Sprite Sheet", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A sprite sheet puts many small images into one file, so a web page loads one image instead of dozens and a game engine can draw frames from a single texture. Add your PNG, SVG, JPG, WebP or GIF files and choose how they are arranged: Packed fits mixed sizes tightly into a near-square sheet, Grid gives every image an equal cell (ideal for animation frames, with a column count you can set), and Row or Column lines them up in one strip. Set the padding between sprites to stop neighbouring edges bleeding when scaled. The generator writes a CSS file with one class per image, using background-position offsets and safe class names taken from the file names, and a JSON atlas in the common TexturePacker hash format that Phaser, PixiJS and many other engines read. If your images are @2x, tick the retina option and the CSS halves every size and adds background-size, so icons stay sharp on high-density screens. Download the PNG alone or a ZIP with PNG, CSS and JSON. Images are packed in your browser and never uploaded.",
    howTo: {
      name: "How to Create a CSS Sprite Sheet",
      description: "Pack images and get the PNG, CSS and JSON in four steps.",
      steps: [
        { name: "Add images", text: "Choose or drop your images. Remove any you don't want from the list." },
        { name: "Choose a layout", text: "Pick Packed, Grid, Row or Column and set the padding (and columns for Grid)." },
        { name: "Set names", text: "Enter the class prefix and sheet file name, and tick the @2x option for retina images." },
        { name: "Download", text: "Download the PNG, or the ZIP with PNG, CSS and JSON, and copy the CSS from the code panel." },
      ],
    },
    faqs: [
      {
        question: "How do I use a CSS sprite?",
        answer:
          "Link the CSS file and add two classes to an element, for example <span class=\"icon icon-home\"></span>. The base class sets the sheet as the background and the second sets the size and background-position of that image.",
      },
      {
        question: "Are CSS sprites still worth it with HTTP/2?",
        answer:
          "Less than they used to be, because HTTP/2 makes many small requests cheap. Sprites still help for large icon sets, for hover states that must not flicker, and in games and canvas apps where one texture is faster to draw from.",
      },
      {
        question: "Which layout should I choose?",
        answer:
          "Use Grid for animation frames of the same size, because each frame sits at a predictable position. Use Packed for icons of different sizes to get the smallest sheet. Row and Column are easiest to read by eye.",
      },
      {
        question: "What JSON format is the atlas?",
        answer:
          "It uses the TexturePacker JSON hash format: a frames object keyed by file name with x, y, w and h for each image, plus meta with the image name and sheet size. Phaser, PixiJS, Cocos and many other tools load it directly.",
      },
      {
        question: "Why add padding between sprites?",
        answer:
          "When a sprite is scaled or drawn at a fractional position, the browser or GPU can sample pixels from its neighbour. One or two pixels of transparent padding prevents those coloured edges.",
      },
    ],
    relatedTools: ["svg-optimizer", "svg-to-png", "favicon-generator", "app-icon-generator"],
  },
  {
    id: "placeholder-image-generator",
    name: "Placeholder Image Generator",
    description: "Placeholder images of any size with your colours and text, as PNG, JPG, WebP or SVG.",
    category: "Design",
    href: "/placeholder-image-generator",
    icon: "ImagePlus",
    status: "implemented",
    seoTitle: "Placeholder Image Generator (PNG, JPG, SVG)",
    seoDescription:
      "Make placeholder images at any size with custom colours, text and font. Download PNG, JPG, WebP or SVG, or copy a data URI. Free.",
    keywords: [
      "placeholder image generator",
      "dummy image generator",
      "placeholder image",
      "image placeholder svg",
      "mockup image size generator",
      "placeholder image with text",
      "blank image generator",
    ],
    seoH1: "Placeholder Image Generator",
    seoH2s: ["How to Make a Placeholder Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Layouts need images long before the real photos arrive. This generator makes clean placeholders at exactly the size you need, so you can build pages, test responsive layouts, fill CMS fields and mock up ad slots without depending on an online placeholder service. Type a width and height up to 8,000 px or pick a preset such as Open Graph 1200×630, Full HD, Instagram square, story, avatar or the standard IAB ad sizes. Choose background and text colours, write your own label (several lines are fine) or leave it empty to show the dimensions, pick a font style and let the size adjust automatically to fit. A dashed border option makes the frame visible on white pages. Download as PNG, JPG, WebP or a tiny SVG, or copy an SVG data URI or a full <img> tag to paste straight into HTML, which works offline and needs no extra request. The image is generated in your browser, and the text uses your system fonts, so what you see in the preview is exactly what you download. Templates cover 24 common slots: social cards, heroes, product photos, stories, standard ad sizes, avatars, app screens and print.",
    howTo: {
      name: "How to Create a Placeholder Image",
      description: "Set the size, style it and download in three steps.",
      steps: [
        { name: "Set the size", text: "Type the width and height in pixels or click a preset." },
        { name: "Style it", text: "Choose the background and text colours, the text (or leave it for W×H), font and size." },
        { name: "Export", text: "Pick PNG, JPG, WebP or SVG and click Download, or copy the data URI or <img> tag." },
      ],
    },
    faqs: [
      {
        question: "Which format should I use for placeholders?",
        answer:
          "SVG is the smallest and stays sharp at any size, which makes it ideal for HTML prototypes. Use PNG or JPG when a CMS, design tool or upload form only accepts raster images.",
      },
      {
        question: "Can I use the placeholder without hosting a file?",
        answer:
          "Yes. Copy the SVG data URI or the <img> tag and paste it into your HTML or CSS. The image is embedded in the code, so it works offline and makes no network request.",
      },
      {
        question: "What size is an Open Graph image?",
        answer:
          "1200×630 px, a 1.91:1 ratio. It's the first preset. For a designed card with a title and logo, use the [OG Image Generator](/og-image-generator).",
      },
      {
        question: "What are the standard banner ad sizes?",
        answer:
          "The most common IAB sizes are 300×250 (medium rectangle), 728×90 (leaderboard), 160×600 (wide skyscraper), 320×50 (mobile banner) and 300×600 (half page). Type any of them into the width and height fields.",
      },
      {
        question: "How large can the image be?",
        answer: "Up to 8,000 px on each side. Very large PNGs can take a moment to encode, and SVG output is always tiny regardless of size.",
      },
      { question: "Are there placeholder templates?", answer: "Yes. 24 templates set the size, colours, label and style for common slots: web (social card, hero, blog cover, wireframe box), e-commerce, social posts and thumbnails, standard IAB ad sizes, avatars and app screenshots, and print sizes. Labels pass WCAG AA contrast." },
    ],
    relatedTools: ["og-image-generator", "gradient-generator", "svg-to-png", "favicon-generator"],
  },
  {
    id: "og-image-generator",
    name: "OG Image Generator",
    description: "Design a 1200×630 social sharing image and get the Open Graph meta tags.",
    category: "Design",
    href: "/og-image-generator",
    icon: "Share2",
    status: "implemented",
    seoTitle: "OG Image Generator: Social Cards 1200×630",
    seoDescription:
      "Design Open Graph and Twitter card images at 1200×630 with your title, logo and colours. Download PNG or JPG and copy the meta tags.",
    keywords: [
      "og image generator",
      "open graph image generator",
      "social card generator",
      "twitter card image generator",
      "og image size",
      "link preview image maker",
      "blog post thumbnail generator",
      "og:image meta tags",
    ],
    seoH1: "OG Image Generator",
    seoH2s: ["How to Make an Open Graph Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "When someone shares your link on LinkedIn, X, Facebook, Slack, WhatsApp or Discord, the preview card shows the page's og:image. A clear, branded card stands out far better than a blank grey box or a random crop of your page. This designer makes that image at the recommended 1200×630 px. Type a title and subtitle, add a tag such as the post category and your site name, and optionally add a logo. Start from 25 templates for blog posts, launches, events, podcasts, quotes, job posts, courses and sales, or pick one of seven layouts and set your own colours, gradient, pattern and font. Long titles wrap and shrink automatically so they never run off the card. Download a PNG or a smaller JPG, then copy the Open Graph and Twitter meta tags generated for your page URL. The card is drawn in your browser with system fonts or open-licence fonts served from this site, so nothing is uploaded and the download matches the preview. Optional AI assist can write the title, subtitle and tag from a page description.",
    howTo: {
      name: "How to Create an Open Graph Image",
      description: "Design a social card and add it to your page in four steps.",
      steps: [
        { name: "Write the text", text: "Enter the title, subtitle, tag and site name, and choose a logo if you have one." },
        { name: "Pick a layout and colours", text: "Choose a Layout such as Classic, Centred, Split with panel or Bold card, then a colour theme or your own colours and pattern." },
        { name: "Download", text: "Click Download PNG (or JPG) and upload the image to your site." },
        { name: "Add the meta tags", text: "Enter the page URL, copy the meta tags and paste them into the page's <head>, updating the image URL if needed." },
      ],
    },
    faqs: [
      {
        question: "What is the best size for an OG image?",
        answer:
          "1200×630 px (1.91:1). Facebook, LinkedIn, X (with summary_large_image), Slack and Discord all display it well. Keep important text away from the outer edges, because some apps crop slightly.",
      },
      {
        question: "Which meta tags do I need?",
        answer:
          "At minimum og:title, og:image and og:url, plus twitter:card set to summary_large_image so X shows the large card. The generated snippet also includes og:description, image width and height, and alt text.",
      },
      {
        question: "Why isn't my new image showing when I share the link?",
        answer:
          "Social networks cache previews. Use the platform's debugging tool (such as Facebook's Sharing Debugger or LinkedIn's Post Inspector) to refresh it, and make sure the og:image URL is absolute and publicly reachable.",
      },
      {
        question: "Can I use my own font?",
        answer:
          "Pick a system font or one of 16 open-licence fonts (such as Inter, Fraunces or Space Grotesk) served from this site; nothing comes from a font service. The exported image contains the rendered text, so viewers see it exactly as you do.",
      },
      { question: "Can AI help me write the card text?", answer: "Yes, optionally. Click AI, describe the page or paste its opening paragraph, and apply a short title, subtitle and tag sized for the card. It uses your own AI key (Claude, OpenAI, Gemini and others); only your description and the current card text are sent, directly from your browser to that provider. Your logo is never sent." },
      { question: "Are there social card templates?", answer: "Yes. 25 templates for blog posts, engineering blogs, essays, newsletters, recipes, product launches, SaaS features, changelogs, docs, webinars, conferences, meetups, podcasts, quotes, testimonials, job posts, courses, sales, case studies and property listings. Your own title and text are kept once you edit them, and text colours pass WCAG AA." },
    ],
    relatedTools: ["favicon-generator", "placeholder-image-generator", "gradient-generator", "code-to-image", "color-palette-generator"],
  },
  {
    id: "code-to-image",
    name: "Code to Image",
    description: "Turn code into a syntax-highlighted image with themes, window frame and padding.",
    category: "Design",
    href: "/code-to-image",
    icon: "SquareCode",
    status: "implemented",
    seoTitle: "Code to Image: Beautiful Code Screenshots",
    seoDescription:
      "Turn code into a syntax-highlighted PNG for slides, docs and social posts, with five themes, window frames and 2x export. Free.",
    keywords: [
      "code to image",
      "code screenshot generator",
      "code snippet image",
      "code to png",
      "beautiful code screenshots",
      "syntax highlighted image",
      "share code as image",
    ],
    seoH1: "Code to Image Converter",
    seoH2s: ["How to Turn Code into an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Screenshots of an editor are often blurry, cropped badly and full of distracting UI. This tool renders code as a clean, high-resolution image ready for slides, blog posts, documentation, tutorials and social media. Paste your snippet and the language is detected automatically, or choose JavaScript, TypeScript, Python, JSON, CSS, HTML, SQL or Bash. A built-in highlighter colours keywords, strings, comments, numbers, functions, properties, tags and types. Choose one of five themes (dark Midnight, Graphite and Ocean, light Paper and Candy), a gradient, solid or transparent background, padding, a macOS or Windows title bar with a file name, line numbers, font size, tab width and a soft shadow. Export at 1×, 2× or 3× so text stays sharp on retina screens and in print, or copy the image straight to the clipboard where your browser allows it. Rendering uses your system's monospace font on a canvas in your browser, so private code never leaves your device. Start from 22 templates for social posts, docs, slides and colour themes; your code and title are kept.",
    howTo: {
      name: "How to Create a Code Screenshot",
      description: "Make a highlighted code image in four steps.",
      steps: [
        { name: "Paste your code", text: "Paste the snippet into the Code box. Leave Language on Auto-detect or pick one." },
        { name: "Choose the look", text: "Pick a theme, a background, padding and a window style, and set the title." },
        { name: "Fine-tune", text: "Adjust font size and tab width, and toggle line numbers and the shadow." },
        { name: "Export", text: "Choose 1×, 2× or 3× and click Download PNG, or Copy image to paste it elsewhere." },
      ],
    },
    faqs: [
      {
        question: "Which languages are highlighted?",
        answer:
          "JavaScript, TypeScript (including JSX-style code), Python, JSON, CSS, HTML, SQL and Bash/shell. Anything else can be rendered as plain text with the same themes and frames.",
      },
      {
        question: "Is my code uploaded?",
        answer: "No. Highlighting and rendering happen in your browser on a canvas. Nothing is sent to a server, so it's safe for private or unreleased code.",
      },
      {
        question: "What resolution should I export?",
        answer:
          "2× is right for slides, blogs and social posts on modern screens. Use 3× for print or very large displays, and 1× when file size matters more than sharpness.",
      },
      {
        question: "Can I make the background transparent?",
        answer: "Yes. Choose None under Background. The code window keeps its theme colour and rounded corners, and everything around it is transparent in the PNG.",
      },
      {
        question: "Why does the font look different on another computer?",
        answer:
          "The image uses the monospace font installed on your device (such as SF Mono, Menlo, Consolas or DejaVu Sans Mono). Once exported, the PNG looks the same everywhere.",
      },
      { question: "Are there code image templates?", answer: "Yes. 22 templates set the theme, background, padding, window style, line numbers, font size and shadow for a use: social snippets, docs and blog embeds, READMEs, slides and talks, colour themes and minimal frameless cards. Your code and file name stay as they are." },
    ],
    relatedTools: ["json-formatter", "og-image-generator", "gradient-generator", "placeholder-image-generator"],
  },
  {
    id: "signature-extractor",
    name: "Signature Extractor",
    description: "Turn a photo of a handwritten signature into a clean transparent PNG.",
    category: "Design",
    href: "/signature-extractor",
    icon: "Signature",
    status: "implemented",
    seoTitle: "Signature Background Remover (Transparent PNG)",
    seoDescription:
      "Remove the background from a photo of your signature for a transparent PNG. Fix shadows, recolour ink, auto-crop. Never uploaded.",
    keywords: [
      "signature background remover",
      "transparent signature png",
      "signature extractor",
      "remove background from signature",
      "convert signature photo to png",
      "digital signature from photo",
      "make signature transparent",
    ],
    seoH1: "Signature Extractor: Photo to Transparent PNG",
    seoH2s: ["How to Make a Transparent Signature", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Sign a piece of paper, take a photo with your phone, and this tool lifts the signature off the page into a transparent PNG you can place on PDFs, contracts, letters and email footers. It estimates the paper's brightness across the photo, so shadows from your hand or phone and uneven room lighting don't turn into grey smudges, and keeps only the strokes that are clearly darker than the paper. A threshold slider controls how much counts as ink and an edge softness slider keeps strokes smooth rather than pixelated. Recolour the ink to crisp black or ballpoint blue, keep the original pen colour, or pick any custom colour, and smooth jagged edges from low-light photos. Auto-crop trims the image tightly around the signature with a margin you choose. Before and after previews sit side by side, and you can check the result on a grid, white or dark background. Your photo is processed entirely in your browser and is never uploaded, which matters for something as personal as a signature.",
    howTo: {
      name: "How to Extract a Signature from a Photo",
      description: "Get a transparent signature PNG in four steps.",
      steps: [
        { name: "Photograph your signature", text: "Sign plain white paper with a dark pen and take a straight-on photo in good light." },
        { name: "Choose the photo", text: "Choose the photo or scan. The background is removed straight away." },
        { name: "Adjust", text: "Move the Threshold and Edge softness sliders, keep shadow correction on, and pick the ink colour." },
        { name: "Download", text: "Keep Crop to the signature on, set the margin and click Download transparent PNG." },
      ],
    },
    faqs: [
      {
        question: "How do I put the signature on a PDF?",
        answer:
          "Download the transparent PNG, then open [Upload Signature](/upload-signature), choose the PNG and place it on the page. If you'd rather sign with your mouse or finger, use [Draw Signature](/draw-signature).",
      },
      {
        question: "Why are there grey patches around my signature?",
        answer:
          "Shadows or paper texture are darker than the threshold. Keep 'Even out shadows and uneven light' on and raise the Threshold until they disappear. Better light when taking the photo helps most.",
      },
      {
        question: "Thin strokes are missing. What should I do?",
        answer: "Lower the Threshold so fainter ink counts, and increase Edge softness slightly. A darker pen, such as a black gel pen, gives the cleanest result.",
      },
      {
        question: "Is a signature image legally valid?",
        answer:
          "A pasted image of your handwritten signature is accepted for many everyday documents, but it isn't a cryptographic digital signature. For contracts that require one, use a certified e-signature service. This tool only prepares the image.",
      },
      {
        question: "Is my signature uploaded or stored?",
        answer: "No. The photo is read and processed on your device, and nothing is sent anywhere or saved after you close the page.",
      },
    ],
    relatedTools: ["upload-signature", "draw-signature", "add-signature-field", "png-to-pdf"],
  },
];
