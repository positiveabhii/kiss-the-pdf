import type { ToolDefinition } from "@/types";

/** Images category: convert tools. Components in src/features/tools/image/convert/. See src/features/tools/kit/README.md. */
export const imagesConvertTools: ToolDefinition[] = [
  {
    id: "resize-image",
    name: "Resize Image",
    description: "Resize one photo or a whole batch by exact pixels, percentage or longest side, and download them one by one or as a ZIP.",
    category: "Images",
    href: "/resize-image",
    icon: "Scaling",
    status: "implemented",
    seoTitle: "Resize Image Online – Pixels, %, Batch Free",
    seoDescription: "Resize images by exact pixels, percentage or longest side, one at a time or in a batch, and save JPG, PNG or WebP. Free, nothing uploaded.",
    keywords: [
      "resize image",
      "image resizer",
      "resize image online",
      "resize photo",
      "resize image to specific size",
      "change image size in pixels",
      "resize multiple images at once",
      "reduce image dimensions",
      "resize jpg",
    ],
    seoH1: "Resize Image by Pixels, Percentage or Longest Side",
    seoH2s: ["How to Resize an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Resize image files to the exact size a form, website or printer asks for, without installing anything. Choose how to size them: exact pixels with the aspect-ratio lock on or off, a percentage such as 50%, or the longest side, which suits a folder of mixed portrait and landscape photos. Presets cover Full HD, 4K, square and story sizes. Add one photo or a hundred, or drop a whole folder; each row shows the original and the new size before you press Resize, and every file can be saved on its own or all together as a ZIP. Images smaller than the size you chose are never enlarged unless you tick Allow making images larger, because enlarging only makes a photo softer. Save in the same format as the original, or as JPG, PNG or WebP with a quality slider. Shrinking uses step-by-step downscaling, so edges stay clean rather than jagged. Everything happens in your browser, so private photos are never uploaded, and the saved files carry no GPS location or camera details.",
    features: [
      "Exact pixels with aspect lock, percentage, or longest side",
      "Batch resize with a ZIP download, folders accepted",
      "Never enlarges silently; optional upscaling with a warning",
      "Save as original format, JPG, PNG or WebP with quality control",
      "Reads JPG, PNG, WebP, AVIF, GIF and BMP; HEIC in Safari",
    ],
    howTo: {
      name: "How to Resize an Image",
      description: "Resize one or many images in your browser in four steps.",
      steps: [
        { name: "Add your images", text: "Click Choose images to resize, or drop files or a folder onto the page." },
        { name: "Choose how to resize", text: "Under Resize by, pick Pixels, Percentage or Longest side and enter the size, or choose one of the common sizes." },
        { name: "Pick the output", text: "Under Save as, keep the original format or choose JPG, PNG or WebP, and set the quality." },
        { name: "Resize and save", text: "Click Resize image. Save each file from its row, or click ZIP to download them all at once." },
      ],
    },
    faqs: [
      {
        question: "How do I resize an image without stretching it?",
        answer:
          "Keep the lock between Width and Height closed. The image then fits inside the box you type, and the other side follows the original proportions: new height = new width × original height ÷ original width. Set one side to 0 to have it worked out for you.",
      },
      {
        question: "Can I resize several images at once?",
        answer:
          "Yes. Add as many images as you like, or drop a folder. The same setting is applied to each one, every row shows its new size, and the ZIP button downloads all the results together. Choose Longest side for a mix of portrait and landscape photos.",
      },
      {
        question: "Why won't my small image get bigger?",
        answer:
          "Images that are already smaller than the size you chose keep their size, so nothing is enlarged by accident. Tick Allow making images larger if you really want it. Enlarging can't add detail the photo never had, so the result looks softer.",
      },
      {
        question: "Does resizing reduce the file size?",
        answer:
          "Usually, yes: half the width and height is a quarter of the pixels, and the file shrinks roughly in step. To hit a specific size in KB, use [Compress Image](/compress-image) after resizing.",
      },
      {
        question: "What is the difference between resizing and cropping?",
        answer:
          "Resizing scales the whole picture to a new pixel size. Cropping cuts away the edges and keeps part of it at full detail. To change the shape, for example to a square, use [Crop Image](/crop-image) first.",
      },
      {
        question: "Are my photos uploaded?",
        answer:
          "No. Images are decoded and resized by your browser on your device. Nothing is sent to a server, and the saved files don't include the original's EXIF data such as GPS location.",
      },
    ],
    relatedTools: ["compress-image", "crop-image", "image-converter", "social-media-image-resizer", "image-dpi-changer", "jpg-to-pdf"],
  },
  {
    id: "image-converter",
    name: "Image Converter",
    description: "Convert images between JPG, PNG and WebP in a batch, from AVIF, GIF, BMP and HEIC too, with quality control and a ZIP download.",
    category: "Images",
    href: "/image-converter",
    icon: "ArrowRightLeft",
    status: "implemented",
    seoTitle: "Image Converter: JPG, PNG, WebP – Free, Batch",
    seoDescription: "Convert images to JPG, PNG or WebP in a batch, from AVIF, GIF, BMP and more, with a quality slider and ZIP download. Runs in your browser.",
    keywords: [
      "image converter",
      "convert image to jpg",
      "convert image format",
      "image format converter online",
      "convert png to jpg",
      "convert webp to jpg",
      "avif to jpg",
      "image converter free no upload",
      "batch image converter",
    ],
    seoH1: "Image Converter: JPG, PNG and WebP",
    seoH2s: ["How to Convert an Image to Another Format", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This image converter turns pictures into JPG, PNG or WebP right in your browser, one at a time or a whole folder at once. It reads JPG, PNG, WebP, AVIF, GIF and BMP files, and HEIC photos from an iPhone when you open the page in Safari. Pick the format under Save as. JPG gives small files that every program opens; PNG is lossless and keeps transparency, which logos and screenshots need; WebP is usually a quarter to a third smaller than JPG at the same visual quality. For JPG and WebP a quality slider trades size against detail. Because JPG has no transparency, see-through areas are filled with a colour you choose, white by default, and the tool tells you which files have transparent pixels before you convert. Every row shows the format change and the file size before and after, and the ZIP button saves all results together. Nothing is uploaded: conversion runs on your device, and the new files don't carry the original's camera details or GPS location.",
    features: [
      "Output: JPG, PNG or WebP (where the browser can write WebP)",
      "Input: JPG, PNG, WebP, AVIF, GIF, BMP; HEIC in Safari",
      "Batch conversion with ZIP download",
      "Background colour for transparent areas in JPG",
      "Quality slider for JPG and WebP",
    ],
    howTo: {
      name: "How to Convert an Image to Another Format",
      description: "Convert images between formats in your browser in four steps.",
      steps: [
        { name: "Add images", text: "Click Choose images to convert, or drop files or a folder onto the page." },
        { name: "Choose the format", text: "Under Save as, pick JPG, PNG or WebP. For JPG and WebP, set the quality." },
        { name: "Check transparency", text: "If any image has transparent areas and you chose JPG, pick the colour under Fill transparent areas with." },
        { name: "Convert and download", text: "Click Convert, then save each file from its row or click ZIP to get them all." },
      ],
    },
    faqs: [
      {
        question: "Which image format should I choose?",
        answer:
          "JPG for photos you want to share or upload anywhere, since every device and form accepts it. PNG for logos, screenshots, text and anything with transparency, because it is lossless. WebP for websites: it is usually 25–35% smaller than JPG at similar quality and keeps transparency, but some older programs can't open it.",
      },
      {
        question: "Why did the transparent background turn white?",
        answer:
          "JPG can't store transparency, so each see-through pixel has to get a colour. White is the default; pick any colour under Fill transparent areas with, or save as PNG or WebP to keep the background transparent.",
      },
      {
        question: "Can I convert HEIC photos from an iPhone?",
        answer:
          "Only in Safari, which is the one browser that can open HEIC. In Chrome, Edge or Firefox the tool tells you the file can't be read. On the iPhone, Settings › Camera › Formats › Most Compatible makes the camera save JPG from then on.",
      },
      {
        question: "Can it save AVIF files?",
        answer:
          "It can read AVIF, but browsers don't offer an AVIF encoder to web pages, so AVIF output isn't available. Save as WebP for a similarly small, modern file, or JPG for the widest support.",
      },
      {
        question: "Does converting JPG to PNG improve quality?",
        answer:
          "No. PNG stores exactly what the JPG already shows, including any blur or compression marks, so the quality is the same but the file is usually several times larger. Convert to PNG only when a site or program asks for PNG.",
      },
      {
        question: "Are my images uploaded?",
        answer: "No. Decoding and encoding both happen in your browser. The files never leave your device, which you can confirm by converting with the network switched off.",
      },
    ],
    relatedTools: ["compress-image", "resize-image", "jpg-to-pdf", "svg-to-png", "image-to-base64", "exif-remover"],
  },
  {
    id: "crop-image",
    name: "Crop Image",
    description: "Crop a photo with a draggable box, aspect ratios such as 1:1, 4:5 and 16:9, exact pixel values and keyboard nudging.",
    category: "Images",
    href: "/crop-image",
    icon: "Crop",
    status: "implemented",
    seoTitle: "Crop Image Online Free – Exact Size & Ratio",
    seoDescription: "Crop an image with a drag box, ratios such as 1:1, 4:5 and 16:9, or exact pixel values, then save it in its original format. No upload.",
    keywords: [
      "crop image",
      "crop image online",
      "crop photo",
      "image cropper",
      "crop image to square",
      "crop image to specific size",
      "crop picture 16:9",
      "crop jpg online",
    ],
    seoH1: "Crop Image to Any Size or Aspect Ratio",
    seoH2s: ["How to Crop an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Crop image edges away and keep exactly the part you want, with a box you can drag, resize and type into. Open a photo and an adjustable box appears with rule-of-thirds guides. Drag the box to move it, pull a handle to change its size, or press anywhere on the picture to draw a new one. Aspect ratios are one click away: square 1:1 for profile pictures, 4:5 for portrait feed posts, 16:9 for video thumbnails and slides, 3:2 and 2:3 for prints, 4:3 for older screens, or the photo's own ratio. For pixel-exact work, type the X, Y, width and height, or focus the box and nudge it with the arrow keys, 10 pixels at a time with Shift and resizing with Alt or Option. The crop keeps the original pixels at full detail and saves in the same format as the photo by default, or as JPG, PNG or WebP. The image is opened and cropped by your browser, so it never leaves your device.",
    features: [
      "Draggable crop box with eight handles and rule-of-thirds guides",
      "Aspect presets: free, original, 1:1, 4:5, 5:4, 16:9, 9:16, 3:2, 2:3, 4:3, 3:4",
      "Exact X, Y, width and height in pixels",
      "Keyboard: arrows move, Shift for 10 px, Alt resizes",
      "Saves in the original format, or JPG, PNG, WebP",
    ],
    howTo: {
      name: "How to Crop an Image",
      description: "Crop a photo to the area and shape you need in four steps.",
      steps: [
        { name: "Open the image", text: "Click Choose an image to crop, or drop a photo onto the page." },
        { name: "Pick a shape", text: "Under Aspect ratio, choose Free or a ratio such as 1:1, 4:5 or 16:9." },
        { name: "Position the box", text: "Drag the box and its handles, or type X, Y, Width and Height in pixels. Arrow keys nudge the focused box." },
        { name: "Download", text: "Click Crop and download. The crop is saved in the original format unless you choose another under Save as." },
      ],
    },
    faqs: [
      {
        question: "How do I crop a picture to a square?",
        answer:
          "Choose 1:1 under Aspect ratio. The box becomes the largest square that fits, centred on the photo; drag it over the part you want and click Crop and download. For a fixed size such as 1080 × 1080, crop square first, then use [Resize Image](/resize-image).",
      },
      {
        question: "Does cropping reduce image quality?",
        answer:
          "The pixels you keep are not scaled, so the detail stays the same. A JPG is saved again at the quality shown (92 by default), which looks identical to the eye; PNG crops are lossless.",
      },
      {
        question: "How do I crop to an exact pixel size?",
        answer:
          "Choose Free, then type the Width and Height in pixels, and X and Y for the top-left corner. With a ratio selected, typing one side sets the other so the shape stays correct.",
      },
      {
        question: "Which aspect ratio should I use for social media?",
        answer:
          "Square 1:1 and portrait 4:5 for feed posts, 9:16 for stories and reels, and 16:9 for video thumbnails and link previews. The [Social Media Image Resizer](/social-media-image-resizer) crops and resizes to each platform's exact pixel size in one go.",
      },
      {
        question: "Can I crop on my phone?",
        answer: "Yes. Drag the box and handles with a finger; the page doesn't scroll while you drag. The X, Y, width and height boxes help when a handle is hard to grab on a small screen.",
      },
    ],
    relatedTools: ["resize-image", "rotate-image", "social-media-image-resizer", "compress-image", "photo-editor", "image-converter"],
  },
  {
    id: "rotate-image",
    name: "Rotate Image",
    description: "Rotate images 90°, 180° or any angle, and flip them horizontally or vertically, for one photo or a batch.",
    category: "Images",
    href: "/rotate-image",
    icon: "RotateCw",
    status: "implemented",
    seoTitle: "Rotate Image Online – Any Angle or Flip, Free",
    seoDescription: "Rotate an image 90°, 180° or by any angle, straighten a tilted photo or flip it, for one file or a batch. Free, and your photos stay local.",
    keywords: [
      "rotate image",
      "rotate image online",
      "rotate photo",
      "rotate picture 90 degrees",
      "straighten photo",
      "rotate image by angle",
      "flip image",
      "rotate jpg",
    ],
    seoH1: "Rotate Image by 90° or Any Angle",
    seoH2s: ["How to Rotate an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Rotate image files a quarter turn at a time, or by any angle to straighten a tilted horizon or a scanned page. Left 90° and Right 90° buttons cover sideways phone photos, the angle slider and the exact box handle fine corrections down to a tenth of a degree, and Flip horizontal and Flip vertical mirror the picture. For angles that aren't quarter turns you choose what happens at the corners: Expand canvas keeps the whole photo and fills the empty corners, Crop to fill zooms in to the largest area with no empty corners, and Keep size holds the original width and height. Corners can be a solid colour or transparent for PNG and WebP. The live preview shows the result before you save, and the same rotation can be applied to a whole batch with one click and downloaded as a ZIP. Rotation runs in your browser, and the saved files are upright in every app, because the turn is applied to the pixels instead of a hidden orientation tag.",
    features: [
      "Left and right 90°, 180° and any angle to 0.1°",
      "Flip horizontal and vertical",
      "Corners: expand canvas, crop to fill, or keep size",
      "Solid or transparent corners",
      "Batch with ZIP download and a live preview",
    ],
    howTo: {
      name: "How to Rotate an Image",
      description: "Rotate or flip one or many images in four steps.",
      steps: [
        { name: "Add images", text: "Click Choose images to rotate, or drop files or a folder onto the page." },
        { name: "Rotate or flip", text: "Click Left 90° or Right 90°, drag the Angle slider or type an Exact angle, and use Flip horizontal or Flip vertical." },
        { name: "Choose the corners", text: "For angles other than quarter turns, pick Expand canvas, Crop to fill or Keep size, and a background colour." },
        { name: "Save", text: "Click Apply and save, then download each image or click ZIP for all of them." },
      ],
    },
    faqs: [
      {
        question: "How do I straighten a crooked photo?",
        answer:
          "Drag the Angle slider a few degrees until the horizon or a wall edge in the preview is level; a tilt is usually between 1° and 5°. Choose Crop to fill so there are no empty corners, then click Apply and save.",
      },
      {
        question: "Why does my photo look sideways in one app and upright in another?",
        answer:
          "Phones often store the picture sideways and add an orientation tag saying how to turn it. Some apps read the tag, some ignore it. This tool reads the tag, turns the real pixels and saves without the tag, so the result looks the same everywhere.",
      },
      {
        question: "Does rotating reduce quality?",
        answer:
          "Quarter turns and flips move pixels exactly, so nothing is blurred; a JPG is still saved again at the quality you set. Other angles need resampling, which softens fine detail very slightly.",
      },
      {
        question: "Can I rotate many images at once?",
        answer:
          "Yes. Add them all, set the rotation once and click Apply. Each image gets the same turn and flip, and the ZIP button downloads them together. The preview shows the first image.",
      },
      {
        question: "What is the difference between rotating and flipping?",
        answer:
          "Rotating turns the picture around its centre, so text stays readable. Flipping mirrors it, so text reads backwards. Flip horizontal is what you want for a mirrored selfie; see [Flip Image](/flip-image).",
      },
    ],
    relatedTools: ["crop-image", "resize-image", "image-converter", "rotate-pdf", "photo-editor", "compress-image"],
  },
  {
    id: "image-dpi-changer",
    name: "Image DPI Changer",
    description: "Set the DPI stored in JPG and PNG files to 300, 72 or any value without re-encoding, and see the print size it gives.",
    category: "Images",
    href: "/image-dpi-changer",
    icon: "Printer",
    status: "implemented",
    seoTitle: "Change Image DPI to 300 – JPG & PNG, Free",
    seoDescription: "Change image DPI to 300, 600 or any value in JPG and PNG files without re-encoding a pixel, and see the print size. Free and fully local.",
    keywords: [
      "change image dpi",
      "change dpi of image",
      "image dpi changer",
      "convert image to 300 dpi",
      "change jpg dpi",
      "change png dpi",
      "set dpi of image online",
      "increase dpi of image",
    ],
    seoH1: "Change Image DPI Without Changing the Pixels",
    seoH2s: ["How to Change the DPI of an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Change image DPI in JPG and PNG files when a print shop, publisher or application form asks for 300 dpi. DPI, dots per inch, is a number stored in the file's header that tells printers and layout programs how large to print it. This tool rewrites only that number: the JFIF density in a JPG, plus the Exif resolution if there is one, or the pHYs chunk in a PNG. No pixel is decoded or re-encoded, so quality is untouched and the file size stays the same, give or take 18 bytes. Each row shows the pixel size, the DPI currently stored and the print size at the new value in centimetres and inches. Prefer to think in paper size? Switch to Print width, type 10 cm, and every image gets the DPI that makes it print that wide. Work through a batch and download the files as a ZIP. Note that more DPI does not mean more detail: a 600-pixel image is still 600 pixels. Everything runs locally in your browser.",
    features: [
      "Rewrites JPG JFIF density, Exif resolution and PNG pHYs",
      "No re-encoding: pixels and quality untouched",
      "Shows current DPI and print size in cm and inches",
      "Set by DPI value or by print width",
      "Batch with ZIP download",
    ],
    howTo: {
      name: "How to Change the DPI of an Image",
      description: "Set a new DPI value on JPG or PNG files in four steps.",
      steps: [
        { name: "Add JPG or PNG files", text: "Click Choose JPG or PNG images, or drop them onto the page. Each row shows the DPI stored now." },
        { name: "Choose the DPI", text: "Under Set by, keep DPI value and type a number or pick 300, or switch to Print width and enter the width in cm or inches." },
        { name: "Check the print size", text: "Each row shows the new DPI and the size the image will print at." },
        { name: "Save", text: "Click Set DPI, then download each file or click ZIP to get them all." },
      ],
    },
    faqs: [
      {
        question: "Does changing DPI change image quality or file size?",
        answer:
          "No. DPI is a label in the file header. The pixels are copied byte for byte, so the image looks identical and the file size changes by at most 18 bytes. Only the size it prints at changes.",
      },
      {
        question: "How do I make an image 300 DPI?",
        answer:
          "Add the image, keep New DPI at 300 and click Set DPI. If a printer needs 300 dpi at a certain size, check the print size in the row: at 300 dpi, every 1,000 pixels prints 8.47 cm (3.33 in) wide. If that is too small, the image needs more pixels, which DPI alone can't add.",
      },
      {
        question: "How is print size worked out from DPI?",
        answer:
          "Print width in inches = width in pixels ÷ DPI, and centimetres = inches × 2.54. A 3000 × 2000 px photo at 300 dpi prints 10 × 6.67 in (25.4 × 16.9 cm). The [DPI Calculator](/dpi-calculator) does the same sums for any size.",
      },
      {
        question: "Does DPI matter for screens and websites?",
        answer:
          "No. Screens show images by pixel count, so a 72 dpi and a 300 dpi copy of the same file look exactly the same online. DPI only matters when the image is printed or placed in a print layout.",
      },
      {
        question: "Why can't I change the DPI of a WebP or GIF?",
        answer:
          "WebP, GIF and AVIF have no standard DPI field that printers read. Convert the image to PNG with the [Image Converter](/image-converter) first, then set its DPI here.",
      },
      {
        question: "Is the image uploaded?",
        answer: "No. The file is read and rewritten by your browser on your device; nothing is sent anywhere.",
      },
    ],
    relatedTools: ["dpi-calculator", "image-resolution-calculator", "resize-image", "image-converter", "jpg-to-pdf", "compress-image"],
  },
];
