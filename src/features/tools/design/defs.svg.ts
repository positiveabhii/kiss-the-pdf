import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Temporary per-group definitions while tools are built in parallel; merged into config/toolsets/design*.ts at the end. */
export const svgDefs: ToolDefinition[] = [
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
      "Open or paste an SVG to preview it safely and see its viewBox, size, colours, fonts and element counts, plus a check for scripts and tracking links. Free.",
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
      "Shrink SVG files with SVGO in your browser. Choose the cleanups, compare before and after, then copy the code or download files or a ZIP. Free, no upload.",
    keywords: ["svg optimizer", "optimize svg", "svg minifier", "compress svg", "svgo online", "reduce svg file size", "svg cleaner", "minify svg online"],
    seoH1: "SVG Optimizer",
    seoH2s: ["How to Optimize an SVG", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "SVG exported from Illustrator, Figma, Inkscape or Sketch carries a lot of weight a browser never needs: editor metadata, comments, hidden layers, default attributes, over-precise coordinates and long colour values. This optimizer runs SVGO, the standard open-source SVG optimizer, directly in your browser to strip all of that and usually cuts icons and illustrations by 30–70%. You stay in control of what changes. Set the number precision, keep ids when your CSS or JavaScript targets them, keep the description for accessibility, remove width and height so the graphic scales with CSS, or pretty-print the result for reading. Scripts and event handlers are removed by default, which makes untrusted uploads safer to inline. Before and after previews sit side by side so you can confirm nothing shifted, and the saving is shown in bytes and percent. Drop many files at once and download them all as a ZIP. Nothing is uploaded.",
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
    relatedTools: ["svg-viewer", "svg-to-png", "json-formatter", "favicon-generator"],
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
      "Convert SVG to PNG at 1×, 2×, 4× or an exact size, with a transparent or coloured background. Also saves JPG and WebP, in batches as a ZIP. Free and private.",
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
      "Generate smooth, organic SVG blob shapes. Set complexity, randomness, solid or gradient fills, then download SVG or PNG or copy a CSS border-radius blob. Free.",
    keywords: ["blob generator", "svg blob generator", "blob maker", "organic shape generator", "random blob shape", "css blob", "blob svg", "fancy border radius generator"],
    seoH1: "SVG Blob Generator",
    seoH2s: ["How to Make a Blob Shape", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Soft, irregular blobs are a quick way to add personality behind a hero image, an avatar, a testimonial card or a section divider. This generator draws them as true SVG paths: points are spread around a circle, nudged inwards at random, and joined with a smooth closed curve so there are never sharp corners. Choose how many points the shape has for gentle or wiggly outlines, and how random it is, from a perfect circle to something much more organic. Fill it with a solid colour or a two-colour gradient at any angle, and add an outline if you want one. Every shape comes from a seed number, so you can note a seed and recreate the exact same blob later. Download the SVG, export a PNG up to 4096 px, copy just the path data, or copy a CSS border-radius version that turns any div into a blob without an image file. Everything is generated locally in your browser.",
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
      "Make noise and film grain textures for backgrounds and gradients. Tune frequency, detail and opacity, then download a PNG tile or copy inline SVG CSS. Free.",
    keywords: ["noise texture generator", "grain texture generator", "noise generator png", "grainy gradient", "film grain texture", "noise background", "svg noise texture", "add noise to background css"],
    seoH1: "Noise Texture Generator",
    seoH2s: ["How to Make a Noise Texture", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A touch of noise makes flat colours and gradients feel printed and tactile, and it hides the banding that smooth gradients often show on large screens. This tool makes noise in two ways. Soft noise uses the SVG feTurbulence filter, where frequency controls how fine the grain is, octaves add detail and the fractal or turbulence algorithm changes its character; it can be copied as a few hundred bytes of inline SVG CSS with nothing extra to host. Film grain generates random pixels for the crisp, photographic grain popular in modern web design and exports a seamless PNG tile. Both can be monochrome or coloured, at any opacity, over a background colour or transparent so you can layer them on existing designs. A seed lets you regenerate the same texture. The preview tiles the texture exactly as the CSS will, and everything is created in your browser.",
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
      "Create seamless background patterns: dots, grids, stripes, waves, zigzags, hexagons and more. Set colours, scale and angle, then get SVG, PNG or CSS. Free.",
    keywords: ["pattern generator", "svg pattern generator", "background pattern generator", "seamless pattern generator", "dot pattern background", "grid pattern svg", "geometric pattern maker", "hexagon pattern svg"],
    seoH1: "SVG Pattern Generator",
    seoH2s: ["How to Make a Seamless Pattern", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Repeating geometric patterns are an easy way to give a hero section, a card or a slide some texture without a heavy image. Pick from twelve seamless patterns, including polka dots, a square grid, stripes, diagonal lines, a checkerboard, waves, zigzags, triangles, crosses, a honeycomb of hexagons, diamonds and rings. Set the scale, line width or dot radius, rotation and opacity, choose the pattern and background colours, or make the background transparent so the pattern can sit on top of other designs. The result is pure vector, so it stays sharp on any screen. Copy CSS that embeds the pattern as a data URI, with no image file to host, or download an SVG that fills any area, a single repeatable tile, or a PNG at any size such as 1920 × 1080. Tiles are built so edges line up exactly, with no seams. Everything is generated locally in your browser.",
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
      "Make soft, multi-colour mesh gradients. Drag colour points, set softness and grain, then download a PNG at any size or copy a CSS version. Free and private.",
    keywords: ["mesh gradient generator", "mesh gradient", "css mesh gradient", "gradient background generator", "aurora gradient", "blurry gradient background", "mesh gradient png", "multi color gradient"],
    seoH1: "Mesh Gradient Generator",
    seoH2s: ["How to Make a Mesh Gradient", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Mesh gradients blend several colours from different points into one soft, flowing surface, the dreamy look used for app backgrounds, product launches and wallpapers. Place up to eight colour points and drag them around the preview, or move them with the arrow keys, and watch the colours merge in real time. Colours blend in the OKLab colour space, which keeps mixes vivid instead of turning grey or muddy in the middle. Softness controls how far each colour spreads, and a little grain adds texture and prevents the banding that smooth gradients can show on big displays. Press Randomise for harmonious palettes generated around a random hue. Export a PNG at a preset size such as 1920 × 1080, 4K or a 1080 × 1920 phone wallpaper, or any custom size. You also get CSS made of layered radial gradients that approximates the mesh for live web backgrounds. Rendering happens locally in your browser.",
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
      "Design wallpapers and backgrounds from gradients, mesh colour, patterns and grain. Export PNG or JPG for phone, desktop, 4K or social banners. Free, no sign-up.",
    keywords: ["background generator", "wallpaper generator", "gradient wallpaper maker", "4k wallpaper generator", "phone wallpaper maker", "abstract background generator", "banner background maker", "zoom background maker"],
    seoH1: "Background and Wallpaper Generator",
    seoH2s: ["How to Make a Custom Wallpaper", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Make a clean, abstract background in a minute for a desktop, a phone lock screen, a video call, a slide or a social banner. Start with a base of soft mesh colour, a linear or radial gradient, or a solid colour, using one of the ready-made themes or your own three colours. Layer a subtle pattern on top, such as dots, a grid, waves or hexagons, at any size and opacity, then finish with film grain and an optional vignette for depth. Size presets cover iPhone and Android screens, Full HD, QHD, MacBook and 4K desktops, square and story posts, X and LinkedIn headers, YouTube banners and video-call backgrounds, or you can type any width and height up to 8192 px. The preview keeps the exact proportions of the final image, and you can download it as a lossless PNG or a smaller JPG. All rendering happens on your device with no watermark.",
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
    ],
    relatedTools: ["mesh-gradient-generator", "pattern-generator", "noise-texture-generator", "og-image-generator", "gradient-generator"],
  },
];

export const svgVariants: ToolVariant[] = [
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
        { question: "What JPG quality should I use?", answer: "85–92% looks identical to the original for most graphics at a much smaller size. Flat logos with sharp edges can show artefacts in JPG; PNG is better for those." },
        { question: "Can I convert many SVGs at once?", answer: "Yes. Drop several files; each is converted with the same settings and Download all (ZIP) saves them together." },
        { question: "Is SVG to JPG lossless?", answer: "No. JPG compression is lossy. For pixel-perfect output use [SVG to PNG](/svg-to-png)." },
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
        "WebP gives you smaller files than PNG and JPG while keeping transparency, which makes it a good fit for website images where an SVG isn't practical, for example in some CMSs, ad platforms or email builders. This converter renders the SVG in your browser and saves it as WebP at the scale or exact pixel size you choose, with a quality slider and either a transparent background or a solid colour. Use 2× or 3× for sharp images on high-density screens, or fit the graphic into a fixed box for thumbnails and product tiles. Several SVGs can be converted together and downloaded as one ZIP with matching file names. The preview reports the final dimensions and file size, so you can compare quality settings before you save. If your browser can't encode WebP, the page tells you instead of producing a wrong file. Conversion is fully local and nothing is uploaded.",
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
        { question: "Which browsers can create WebP?", answer: "Chrome, Edge, Firefox and Safari 17 or newer can encode WebP. Older Safari versions can display WebP but not create it; the tool warns you if that's the case." },
        { question: "Is WebP better than SVG for the web?", answer: "Not for simple logos and icons, where SVG is usually smaller and always sharp. WebP is better for complex illustrations with many paths, filters or gradients that are heavy as SVG." },
        { question: "How much smaller is WebP than PNG?", answer: "Typically 25–35% smaller at the same visual quality, though it depends on the image. The preview shows the exact size." },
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
        "Give a section, card or full page a patterned background using nothing but CSS. Choose one of twelve seamless patterns, from polka dots, a graph-paper grid and pinstripes to waves, zigzags, triangles, crosses, hexagons, diamonds and rings, then set the scale, line width, angle, opacity and colours. The generator writes a background-color and a background-image that embeds the pattern as a compact, URL-encoded SVG, with background-size set to one tile so the browser repeats it. There's no image to upload or host, the CSS works in every modern browser, and because it's vector, it stays crisp on high-density screens. Rotated patterns are handled with a full-size SVG pattern so they still tile without seams. Make the background transparent to layer the pattern over a gradient or photo. The SVG and a PNG export are there too if you need them. Generated in your browser.",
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
];
