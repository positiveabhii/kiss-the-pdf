import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Temporary per-group definitions while tools are built in parallel; merged into config/toolsets/design*.ts at the end. */
export const colorDefs: ToolDefinition[] = [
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
      "Convert any colour between HEX, RGB, HSL, HSV, OKLCH, CMYK and CSS names. Pick from the screen, adjust hue and opacity, copy each format. Free and private.",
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
      "Generate a colour palette from one colour: harmonies, tints, shades and a 50–950 scale. Export CSS variables, Tailwind config, JSON or a PNG. Free, no sign-up.",
    keywords: ["color palette generator", "colour palette generator", "tailwind color generator", "color scheme generator", "complementary colors", "tints and shades generator", "color shades generator", "analogous colors"],
    seoH1: "Color Palette Generator",
    seoH2s: ["How to Generate a Colour Palette", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Start from one brand colour and get a complete, usable palette. Pick a harmony (complementary, analogous, triadic, split complementary, tetradic, square or monochrome) to find colours that work alongside it on the colour wheel. Below that, a 50–950 scale gives you eleven steps from near-white to near-black in the style of Tailwind CSS. It is built in the OKLCH colour space, so the steps look evenly spaced to the eye and keep their hue instead of drifting grey or purple, and your exact colour is placed on the step it fits best. Plain tints and shades are there too for quick lighter and darker variants. Click any swatch to make it the new base and keep exploring. When you're happy, export the palette as CSS custom properties, a Tailwind v4 @theme block, a Tailwind v3 config, SCSS variables, JSON, or a PNG of labelled swatches for a style guide. Nothing leaves your browser.",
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
      { question: "What are complementary colours?", answer: "Complementary colours sit opposite each other on the colour wheel, 180° apart, such as blue and orange. They give the strongest contrast, so use one as the main colour and the other sparingly for accents." },
      { question: "How is the 50–950 scale calculated?", answer: "Each step has a target lightness in OKLCH (from about 97% at 50 to 26% at 950), with chroma that peaks in the middle and tapers at the ends, keeping your hue. Your own colour sits on the step whose lightness is closest, or on the step you choose, and the other steps are stretched so the ramp stays smooth." },
      { question: "How do I use the palette in Tailwind CSS?", answer: "For Tailwind v4, paste the @theme block into your main CSS file and use classes like bg-brand-500. For Tailwind v3, merge the colors object into theme.extend in tailwind.config.js." },
      { question: "What's the difference between a tint and a shade?", answer: "A tint is a colour mixed with white, so it gets lighter. A shade is mixed with black, so it gets darker. A tone is mixed with grey." },
      { question: "Are the generated colours accessible?", answer: "A palette doesn't guarantee accessibility by itself. Check text and background pairs in the [Color Contrast Checker](/color-contrast-checker); as a rule of thumb, text from 700 and up passes on 50 to 100 backgrounds." },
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
      "Check the contrast ratio of text and background colours against WCAG 2.2 AA and AAA for normal text, large text and UI, and get the nearest passing colour. Free.",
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
      "Generate random colours as HEX, RGB, HSL or OKLCH. Choose vibrant, pastel, muted, dark, warm or cool, copy one or all, and get them as CSS variables. Free.",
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
    relatedTools: ["color-palette-generator", "color-converter", "gradient-generator", "password-generator"],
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
      "Simulate protanopia, deuteranopia, tritanopia, the weaker anomalies and achromatopsia on any image or palette, side by side, and spot colours that clash. Free.",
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
      "Extract the dominant colours from any image with their share of the picture. Click to pick any pixel, copy HEX or RGB, export CSS variables or Tailwind. Free.",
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
];

export const colorVariants: ToolVariant[] = [
  {
    slug: "hex-to-rgb",
    baseToolId: "color-converter",
    label: "HEX to RGB",
    toolProps: { initial: "#5B3DF5", highlight: "rgb" },
    definition: {
      name: "HEX to RGB Converter",
      description: "Convert hex colour codes to RGB and RGBA, with every other format alongside.",
      seoTitle: "HEX to RGB Converter (Free, Instant)",
      seoDescription:
        "Convert HEX colour codes to RGB or RGBA instantly. Supports 3, 4, 6 and 8-digit hex with alpha, and also shows HSL, OKLCH and CMYK. Free, runs in your browser.",
      keywords: ["hex to rgb", "hex to rgb converter", "hex to rgba", "convert hex to rgb", "hex color to rgb", "hex code to rgb"],
      seoH1: "HEX to RGB Converter",
      introParagraph:
        "Paste a hex colour code and get its RGB value straight away, ready for CSS, a design tool or code that needs separate red, green and blue numbers. The converter understands every hex form: three digits like #f80, six digits like #ff8800, and the four and eight digit forms that carry transparency, which become rgba() with the alpha worked out for you. You can leave off the # too. The RGB result sits at the top of the list, with a plain comma-separated version for spreadsheets and code, and HSL, HSV, OKLCH, CMYK, the nearest CSS name and Android and SwiftUI values below it in case you need them. Use the picker or the screen eyedropper if you don't have a code yet. Conversion is exact and runs entirely in your browser.",
      howTo: {
        name: "How to Convert HEX to RGB",
        description: "Turn a hex code into RGB in two steps.",
        steps: [
          { name: "Paste the hex code", text: "Type or paste the code, such as #5B3DF5, into Enter any colour." },
          { name: "Copy the RGB value", text: "Press the copy icon next to RGB, or next to RGB values for plain numbers." },
        ],
      },
      faqs: [
        { question: "How do you convert HEX to RGB by hand?", answer: "Split the code into pairs (RR, GG, BB) and convert each pair from hexadecimal: the first digit × 16 plus the second. #5B3DF5 → 5B = 5×16+11 = 91, 3D = 61, F5 = 245, so rgb(91, 61, 245)." },
        { question: "What about 3-digit hex codes?", answer: "Each digit is doubled: #f80 is the same as #ff8800, which is rgb(255, 136, 0)." },
        { question: "How do I convert 8-digit hex with transparency?", answer: "The last pair is alpha from 00 to FF. Divide it by 255 for the rgba() alpha: #5B3DF580 → rgba(91, 61, 245, 0.5)." },
        { question: "Is HEX or RGB better in CSS?", answer: "They describe the same colours and perform the same. HEX is shorter; rgb() is easier to read and to change opacity with." },
      ],
    },
  },
  {
    slug: "rgb-to-hex",
    baseToolId: "color-converter",
    label: "RGB to HEX",
    toolProps: { initial: "rgb(91, 61, 245)", highlight: "hex" },
    definition: {
      name: "RGB to HEX Converter",
      description: "Convert RGB and RGBA colour values to hex codes, including 8-digit hex with alpha.",
      seoTitle: "RGB to HEX Converter (RGBA Supported)",
      seoDescription:
        "Convert RGB or RGBA values to a HEX colour code instantly, including 8-digit hex for transparency. Paste rgb() or plain numbers. Free and private, no sign-up.",
      keywords: ["rgb to hex", "rgb to hex converter", "rgba to hex", "convert rgb to hex", "rgb color to hex", "rgb to hex code"],
      seoH1: "RGB to HEX Converter",
      introParagraph:
        "Turn RGB values into a hex colour code for CSS, HTML, design tools or brand guidelines. Paste rgb(91, 61, 245), the newer space-separated rgb(91 61 245), percentages, or just three numbers like 91, 61, 245, and the hex code appears at the top of the results. If your colour has transparency, such as rgba(91, 61, 245, 0.5), you get the 8-digit hex form with the alpha channel included, which all modern browsers support. The other common formats are listed below it, including HSL, OKLCH and CMYK, along with the nearest CSS colour name and contrast against white and black. Sliders let you nudge the hue, lightness or opacity before you copy, and the tints and shades row offers lighter and darker neighbours if you need a hover or border colour. All conversion happens in your browser, so nothing is sent anywhere.",
      howTo: {
        name: "How to Convert RGB to HEX",
        description: "Turn RGB values into a hex code in two steps.",
        steps: [
          { name: "Enter the RGB value", text: "Paste rgb() or rgba(), or three numbers separated by commas, into Enter any colour." },
          { name: "Copy the HEX code", text: "Press the copy icon next to HEX." },
        ],
      },
      faqs: [
        { question: "How do you convert RGB to HEX by hand?", answer: "Convert each channel (0–255) to two hexadecimal digits and join them: 91 → 5B, 61 → 3D, 245 → F5, giving #5B3DF5. Values under 16 need a leading zero, so 5 becomes 05." },
        { question: "How do I convert RGBA to HEX?", answer: "Multiply the alpha by 255, round it and convert it to two hex digits, then add it to the end: rgba(91, 61, 245, 0.5) → #5B3DF580." },
        { question: "Why is my hex code lowercase or uppercase?", answer: "Case doesn't matter: #5b3df5 and #5B3DF5 are identical. Use whichever matches your code style." },
        { question: "What if a value is above 255?", answer: "RGB channels run from 0 to 255, so higher values are clamped to 255 and negative values to 0, just as browsers do." },
      ],
    },
  },
  {
    slug: "color-picker",
    baseToolId: "color-converter",
    label: "Color picker",
    toolProps: { initial: "#ff6347", highlight: "hex" },
    definition: {
      name: "Online Color Picker",
      description: "Pick any colour, including from your screen, and copy it as HEX, RGB, HSL or OKLCH.",
      seoTitle: "Color Picker Online: HEX, RGB & Eyedropper",
      seoDescription:
        "Pick a colour with a visual picker or grab any pixel on your screen, then copy it as HEX, RGB, HSL, OKLCH or CMYK. Adjust hue and opacity. Free, no sign-up.",
      keywords: ["color picker", "online color picker", "color picker from screen", "hex color picker", "html color picker", "colour picker", "eyedropper tool online"],
      seoH1: "Online Color Picker",
      introParagraph:
        "Choose a colour visually and get its code in every format you're likely to need. Click the picker swatch to open your system's colour chooser, or press Pick from screen to grab any pixel on your display, even outside the browser, using the eyedropper built into Chrome, Edge and Opera. Then fine-tune with sliders for hue, saturation, lightness and opacity, or click a lighter or darker step in the tints and shades row. The colour is shown large with its nearest CSS name and its contrast against white and black, so you can tell at a glance if it will work for text. Copy it as HEX, RGB, HSL, HSV, OKLCH or CMYK, or as an Android, Flutter or SwiftUI value. The picker works offline in your browser and remembers nothing.",
      howTo: {
        name: "How to Pick a Colour Online",
        description: "Pick a colour and copy its code in three steps.",
        steps: [
          { name: "Pick", text: "Click the Picker swatch, or press Pick from screen and click any pixel." },
          { name: "Fine-tune", text: "Adjust Hue, Saturation, Lightness and Opacity, or click a tint or shade." },
          { name: "Copy", text: "Copy the HEX, RGB, HSL or any other format." },
        ],
      },
      faqs: [
        { question: "How do I pick a colour from an image or website?", answer: "Press Pick from screen, then click the pixel you want anywhere on screen. For a whole image palette, use the [Color Extractor](/color-extractor)." },
        { question: "Why don't I see Pick from screen?", answer: "It needs the EyeDropper API, which Chrome, Edge and Opera support on desktop. Firefox and Safari don't yet, but the regular picker works everywhere." },
        { question: "Which colour format should I use in CSS?", answer: "HEX and rgb() are universal. oklch() is supported in all modern browsers and is easier to adjust consistently, which makes it good for design systems." },
        { question: "Is anything saved or uploaded?", answer: "No. The picker runs in your browser and keeps nothing after you close the page." },
      ],
    },
  },
  {
    slug: "image-palette-generator",
    baseToolId: "color-extractor",
    label: "Image palette",
    toolProps: { count: 8 },
    definition: {
      name: "Image Palette Generator",
      description: "Turn any photo into a colour palette and export it as CSS, Tailwind or JSON.",
      seoTitle: "Image Palette Generator: Photo to Palette",
      seoDescription:
        "Create a colour palette from any photo or artwork. Choose 2 to 16 colours, sort by use, lightness or hue, and export CSS variables, Tailwind or JSON. Free.",
      keywords: ["image palette generator", "palette from image", "photo to color palette", "color palette from picture", "generate palette from image", "image to palette"],
      seoH1: "Image Palette Generator",
      introParagraph:
        "Photographs and artwork are one of the best sources of colour schemes that feel natural together. Drop an image and this generator builds a palette of its key colours, eight by default, using k-means clustering in the OKLab colour space so the swatches reflect the tones you actually notice. Each colour shows how much of the image it covers, and you can sort the palette by usage, by lightness for a tidy light-to-dark ramp, or by hue for a rainbow order. Copy individual swatches as HEX or RGB, or export the whole palette as CSS custom properties, a Tailwind v4 theme block, JSON or a plain list for Figma or Sketch. Want one particular colour? Click it on the image. It's a quick way to build a mood board, match a website to a hero photo, or theme slides around a brand image, and it all happens in your browser.",
      howTo: {
        name: "How to Make a Palette from an Image",
        description: "Generate a palette from a photo in three steps.",
        steps: [
          { name: "Drop a photo", text: "Drop an image or choose one from your device." },
          { name: "Adjust the palette", text: "Change Number of colours and Sort by until the palette feels right." },
          { name: "Export", text: "Copy swatches, or export CSS, Tailwind v4, JSON or a HEX list." },
        ],
      },
      faqs: [
        { question: "How many colours should a palette have?", answer: "Five to eight works for most brands and websites: one or two main colours, a neutral or two, and accents. Start with eight and drop the ones you don't need." },
        { question: "Why aren't the most vivid colours always included?", answer: "Small, bright details cover little of the image, so clustering can merge them into a nearby tone. Raise the number of colours, or click the detail to pick it exactly." },
        { question: "Can I make a full colour scale from one swatch?", answer: "Yes. Copy it into the [Color Palette Generator](/color-palette-generator) to get a 50–950 scale and harmonies." },
        { question: "Is my photo uploaded?", answer: "No. It's analysed in your browser and never leaves your device." },
      ],
    },
  },
];
