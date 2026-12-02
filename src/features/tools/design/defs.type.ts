import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Typography and layout calculators. Merged into config/toolsets/design*.ts. */
export const typeDefs: ToolDefinition[] = [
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
      "Build a modular type scale from a base size and ratio, preview every step live, and copy CSS variables, Tailwind fontSize or JSON in rem or px. Free, private.",
    keywords: ["type scale generator", "modular scale", "typography scale", "font size scale", "type scale calculator", "tailwind font size scale", "major third type scale", "golden ratio typography"],
    seoH1: "Type Scale Generator",
    seoH2s: ["How to Create a Type Scale", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A type scale is a set of font sizes that grow by the same ratio, so headings, body text and captions feel related instead of picked at random. Enter your body size, choose a ratio from the musical presets (minor second through octave, including the golden ratio) or type your own, and decide how many steps you need above and below the base. Every size is shown as a live specimen in the font of your choice with its pixel and rem value and a suggested line height, which tightens as text gets larger. When it looks right, copy the scale as CSS custom properties, a Tailwind v4 @theme block, a Tailwind v3 fontSize config with line heights, or JSON for design tokens. You can switch between rem and px output and set the root size if your project doesn't use 16px. Step names follow the familiar sm, base, lg, xl, 2xl pattern so they drop straight into existing code. Everything is calculated in your browser.",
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
    ],
    relatedTools: ["spacing-scale-generator", "font-pairing", "px-to-rem-converter", "css-clamp-generator", "color-palette-generator"],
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
      "Generate spacing tokens on a 4 or 8-point grid, as t-shirt sizes or by ratio. Preview every step and copy CSS variables, Tailwind spacing or JSON. Free.",
    keywords: ["spacing scale generator", "spacing tokens", "8 point grid spacing", "design tokens spacing", "tailwind spacing scale", "css spacing variables", "spacing system design"],
    seoH1: "Spacing Scale Generator",
    seoH2s: ["How to Build a Spacing Scale", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Consistent spacing is what makes a layout feel calm. Instead of choosing padding and margins one component at a time, define a small set of spacing tokens and use only those. This generator builds that set three ways. Linear gives you multiples of a base unit, the classic 8-point grid where 1 is 8px, 2 is 16px and so on. T-shirt sizes give a curated range from 3xs to 7xl built from the base unit, with small steps at the low end where fine adjustments matter and big jumps at the top for section spacing. Ratio grows each step by a factor such as 1.5 for a geometric scale. Each token is drawn as a bar so you can see the rhythm, and any value that falls off the 4px grid is flagged. Copy the result as CSS custom properties with your own prefix, as a Tailwind spacing config, or as JSON for a design token pipeline, in rem or px. Nothing leaves your browser.",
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
    ],
    relatedTools: ["type-scale-generator", "grid-calculator", "px-to-rem-converter", "box-shadow-generator"],
  },
  {
    id: "font-pairing",
    name: "Font Pairing Tool",
    description: "Preview heading and body font pairs with installed fonts or your own font files.",
    category: "Design",
    href: "/font-pairing",
    icon: "Type",
    status: "implemented",
    seoTitle: "Font Pairing Tool: Preview Font Combinations",
    seoDescription:
      "Try heading and body font combinations on a realistic article using installed fonts or your own files. Curated pairs, light and dark, CSS output. Free.",
    keywords: ["font pairing", "font pairing tool", "font combinations", "heading and body font pairs", "font pair generator", "best font combinations", "test fonts together"],
    seoH1: "Font Pairing Tool",
    seoH2s: ["How to Pair Fonts", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Choosing two fonts that work together is easier when you see them on real content rather than a single line of sample text. This tool sets a short article with a headline, subheading, paragraphs, emphasis, numbers and a list, so you can judge a heading font and a body font side by side in light or dark mode. Start from curated pairs such as Editorial (a high-contrast Didone with a humanist sans) or Technical (an industrial display face with a classical sans), or pick each font yourself. Everything uses fonts already on your device: the built-in list is a set of carefully ordered system font stacks that look right on Windows, macOS, Linux and Android. In Chrome and Edge you can also add every font installed on your computer, and anywhere you can upload TTF, OTF, WOFF or WOFF2 files to test fonts you've bought or downloaded. Nothing is fetched from a font service. Adjust heading weight, body size and heading scale, then copy CSS variables or a Tailwind fontFamily config.",
    howTo: {
      name: "How to Find a Font Pairing",
      description: "Pick, preview and copy a heading and body font combination.",
      steps: [
        { name: "Pick a pair", text: "Click a curated pair, or choose a Heading font and a Body font from the lists. Use Random pair for ideas." },
        { name: "Add your fonts", text: "Click Use installed fonts (Chrome and Edge) or Upload your own fonts to include fonts on your computer." },
        { name: "Tune the preview", text: "Adjust heading weight, body size and heading scale, change the headline and switch between light and dark." },
        { name: "Copy the CSS", text: "Copy the CSS variables or the Tailwind config for the pair you like." },
      ],
    },
    faqs: [
      { question: "What makes two fonts pair well?", answer: "Good pairs contrast in one clear way, such as serif with sans-serif or a display face with a quiet text face, while sharing proportions like x-height and width. Two fonts that are almost the same usually look like a mistake." },
      { question: "Why don't I see Google Fonts here?", answer: "This tool never loads fonts from the internet, so it works offline and nothing about your visit is sent to a font service. Download a font file you want to test and upload it, or use fonts already installed on your computer." },
      { question: "Why is the installed fonts button not working in my browser?", answer: "Listing installed fonts uses the Local Font Access API, which only Chrome and Edge on desktop support, and only after you allow it. In other browsers, upload the font files instead." },
      { question: "How many fonts should a website use?", answer: "Two is usually enough: one for headings and one for body text. A monospace font for code is a common third. Use weights and sizes within those families for further hierarchy." },
      { question: "Can I use an uploaded font on my website?", answer: "Only if its licence allows web use. To serve it, host the file yourself and add an @font-face rule. You can inspect a font file's names and licence text with the [Font Viewer](/font-viewer)." },
    ],
    relatedTools: ["font-viewer", "type-scale-generator", "color-contrast-checker", "color-palette-generator"],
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
      "Preview TTF, OTF, WOFF and WOFF2 fonts without installing them. Type custom text, see a waterfall, browse every glyph and read font info. Free, no upload.",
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
    relatedTools: ["font-pairing", "type-scale-generator", "px-to-rem-converter", "svg-to-png"],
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
      "Convert px to rem with any base font size, see a table of common sizes, and convert every px value in a CSS file at once. Two-way, free and private.",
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
      "Convert px to vw, vh, vmin and vmax for any viewport, or turn viewport units back into pixels on common screens. Device presets included. Free and private.",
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
      "Work out column width and spans from container, columns, gutter and margin. Check the 8-point grid, snap values and copy CSS grid or Tailwind code. Free.",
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
      "Split any length into golden ratio parts, or find the matching longer or shorter side. See a golden sequence for sizes and spacing. Instant, free and private.",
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
      "Find the aspect ratio of any size, resize width or height without distortion, and copy CSS aspect-ratio. Presets for 16:9, 4:5, 9:16 and more. Free and instant.",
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
      "Convert pixels to print size in inches, cm or mm at any DPI, find the pixels needed for a print, or work out a screen's PPI. Free, instant and private.",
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
      "Get megapixels, the largest print size at 150 and 300 DPI, paper sizes an image can fill and estimated JPEG, WebP and PNG sizes from width and height. Free.",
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
];

export const typeVariants: ToolVariant[] = [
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
];
