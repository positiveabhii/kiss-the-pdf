import type { ToolDefinition } from "@/types";

/** Images category: compose tools. Components in src/features/tools/image/compose/. See src/features/tools/kit/README.md. */
export const imagesComposeTools: ToolDefinition[] = [
  {
    id: "collage-maker",
    name: "Collage Maker",
    description: "Make a photo collage from 25 layouts: drop photos into cells, move and zoom each one, set spacing and corners, and download a JPG or PNG.",
    category: "Images",
    href: "/collage-maker",
    icon: "LayoutDashboard",
    status: "implemented",
    seoTitle: "Collage Maker Online Free – 25 Layouts",
    seoDescription: "Free collage maker with 25 layouts for posts, stories and A4 or 6 × 4 prints. Drag photos into cells, zoom, add spacing. No upload.",
    keywords: [
      "collage maker",
      "photo collage maker",
      "photo grid maker",
      "make a collage online",
      "picture collage free",
      "collage maker no watermark",
      "instagram story collage",
      "a4 photo collage",
    ],
    seoH1: "Collage Maker: Photo Collages in Your Browser",
    seoH2s: ["How to Make a Photo Collage", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This collage maker puts several photos into one image with no account, no watermark and no upload. Pick one of 25 layouts: plain grids from two to sixteen photos, mosaics with a large feature photo, wide strips for banners, 9:16 story layouts and print sheets for A4 or 6 × 4 inch paper at 300 dpi. Drop your photos and they fill the cells in order; drag a photo from the list onto any cell to swap it, drag inside a cell to choose which part shows, and use Zoom to crop tighter. Spacing, outer border and corner radius scale with the canvas, so a layout looks the same on a 1080 px post and a full A4 print. Choose any background colour, pick a canvas size or type your own, and download a JPG or a lossless PNG at full resolution. Photos are decoded and drawn by your own browser, so family pictures and client work never leave your device.",
    features: [
      "25 layouts: grids, mosaics, strips, 9:16 stories, A4 and 6 × 4 in prints",
      "Drag photos into cells, pan and zoom inside each cell",
      "Spacing, outer border and rounded corners that scale with the canvas",
      "Canvas presets for posts, stories, banners and 300 dpi prints, or a custom size",
      "Full-resolution JPG or PNG, no watermark",
    ],
    howTo: {
      name: "How to Make a Photo Collage",
      description: "Make a collage from your photos in four steps.",
      steps: [
        { name: "Choose photos", text: "Drop your photos on the page or click Choose photos. They fill the cells of the current layout in order." },
        { name: "Pick a layout", text: "Under Layouts, click a grid, mosaic, strip, story or print layout. The canvas size changes to suit it; you can change it under Size and style." },
        { name: "Arrange each cell", text: "Drag a photo from the list onto a cell to place it, drag inside a cell to move the photo, and set Zoom under the preview." },
        { name: "Style and download", text: "Set Spacing between photos, Outer border, Corner radius and Background colour, then click Download JPG or PNG." },
      ],
    },
    faqs: [
      {
        question: "How do I make a photo collage for free without a watermark?",
        answer:
          "Open your photos here, pick a layout and click Download JPG. There is no account, watermark or size limit beyond what your browser can draw, and the collage is made at full resolution on your device.",
      },
      {
        question: "What size should a collage be for an Instagram post or story?",
        answer:
          "Use Square 1:1 (1080 × 1080) or Portrait 4:5 (1080 × 1350) for a feed post and Story 9:16 (1080 × 1920) for a story or reel cover. The story layouts open at 1080 × 1920 already.",
      },
      {
        question: "Can I print a collage on A4 or 6 × 4 inch photo paper?",
        answer:
          "Yes. The print layouts use A4 at 300 dpi (2480 × 3508 px) and 6 × 4 in at 300 dpi (1800 × 1200 px), which is the usual resolution for photo prints. Print the JPG at 100% or Actual size.",
      },
      {
        question: "How do I change which part of a photo shows in a cell?",
        answer:
          "Click the cell, then drag inside it to move the photo, and raise Zoom under the preview to crop in further. Centre resets it. Each cell keeps its own position and zoom.",
      },
      {
        question: "Are my photos uploaded?",
        answer: "No. The photos are opened and drawn by your browser, and the collage is saved from your device. Nothing is sent to a server.",
      },
    ],
    relatedTools: ["combine-images", "image-splitter", "resize-image", "compress-image", "images-to-pdf", "social-media-post-maker"],
  },
  {
    id: "combine-images",
    name: "Combine Images",
    description: "Join two or more images side by side, top to bottom or in a grid, with matched heights, gaps and a background, and save one image.",
    category: "Images",
    href: "/combine-images",
    icon: "Combine",
    status: "implemented",
    seoTitle: "Combine Images Online – Merge Photos Free",
    seoDescription: "Combine images into one picture side by side, top to bottom or in a grid. Match heights, add gaps, reorder and save JPG or PNG. No upload.",
    keywords: [
      "combine images",
      "merge images",
      "join photos",
      "combine two images side by side",
      "merge photos into one",
      "stitch images together",
      "put two pictures together",
      "combine images vertically",
    ],
    seoH1: "Combine Images into One Picture",
    seoH2s: ["How to Combine Images", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Combine images into a single picture when you need two screenshots next to each other, a before and after, a long vertical strip of receipts or a quick grid of product shots. Add the pictures, put them in order by dragging or with the arrows, and choose Side by side, Top to bottom or Grid with any number of columns. Pictures rarely share a size, so Same height (or Same width, or Cell size in a grid) can scale them all to the smallest one, which avoids enlarging anything, or to the largest. Align lines them up at the top, middle or bottom, Gap and Outer padding add space in exact pixels, and the background can be any colour or transparent for PNG and WebP. If the result would be too big for a browser canvas, it is scaled down and the page says so. You can also paste images with Ctrl+V. Everything happens in your browser; no picture is uploaded.",
    features: [
      "Side by side, top to bottom or a grid with any number of columns",
      "Match heights or widths to the smallest or largest picture",
      "Gap, outer padding, alignment and background colour or transparency",
      "Reorder by drag and drop or arrow buttons; paste from the clipboard",
      "Save as JPG, PNG or WebP, with an optional size limit",
    ],
    howTo: {
      name: "How to Combine Images",
      description: "Merge several pictures into one in three steps.",
      steps: [
        { name: "Add the images", text: "Drop two or more images on the page, click Choose images to combine, or paste them with Ctrl+V. Drag the list or use the arrows to set the order." },
        { name: "Choose the layout", text: "Under Direction pick Side by side, Top to bottom or Grid, then set Same height or Same width, Align, Gap and Outer padding." },
        { name: "Download", text: "Pick JPG, PNG or WebP under Format and click Download. Use Limit longest side for a smaller file." },
      ],
    },
    faqs: [
      {
        question: "How do I put two pictures side by side?",
        answer:
          "Add both images, keep Direction on Side by side and set Same height to Match smallest so they line up without enlarging either one. Add a Gap if you want a line between them, then click Download.",
      },
      {
        question: "How do I combine images vertically into one long image?",
        answer:
          "Choose Top to bottom. Same width set to Match smallest or Match largest makes every picture the same width, which is what you want for stacked screenshots or a scrolling strip.",
      },
      {
        question: "Will combining images reduce their quality?",
        answer:
          "Not when sizes are kept or matched to the smallest picture: pixels are copied or only scaled down. Matching to the largest enlarges the smaller pictures, which softens them. PNG output is lossless; JPG and WebP use the quality you set.",
      },
      {
        question: "Is there a limit on how many images I can combine?",
        answer:
          "Up to 100 images at once. Browsers can't draw canvases bigger than about 16,000 px a side or 160 million pixels, so a very large result is scaled down to fit and the page tells you the final size.",
      },
      {
        question: "Can the background be transparent?",
        answer: "Yes. Tick Transparent background and save as PNG or WebP. JPG has no transparency, so the background colour is used instead.",
      },
    ],
    relatedTools: ["collage-maker", "image-splitter", "resize-image", "compress-image", "images-to-pdf"],
  },
  {
    id: "image-splitter",
    name: "Image Splitter",
    description: "Split an image into rows and columns or fixed-size tiles, see the cut lines first, and download every tile in a ZIP.",
    category: "Images",
    href: "/image-splitter",
    icon: "Grid2x2",
    status: "implemented",
    seoTitle: "Image Splitter – Split Image into Tiles",
    seoDescription: "Split an image into equal tiles by rows and columns or by tile size, preview the cut lines and download all tiles as a ZIP. No upload.",
    keywords: [
      "image splitter",
      "split image",
      "split image into grid",
      "cut image into pieces",
      "split image into tiles",
      "image grid splitter",
      "split picture into parts",
      "crop image into multiple parts",
    ],
    seoH1: "Image Splitter: Cut an Image into Tiles",
    seoH2s: ["How to Split an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This image splitter cuts one picture into a grid of smaller ones: halves for a two-part carousel, a 3 × 3 puzzle, poster tiles to print on several sheets, or texture and sprite pieces of an exact size. Choose Rows × columns and the image is divided into pieces that differ by at most one pixel, with no pixel lost or repeated. Choose Tile size instead to cut fixed blocks such as 512 × 512 px from the top left; the narrower pieces left at the right and bottom edges can be kept or dropped. The preview draws every cut line and numbers the tiles, and clicking a tile saves just that one. Download all as ZIP names each file by row and column, or in Posting order for a profile grid, where the bottom-right piece is number 1. Tiles keep the original pixels, saved as PNG or as JPG or WebP at the quality you set. The image is read on your device and never uploaded.",
    features: [
      "Split by rows × columns (up to 20 × 20) or by exact tile size in pixels",
      "Cut lines and tile numbers in the preview; click a tile to save it alone",
      "Reading order or posting order file names",
      "PNG, JPG or WebP tiles in one ZIP",
      "Keeps the original pixels; no tile is resized",
    ],
    howTo: {
      name: "How to Split an Image",
      description: "Cut a picture into tiles in three steps.",
      steps: [
        { name: "Open the image", text: "Drop an image on the page, click Choose an image to split, or paste it with Ctrl+V." },
        { name: "Set the split", text: "Under Split by choose Rows × columns and set Rows and Columns, or choose Tile size and type the width and height in pixels." },
        { name: "Download the tiles", text: "Pick File order and Format, then click Download all as ZIP, or click a single tile in the preview." },
      ],
    },
    faqs: [
      {
        question: "How do I split an image into equal parts?",
        answer:
          "Choose Rows × columns and set how many of each: 1 × 2 gives left and right halves, 2 × 1 top and bottom, 3 × 3 nine pieces. When the size doesn't divide evenly, pieces differ by at most one pixel and together cover the whole image exactly.",
      },
      {
        question: "Can I split an image into tiles of a fixed pixel size?",
        answer:
          "Yes. Choose Tile size and type the width and height, for example 256 × 256. Tiles are cut from the top left; untick Keep smaller tiles to drop the leftover strip at the right and bottom.",
      },
      {
        question: "Does splitting reduce the image quality?",
        answer:
          "No pixels are resized: each tile is an exact copy of its part of the image. PNG keeps them identical; JPG and WebP re-compress them at the quality you choose.",
      },
      {
        question: "What is posting order?",
        answer:
          "A profile grid shows the newest post first, at the top left. To make a split picture read correctly, post the bottom-right tile first and the top-left one last. Posting order numbers the files that way. For a ready-made 3-column version, use the [Instagram Grid Maker](/instagram-grid-maker).",
      },
      {
        question: "How many tiles can I make?",
        answer: "Up to 400 tiles per split, so the ZIP stays quick to build. For more, split the image in two first and split each half.",
      },
    ],
    relatedTools: ["crop-image", "collage-maker", "combine-images", "resize-image", "social-media-image-resizer"],
  },
  {
    id: "passport-photo-maker",
    name: "Passport Photo Maker",
    description: "Crop a photo to passport and visa sizes such as 35 × 45 mm or 2 × 2 in, with a face guide, and print copies on a 4 × 6 in or A4 sheet.",
    category: "Images",
    href: "/passport-photo-maker",
    icon: "IdCard",
    status: "implemented",
    seoTitle: "Passport Photo Maker – 35×45 mm and 2×2 in",
    seoDescription: "Passport photo maker for 35 × 45 mm, 2 × 2 in and more, with a face guide and a printable 4 × 6 or A4 sheet with cut lines. No upload.",
    keywords: [
      "passport photo maker",
      "passport size photo",
      "passport photo online",
      "35x45 mm photo",
      "2x2 photo maker",
      "passport photo print sheet 4x6",
      "visa photo maker",
      "passport size photo for india",
    ],
    seoH1: "Passport Photo Maker with Print Sheet",
    seoH2s: ["How to Make a Passport Photo", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This passport photo maker crops a photo you already have to the exact printed size an application asks for, then lays out copies on a sheet you can print at home or at a photo shop. Choose a size: 35 × 45 mm (used for India, the UK, Australia and EU and Schengen visas), 2 × 2 in for the US, 50 × 70 mm for Canada, 33 × 48 mm for a China visa, or any custom size in millimetres or pixels. Drag the photo and set Zoom so the face sits inside the oval guide, straighten a tilted shot and adjust brightness. The photo is saved at 300 or 600 dpi with that resolution written into the JPG. The sheet fits as many copies as possible on 4 × 6 in or A4 paper with cut lines, and the PDF prints at true size. It does not remove or replace backgrounds, so take the photo against a plain light wall. Rules on head size, background and glasses vary by country and change, so check your authority's current rules. Nothing is uploaded.",
    features: [
      "Sizes: 35 × 45 mm, 2 × 2 in, 50 × 70 mm, 33 × 48 mm, custom mm or pixels",
      "Drag, zoom and straighten with an oval face guide",
      "300 or 600 dpi JPG with the resolution set, or PNG",
      "Print sheet for 4 × 6 in or A4 with cut lines: PDF at true size or JPG",
      "No background removal: fill colour only for transparent areas",
    ],
    howTo: {
      name: "How to Make a Passport Photo",
      description: "Crop a photo to passport size and print it in four steps.",
      steps: [
        { name: "Choose a photo", text: "Drop a front-facing photo taken against a plain light wall, or click Choose a photo." },
        { name: "Pick the photo size", text: "Under Photo size choose your country or visa, or Custom size (mm) or Custom size (pixels), and the print resolution." },
        { name: "Line up the face", text: "Drag the photo and set Zoom so the head fills the oval and the eyes sit near the line. Use Straighten and Brightness if needed." },
        { name: "Download or print", text: "Click Download photo (JPG) for an online form, or set Sheet and Copies and click Download sheet (PDF) to print at 100%." },
      ],
    },
    faqs: [
      {
        question: "What is passport size photo in mm and pixels?",
        answer:
          "35 × 45 mm is the most common size, used for Indian, UK and Australian passports and Schengen visas. At 300 dpi that is 413 × 531 pixels. A US passport photo is 2 × 2 inches (51 × 51 mm), or 600 × 600 pixels at 300 dpi.",
      },
      {
        question: "How many passport photos fit on a 4 × 6 inch print?",
        answer:
          "Eight 35 × 45 mm photos fit on a 4 × 6 in sheet with 3 mm margins and 2 mm gaps, and two 2 × 2 in photos. The tool shows how many fit for any size and lets you choose fewer.",
      },
      {
        question: "Can this tool change the background to white?",
        answer:
          "No. It doesn't remove or replace the background behind you. The fill colour only shows through transparent pixels and the corners left by Straighten. Take the photo against a plain white or light grey wall in even light.",
      },
      {
        question: "Will the photo meet the official requirements?",
        answer:
          "The tool gets the printed size exactly right, but head size, background, expression, glasses and how recent the photo is are set by each authority and change over time. Check your passport office's or embassy's current photo rules before you print or upload.",
      },
      {
        question: "How do I print the sheet at the right size?",
        answer:
          "Download the sheet as PDF and print it at 100% or Actual size, not Fit to page. For a photo shop, use the 4 × 6 in JPG: it is 1200 × 1800 px at 300 dpi, the size of a standard print.",
      },
      {
        question: "Is my photo uploaded?",
        answer: "No. Cropping, the sheet and the PDF are all made in your browser. The photo never leaves your device.",
      },
    ],
    relatedTools: ["crop-image", "resize-image", "compress-image", "image-dpi-changer", "profile-picture-maker", "jpg-to-pdf"],
  },
  {
    id: "screenshot-beautifier",
    name: "Screenshot Beautifier",
    description: "Put a screenshot on a gradient or solid background with padding, rounded corners, a shadow and an optional browser or window frame.",
    category: "Images",
    href: "/screenshot-beautifier",
    icon: "AppWindow",
    status: "implemented",
    seoTitle: "Screenshot Beautifier – Backgrounds, Frames",
    seoDescription: "Screenshot beautifier with 24 styles: gradient backgrounds, padding, rounded corners, shadows and browser frames. Paste, style, save PNG.",
    keywords: [
      "screenshot beautifier",
      "screenshot background",
      "add background to screenshot",
      "screenshot frame",
      "browser mockup screenshot",
      "rounded corners screenshot",
      "screenshot with shadow",
      "make screenshots look good",
    ],
    seoH1: "Screenshot Beautifier for Posts and Docs",
    seoH2s: ["How to Beautify a Screenshot", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A screenshot beautifier turns a plain capture into an image that reads well in a launch post, a changelog, a slide or documentation. Paste a screenshot with Ctrl+V (Cmd+V on a Mac) or open a file, then pick one of 24 styles: gradients, soft radial glows, solid colours, subtle dot, grid and stripe patterns, and a transparent option that keeps only the rounded corners and shadow. Each style can add a light or dark browser bar with your own address text, a window bar with a title, or a bold outline. Under Customise you set the colours, gradient angle, padding, corner radius and shadow strength. Fit to screenshot keeps every pixel of the original at full resolution; fixed sizes such as 16:9, square, 4:5, X and LinkedIn scale it to fit, with a 2× option for sharp results on high-density screens. Download a PNG or JPG, or copy the image straight to the clipboard. Screenshots often contain private details, so everything stays in your browser.",
    features: [
      "24 original background and frame styles",
      "Browser and window bars, light or dark, with your own address or title text",
      "Gradient, radial, solid, patterned or transparent backgrounds",
      "Padding, corner radius and shadow controls",
      "Fit to screenshot or 16:9, 1:1, 4:5, X, LinkedIn and 9:16 sizes at 1× or 2×",
      "Paste from the clipboard; copy the result or save PNG or JPG",
    ],
    howTo: {
      name: "How to Beautify a Screenshot",
      description: "Style a screenshot for sharing in three steps.",
      steps: [
        { name: "Paste or open a screenshot", text: "Press Ctrl+V (Cmd+V on a Mac) anywhere on the page, drop an image, or click Choose a screenshot." },
        { name: "Pick a style and size", text: "Click a style under Styles, choose an Output size, and fine-tune Frame, Background, Padding, Corner radius and Shadow under Customise." },
        { name: "Save or copy", text: "Click Download PNG (or switch to JPG), or Copy image to paste it straight into a post or chat." },
      ],
    },
    faqs: [
      {
        question: "How do I add a background to a screenshot?",
        answer:
          "Paste or open the screenshot here and click any style: the screenshot is placed on that background with padding, rounded corners and a shadow. Change the colours or the gradient angle under Customise, then download a PNG.",
      },
      {
        question: "Does it make my screenshot blurry?",
        answer:
          "With Fit to screenshot the original is drawn at its full size, pixel for pixel. Fixed sizes scale it to fit; choose 2× to keep text sharp when the screenshot is larger than the 1× size.",
      },
      {
        question: "What size is best for a post on X or LinkedIn?",
        answer:
          "Landscape 16:9 images such as 1600 × 900 display in full in most feeds, and 1200 × 627 suits a LinkedIn landscape image. Square 1080 × 1080 and portrait 4:5 take up more room in a mobile feed.",
      },
      {
        question: "Can I keep a transparent background?",
        answer: "Yes. Choose the Transparent style or set Background to Transparent and save as PNG. You keep the rounded corners and the shadow on a clear background. JPG saves it on white.",
      },
      {
        question: "Is my screenshot uploaded?",
        answer: "No. It is drawn and saved by your browser. That matters for screenshots of inboxes, dashboards and code, which often show private details.",
      },
    ],
    relatedTools: ["code-to-image", "add-border-to-image", "crop-image", "compress-image", "image-converter"],
  },
  {
    id: "gif-maker",
    name: "GIF Maker",
    description: "Turn several images into an animated GIF: set the order, frame delay, loop and size, preview it, and download. Made in your browser.",
    category: "Images",
    href: "/gif-maker",
    icon: "ImagePlay",
    status: "implemented",
    seoTitle: "GIF Maker – Images to Animated GIF Free",
    seoDescription: "GIF maker that turns photos or screenshots into an animated GIF: order frames, set delays and loops, resize and preview. Free, no upload.",
    keywords: [
      "gif maker",
      "images to gif",
      "make a gif from pictures",
      "animated gif maker",
      "photos to gif",
      "create gif online free",
      "png to gif animation",
      "gif maker no watermark",
    ],
    seoH1: "GIF Maker: Animated GIF from Images",
    seoH2s: ["How to Make a GIF from Images", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This GIF maker turns a set of images into an animated GIF without uploading them: a flip-book of photos, a step-by-step of screenshots, a product shown from several angles or a simple slideshow for a chat. Add the frames, drag them into order, and set one delay for every frame or a different delay for each. The preview plays with the real timing. Loop forever, play once or repeat a set number of times. Choose a width and a shape, and decide whether images that don't match are fitted inside a background colour or cropped to fill. GIF is an old format with real limits, and the page is honest about them: each frame holds at most 256 colours and this encoder doesn't dither, so smooth gradients in photos can band, and file size grows with width, height and frame count. A shared palette or fewer colours makes the file smaller. Encoding runs on your device with the open-source gifenc library, and nothing is uploaded.",
    features: [
      "Up to 300 frames from JPG, PNG, WebP or GIF images",
      "Drag to reorder, reverse, one delay for all or per-frame delays",
      "Loop forever, play once or repeat a set number of times",
      "Width presets and shapes: first image, 1:1, 4:5, 16:9, 9:16",
      "256, 128, 64 or 32 colours; per-frame or shared palette",
      "Live preview with real timing; no watermark",
    ],
    howTo: {
      name: "How to Make a GIF from Images",
      description: "Animate several pictures in four steps.",
      steps: [
        { name: "Add the frames", text: "Drop two or more images on the page or click Choose images for the GIF. Drag the list or use the arrows to set the order." },
        { name: "Set the timing", text: "Type the Delay per frame in milliseconds, or tick Set a delay for each frame, and choose Loop." },
        { name: "Choose size and colours", text: "Set Width and Shape, choose Fit inside or Crop to fill, and pick Colours per frame and Palette." },
        { name: "Make and download", text: "Click Make GIF, check the result below the preview, then click Download GIF." },
      ],
    },
    faqs: [
      {
        question: "How do I make a GIF from pictures?",
        answer:
          "Add the pictures, put them in order, set the delay per frame (500 ms shows two frames a second) and click Make GIF. The finished GIF appears on the page so you can check it before you download.",
      },
      {
        question: "What frame delay should I use?",
        answer:
          "For a slideshow, 500 to 1500 ms per image. For smooth motion, 40 to 100 ms (25 to 10 frames a second). GIF stores delays in hundredths of a second, and browsers slow down anything under 20 ms, so 20 ms is the shortest the tool allows.",
      },
      {
        question: "Why does my GIF look grainy or banded?",
        answer:
          "GIF can only show 256 colours in a frame. Photos with smooth skies or skin tones lose shades, which shows as bands. Keep Colours per frame at 256 with a per-frame palette for the best result, or use flat graphics and screenshots, which suit GIF well.",
      },
      {
        question: "How do I make the GIF file smaller?",
        answer:
          "Lower the Width first: halving it makes the file about four times smaller. Then use fewer frames, choose Shared palette, or reduce Colours per frame to 128 or 64.",
      },
      {
        question: "Is there a watermark, and are my images uploaded?",
        answer: "There is no watermark. The images are read and encoded by your browser, and the GIF is saved from your device without being uploaded.",
      },
    ],
    relatedTools: ["combine-images", "collage-maker", "resize-image", "compress-image", "image-converter"],
  },
];
