import type { ToolVariant } from "../tool-variants";

/** Preset pages for the inspect image tools. */
export const imagesInspectVariants: ToolVariant[] = [
  {
    slug: "jpg-to-text",
    baseToolId: "image-to-text",
    label: "JPG to text",
    toolProps: { preset: "jpg" },
    definition: {
      name: "JPG to Text",
      description: "Read the text in JPG photos and scans with OCR in your browser and copy it or save it as .txt.",
      seoTitle: "JPG to Text: Read Text from JPG Photos",
      seoDescription: "Convert JPG to text: OCR reads phone photos and JPEG scans of documents, receipts and notices on your device. Copy or save .txt.",
      keywords: ["jpg to text", "jpeg to text", "convert jpg to text", "jpg to text converter", "photo of document to text", "jpg to word text", "scan jpg to text"],
      seoH1: "JPG to Text Converter",
      introParagraph:
        "Convert JPG to text when all you have is a phone photo or a JPEG scan of a document, letter, receipt, notice board or textbook page. Phone cameras save JPG files with shadows, slight blur and uneven light, so this page starts with Greyscale switched on, which evens out colour casts before the OCR engine reads the page. Add several JPG files at once, for example every page of a handout, and the text comes back in order with a heading per file. Tick the language of the document; Hindi and six European languages are available besides English. If letters come out wrong, try Black and white for a high-contrast version, or retake the photo straight on, filling the frame with the page. Photos taken in portrait are turned upright from their camera rotation tag automatically. The recognised text is editable before you copy it or save it as a .txt file. Your JPG files are read on your device and never uploaded; only the language data is downloaded once.",
      howTo: {
        name: "How to Convert JPG to Text",
        description: "Read the text from JPG photos in four steps.",
        steps: [
          { name: "Add the JPG files", text: "Drop one or more JPG photos or scans on the page, or click to choose them." },
          { name: "Choose the language", text: "Tick the language of the document. Greyscale is already on for photos." },
          { name: "Click Extract text", text: "Wait for each image to be read. Try Black and white if the text has mistakes." },
          { name: "Copy or save", text: "Edit any misread words, then click Copy text or .txt." },
        ],
      },
      faqs: [
        {
          question: "How do I convert a JPG photo of a document to text?",
          answer:
            "Add the JPG, tick the document's language and click Extract text. The text appears in an editable box you can copy or download as .txt. For the cleanest result, photograph the page straight on in good light, with the page filling most of the frame.",
        },
        {
          question: "Can I convert JPG to an editable Word document?",
          answer:
            "Copy the recognised text and paste it into Word or any editor; headings and tables are not rebuilt, only the text. If you need a PDF with searchable text over the original pages, put the photos into a PDF with [JPG to PDF](/jpg-to-pdf) and run [OCR PDF](/ocr-pdf).",
        },
        {
          question: "Why are some words wrong?",
          answer:
            "JPG compression, shadows and curved pages blur letter edges. Turn on Black and white, make sure the right language is ticked, and crop away the table or background around the page. Small print photographed from far away often needs a closer photo.",
        },
        {
          question: "Do my photos leave my phone or computer?",
          answer:
            "No. The OCR engine runs inside your browser, so the photos and the text stay on your device. The language data is downloaded once the first time you use a language and then kept by the browser.",
        },
      ],
    },
  },
  {
    slug: "screenshot-to-text",
    baseToolId: "image-to-text",
    label: "Screenshot to text",
    toolProps: { preset: "screenshot" },
    definition: {
      name: "Screenshot to Text",
      description: "Paste a screenshot and copy the text in it: OCR in your browser for screen captures, error messages and chats.",
      seoTitle: "Screenshot to Text: Paste and Copy Text",
      seoDescription: "Screenshot to text: paste a screen capture with Ctrl+V and copy the words in it, from error messages to chats and slides. Not uploaded.",
      keywords: ["screenshot to text", "copy text from screenshot", "screenshot ocr", "extract text from screenshot", "paste screenshot to text", "screen capture to text", "text from screenshot online"],
      seoH1: "Screenshot to Text: Copy Words from a Screen Capture",
      introParagraph:
        "Turn a screenshot to text without retyping it. Take the capture as usual (Win+Shift+S on Windows, Cmd+Shift+4 on a Mac, or the power and volume buttons on a phone), then press Ctrl+V or Cmd+V on this page and the image is added straight from the clipboard. Screenshots have sharp text but small letters, often only 10 to 14 pixels tall, so this page enlarges them two or three times before reading, which is what lets the OCR engine tell similar letters apart. Dark-mode captures with light text on a dark background are handled too: tick Black and white and the colours are flipped so the text ends up dark. Use it for error messages you want to search for, a chat or email you received as an image, a slide from a video call, or a code snippet someone sent as a picture. Choose One block for a single paragraph or Single line for one line of text. Everything stays on your device; nothing is uploaded.",
      howTo: {
        name: "How to Copy Text from a Screenshot",
        description: "Get the text out of a screen capture in three steps.",
        steps: [
          { name: "Paste the screenshot", text: "Take a screenshot, then press Ctrl+V (Cmd+V on a Mac) on this page. You can also drop image files." },
          { name: "Click Extract text", text: "Keep Enlarge small images on. For dark mode, tick Black and white." },
          { name: "Copy the text", text: "Fix anything misread in the text box and click Copy text." },
        ],
      },
      faqs: [
        {
          question: "How do I copy text from a screenshot?",
          answer:
            "Copy the screenshot to the clipboard (most screenshot shortcuts do this), press Ctrl+V or Cmd+V on this page and click Extract text. The words appear in an editable box with a Copy text button. On a phone, use the file picker to choose the screenshot from your gallery.",
        },
        {
          question: "Why enlarge a screenshot before OCR?",
          answer:
            "Screen text is small: letters are often only a dozen pixels tall. The OCR engine works best when capital letters are about 30 pixels tall, so enlarging two or three times makes letters such as e and c, or l and 1, much easier to tell apart.",
        },
        {
          question: "Does it read code from a screenshot correctly?",
          answer:
            "Mostly, but check it. OCR can mix up 0 and O, 1 and l, or drop indentation. Use One block so lines stay in order, then compare the result with the image before running it. For text differences between two versions, [Diff Checker](/diff-checker) helps.",
        },
        {
          question: "Is the screenshot sent anywhere?",
          answer:
            "No. Pasting only hands the image to this page, and the OCR engine reads it in your browser. That suits screenshots of private chats, bank messages or internal dashboards.",
        },
      ],
    },
  },
  {
    slug: "png-to-svg",
    baseToolId: "image-to-svg",
    label: "PNG to SVG",
    toolProps: { format: "png" },
    definition: {
      name: "PNG to SVG",
      description: "Trace a PNG logo, icon or drawing into a scalable SVG, keeping transparent areas transparent.",
      seoTitle: "PNG to SVG Converter: Trace to Vector",
      seoDescription: "Convert PNG to SVG by tracing a logo, icon or drawing into vector paths. Transparent areas stay transparent. Free, in your browser.",
      keywords: ["png to svg", "convert png to svg", "png to svg converter", "png to vector", "transparent png to svg", "png logo to svg", "png icon to svg"],
      seoH1: "PNG to SVG Converter",
      introParagraph:
        "Convert PNG to SVG when you have a logo, icon, sticker or diagram as a PNG and need a file that stays sharp at any size, for a print shop, a cutting machine, a website or a design tool. PNG is the best starting point for tracing: it has no compression blocks, so edges are clean and the tracer needs little smoothing. Transparent parts of the PNG are left out of the SVG instead of becoming a white box, so a logo on a transparent background stays that way. The Logo / icon preset keeps flat colours and right-angle corners; set Colours to match the artwork, and switch Corners to Smooth curves for rounded lettering. For a black-and-white icon or a signature saved as PNG, Line art (B/W) gives a two-colour trace with an adjustable ink threshold. The preview shows the SVG next to the original, with the file size and number of paths, so you can compare before downloading. Tracing happens on your device, and the PNG is not uploaded.",
      howTo: {
        name: "How to Convert PNG to SVG",
        description: "Trace a PNG into a vector SVG in three steps.",
        steps: [
          { name: "Add the PNG", text: "Drop the PNG logo or icon on the page, or click to choose it." },
          { name: "Adjust the trace", text: "Keep Logo / icon, set Colours to the number of colours in the artwork, and check the preview." },
          { name: "Download the SVG", text: "Click .svg to download it, or Copy SVG to paste the code into your project." },
        ],
      },
      faqs: [
        {
          question: "Does PNG to SVG keep the transparent background?",
          answer:
            "Yes. Fully transparent areas of the PNG are not traced, so they stay transparent in the SVG. If your PNG has a solid white or coloured background instead, tick Remove background colour to drop it.",
        },
        {
          question: "How many colours should I choose?",
          answer:
            "Count the distinct colours in the artwork and add one or two for anti-aliased edges. A two-colour logo usually traces well at 3 or 4 colours. Too many colours create extra slivers of in-between shades along the edges; too few merge parts of the logo.",
        },
        {
          question: "Will the SVG work with cutting machines and laser engravers?",
          answer:
            "The output is plain SVG paths, which cutting and engraving software can import. For a single-colour cut, use Line art (B/W) and Remove background colour so only the shapes to cut remain. Check the paths in your machine's software before cutting.",
        },
        {
          question: "Can I get a PNG back at a bigger size later?",
          answer:
            "Yes. Because the SVG is vector, you can export it at any size with [SVG to PNG](/svg-to-png) without blur. To tidy the SVG code first, run it through [SVG Optimizer](/svg-optimizer).",
        },
      ],
    },
  },
  {
    slug: "jpg-to-svg",
    baseToolId: "image-to-svg",
    label: "JPG to SVG",
    toolProps: { format: "jpg" },
    definition: {
      name: "JPG to SVG",
      description: "Trace a JPG logo, scan or drawing into SVG, with smoothing that cleans up JPEG compression blocks.",
      seoTitle: "JPG to SVG Converter: JPEG to Vector",
      seoDescription: "Convert JPG to SVG with smoothing that cleans up JPEG blocks, so logos, scans and sketches trace into clean vector shapes. No upload.",
      keywords: ["jpg to svg", "jpeg to svg", "convert jpg to svg", "jpg to svg converter", "jpg to vector", "jpg logo to svg", "scan to svg"],
      seoH1: "JPG to SVG Converter",
      introParagraph:
        "Convert JPG to SVG when the only copy of a logo, stamp, sketch or signature is a JPEG, perhaps from an old website, an email signature or a phone photo of a drawing. JPEG compression leaves faint blocks and colour speckles around edges, and a tracer turns every speck into its own little shape. This page therefore starts with a little smoothing and a stronger speck filter, which wipe out compression noise before tracing so the outlines come out clean. Raise Smoothing further for heavily compressed images, or lower Colours to merge shades that should be one colour. For a pen drawing or a signature photographed on paper, Line art (B/W) separates the ink from the paper with a threshold you can move until thin strokes stay joined, and Remove background colour drops the paper entirely. Photos can be traced with the Posterised preset for an illustrated look, though the file gets large. The SVG keeps the JPG's original dimensions, and nothing leaves your device.",
      howTo: {
        name: "How to Convert JPG to SVG",
        description: "Trace a JPG into a vector SVG in three steps.",
        steps: [
          { name: "Add the JPG", text: "Drop the JPG or JPEG file on the page, or click to choose it." },
          { name: "Clean up the trace", text: "Raise Smoothing and Ignore specks under until the specks disappear, or pick Line art (B/W) for drawings." },
          { name: "Download the SVG", text: "Switch between SVG and Original to compare, then click .svg." },
        ],
      },
      faqs: [
        {
          question: "Why does my JPG trace look speckled?",
          answer:
            "JPEG compression adds small blocks and stray colours near edges, and the tracer outlines each one. Raise Smoothing to 2 or 3, raise Ignore specks under, and lower Colours. Starting from the largest, least-compressed copy of the image you have helps most.",
        },
        {
          question: "How do I turn a photographed signature into an SVG?",
          answer:
            "Choose Line art (B/W), move Ink threshold until the strokes are solid without picking up paper texture, and tick Remove background colour so only the ink remains. Crop the photo tightly around the signature first for the cleanest result.",
        },
        {
          question: "Is JPG or PNG better for converting to SVG?",
          answer:
            "PNG, when you have it: it has no compression noise, so edges are crisp and transparent areas stay transparent. A JPG works well too with some smoothing. If you have both, use the PNG on the [PNG to SVG](/png-to-svg) page.",
        },
        {
          question: "Is my JPG uploaded?",
          answer:
            "No. The image is traced in your browser and the SVG is created on your device, so logos and signatures stay private.",
        },
      ],
    },
  },
];
