import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Temporary per-group definitions while tools are built in parallel; merged into config/toolsets/design*.ts at the end. */
export const iconsDefs: ToolDefinition[] = [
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
      "Create a complete favicon set from a logo, SVG or letters: favicon.ico, PNG sizes, Apple touch icon, Android icons and site.webmanifest in one ZIP. Free.",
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
      "A favicon is the small icon browsers show in tabs, bookmarks and history, and phones use larger versions of it when someone saves your site to their home screen. This generator builds the whole set from one source. Upload a logo as PNG, JPG, WebP or SVG, or type one to three letters or an emoji. Choose a transparent or coloured background, a square, rounded or circular shape, and padding, and the preview shows every size, including how the icon looks in a browser tab at 16 pixels. One click downloads a ZIP with a real multi-size favicon.ico (16, 32 and 48 px), favicon-16x16 and 32x32 PNGs, a 180 px apple-touch-icon on a solid background, 192 and 512 px Android icons, an optional maskable icon with a safe-zone margin, favicon.svg when you start from an SVG, and a ready site.webmanifest. The HTML tags to paste into your page's head are generated for the folder you choose. Everything is drawn and packed in your browser, so your logo is never uploaded.",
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
      {
        question: "Is my logo uploaded anywhere?",
        answer: "No. Every icon is drawn on a canvas in your browser and the ZIP is built on your device.",
      },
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
      "Generate every iOS and Android app icon size from one image: AppIcon.appiconset with Contents.json, Android mipmaps, adaptive icons and a Play Store icon. Free.",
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
      "Shipping an app means exporting the same icon at dozens of sizes, naming each file exactly as Xcode and Android Studio expect, and writing the JSON and XML that tie them together. This generator does it from one image. Choose a square artwork file (1024×1024 px or an SVG is ideal), decide whether it should fill the square or fit inside it, and pick a background colour for transparent areas. For iOS and iPadOS you get a complete AppIcon.appiconset folder with all 18 slots, from 20 pt notifications to the 1024 px App Store icon, plus a correct Contents.json, all flattened onto your background because Apple rejects transparent icons. For Android you get ic_launcher and ic_launcher_round in every mipmap density from mdpi to xxxhdpi, adaptive icon foreground layers scaled into the 66 dp safe zone, the anydpi-v26 XML, a background colour resource and a 512 px Play Store icon. Live previews show the icon on an iOS home screen and under Android's circle, squircle and rounded-square masks. Everything runs in your browser.",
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
      "Combine images into one sprite sheet with packed, grid, row or column layouts. Get the PNG, CSS background-position classes and a JSON atlas. Free and private.",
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
    relatedTools: ["svg-optimizer", "svg-to-png", "favicon-generator", "images-to-pdf"],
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
      "Make placeholder images at any size with custom colours, text and font. Download PNG, JPG, WebP or SVG, or copy a data URI. Free, offline-friendly, no sign-up.",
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
      "Layouts need images long before the real photos arrive. This generator makes clean placeholders at exactly the size you need, so you can build pages, test responsive layouts, fill CMS fields and mock up ad slots without depending on an online placeholder service. Type a width and height up to 8,000 px or pick a preset such as Open Graph 1200×630, Full HD, Instagram square, story, avatar or the standard IAB ad sizes. Choose background and text colours, write your own label (several lines are fine) or leave it empty to show the dimensions, pick a font style and let the size adjust automatically to fit. A dashed border option makes the frame visible on white pages. Download as PNG, JPG, WebP or a tiny SVG, or copy an SVG data URI or a full <img> tag to paste straight into HTML, which works offline and needs no extra request. The image is generated in your browser, and the text uses your system fonts, so what you see in the preview is exactly what you download.",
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
      "Design Open Graph and Twitter card images at 1200×630 with your title, logo, colours and layout. Download PNG or JPG and copy the meta tags. Free, no upload.",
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
      "When someone shares your link on LinkedIn, X, Facebook, Slack, WhatsApp or Discord, the preview card shows the page's og:image. A clear, branded card gets noticeably more clicks than a blank grey box or a random crop of your page. This designer makes that image at the recommended 1200×630 px. Type a title and subtitle, add a tag such as the post category and your site name, and optionally upload a logo. Choose from four layouts: Classic left-aligned text, Centred, Split with a coloured logo panel, and a Bold card with a hard shadow. Pick a colour theme or set your own background, gradient, text and accent colours, add a dot or grid pattern, and choose a font style. Long titles wrap and shrink automatically so they never run off the card. Download a PNG or a smaller JPG, then copy the Open Graph and Twitter meta tags generated for your page URL. The card is drawn in your browser with your system fonts, so nothing is uploaded and the download matches the preview pixel for pixel.",
    howTo: {
      name: "How to Create an Open Graph Image",
      description: "Design a social card and add it to your page in four steps.",
      steps: [
        { name: "Write the text", text: "Enter the title, subtitle, tag and site name, and choose a logo if you have one." },
        { name: "Pick a layout and colours", text: "Choose Classic, Centred, Split or Bold card, then a colour theme or your own colours and pattern." },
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
        question: "PNG or JPG?",
        answer: "PNG keeps text and flat colours crisp. JPG is smaller and fine for gradient-heavy designs. Most platforms accept either under 5 MB, and both downloads here are well below that.",
      },
      {
        question: "Can I use my own font?",
        answer:
          "The card uses fonts installed on your device, chosen through the Font menu, so nothing is downloaded. The exported image contains the rendered text, so viewers see it exactly as you do.",
      },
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
      "Turn code into a syntax-highlighted PNG for slides, docs and social posts. JavaScript, Python, SQL and more, five themes, window frames, 2x export. Free.",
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
      "Screenshots of an editor are often blurry, cropped badly and full of distracting UI. This tool renders code as a clean, high-resolution image ready for slides, blog posts, documentation, tutorials and social media. Paste your snippet and the language is detected automatically, or choose JavaScript, TypeScript, Python, JSON, CSS, HTML, SQL or Bash. A built-in highlighter colours keywords, strings, comments, numbers, functions, properties, tags and types. Choose one of five themes (dark Midnight, Graphite and Ocean, light Paper and Candy), a gradient, solid or transparent background, padding, a macOS or Windows title bar with a file name, line numbers, font size, tab width and a soft shadow. Export at 1×, 2× or 3× so text stays sharp on retina screens and in print, or copy the image straight to the clipboard where your browser allows it. Rendering uses your system's monospace font on a canvas in your browser, so private code never leaves your device.",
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
      "Remove the background from a photo of your signature and get a transparent PNG. Fix shadows, recolour the ink to black or blue, auto-crop. Free, never uploaded.",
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
    relatedTools: ["upload-signature", "draw-signature", "png-to-pdf", "favicon-generator"],
  },
];

export const iconsVariants: ToolVariant[] = [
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
        "No logo yet? A letter or two on a coloured shape makes a crisp, recognisable favicon that reads well even at 16 pixels. Type your initials, a monogram or a short abbreviation, pick a font style (sans, serif, mono, rounded, condensed or slab, all from fonts already on your device) and a weight, then set the text and background colours. Choose a square, rounded square or circle, adjust the corner radius and padding, and the letters are sized automatically to fill the shape evenly, using the real measured glyph bounds rather than a rough guess. The preview shows every size side by side and a browser tab mock-up, so you can check that the letters stay legible. The download is a complete favicon kit: a multi-size favicon.ico, 16 and 32 px PNGs, an Apple touch icon, Android 192 and 512 px icons, an optional maskable icon, a site.webmanifest and the HTML tags for your page's head. Switch to Image or SVG at any time to use a logo instead. Everything is generated in your browser.",
      howTo: {
        name: "How to Make a Favicon from Text",
        description: "Turn letters into a full favicon set in four steps.",
        steps: [
          { name: "Type the letters", text: "Enter one to three letters in the Text box." },
          { name: "Choose font and colours", text: "Pick the font style and weight, then the text and background colours." },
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
            "The tool uses font styles installed on your device, so nothing is downloaded. The letters are drawn into the PNG and ICO files, so visitors see exactly what you designed even without those fonts.",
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
