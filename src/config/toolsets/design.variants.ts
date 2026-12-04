import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const designVariants: ToolVariant[] = [
  /* Colour */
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
        "Choose a colour visually and get its code in every format you're likely to need. Click the picker swatch to open your system's colour chooser, or press Pick from screen to grab any pixel on your display, even outside the browser, using the eyedropper built into Chrome, Edge and Opera. Then fine-tune with sliders for hue, saturation, lightness and opacity, or click a lighter or darker step in the tints and shades row. The colour is shown large with its nearest CSS name and its contrast against white and black, so you can tell at a glance if it will work for text. Copy it as HEX, RGB, HSL, HSV, OKLCH or CMYK, or as an Android, Flutter or SwiftUI value. The picker runs in your browser and remembers nothing.",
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
  /* CSS effects */
  {
    slug: "fluid-typography-calculator",
    baseToolId: "css-clamp-generator",
    label: "Fluid type scale",
    toolProps: { mode: "scale" },
    definition: {
      name: "Fluid Typography Calculator",
      description: "A fluid type scale with clamp() for every step, from a base size and ratio at each viewport.",
      seoTitle: "Fluid Typography Calculator (CSS clamp)",
      seoDescription:
        "Build a fluid type scale where every heading grows smoothly with the screen. Set a base size and ratio at each viewport and copy clamp() CSS variables. Free.",
      keywords: ["fluid typography calculator", "fluid type scale", "responsive font size calculator", "fluid typography css", "clamp font size calculator", "utopia type scale", "responsive typography generator"],
      seoH1: "Fluid Typography Calculator",
      introParagraph:
        "Fixed font sizes force a choice between headings that are too large on phones and too small on wide monitors. Fluid typography solves this by letting each size grow continuously between two viewport widths. This calculator builds a complete fluid type scale. Set the base body size and the scale ratio you want on small screens, for example 16 px with a minor third (1.2), and on large screens, for example 20 px with a perfect fourth (1.333). Each step of the scale, from small print to the largest display heading, gets its own clamp() value, so headings grow faster than body text and the hierarchy gets stronger on big screens. Choose how many steps above and below the base you need, the viewport range and rem or px output. Drag the preview to any width to see every step at its real size, then copy CSS custom properties, a Tailwind v4 theme block or JSON. It all runs in your browser.",
      howTo: {
        name: "How to Build a Fluid Type Scale",
        description: "Generate clamp() font sizes for a whole scale.",
        steps: [
          { name: "Set the viewport range", text: "Enter the Min viewport and Max viewport widths." },
          { name: "Choose base sizes and ratios", text: "Enter the base size and ratio at each end, and the number of steps above and below the base." },
          { name: "Preview", text: "Drag the preview slider to check every step at different screen widths." },
          { name: "Copy the scale", text: "Copy the CSS variables, the Tailwind v4 theme or the JSON." },
        ],
      },
      faqs: [
        { question: "What is fluid typography?", answer: "Font sizes that scale smoothly with the viewport width, using CSS clamp() with a vw component, instead of jumping between fixed sizes at media-query breakpoints." },
        { question: "Why use a different ratio on large screens?", answer: "Small screens need a gentle ratio so headings fit. Wide screens have room for more contrast, so a larger ratio gives stronger hierarchy where it helps." },
        { question: "How is each step calculated?", answer: "Step n is base × ratio^n at each end. The two sizes are then joined with clamp(min, intercept + slope × 100vw, max), where slope = (max − min) ÷ (max viewport − min viewport)." },
        { question: "Is fluid type accessible?", answer: "Yes, if the values use rem so they respect browser zoom and font settings. This calculator outputs rem by default. Keep body text at 16 px or more." },
      ],
    },
  },
  /* Typography and layout */
  {
    slug: "px-to-em-converter",
    baseToolId: "px-to-rem-converter",
    label: "PX to EM",
    toolProps: { mode: "px-em" },
    definition: {
      name: "PX to EM Converter",
      description: "Convert px to em for any parent font size, with a table and a CSS converter.",
      seoTitle: "PX to EM Converter (Any Base Size)",
      seoDescription:
        "Convert pixels to em units relative to any parent font size. Two-way converter, reference table and a tool that rewrites every px value in your CSS. Free.",
      keywords: ["px to em", "px to em converter", "convert px to em", "em calculator", "pixels to em", "em to px", "em vs rem"],
      seoH1: "PX to EM Converter",
      introParagraph:
        "Em units scale with the font size of the element they're used in, which makes them ideal for padding, icon sizes and spacing that should grow with a component's text. The catch is the maths: 1em is whatever the parent font size is, not always 16px. Set the base to that parent size (for example 14px inside a small button or 20px inside a lead paragraph) and type a value into either box to convert between pixels and em instantly. The reference table lists common pixel sizes and their em values at your base, and you can download it as CSV. Paste a block of CSS to convert every px value to em at once, keeping 1px borders, comments, strings and url() paths untouched, and leaving media query conditions alone if you prefer. Choose between 2 and 5 decimal places. If you need sizes relative to the page root instead, switch the unit to rem. Everything is calculated in your browser.",
      howTo: {
        name: "How to Convert PX to EM",
        description: "Set the parent font size and convert.",
        steps: [
          { name: "Set the base font size", text: "Enter the font size of the parent element in Base font size." },
          { name: "Convert a value", text: "Type into Pixels or em; the other box updates. Copy the em value." },
          { name: "Convert CSS", text: "Paste CSS under Convert a stylesheet and copy or download the result." },
        ],
      },
      faqs: [
        { question: "How do I convert px to em?", answer: "Divide the pixel value by the parent element's font size: em = px ÷ parent font size. With a 16px parent, 24px is 1.5em; with a 20px parent, 24px is 1.2em." },
        { question: "What's the difference between em and rem?", answer: "Em is relative to the current element's font size, so nested ems multiply. Rem is always relative to the root font size. Use the [PX to REM Converter](/px-to-rem-converter) for root-relative values." },
        { question: "When should I use em instead of rem?", answer: "Use em for spacing that should scale with the component's own text, such as button padding or icon size. Use rem for font sizes and layout spacing that should stay consistent across the page." },
        { question: "Why do my em values compound?", answer: "Because a font size in em sets the base for its children. A 1.2em list inside a 1.2em list renders at 1.44 times the outer size. Use rem for font sizes to avoid this." },
      ],
    },
  },
  {
    slug: "rem-to-px-converter",
    baseToolId: "px-to-rem-converter",
    label: "REM to PX",
    toolProps: { mode: "rem-px" },
    definition: {
      name: "REM to PX Converter",
      description: "Convert rem to pixels for any root font size, including whole stylesheets.",
      seoTitle: "REM to PX Converter (Any Root Size)",
      seoDescription:
        "Convert rem to px for any root font size. Two-way converter, a table of common values and a tool that turns every rem value in a stylesheet into pixels. Free.",
      keywords: ["rem to px", "rem to px converter", "convert rem to px", "rem to pixels", "1rem in px", "rem calculator", "rem to px css"],
      seoH1: "REM to PX Converter",
      introParagraph:
        "Sometimes you need to know what a rem value really measures: to match a design file, to check a component against a pixel spec, or to hand values to a tool that only understands pixels. Enter a rem value and the pixel equivalent appears instantly, based on the root font size you set (16px by default, or 10px if your project uses the 62.5% trick). It works both ways, so you can also type pixels. The reference table shows common sizes at your root size and can be downloaded as CSV. To convert a whole stylesheet, paste it and every rem value is rewritten in pixels, with comments, strings and url() paths left as they are and media query conditions untouched if you choose. Select 2 to 5 decimal places to control rounding. Switch to em when you're working with sizes relative to a parent element rather than the root. Everything is calculated in your browser.",
      howTo: {
        name: "How to Convert REM to PX",
        description: "Set the root size and convert values or CSS.",
        steps: [
          { name: "Set the root size", text: "Enter the root font size in Base font size (16px by default)." },
          { name: "Convert a value", text: "Type a value into rem; the Pixels box updates." },
          { name: "Convert CSS", text: "Paste CSS under Convert a stylesheet with rem → px selected, then copy or download it." },
        ],
      },
      faqs: [
        { question: "How do I convert rem to px?", answer: "Multiply the rem value by the root font size: px = rem × base. At the default 16px, 1.5rem = 24px and 0.875rem = 14px." },
        { question: "Is 1rem always 16px?", answer: "Only by default. 1rem equals the html element's font size, which users can change in browser settings and sites can change with CSS. That's why rem is the accessible choice for font sizes." },
        { question: "What is 2rem in pixels?", answer: "32px at the default 16px root size, or 20px if the root is set to 10px." },
        { question: "Why convert rem back to pixels?", answer: "Mostly for comparing with design specs and screenshots, or when a tool such as an email builder or canvas library only accepts pixels. Keep rem in your CSS where you can." },
      ],
    },
  },
  /* SVG and generated images */
  {
    slug: "svg-inspector",
    baseToolId: "svg-viewer",
    label: "Inspector",
    toolProps: { view: "report" },
    definition: {
      name: "SVG Inspector",
      description: "Inspect an SVG's structure, colours, fonts and security risks.",
      seoTitle: "SVG Inspector: Analyze SVG Code & Safety",
      seoDescription:
        "Analyze any SVG: viewBox, dimensions, element counts, colours, fonts and embedded images, with a check for scripts, event handlers and tracking links. Free.",
      keywords: ["svg inspector", "analyze svg", "svg analyzer", "svg security check", "svg xss check", "check svg for scripts", "svg colors extractor"],
      seoH1: "SVG Inspector",
      introParagraph:
        "Before you inline an SVG into a website, accept it as a user upload or hand it to a developer, it helps to know what is actually inside. The inspector reads the file's code and reports it in plain terms: file size, rendered size and aspect ratio, the viewBox and width/height attributes, the number of elements of each type, how many carry ids, every fill, stroke and gradient colour with how often it is used, the fonts any text depends on, and embedded bitmap images that won't scale like vectors. Its safety check looks for the patterns behind SVG-based attacks and tracking: script elements, inline event handlers such as onload, javascript: links, embedded HTML through foreignObject or iframes, external images, stylesheets and @import rules, XML entity declarations and animations that rewrite links. Each finding says why it matters. The file is analysed as text and previewed as an image, so nothing in it can run, and it never leaves your browser.",
      howTo: {
        name: "How to Inspect an SVG",
        description: "Get a full report on an SVG file in three steps.",
        steps: [
          { name: "Open the SVG", text: "Drop an .svg file or paste its code and press Use code." },
          { name: "Read the report", text: "Review the size, viewBox, element counts, colours and fonts in the Inspector report tab." },
          { name: "Act on the safety check", text: "If risks are listed, clean the file with the SVG Optimizer before you use it." },
        ],
      },
      faqs: [
        { question: "Can an SVG file contain a virus?", answer: "SVG is a text format that can include JavaScript. It can't infect your computer by itself, but scripts can run when the SVG is opened in a browser tab or inlined into a page, which enables cross-site scripting (XSS). The inspector flags any scripts and handlers." },
        { question: "Is an SVG safe inside an <img> tag?", answer: "Yes, mostly. Browsers don't run scripts or load external resources for SVG shown through <img> or CSS backgrounds. The risk is inlining the markup or serving it as a page." },
        { question: "How do I remove scripts from an SVG?", answer: "Run it through the [SVG Optimizer](/svg-optimizer) with Remove scripts and event handlers ticked, then inspect the result again." },
        { question: "How do I find all the colours used in an SVG?", answer: "The Colours section lists every fill, stroke, stop and flood colour found in attributes and styles, normalised to hex, with a copy button for each and for the full list." },
      ],
    },
  },
  {
    slug: "svg-to-jpg",
    baseToolId: "svg-to-png",
    label: "JPG",
    toolProps: { format: "jpg" },
    definition: {
      name: "SVG to JPG",
      description: "Convert SVG to JPG at any size with a background colour of your choice.",
      seoTitle: "SVG to JPG Converter: Any Size, Free",
      seoDescription:
        "Convert SVG to JPG at 1×, 2× or 4× scale or an exact pixel size, with the background colour you choose and adjustable quality. Batch to ZIP. Free, no upload.",
      keywords: ["svg to jpg", "convert svg to jpg", "svg to jpeg", "svg to jpg converter", "svg to jpg high quality", "svg to jpg online free"],
      seoH1: "SVG to JPG Converter",
      introParagraph:
        "JPG is the most widely accepted image format, which makes it the safe choice when a form, a marketplace, an email client or an older app refuses SVG. This converter draws your SVG with the browser's rendering engine and saves it as a JPG at whatever size you need: scale it by 1× to 8×, set an exact width or height with the aspect ratio kept, or fit it into a fixed box such as 1200 × 1200 with even margins. Because JPG has no transparency, you choose the background colour that fills empty areas, white by default, and set the quality to balance sharpness against file size. Drop several SVGs to convert them all with the same settings and download a single ZIP. The preview shows the exact pixel dimensions and file size before you save. Your files are converted on your own device and are never uploaded.",
      howTo: {
        name: "How to Convert SVG to JPG",
        description: "Make a JPG from an SVG in three steps.",
        steps: [
          { name: "Add your SVG", text: "Drop one or more .svg files, or paste SVG code." },
          { name: "Set size and background", text: "Choose a scale or exact size, a background colour and the JPG quality." },
          { name: "Download", text: "Download the JPG, or all files as a ZIP." },
        ],
      },
      faqs: [
        { question: "Why does my JPG have a white background?", answer: "JPG can't store transparency, so transparent areas of the SVG are filled with the background colour. Choose any colour, or use PNG to keep transparency." },
        { question: "What JPG quality should I use?", answer: "A setting around 85–92% usually looks very close to the original for most graphics at a much smaller size. Flat logos with sharp edges can show artefacts in JPG; PNG is better for those." },
        { question: "Can I convert many SVGs at once?", answer: "Yes. Drop several files; each is converted with the same settings and Download all (ZIP) saves them together." },
        { question: "Is SVG to JPG lossless?", answer: "No. JPG compression is lossy. For output without compression artefacts use [SVG to PNG](/svg-to-png)." },
      ],
    },
  },
  {
    slug: "svg-to-webp",
    baseToolId: "svg-to-png",
    label: "WebP",
    toolProps: { format: "webp" },
    definition: {
      name: "SVG to WebP",
      description: "Convert SVG to WebP at any size, transparent or with a background.",
      seoTitle: "SVG to WebP Converter: Transparent, Any Size",
      seoDescription:
        "Convert SVG to WebP for smaller web images. Choose scale or exact size, keep transparency or add a background, and set quality. Batch to ZIP. Free and private.",
      keywords: ["svg to webp", "convert svg to webp", "svg to webp converter", "svg to webp online", "svg to webp transparent", "svg to webp high quality"],
      seoH1: "SVG to WebP Converter",
      introParagraph:
        "WebP gives you smaller files than PNG and JPG while keeping transparency, which makes it a good fit for website images where an SVG isn't practical, for example in some CMSs, ad platforms or email builders. This converter renders the SVG in your browser and saves it as WebP at the scale or exact pixel size you choose, with a quality slider and either a transparent background or a solid colour. Use 2× or 3× for sharp images on high-density screens, or fit the graphic into a fixed box for thumbnails and product tiles. Several SVGs can be converted together and downloaded as one ZIP with matching file names. The preview reports the final dimensions and file size, so you can compare quality settings before you save. If your browser can't encode WebP, the page warns you that it would save PNG data instead. Conversion is fully local and nothing is uploaded.",
      howTo: {
        name: "How to Convert SVG to WebP",
        description: "Make a WebP image from an SVG in three steps.",
        steps: [
          { name: "Add your SVG", text: "Drop one or more .svg files, or paste SVG code." },
          { name: "Set size and quality", text: "Choose a scale or exact size, transparency or a background colour, and the quality." },
          { name: "Download", text: "Download the WebP, or all files as a ZIP." },
        ],
      },
      faqs: [
        { question: "Does WebP support transparency?", answer: "Yes. WebP keeps an alpha channel, so transparent areas of the SVG stay transparent, just like PNG but usually smaller." },
        { question: "Which browsers can create WebP?", answer: "Chrome, Edge, Firefox and Safari 17 or newer can encode WebP. Older Safari versions can display WebP but not create it; the tool warns you if your browser can't, because it would save PNG data instead." },
        { question: "Is WebP better than SVG for the web?", answer: "Not for simple logos and icons, where SVG is usually smaller and always sharp. WebP is better for complex illustrations with many paths, filters or gradients that are heavy as SVG." },
        { question: "How much smaller is WebP than PNG?", answer: "It is often noticeably smaller at the same visual quality, but the saving depends on the image and the quality setting. The preview shows the exact file size, so you can compare." },
      ],
    },
  },
  {
    slug: "css-noise-generator",
    baseToolId: "noise-texture-generator",
    label: "CSS noise",
    toolProps: { engine: "svg" },
    definition: {
      name: "CSS Noise Generator",
      description: "Grainy noise backgrounds in pure CSS with an inline SVG filter.",
      seoTitle: "CSS Noise Generator: Grainy Backgrounds",
      seoDescription:
        "Generate CSS for grainy noise backgrounds using an inline SVG feTurbulence filter. No image files to host. Tune grain, detail and opacity, then copy. Free.",
      keywords: ["css noise generator", "css grain effect", "css noise background", "grainy gradient css", "svg feturbulence noise", "noise texture css"],
      seoH1: "CSS Noise Generator",
      introParagraph:
        "Grainy gradients and noisy textures are everywhere in current web design, and you don't need an image file to make them. This generator writes CSS that embeds an SVG feTurbulence filter as a data URI, usually only a few hundred bytes, so the grain is drawn by the browser itself and scales cleanly to any screen. Adjust the base frequency for coarse or fine grain, the number of octaves for more detail, the fractal or turbulence algorithm, opacity, tile size and seed, and choose monochrome or coloured noise. Add a background colour to get a finished surface, or leave it off and layer the noise over your own gradient by adding it as the first background-image. The live preview repeats the tile exactly as your CSS will. If you prefer a fixed bitmap, switch to film grain and download a PNG tile instead. All of it runs in your browser with nothing uploaded.",
      howTo: {
        name: "How to Add Noise with CSS",
        description: "Generate grainy CSS backgrounds in three steps.",
        steps: [
          { name: "Tune the noise", text: "Adjust Frequency, Octaves, Algorithm and Opacity until the grain looks right." },
          { name: "Choose the background", text: "Keep a background colour, or untick it to layer the noise over your own gradient." },
          { name: "Copy the CSS", text: "Copy the CSS tab into your stylesheet, or download the SVG tile." },
        ],
      },
      faqs: [
        { question: "How do I make a grainy gradient in CSS?", answer: "Stack the noise on top of a gradient: background: url(\"data:image/svg+xml,…\"), linear-gradient(135deg, #5b3df5, #ff9ccf); Keep the noise opacity low, around 10–30%." },
        { question: "Does feTurbulence slow pages down?", answer: "Small repeating tiles are cheap. Very large tiles or animating the filter can cost performance on low-end devices, so keep the tile around 100–300 px." },
        { question: "Why use a data URI instead of a file?", answer: "It saves a network request and keeps the texture in your CSS. The SVG is tiny, so inlining it costs almost nothing." },
        { question: "Can I make coloured noise?", answer: "Yes. Untick Monochrome to keep the colour channels of the turbulence, which gives a rainbow-speckled grain." },
      ],
    },
  },
  {
    slug: "css-pattern-generator",
    baseToolId: "pattern-generator",
    label: "CSS pattern",
    toolProps: { output: "css" },
    definition: {
      name: "CSS Pattern Generator",
      description: "Copy-ready CSS background patterns: dots, grids, stripes, waves and more.",
      seoTitle: "CSS Background Pattern Generator",
      seoDescription:
        "Generate CSS background patterns with no image files: dots, grids, stripes, checks, waves, zigzags, hexagons. Pick colours, scale and angle, then copy. Free.",
      keywords: ["css pattern generator", "css background pattern", "css dot pattern", "css grid background", "css stripes background", "css background patterns"],
      seoH1: "CSS Background Pattern Generator",
      introParagraph:
        "Give a section, card or full page a patterned background using nothing but CSS. Choose one of twelve seamless patterns, from polka dots, a graph-paper grid and pinstripes to waves, zigzags, triangles, crosses, hexagons, diamonds and rings, then set the scale, line width, angle, opacity and colours. The generator writes a background-color and a background-image that embeds the pattern as a compact, URL-encoded SVG, with background-size set to one tile so the browser repeats it. There's no image file to host, the CSS works in every modern browser, and because it's vector, it stays crisp on high-density screens. Rotated patterns are handled with a full-size SVG pattern so they still tile without seams. Make the background transparent to layer the pattern over a gradient or photo. The SVG and a PNG export are there too if you need them. Generated in your browser.",
      howTo: {
        name: "How to Create a CSS Background Pattern",
        description: "Make a pure CSS pattern in three steps.",
        steps: [
          { name: "Pick a pattern", text: "Click a pattern thumbnail such as Dots, Grid or Hexagons." },
          { name: "Adjust it", text: "Set scale, line width, rotation, opacity and the colours." },
          { name: "Copy the CSS", text: "Copy the CSS tab and paste it into the element's styles." },
        ],
      },
      faqs: [
        { question: "How do I make a dotted background in CSS?", answer: "Choose Dots, set the scale for spacing and the dot radius, then copy the CSS. It repeats a tiny SVG tile with one dot." },
        { question: "Can I combine the pattern with a gradient?", answer: "Yes. Tick Transparent background, then list the pattern before your gradient: background-image: url(\"data:…\"), linear-gradient(…)." },
        { question: "Is a CSS pattern better than an image?", answer: "For simple geometry, yes: the data URI is usually under 1 KB, needs no extra request and stays sharp at any zoom level." },
        { question: "Do these patterns work in all browsers?", answer: "SVG data URIs in background-image work in all modern browsers, including Safari on iOS." },
      ],
    },
  },
  /* Icons and images */
  {
    slug: "text-favicon-generator",
    baseToolId: "favicon-generator",
    label: "From text",
    toolProps: { source: "text", text: "K" },
    definition: {
      name: "Text Favicon Generator",
      description: "Make a favicon from letters or initials with your font, colours and shape.",
      seoTitle: "Text Favicon Generator: Letters to Favicon",
      seoDescription:
        "Create a favicon from letters or initials: choose the font style, colours, shape and padding, then download favicon.ico, PNGs and a web manifest. Free, private.",
      seoH1: "Text Favicon Generator",
      keywords: [
        "text favicon generator",
        "letter favicon",
        "favicon from text",
        "initials favicon",
        "favicon maker from letters",
        "monogram favicon generator",
      ],
      introParagraph:
        "No logo yet? A letter or two on a coloured shape makes a crisp, recognisable favicon that reads well even at 16 pixels. Type your initials, a monogram or a short abbreviation, pick a font (a system style such as sans, serif, mono, rounded, condensed or slab, or one of 16 open-licence fonts served from this site) and a weight, then set the text and background colours. Choose a square, rounded square or circle, adjust the corner radius and padding, and the letters are sized automatically to fill the shape evenly, using the real measured glyph bounds rather than a rough guess. The preview shows every size side by side and a browser tab mock-up, so you can check that the letters stay legible. The download is a complete favicon kit: a multi-size favicon.ico, 16 and 32 px PNGs, an Apple touch icon, Android 192 and 512 px icons, an optional maskable icon, a site.webmanifest and the HTML tags for your page's head. Switch to Image or SVG at any time to use a logo instead. Everything is generated in your browser.",
      howTo: {
        name: "How to Make a Favicon from Text",
        description: "Turn letters into a full favicon set in four steps.",
        steps: [
          { name: "Type the letters", text: "Enter one to three letters in the Text box." },
          { name: "Choose font and colours", text: "Pick the Font and Weight, then the text and background colours." },
          { name: "Pick a shape", text: "Choose Square, Rounded or Circle and set the corner radius and padding." },
          { name: "Download", text: "Fill in the manifest fields and click Download ZIP, then paste the HTML tags into your site." },
        ],
      },
      faqs: [
        {
          question: "How many letters should a favicon have?",
          answer: "One or two read best. At 16×16 px each letter only gets a few pixels, so three letters only work with a condensed font and little padding.",
        },
        {
          question: "Which fonts can I use?",
          answer:
            "Six system styles (sans, serif, mono, rounded, condensed and slab) that use fonts already on your device, or one of 16 open-licence fonts such as Inter or Fraunces, loaded from this site rather than a font service. The letters are drawn into the PNG and ICO files, so visitors see exactly what you designed even without those fonts.",
        },
        {
          question: "Which colours make a favicon stand out?",
          answer:
            "Strong contrast between letter and background, and a background that differs from browser tab colours (white and dark grey). Check it on both a light and a dark tab bar.",
        },
        {
          question: "Can I use an emoji instead?",
          answer: "Yes. Pick one of the emoji buttons or paste any emoji into the Text box. See the [Emoji Favicon Generator](/emoji-favicon-generator) for more on emoji icons.",
        },
      ],
    },
  },
  {
    slug: "emoji-favicon-generator",
    baseToolId: "favicon-generator",
    label: "From emoji",
    toolProps: { source: "text", text: "🚀" },
    definition: {
      name: "Emoji Favicon Generator",
      description: "Turn any emoji into a favicon.ico, PNG icons and a web manifest.",
      seoTitle: "Emoji Favicon Generator: Emoji to ICO & PNG",
      seoDescription:
        "Turn any emoji into a favicon: add a background shape and padding, then download favicon.ico, PNG sizes, Apple and Android icons and a manifest. Free, private.",
      seoH1: "Emoji Favicon Generator",
      keywords: [
        "emoji favicon generator",
        "emoji favicon",
        "emoji to favicon",
        "emoji to ico",
        "emoji as favicon",
        "favicon emoji png",
      ],
      introParagraph:
        "An emoji is the quickest way to give a side project, prototype or internal tool a friendly, instantly recognisable tab icon. Pick an emoji from the quick buttons or paste any emoji into the Text box, then decide whether it should float on a transparent background or sit on a coloured square, rounded square or circle. Padding keeps the emoji from touching the edges, and the preview shows it at 16, 32 and 48 px and in a browser tab so you can judge legibility. The emoji is drawn with your operating system's emoji font (Apple, Microsoft, Google or Noto, depending on your device) and baked into the images, so every visitor sees the same picture regardless of their own system. You get a full kit: a multi-size favicon.ico, PNG favicons, an Apple touch icon on a solid background, Android and maskable icons, a site.webmanifest and the HTML tags to paste into your page. It's all generated in your browser, with nothing uploaded.",
      howTo: {
        name: "How to Use an Emoji as a Favicon",
        description: "Make an emoji favicon set in four steps.",
        steps: [
          { name: "Pick an emoji", text: "Click an emoji button or paste any emoji into the Text box." },
          { name: "Add a background", text: "Untick Transparent background to put it on a colour, then choose the shape and padding." },
          { name: "Fill in the manifest", text: "Enter your site name and theme colour." },
          { name: "Download", text: "Click Download ZIP and paste the HTML tags into your page's head." },
        ],
      },
      faqs: [
        {
          question: "Can't I just use an emoji in an SVG favicon?",
          answer:
            "You can, but an SVG with a text emoji renders with each visitor's own emoji font, and Safari doesn't support SVG favicons in every context. PNG and ICO files show the same picture everywhere.",
        },
        {
          question: "Which emoji style will visitors see?",
          answer: "The style of the device you create it on, because the emoji is drawn into the images. Create it on a Mac for Apple-style emoji or on Windows for Microsoft's style.",
        },
        {
          question: "Is it allowed to use emoji as a favicon?",
          answer:
            "Emoji designs belong to the companies that made the fonts. Using one as a favicon for a personal or internal site is common, but for a commercial brand, check the font vendor's licence or use an open set such as Noto Emoji or Twemoji.",
        },
        {
          question: "Can I combine letters and an emoji?",
          answer: "Yes. Type them together in the Text box. Keep it short, because favicons are tiny. For letters only, see the [Text Favicon Generator](/text-favicon-generator).",
        },
      ],
    },
  },
];
