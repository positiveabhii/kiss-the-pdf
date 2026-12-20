import type { ToolDefinition } from "@/types";

/** Images category: inspect tools. Components in src/features/tools/image/inspect/. See src/features/tools/kit/README.md. */
export const imagesInspectTools: ToolDefinition[] = [
  {
    id: "image-to-text",
    name: "Image to Text (OCR)",
    description: "Pull the text out of photos, scans and screenshots with OCR in your browser, then copy it or save a .txt file.",
    category: "Images",
    href: "/image-to-text",
    icon: "ScanText",
    status: "implemented",
    seoTitle: "Image to Text: OCR Online Free, No Upload",
    seoDescription: "Convert image to text with OCR in your browser: photos, scans and pasted screenshots in 8 languages. Copy or save .txt. Nothing uploaded.",
    keywords: ["image to text", "ocr online", "extract text from image", "photo to text", "picture to text converter", "copy text from image", "ocr image to text free", "image to text hindi"],
    seoH1: "Image to Text Converter (OCR)",
    seoH2s: ["How to Extract Text from an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert image to text you can copy, search and edit. Drop photos of documents, scanned pages, receipts or screenshots, or press Ctrl+V to paste a screenshot straight from the clipboard, and the Tesseract OCR engine reads them on your device. You can add up to 30 images at once and get one text with a heading per file. Choose the language of the text: English, Hindi, Spanish, French, German, Portuguese, Indonesian or Italian, or several together. Before reading, the tool can enlarge small images two or three times, turn them grey, or make them pure black and white, which rescues faded scans and dark-mode screenshots. Pick Single line for a caption or a number plate, or One block for a paragraph. Each image gets a confidence score, and pages that were hard to read are flagged so you know where to check. The text box is editable, and an optional AI clean-up with your own key fixes obvious misreads. Images are never uploaded; only the language data is downloaded once and kept by your browser.",
    features: [
      "Photos, scans and pasted screenshots; up to 30 images per run",
      "8 languages: English, Hindi, Spanish, French, German, Portuguese, Indonesian, Italian",
      "Enlarge, greyscale and black-and-white clean-up before reading",
      "Auto, one-block and single-line layout modes",
      "Confidence score per image and warnings for hard-to-read ones",
      "Editable result, copy and .txt download; optional AI clean-up with your own key",
    ],
    howTo: {
      name: "How to Extract Text from an Image",
      description: "Get the text out of a photo or screenshot in four steps.",
      steps: [
        { name: "Add the images", text: "Drop photos or scans on the page, click to choose them, or press Ctrl+V / Cmd+V to paste a screenshot." },
        { name: "Choose the language", text: "Tick the language of the text. Tick a second one only if the image mixes languages." },
        { name: "Click Extract text", text: "Leave Enlarge small images on for screenshots. Try Black and white if the result is poor." },
        { name: "Copy or download", text: "Check names and numbers, edit the text if needed, then click Copy text or .txt." },
      ],
    },
    faqs: [
      {
        question: "How do I copy text from an image?",
        answer:
          "Add the image here (or paste a screenshot with Ctrl+V), choose its language and click Extract text. The recognised text appears in an editable box with Copy text and .txt buttons. It works for photos, scans, screenshots and pictures of slides or whiteboards.",
      },
      {
        question: "Are my images uploaded to a server?",
        answer:
          "No. The OCR engine runs in your browser as WebAssembly, so images and the recognised text stay on your device. The only download is the language data, fetched once the first time you use a language and then kept by your browser.",
      },
      {
        question: "Why is the recognised text wrong or empty?",
        answer:
          "OCR needs sharp, straight-on text with good contrast. Check that the right language is ticked, keep Enlarge small images on, and try Black and white for faded scans or light text on a dark background. Crop away busy backgrounds. Handwriting and stylised fonts are read poorly by any OCR engine.",
      },
      {
        question: "Can it read Hindi or other languages?",
        answer:
          "Yes: Hindi (Devanagari), English, Spanish, French, German, Portuguese, Indonesian and Italian. Tick more than one when an image mixes them, with the main language first. Each extra language makes reading slower, so tick only what the image contains.",
      },
      {
        question: "What does the confidence score mean?",
        answer:
          "It is the engine's own average certainty for the words it found, from 0 to 100%. Above 85% the text is usually clean; below 60% expect mistakes. It does not guarantee correctness, so always check names, amounts and ID numbers against the image.",
      },
      {
        question: "Can AI fix the OCR mistakes?",
        answer:
          "Optionally. With your own AI provider key connected, Clean up text sends only the recognised text (never the image) to your provider and returns a corrected version for you to review. Back to the OCR result undoes it. For scanned PDFs, use [OCR PDF](/ocr-pdf) instead.",
      },
    ],
    relatedTools: ["ocr-pdf", "image-converter", "crop-image", "rotate-image", "compress-image", "image-to-svg"],
  },
  {
    id: "compare-images",
    name: "Compare Images",
    description: "Compare two images side by side, with a swipe slider, onion skin and a pixel difference map showing what changed.",
    category: "Images",
    href: "/compare-images",
    icon: "GitCompareArrows",
    status: "implemented",
    seoTitle: "Compare Images Online: Pixel Difference",
    seoDescription: "Compare two images side by side, with a swipe slider, onion skin or a pixel difference map showing the % changed. Private, in your browser.",
    keywords: ["compare images", "image diff", "compare two images online", "image difference checker", "find difference between two images", "pixel compare", "image comparison slider", "visual diff"],
    seoH1: "Compare Images: Side by Side and Pixel Difference",
    seoH2s: ["How to Compare Two Images", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Compare images to see exactly what changed between two versions of a screenshot, design, photo edit or scan. Add image A and image B and switch between four views. Side by side shows both with their sizes. Swipe lays B over A with a slider, so you can drag across a change. Onion skin fades B over A with an opacity control. Difference paints every changed pixel red on a faded copy of A, outlines the area that changed and reports the share of pixels changed, the size and position of the changed area and the largest colour difference. A tolerance slider ignores tiny differences from JPEG compression or re-saving, so you see real edits rather than noise. When the images are different sizes you choose how to line them up: keep both at real size aligned at the top-left corner, with the uncovered area shown in blue, or scale B to A. The difference map downloads as a PNG. Both images are compared on your device and never uploaded.",
    features: [
      "Side by side, swipe slider, onion skin and difference views",
      "Percentage of pixels changed, changed-area box and largest difference",
      "Tolerance from 0% (every change) to 50%",
      "Different sizes: align top-left at real size, or scale B to A",
      "Difference map download as PNG",
      "Runs in the browser; images are not uploaded",
    ],
    howTo: {
      name: "How to Compare Two Images",
      description: "Find the differences between two images in four steps.",
      steps: [
        { name: "Add image A and image B", text: "Choose the before image as Image A and the after image as Image B. Swap A and B if you mixed them up." },
        { name: "Pick a view", text: "Choose Side by side, Swipe, Onion skin or Difference. Use the slider to move the swipe line or change the opacity." },
        { name: "Set the tolerance", text: "Start at 0% to find every change, then raise it a few percent to ignore compression noise." },
        { name: "Read or save the result", text: "Check Pixels changed and Changed area, and click PNG to save the difference map." },
      ],
    },
    faqs: [
      {
        question: "How do I find the differences between two images?",
        answer:
          "Add both images and choose the Difference view. Every pixel that differs by more than the tolerance turns red on a faded copy of the first image, the changed area is outlined, and the tool shows what share of pixels changed. Swipe and Onion skin help you see the change in context.",
      },
      {
        question: "What tolerance should I use?",
        answer:
          "0% reports every change, even a one-level colour shift that you can't see. Screenshots of the same screen usually match exactly at 0%. Images saved as JPG, or resized, need about 3–10% to ignore compression noise. Raise it until the noise disappears but the real edits remain.",
      },
      {
        question: "Can I compare images of different sizes?",
        answer:
          "Yes. Align top-left keeps both at their real size, lined up at the top-left corner; the area only one image covers is shown in blue and counts as changed. Scale B to A resizes the second image to the first one's pixel size, which suits the same picture exported at two sizes; resizing changes pixels slightly, so raise the tolerance a little.",
      },
      {
        question: "How is the percentage of changed pixels calculated?",
        answer:
          "Each pixel is compared channel by channel after placing both images on white, so fully transparent pixels compare equal. A pixel counts as changed when any channel differs by more than the tolerance (a percentage of 255), or when only one image covers it. Changed pixels are divided by all pixels in the compared area.",
      },
      {
        question: "Are my images uploaded?",
        answer:
          "No. The comparison runs in your browser with the canvas API, so unreleased designs, screenshots with personal data and private photos stay on your device. Very large pairs (over 36 megapixels together) are compared at a reduced size, and the page tells you when that happens.",
      },
      {
        question: "Can I compare text or PDFs instead?",
        answer:
          "For text and code, use [Diff Checker](/diff-checker), which highlights added and removed lines. For two versions of a PDF, use [Compare PDF](/compare-pdf). To check what an image file contains rather than how it looks, the [EXIF Viewer](/exif-viewer) shows its metadata.",
      },
    ],
    relatedTools: ["diff-checker", "compare-pdf", "image-size-checker", "crop-image", "resize-image", "exif-viewer"],
  },
  {
    id: "image-to-svg",
    name: "Image to SVG",
    description: "Vectorise a logo, icon or drawing into an SVG with presets, colour count and smoothing, previewed live.",
    category: "Images",
    href: "/image-to-svg",
    icon: "Spline",
    status: "implemented",
    seoTitle: "Image to SVG Converter: Vectorise Free",
    seoDescription: "Convert image to SVG: trace a logo, icon or drawing into vector shapes with presets, colour count and smoothing. Free, nothing uploaded.",
    keywords: ["image to svg", "convert image to svg", "vectorize image", "raster to vector", "logo to svg", "image to vector online free", "trace image to svg", "bitmap to svg"],
    seoH1: "Image to SVG Converter (Vectorise)",
    seoH2s: ["How to Convert an Image to SVG", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert an image to SVG by tracing it into real vector shapes, not by wrapping the pixels in an SVG file. Drop a PNG, JPG, WebP, GIF or BMP and the open-source imagetracerjs library groups its colours and draws each region as a smooth outline. Four presets cover the usual jobs: Logo / icon keeps flat colours and sharp corners, Detailed keeps more colours and finer edges, Posterised turns a picture into a few bold colour areas, and Line art (B/W) makes a clean two-colour trace of a signature, stamp or sketch with an adjustable ink threshold. Fine-tune the number of colours, smoothing for noise and JPEG blocks, a speck filter, and sharp or curved corners; the preview updates as you change them. You can remove the background colour and close hairline gaps between shapes. The SVG keeps the original width and height, and the page shows its file size, path count and colours before you copy or download it. Tracing works best on flat graphics; photos become large posterised SVGs. Everything runs on your device.",
    features: [
      "Presets: Logo / icon, Detailed, Posterised, Line art (black and white)",
      "2 to 64 colours, smoothing, speck filter, sharp or curved corners",
      "Remove background colour and close hairline gaps",
      "Live preview with SVG size, path count and colour swatches",
      "Copy the SVG code or download a .svg file",
      "Traced in your browser with imagetracerjs; nothing uploaded",
    ],
    howTo: {
      name: "How to Convert an Image to SVG",
      description: "Trace a raster image into a vector SVG in four steps.",
      steps: [
        { name: "Add the image", text: "Drop a PNG, JPG, WebP, GIF or BMP on the page, or click to choose it." },
        { name: "Choose a preset", text: "Pick Logo / icon, Detailed, Posterised or Line art (B/W) to match the image." },
        { name: "Fine-tune the trace", text: "Adjust Colours, Smoothing and Ignore specks under, and tick Remove background colour if you need a transparent background." },
        { name: "Download the SVG", text: "Compare SVG and Original in the preview, then click .svg to download or Copy SVG for the code." },
      ],
    },
    faqs: [
      {
        question: "How do I convert a logo to SVG?",
        answer:
          "Add the logo as a PNG or JPG, keep the Logo / icon preset and set Colours to the number of colours in the logo plus one for the background. Tick Remove background colour for a transparent background, check the preview, and download the .svg. A clean, large source image gives the best result.",
      },
      {
        question: "Is this real vectorisation or just an image inside an SVG?",
        answer:
          "Real vectorisation. Each colour region is traced into path outlines made of lines and curves, so the SVG scales to any size without pixels. Some converters only embed the original picture in an SVG wrapper, which stays blurry when enlarged; this tool doesn't do that.",
      },
      {
        question: "Can I convert a photo to SVG?",
        answer:
          "You can, but the result is a posterised picture made of flat colour areas, and the file is often several megabytes. Use the Posterised preset with 4–8 colours and some smoothing for an illustrated look. If you only need a smaller photo file, compress it as JPG or WebP instead.",
      },
      {
        question: "Why does my SVG look blotchy or have gaps?",
        answer:
          "Blotches come from compression noise or soft edges: raise Smoothing and Ignore specks under, or lower Colours. Thin white lines between shapes are anti-aliasing gaps; keep Close hairline gaps between shapes ticked. For scanned signatures, use Line art (B/W) and move the ink threshold.",
      },
      {
        question: "Can I make the SVG smaller?",
        answer:
          "Yes: fewer colours, a larger speck filter and a smaller Trace at size all reduce the number of paths. After downloading, [SVG Optimizer](/svg-optimizer) can shrink the code further. To turn the SVG back into a PNG at any size, use [SVG to PNG](/svg-to-png).",
      },
    ],
    relatedTools: ["svg-optimizer", "svg-to-png", "image-converter", "compress-image", "image-to-text", "crop-image"],
  },
  {
    id: "image-size-checker",
    name: "Image Size Checker",
    description: "Check an image's pixel dimensions, file size in KB, format and print size, and test it against a form's upload limits.",
    category: "Images",
    href: "/image-size-checker",
    icon: "Ruler",
    status: "implemented",
    seoTitle: "Image Size Checker: KB, Pixels and DPI",
    seoDescription: "Image size checker for upload forms: see pixels, size in KB, format, aspect ratio and print size, with pass or fail per file. Not uploaded.",
    keywords: ["image size checker", "check image size in kb", "image dimensions checker", "photo size checker", "image kb checker", "check photo pixels", "image resolution checker", "check image dpi"],
    seoH1: "Image Size Checker: KB, Pixels and Format",
    seoH2s: ["How to Check an Image's Size", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Use this image size checker before you upload a photo or signature to an application form, job portal or exam registration. Drop one image or a hundred and each file shows its pixel dimensions, file size in KB or MB with the exact byte count, real format, aspect ratio with the nearest common ratio, megapixels, the DPI written in the file, and how large it prints at 72, 150 and 300 dpi in centimetres and inches. Enter the limits the form gives, such as maximum and minimum KB, width and height in pixels (exactly, at most or at least) and allowed formats, and every file gets a clear pass or fail with the reason. Quick buttons set common caps from 20 KB to 1 MB, and you can count 1 KB as 1024 or 1000 bytes. The checker also spots a file whose name says .jpg but which is really a PNG, which some forms reject. Failed files link straight to the tools that fix them. Copy report gives a table for your records. Files are read on your device only.",
    features: [
      "Pixel size, KB/MB and exact bytes, real format, aspect ratio, megapixels",
      "DPI stored in the file and print size at 72, 150 and 300 dpi",
      "Pass or fail against max/min KB, exact/max/min pixels and allowed formats",
      "1 KB as 1024 or 1000 bytes",
      "Flags files whose extension doesn't match the real format",
      "Checks up to 100 images at once; nothing uploaded",
    ],
    howTo: {
      name: "How to Check an Image's Size",
      description: "Check images against a form's limits in three steps.",
      steps: [
        { name: "Add the images", text: "Drop one or more photos, signatures or scans on the page, or click to choose them." },
        { name: "Enter the form's limits", text: "Fill in Max size (KB), Min size (KB), Width and Height, choose Exactly, At most or At least, and tick the allowed formats." },
        { name: "Fix any that fail", text: "Each file shows Pass or Fail with the reason. Follow the link to reduce the file size, resize the pixels or convert the format." },
      ],
    },
    faqs: [
      {
        question: "How do I check the size of an image in KB?",
        answer:
          "Drop the image here and its size appears in KB (or MB for larger files), along with the exact number of bytes. On Windows you can also right-click the file and choose Properties; on a Mac, select it and press Cmd+I. Forms usually count 1 KB as 1024 bytes, which is the default here.",
      },
      {
        question: "How do I find an image's dimensions in pixels?",
        answer:
          "The checker shows width × height in pixels for each file, after applying the camera's rotation tag, so a portrait phone photo shows as taller than it is wide, the same way the upload form will see it.",
      },
      {
        question: "What is the difference between KB and pixels?",
        answer:
          "Pixels measure the picture's width and height; KB measures how much storage the file takes. A 600 × 600 px photo can be 40 KB or 400 KB depending on format and compression. If a form says the file is too big, compress it with [Compress Image](/compress-image); if it says the dimensions are wrong, use [Resize Image](/resize-image).",
      },
      {
        question: "Does the DPI of my photo matter for an upload?",
        answer:
          "Rarely. DPI is only a note in the file about print size; it doesn't change the pixels or the file size. Online forms check pixels and KB. DPI matters when printing: print size in inches = pixels ÷ DPI, so 1200 px at 300 dpi prints 4 inches (10.16 cm) wide.",
      },
      {
        question: "Why does the form say my JPG is the wrong format?",
        answer:
          "The file may be another format with a .jpg name, for example a PNG or a HEIC photo renamed, or a WebP saved from a website. The checker reads the file's real format from its first bytes and warns when it doesn't match the name. Convert it with [Image Converter](/image-converter).",
      },
      {
        question: "Are my photos uploaded?",
        answer:
          "No. The files are read in your browser to measure them, and nothing is sent anywhere. That matters for ID photos, signatures and documents you are preparing for an application.",
      },
    ],
    relatedTools: ["compress-image", "resize-image", "image-converter", "crop-image", "exif-viewer", "image-resolution-calculator"],
  },
];
