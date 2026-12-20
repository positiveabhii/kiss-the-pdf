import type { ToolVariant } from "../tool-variants";

/** Preset pages for the convert image tools. */
export const imagesConvertVariants: ToolVariant[] = [
  {
    slug: "png-to-jpg",
    baseToolId: "image-converter",
    label: "PNG to JPG",
    toolProps: { to: "jpg", from: "png" },
    definition: {
      name: "PNG to JPG",
      description: "Convert PNG images to JPG in a batch, with a background colour for transparent areas and a quality slider.",
      seoTitle: "PNG to JPG Converter – Batch, Free, No Upload",
      seoDescription: "Convert PNG to JPG in a batch and choose the colour behind transparent areas. Smaller files for email and forms, made in your browser.",
      keywords: ["png to jpg", "convert png to jpg", "png to jpeg", "png to jpg converter", "png to jpg without losing quality", "png to jpg white background", "batch png to jpg"],
      seoH1: "PNG to JPG Converter",
      introParagraph:
        "Convert PNG to JPG when a file is too big to email or a form only accepts JPEG. Screenshots and exported graphics are often saved as PNG, which is lossless and can be several megabytes for a single photo-like image; the same picture as a JPG is typically a fraction of that. Add one PNG or a folder of them and they are converted together. PNG can hold transparency but JPG can't, so the tool flags every file with see-through pixels and fills them with the colour you pick, white unless you change it, so logos don't end up on a black box. The quality slider starts at 90, where photos look unchanged; drop it to around 75 for the smallest files that still look clean. Text-heavy screenshots stay sharper at 90 or above. Each row shows the size before and after, and you can save files one by one or as a ZIP. Conversion runs on your device; nothing is uploaded.",
      howTo: {
        name: "How to Convert PNG to JPG",
        description: "Turn PNG files into JPG in three steps.",
        steps: [
          { name: "Add PNG files", text: "Click Choose PNG images or drop them onto the page. JPG is already selected under Save as." },
          { name: "Set quality and background", text: "Move the Quality slider and pick the colour under Fill transparent areas with if any file is transparent." },
          { name: "Convert", text: "Click Convert to JPG, then save each file or click ZIP." },
        ],
      },
      faqs: [
        {
          question: "Why is my transparent PNG black after converting to JPG?",
          answer: "Some converters leave transparent pixels without a colour, and JPG shows them as black. Here they are filled with the colour you choose, white by default, before the JPG is written.",
        },
        {
          question: "Will converting PNG to JPG lose quality?",
          answer:
            "JPG is lossy, so a little fine detail is discarded. At quality 90 photos look the same; sharp text and flat colours can show faint ripples, so use 95 for screenshots or keep them as PNG.",
        },
        {
          question: "How much smaller will the JPG be?",
          answer: "For photos and gradients the JPG is often 5 to 10 times smaller than the PNG. For simple graphics with few colours, PNG can already be small and the saving is less.",
        },
        {
          question: "Can I convert many PNG files at once?",
          answer: "Yes. Add them all or drop a folder, click Convert to JPG once, then download everything with the ZIP button.",
        },
      ],
    },
  },
  {
    slug: "jpg-to-png",
    baseToolId: "image-converter",
    label: "JPG to PNG",
    toolProps: { to: "png", from: "jpg" },
    definition: {
      name: "JPG to PNG",
      description: "Convert JPG photos to lossless PNG files in a batch, for sites and programs that ask for PNG.",
      seoTitle: "JPG to PNG Converter – Lossless, Batch, Free",
      seoDescription: "Convert JPG to PNG in a batch when an upload or editing app asks for PNG. Lossless output, no quality loss from here on, nothing uploaded.",
      keywords: ["jpg to png", "convert jpg to png", "jpeg to png", "jpg to png converter", "jpg to png online free", "change jpg to png", "batch jpg to png"],
      seoH1: "JPG to PNG Converter",
      introParagraph:
        "Convert JPG to PNG when a website, print template or editing app insists on PNG, or when you plan to edit an image many times and don't want each save to add JPEG artefacts. PNG is lossless: the picture is stored exactly as it is now and never degrades on later saves. Add a single photo or a whole folder; each row shows the size before and after. Be aware of two things before you convert. First, PNG can't restore detail the JPG already lost, so the result looks the same as the original, not better. Second, a PNG of a photo is usually several times larger than the JPG, so check upload limits. A JPG has no transparency to keep, so the background stays as it is; to cut out a background you need an editor. Download each PNG on its own or all of them as a ZIP. The conversion happens in your browser, so your photos stay on your device.",
      howTo: {
        name: "How to Convert JPG to PNG",
        description: "Turn JPG photos into PNG files in three steps.",
        steps: [
          { name: "Add JPG files", text: "Click Choose JPG images or drop them onto the page. PNG is already selected under Save as." },
          { name: "Convert", text: "Click Convert to PNG. Each row shows the new file size." },
          { name: "Download", text: "Save each PNG from its row, or click ZIP to download them together." },
        ],
      },
      faqs: [
        {
          question: "Does JPG to PNG make the image better quality?",
          answer: "No. The PNG keeps exactly what the JPG shows, including any blur or blockiness. Its advantage is that it won't lose more quality when you edit and save it again.",
        },
        {
          question: "Why is the PNG so much bigger than the JPG?",
          answer: "PNG stores every pixel without lossy compression, and photos have millions of slightly different colours. Several times the JPG size is normal for photos.",
        },
        {
          question: "Will the PNG have a transparent background?",
          answer: "No. A JPG has no transparency, so the PNG has the same solid background. Converting the format doesn't remove a background.",
        },
        {
          question: "Is my photo uploaded?",
          answer: "No. The JPG is decoded and saved as PNG by your browser. Nothing leaves your device.",
        },
      ],
    },
  },
  {
    slug: "webp-to-jpg",
    baseToolId: "image-converter",
    label: "WebP to JPG",
    toolProps: { to: "jpg", from: "webp" },
    definition: {
      name: "WebP to JPG",
      description: "Convert WebP images saved from websites into JPG files that every app, printer and form accepts.",
      seoTitle: "WebP to JPG Converter – Batch, Free, Private",
      seoDescription: "Convert WebP to JPG so images saved from websites open in any app, printer or upload form. Batch conversion in your browser, no upload.",
      keywords: ["webp to jpg", "convert webp to jpg", "webp to jpeg", "webp to jpg converter", "save webp as jpg", "open webp file", "webp to jpg batch"],
      seoH1: "WebP to JPG Converter",
      introParagraph:
        "Convert WebP to JPG when an image you saved from a website won't open in your photo viewer, won't attach to a form, or won't print. Many sites serve pictures as WebP because it is small, but older software, some printers and plenty of upload forms still expect JPEG. Drop one WebP file or a folder of them, leave Save as on JPG and click Convert. WebP can contain transparency, which JPG can't store, so those areas are filled with a colour you choose, white by default; the list marks which files are transparent. Quality starts at 90, a good balance for photos; the JPG may come out a little larger than the WebP because WebP compresses more efficiently, which is expected. Animated WebP files are saved as their first frame. Save each converted file from its row, or all of them as a ZIP. Everything runs in your browser on your own device.",
      howTo: {
        name: "How to Convert WebP to JPG",
        description: "Turn WebP images into JPG in three steps.",
        steps: [
          { name: "Add WebP files", text: "Click Choose WebP images or drop them onto the page. JPG is already selected." },
          { name: "Adjust if needed", text: "Set the Quality, and the colour under Fill transparent areas with for transparent images." },
          { name: "Convert and save", text: "Click Convert to JPG, then download each file or the ZIP." },
        ],
      },
      faqs: [
        {
          question: "Why can't I open a WebP file?",
          answer: "Some older photo viewers, editors and printers don't support WebP. Converting it to JPG gives a file that works everywhere.",
        },
        {
          question: "Why is my JPG larger than the WebP?",
          answer: "WebP compresses more efficiently than JPG, so the same picture at similar quality usually needs more bytes as a JPG. Lower the Quality slider if the size matters.",
        },
        {
          question: "What happens to animated WebP files?",
          answer: "JPG holds a single picture, so the first frame of the animation is saved.",
        },
        {
          question: "Can I convert WebP to JPG on a phone?",
          answer: "Yes. Open this page in your phone's browser, choose the WebP files from your gallery or downloads, convert, and save the JPGs.",
        },
      ],
    },
  },
  {
    slug: "webp-to-png",
    baseToolId: "image-converter",
    label: "WebP to PNG",
    toolProps: { to: "png", from: "webp" },
    definition: {
      name: "WebP to PNG",
      description: "Convert WebP images to PNG and keep transparency, for editing apps and design tools that don't read WebP.",
      seoTitle: "WebP to PNG Converter – Keeps Transparency",
      seoDescription: "Convert WebP to PNG and keep transparent backgrounds intact for logos, stickers and icons. Batch conversion, free, runs in your browser.",
      keywords: ["webp to png", "convert webp to png", "webp to png transparent", "webp to png converter", "webp to png online", "save webp as png", "webp to png batch"],
      seoH1: "WebP to PNG Converter",
      introParagraph:
        "Convert WebP to PNG when you need a transparent logo, sticker or icon from a website in a format that design and office programs understand. PNG keeps the alpha channel, so see-through edges and soft shadows survive the conversion exactly, which a JPG can't do. PNG is also lossless, which makes it a safe intermediate format if you are going to edit the image further: no extra compression is added each time you save. Add one file or a batch, and each row tells you whether it has transparency and shows the size before and after. Expect the PNG to be larger than the WebP, often by several times for photographs, because PNG stores every pixel without lossy compression; for photos without transparency, JPG is the more practical choice. Animated WebP images are saved as their first frame. Download the PNGs individually or together as a ZIP. Conversion is done by your browser, locally.",
      howTo: {
        name: "How to Convert WebP to PNG",
        description: "Turn WebP images into PNG files in three steps.",
        steps: [
          { name: "Add WebP files", text: "Click Choose WebP images or drop them onto the page. PNG is already selected under Save as." },
          { name: "Convert", text: "Click Convert to PNG. Transparent areas are kept as they are." },
          { name: "Download", text: "Save each PNG from its row or click ZIP for all of them." },
        ],
      },
      faqs: [
        {
          question: "Does WebP to PNG keep the transparent background?",
          answer: "Yes. PNG supports full transparency, so every see-through and semi-transparent pixel is kept exactly.",
        },
        {
          question: "Should I choose PNG or JPG for a WebP photo?",
          answer: "PNG for graphics, logos and anything transparent or that you will keep editing. JPG for ordinary photos, where it gives a much smaller file.",
        },
        {
          question: "Is there a file limit?",
          answer: "No fixed limit. Very large images (over 16,384 pixels on a side) can't be drawn by a browser, and the tool says so for that file.",
        },
        {
          question: "Are the files uploaded?",
          answer: "No. The WebP is decoded and saved as PNG on your device.",
        },
      ],
    },
  },
  {
    slug: "jpg-to-webp",
    baseToolId: "image-converter",
    label: "JPG to WebP",
    toolProps: { to: "webp", from: "jpg" },
    definition: {
      name: "JPG to WebP",
      description: "Convert JPG photos to WebP for faster web pages, with a quality slider and the size saving shown per file.",
      seoTitle: "JPG to WebP Converter – Smaller Web Images",
      seoDescription: "Convert JPG to WebP for lighter, faster web pages and see the bytes saved on every file. Quality slider, batch and ZIP, nothing uploaded.",
      keywords: ["jpg to webp", "convert jpg to webp", "jpeg to webp", "jpg to webp converter", "convert images to webp for website", "jpg to webp batch", "webp converter"],
      seoH1: "JPG to WebP Converter",
      introParagraph:
        "Convert JPG to WebP to make the images on a website, blog or online shop load faster. At similar visual quality a WebP file is usually 25 to 35 percent smaller than the JPEG it came from, which adds up across a gallery or product catalogue and helps page-speed scores. Add your photos, or a whole folder, keep Save as on WebP and set the quality: 80 is a sensible starting point for web photos, 90 for hero images where detail matters. Each row shows the size before and after so you can see the saving on every file, then download them one by one or as a ZIP ready to upload to your site. All current versions of Chrome, Edge, Firefox and Safari display WebP. Writing WebP needs a browser that can encode it; Safari before version 17 can't, and the tool switches to JPG and tells you. Conversion runs on your device.",
      howTo: {
        name: "How to Convert JPG to WebP",
        description: "Turn JPG photos into WebP for the web in three steps.",
        steps: [
          { name: "Add JPG files", text: "Click Choose JPG images or drop a folder. WebP is already selected under Save as." },
          { name: "Set the quality", text: "Move the Quality slider; 80 suits most web photos." },
          { name: "Convert and download", text: "Click Convert to WebP, check the sizes, then save each file or the ZIP." },
        ],
      },
      faqs: [
        {
          question: "How much smaller is WebP than JPG?",
          answer: "Typically 25–35% at similar visual quality, sometimes more at lower quality settings. The exact saving depends on the photo and is shown for each file.",
        },
        {
          question: "Do all browsers support WebP?",
          answer: "Every current version of Chrome, Edge, Firefox, Opera and Safari displays WebP. Only very old browsers, such as Internet Explorer, don't.",
        },
        {
          question: "Why can't I choose WebP in Safari?",
          answer: "Safari before version 17 can display WebP but can't create it. Update Safari or use Chrome, Edge or Firefox to save WebP files.",
        },
        {
          question: "Should I convert every image on my site to WebP?",
          answer: "Photos benefit most. Also resize them to the size they are shown at with [Resize Image](/resize-image), since an oversized image wastes more bytes than the format does.",
        },
      ],
    },
  },
  {
    slug: "png-to-webp",
    baseToolId: "image-converter",
    label: "PNG to WebP",
    toolProps: { to: "webp", from: "png" },
    definition: {
      name: "PNG to WebP",
      description: "Convert PNG images to WebP to cut file size while keeping transparency, for logos, product shots and web graphics.",
      seoTitle: "PNG to WebP Converter – Smaller, Transparent",
      seoDescription: "Convert PNG to WebP and keep transparent backgrounds while cutting file size, ideal for product shots and web graphics. Free, in-browser.",
      keywords: ["png to webp", "convert png to webp", "png to webp converter", "png to webp transparent", "png to webp online", "png to webp batch", "compress png to webp"],
      seoH1: "PNG to WebP Converter",
      introParagraph:
        "Convert PNG to WebP to shrink transparent product photos, logos and web graphics without giving up the transparent background. PNG is lossless and often heavy, especially for photographic cut-outs; WebP supports transparency too, but compresses far better, so a product shot on a see-through background can drop from megabytes to a few hundred kilobytes. Add your PNGs or a folder, keep Save as on WebP, and choose a quality. Around 85 keeps edges and gradients clean for most images, and the rows show exactly how many bytes each file saved. Graphics with sharp text or very few colours compress well as PNG already, so check the numbers and keep the PNG where WebP isn't smaller. Download the results individually or as a ZIP. Every current major browser shows WebP. Creating WebP needs Chrome, Edge, Firefox or Safari 17 or later; older Safari falls back to JPG with a notice. Nothing leaves your device.",
      howTo: {
        name: "How to Convert PNG to WebP",
        description: "Turn PNG images into WebP in three steps.",
        steps: [
          { name: "Add PNG files", text: "Click Choose PNG images or drop them onto the page. WebP is already selected." },
          { name: "Choose the quality", text: "Move the Quality slider; around 85 keeps edges clean." },
          { name: "Convert and save", text: "Click Convert to WebP and download each file or the ZIP." },
        ],
      },
      faqs: [
        {
          question: "Does WebP keep PNG transparency?",
          answer: "Yes. WebP has a full alpha channel, so transparent and semi-transparent pixels stay as they are, even at lower quality settings.",
        },
        {
          question: "Why is my WebP bigger than the PNG?",
          answer: "Simple graphics with few colours, such as icons or diagrams, already compress well as PNG. Keep the PNG for those; WebP wins on photos and gradients.",
        },
        {
          question: "Is WebP lossy or lossless?",
          answer: "WebP can be either. This tool writes lossy WebP with the quality you choose, which is what gives the big savings for photos.",
        },
        {
          question: "Are my images uploaded?",
          answer: "No. The PNGs are converted by your browser, on your device.",
        },
      ],
    },
  },
  {
    slug: "avif-to-jpg",
    baseToolId: "image-converter",
    label: "AVIF to JPG",
    toolProps: { to: "jpg", from: "avif" },
    definition: {
      name: "AVIF to JPG",
      description: "Convert AVIF images to JPG so they open in any viewer, editor or upload form, in a batch and without uploading.",
      seoTitle: "AVIF to JPG Converter – Free, Batch, Local",
      seoDescription: "Convert AVIF to JPG so new-format images open in older apps, editors and upload forms. Batch conversion, quality slider, no upload at all.",
      keywords: ["avif to jpg", "convert avif to jpg", "avif to jpeg", "avif to jpg converter", "open avif file", "avif to png", "avif converter"],
      seoH1: "AVIF to JPG Converter",
      introParagraph:
        "Convert AVIF to JPG when an image downloaded from a modern website won't open in your photo viewer, editor or an upload form. AVIF is a newer format that packs high quality into very small files, so more sites use it, but much desktop software and many forms still only accept JPEG. This page decodes the AVIF with your browser's own decoder and saves a standard JPG. That needs a browser that reads AVIF: current Chrome, Edge, Firefox and Opera, and Safari 16 or later. If yours can't, the file is marked with an explanation instead of failing silently. Transparent AVIF images get a background colour of your choice, white by default, because JPG has no transparency. The JPG will usually be larger than the AVIF; that is the price of compatibility. Quality 90 keeps photos looking the same. Convert one or many, then save individually or as a ZIP. Prefer lossless? Switch Save as to PNG. Everything stays on your device.",
      howTo: {
        name: "How to Convert AVIF to JPG",
        description: "Turn AVIF images into JPG in three steps.",
        steps: [
          { name: "Add AVIF files", text: "Click Choose AVIF images or drop them onto the page. JPG is already selected." },
          { name: "Adjust if needed", text: "Set the Quality, and the colour under Fill transparent areas with for transparent images." },
          { name: "Convert and save", text: "Click Convert to JPG, then save each file or the ZIP." },
        ],
      },
      faqs: [
        {
          question: "What is an AVIF file?",
          answer: "AVIF is an image format based on the AV1 video codec. It gives small files at high quality and supports transparency, but older software can't open it.",
        },
        {
          question: "Why does it say my AVIF can't be opened?",
          answer: "Your browser has no AVIF decoder. Use a current version of Chrome, Edge, Firefox or Safari 16 or later, then open the file again.",
        },
        {
          question: "Can I convert JPG to AVIF here?",
          answer: "No. Browsers can read AVIF but don't give web pages an AVIF encoder. WebP is the closest small, modern format you can save with the [Image Converter](/image-converter).",
        },
        {
          question: "Why is the JPG much bigger than the AVIF?",
          answer: "AVIF compresses far more efficiently. The JPG needs more bytes for the same picture; lower the Quality slider for a smaller file.",
        },
      ],
    },
  },
  {
    slug: "flip-image",
    baseToolId: "rotate-image",
    label: "Flip",
    toolProps: { flip: "horizontal" },
    definition: {
      name: "Flip Image",
      description: "Mirror an image horizontally or vertically, for selfies, scanned film and print transfers, one photo or a batch.",
      seoTitle: "Flip Image Online – Mirror Horizontally, Free",
      seoDescription: "Flip an image horizontally or vertically to mirror a selfie, fix reversed text or prepare an iron-on transfer. Batch flipping, no upload.",
      keywords: ["flip image", "mirror image", "flip image horizontally", "flip photo", "mirror photo online", "flip image vertically", "reverse image", "mirror selfie"],
      seoH1: "Flip Image: Mirror Horizontally or Vertically",
      introParagraph:
        "Flip an image to make a mirror copy of it. Front cameras on many phones save selfies mirrored, so text on a T-shirt or sign reads backwards; Flip horizontal puts it the right way round. The same switch prepares artwork for iron-on transfers and window decals, which must be printed in reverse, and fixes scans of slides or negatives that were placed the wrong side up. Flip vertical turns a picture upside down as a mirror image, which is different from rotating it 180°: a vertical flip reverses top and bottom only, while a rotation also swaps left and right. This page opens with Flip horizontal already switched on; you can combine it with Flip vertical or a 90° turn. A flip moves every pixel exactly, with no blur. Apply it to one image or a batch, check the preview, and save the files singly or as a ZIP. The work happens in your browser.",
      howTo: {
        name: "How to Flip an Image",
        description: "Mirror one or many images in three steps.",
        steps: [
          { name: "Add images", text: "Click Choose images to flip or drop them onto the page. Flip horizontal is already on." },
          { name: "Check the preview", text: "Toggle Flip horizontal or Flip vertical until the preview looks right." },
          { name: "Save", text: "Click Apply and save, then download each image or click ZIP." },
        ],
      },
      faqs: [
        {
          question: "How do I un-mirror a selfie?",
          answer: "Add the photo here; Flip horizontal is already selected. Check that the text in the preview reads correctly and click Apply and save.",
        },
        {
          question: "What is the difference between flipping and rotating 180°?",
          answer:
            "A vertical flip mirrors top to bottom only, so text appears upside down and backwards. Rotating 180° turns the picture around, so text is upside down but not mirrored. Use [Rotate Image](/rotate-image) for turns.",
        },
        {
          question: "Does flipping reduce quality?",
          answer: "No pixels are blended or resized; each one moves to its mirrored position. JPG files are saved again at the quality you set.",
        },
        {
          question: "Can I flip a batch of images?",
          answer: "Yes. Add them all, choose the flip once and click Apply. The ZIP button downloads every flipped file.",
        },
      ],
    },
  },
];
