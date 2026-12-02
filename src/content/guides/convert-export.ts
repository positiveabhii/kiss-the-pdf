import type { Guide } from "./types";

export const convertExportGuides: Guide[] = [
  {
    slug: "how-to-make-a-photo-album-pdf",
    toolId: "photo-album-pdf",
    title: "How to Make a Photo Album PDF (Free, Photos Stay on Your Device)",
    seoTitle: "How to Make a Photo Album PDF Online (Free, No Upload)",
    description:
      "Turn up to 150 photos into a PDF photo album: 1 to 9 photos per page, A4 or Letter, margins, captions and background color. Free, and nothing is uploaded.",
    summary:
      "To make a photo album PDF, open KissThePDF's Photo Album PDF tool, add your photos, put them in order with the Up and Down buttons, then pick photos per page, page size, orientation, margins and captions. Check the page 1 preview, click **Create album** and download the PDF.",
    published: "2026-11-17",
    sections: [
      {
        heading: "Create a PDF photo album online in 4 steps",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Add your photos",
                text: "Open [Photo Album PDF](/photo-album-pdf) and drop your photos onto **Select photos**, or click it to browse. JPG, PNG, WebP, GIF, BMP, TIFF and SVG all work, up to 150 photos and 25 MB per photo. They are read by your browser and never uploaded.",
              },
              {
                title: "Put the photos in order",
                text: "Each photo appears as a card. Use **Up** and **Down** on a card to move it, or remove one you do not want. The album follows this order, left to right and top to bottom.",
              },
              {
                title: "Choose the layout",
                text: "Set **Photos per page** (1, 2, 4, 6 or 9), **Page size** (A4 or Letter), **Orientation**, **Photo placement**, **Margin**, **Gap between photos** and **Background**. The **Page 1 preview** updates as you go and shows how many pages the album will have.",
              },
              {
                title: "Create and download the album",
                text: "Click **Create album**. When it is ready, download **photo-album.pdf**.",
              },
            ],
          },
          {
            type: "tip",
            text: "Tick **Add captions** to print a line of text under each photo. Captions start as the file name, so rename them in the box under each card: a date, a place or who is in the picture.",
          },
        ],
      },
      {
        heading: "Which layout should I pick?",
        blocks: [
          {
            type: "list",
            items: [
              "**1 per page, landscape:** a portfolio, a slideshow to send by email, or prints you want as large as possible.",
              "**2 per page, portrait:** a classic photo book spread, two landscape photos stacked.",
              "**4 per page:** the default; good for family and holiday albums.",
              "**6 or 9 per page:** a compact overview of an event or a product catalog. For hundreds of small thumbnails, a [Contact Sheet PDF](/contact-sheet-pdf) fits more on a page.",
            ],
          },
        ],
      },
      {
        heading: "Fit whole photo or fill cell?",
        blocks: [
          {
            type: "p",
            text: "**Fit whole photo** shows every photo uncropped, so a portrait photo in a wide cell has empty space at its sides in the background color. **Fill cell (crop)** fills each cell edge to edge and trims what sticks out, which gives a neat grid but can cut off heads and edges. If your photos mix portrait and landscape, start with Fit whole photo and check the preview.",
          },
        ],
      },
      {
        heading: "Making a wedding or photo book PDF for printing",
        blocks: [
          {
            type: "p",
            text: "Photos are stored at up to 2,400 pixels on their long side. A photo filling a whole A4 page prints at about 200 DPI, which looks good in a photo book; at 2 or more photos per page each one is well above 300 DPI. Use a margin of at least 5 mm if your printer cannot print to the edge, and a white background unless your print shop asks otherwise.",
          },
          {
            type: "p",
            text: "Album makers and print shops that want one large PDF usually accept A4 or Letter. If they need another size, open the finished album in [Resize PDF](/resize-pdf) or [A3 PDF](/a3-pdf).",
          },
        ],
      },
      {
        heading: "Making the PDF album smaller to share",
        blocks: [
          {
            type: "p",
            text: "An album of many high-resolution photos can be large. If it is too big to email, run it through [Compress PDF](/compress-pdf). For a quick one-photo-per-page PDF without layout options, [Images to PDF](/images-to-pdf) is simpler.",
          },
        ],
      },
      {
        heading: "Things to know before you start",
        blocks: [
          {
            type: "list",
            items: [
              "Animated GIFs and multi-page TIFFs contribute only their first frame or page.",
              "Captions support Western European characters; letters from other scripts print as “?”.",
              "Very large photos are scaled down to 2,400 px on the long side; smaller photos are not enlarged.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How many photos can I put in one PDF album?",
        answer: "Up to 150 photos, each up to 25 MB. For more, make two albums and join them with [Merge PDF](/merge-pdf).",
      },
      {
        question: "Can I use iPhone HEIC photos?",
        answer: "Not directly. Supported formats are JPG, PNG, WebP, GIF, BMP, TIFF and SVG. Export HEIC photos as JPG first (on an iPhone, set Camera → Formats → Most Compatible, or share them as JPG).",
      },
      {
        question: "Are my photos uploaded to a server?",
        answer: "No. The album is built in your browser, so your photos never leave your device.",
      },
      {
        question: "Will the photos lose quality?",
        answer: "Photos larger than 2,400 px on the long side are scaled down to that size, which still prints at about 200 DPI across a full A4 page and over 300 DPI at 2 or more photos per page. Smaller photos are kept as they are.",
      },
      {
        question: "Can I add a caption to each photo?",
        answer: "Yes. Tick **Add captions** and edit the text box under each photo card.",
      },
    ],
    relatedGuides: ["how-to-combine-images-into-one-pdf", "how-to-convert-jpg-to-pdf", "how-to-convert-png-to-pdf", "how-to-convert-pdf-to-a4", "how-to-add-margins-to-pdf"],
  },
  {
    slug: "how-to-convert-pdf-to-tiff",
    toolId: "pdf-to-tiff",
    title: "How to Convert PDF to TIFF (Multi-Page or One File per Page)",
    seoTitle: "How to Convert PDF to TIFF Free (Multi-Page TIFF)",
    description:
      "Convert PDF pages to TIFF at 72–600 DPI, as one multi-page TIFF or one file per page, with lossless compression. Free, and your PDF is never uploaded.",
    summary:
      "To convert a PDF to TIFF, open KissThePDF's PDF to TIFF tool, choose your PDF, pick the pages, set the resolution (72, 150, 300 or 600 DPI), choose one multi-page TIFF or one TIFF per page, and click **Convert to TIFF**. The PDF is converted in your browser, never uploaded.",
    published: "2026-11-17",
    sections: [
      {
        heading: "Convert PDF to TIFF in 4 steps",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Choose your PDF",
                text: "Open [PDF to TIFF](/pdf-to-tiff) and drop your PDF onto **Select PDF to convert to TIFF**, or click to browse. PDFs up to 40 MB are supported.",
              },
              {
                title: "Pick the pages",
                text: "Leave **All pages** selected, or choose **Selected** and click page thumbnails, or **Page range** and type something like 1-3, 7.",
              },
              {
                title: "Set resolution, output and compression",
                text: "Under **Resolution (DPI)** pick 72, 150, 300 (the default) or 600. Under **Output** choose **One multi-page TIFF** or **One TIFF per page (ZIP)**. Under **Compression** keep **Deflate (lossless, smaller)** unless an old program cannot open the file.",
              },
              {
                title: "Convert and download",
                text: "Click **Convert to TIFF**. When it finishes, click **Download TIFF** (a single .tif file) or **Download TIFFs (ZIP)** for one file per page.",
              },
            ],
          },
          {
            type: "tip",
            text: "Converting many pages at 600 DPI is slow and uses a lot of memory. For more than a handful of pages, 300 DPI is usually the better choice.",
          },
        ],
      },
      {
        heading: "Multi-page TIFF or one TIFF per page?",
        blocks: [
          {
            type: "p",
            text: "A **multi-page TIFF** keeps the whole document in one .tif file, like the original PDF. Document management systems, scanning archives and many e-filing portals expect this. **One TIFF per page** gives you separate images in a ZIP, which is easier when each page goes to a different place, or when an image editor only shows the first page of a multi-page file.",
          },
        ],
      },
      {
        heading: "Which DPI should I choose?",
        blocks: [
          {
            type: "list",
            items: [
              "**72 DPI:** small files for viewing on screen only.",
              "**150 DPI:** readable text at modest size; fine for previews and most uploads.",
              "**300 DPI:** the standard for printing and for archives. Choose this if a form or portal does not say otherwise.",
              "**600 DPI:** fine print, small type or detailed drawings. Files get about four times bigger than at 300 DPI.",
            ],
          },
        ],
      },
      {
        heading: "TIFF vs TIF: is there a difference?",
        blocks: [
          {
            type: "p",
            text: "No. TIFF (Tagged Image File Format) is the format; .tif and .tiff are two spellings of the same file extension. This tool saves files as .tif, which every program that reads TIFF accepts. If a website insists on .tiff, renaming the file is safe.",
          },
        ],
      },
      {
        heading: "What kind of TIFF does this tool create?",
        blocks: [
          {
            type: "p",
            text: "Pages are saved as 24-bit color (RGB) images with the chosen DPI recorded in the file, compressed with lossless Deflate or left uncompressed. Deflate TIFFs open in Photoshop, GIMP, Mac Preview, Windows Photos and most scanner software. An uncompressed page is much larger: about 25 MB for a Letter page at 300 DPI.",
          },
          {
            type: "p",
            text: "Fax services and some court systems want black-and-white TIFF with CCITT Group 4 compression. This tool does not produce that format; if a system rejects the color TIFF, check its requirements, as many accept PDF or standard TIFF as well.",
          },
        ],
      },
      {
        heading: "Convert TIFF back to PDF",
        blocks: [
          {
            type: "p",
            text: "To go the other way, [TIFF to PDF](/tiff-to-pdf) turns single or multi-page TIFF files back into a PDF. If you need other image formats, use [PDF to PNG](/pdf-to-png), [PDF to JPG](/pdf-to-jpg) or [PDF to Images ZIP](/pdf-to-images-zip).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is this PDF to TIFF converter free?",
        answer: "Yes. No sign-up, no watermark and no daily limit. PDFs up to 40 MB are supported.",
      },
      {
        question: "Is my PDF uploaded to convert it?",
        answer: "No. The pages are rendered and encoded as TIFF inside your browser, so the file never leaves your device.",
      },
      {
        question: "Can I convert only some pages to TIFF?",
        answer: "Yes. Choose **Selected** and click the thumbnails you want, or **Page range** and type the pages, for example 2-5, 9.",
      },
      {
        question: "Is the TIFF lossless?",
        answer: "Yes. Both Deflate and None are lossless. The page is drawn at the DPI you pick, so choose 300 or 600 DPI for sharp text.",
      },
      {
        question: "Can I convert a password-protected PDF to TIFF?",
        answer: "Remove the password first with [Remove PDF Password](/remove-pdf-password), then convert it.",
      },
    ],
    relatedGuides: ["how-to-convert-pdf-to-png", "how-to-convert-tiff-to-pdf", "how-to-resize-pdf-pages", "how-to-remove-password-from-pdf"],
  },
  {
    slug: "how-to-convert-pdf-to-png",
    toolId: "pdf-to-png",
    title: "How to Convert PDF to PNG (With a Transparent Background)",
    seoTitle: "How to Convert PDF to PNG Online (Free, Transparent)",
    description:
      "Convert PDF pages to PNG images at up to 600 DPI, with a white or transparent background. Pick all pages or just a few. Free, and nothing is uploaded.",
    summary:
      "To convert a PDF to PNG, open KissThePDF's PDF to PNG tool, choose your PDF, select the pages, pick a resolution (72 to 600 DPI) and a white or transparent background, then click **Convert to PNG**. One page downloads as a PNG; several pages download as a ZIP.",
    published: "2026-11-17",
    sections: [
      {
        heading: "Convert PDF to PNG online in 4 steps",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Choose your PDF",
                text: "Open [PDF to PNG](/pdf-to-png) and drop your file onto **Select PDF to convert to PNG**, or click to browse. PDFs up to 40 MB are supported, and the file stays on your device.",
              },
              {
                title: "Select the pages",
                text: "Keep **All pages**, or switch to **Selected** and click the thumbnails you want, or **Page range** to type pages such as 1, 3-5.",
              },
              {
                title: "Pick resolution and background",
                text: "Under **Resolution (DPI)** choose 72, 150, 300 (the default) or 600. Under **Background** choose **White** or **Transparent**.",
              },
              {
                title: "Convert and download",
                text: "Click **Convert to PNG**. Download a single PNG, or **Download PNGs (ZIP)** when you converted more than one page.",
              },
            ],
          },
          {
            type: "tip",
            text: "Need one image of a single slide or diagram? Choose **Selected**, click just that page, and you get one PNG with no ZIP to unpack.",
          },
        ],
      },
      {
        heading: "PDF to PNG with a transparent background",
        blocks: [
          {
            type: "p",
            text: "Choose **Transparent** under Background and areas of the page with nothing drawn on them are left see-through, which is useful for logos, signatures and diagrams you want to place on a colored slide or website.",
          },
          {
            type: "p",
            text: "If the PNG still comes out white, the PDF itself contains a white box behind the content. Word, PowerPoint and many scanners add one. Transparency cannot remove what is drawn on the page; in that case, remove the white in an image editor such as GIMP or Photopea with a color-to-alpha or magic-wand step.",
          },
        ],
      },
      {
        heading: "Which resolution should I choose?",
        blocks: [
          {
            type: "list",
            items: [
              "**72 DPI:** thumbnails and quick previews.",
              "**150 DPI:** web pages, chat messages and documents viewed on screen.",
              "**300 DPI:** printing, presentations and anything you will zoom into.",
              "**600 DPI:** small text or fine line art. Files are about four times the size of 300 DPI.",
            ],
          },
        ],
      },
      {
        heading: "PNG, JPG or WebP?",
        blocks: [
          {
            type: "p",
            text: "PNG is lossless, so text and sharp lines stay crisp, and it supports transparency. That makes it the best choice for text pages, charts and screenshots. For photo-heavy pages, [PDF to JPG](/pdf-to-jpg) or [PDF to WebP](/pdf-to-webp) make much smaller files. For archives and print workflows that require TIFF, use [PDF to TIFF](/pdf-to-tiff).",
          },
        ],
      },
      {
        heading: "Get the original images instead of page screenshots",
        blocks: [
          {
            type: "p",
            text: "PDF to PNG draws each whole page as one picture. If you only want the photos embedded in the PDF at their original resolution, use [Extract Images from PDF](/extract-images-from-pdf) instead.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is PDF to PNG free?",
        answer: "Yes. No account, no watermark and no limit on the number of conversions. Each PDF can be up to 40 MB.",
      },
      {
        question: "Is my PDF uploaded?",
        answer: "No. Pages are rendered by your browser, so the PDF never leaves your device.",
      },
      {
        question: "Why is my transparent PNG still white?",
        answer: "The PDF contains a white shape behind the content, which many apps add when exporting. Only truly empty areas become transparent.",
      },
      {
        question: "How do I convert many pages at once?",
        answer: "Keep **All pages** selected. Every page becomes its own PNG, downloaded together in one ZIP. Above about 40 pages, lower the DPI to keep it fast.",
      },
      {
        question: "Can I convert PNG back to PDF?",
        answer: "Yes, with [PNG to PDF](/png-to-pdf).",
      },
    ],
    relatedGuides: ["how-to-convert-pdf-to-tiff", "how-to-convert-png-to-pdf", "how-to-combine-images-into-one-pdf", "how-to-view-pdf-in-full-screen"],
  },
  {
    slug: "how-to-convert-pdf-to-word",
    toolId: "pdf-to-word",
    title: "How to Convert a PDF to an Editable Word Document (Without Uploading It)",
    seoTitle: "How to Convert PDF to Word Without Uploading (Free)",
    description:
      "Convert a PDF to an editable Word (.docx) file in your browser. Keeps headings, bold, lists and images. Free, no sign-up, no watermark, nothing uploaded.",
    summary:
      "To convert a PDF to Word, open KissThePDF's PDF to Word tool, choose your PDF, pick the pages and whether to include images, then click **Convert to Word** and download the .docx. Headings, bold, italic and simple lists are kept, the layout is approximated, and the file is never uploaded.",
    published: "2026-12-02",
    sections: [
      {
        heading: "Convert PDF to Word online in 4 steps",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Choose your PDF",
                text: "Open [PDF to Word](/pdf-to-word) and drop your file onto **Select a PDF file**, or click **Choose file** to browse. The PDF is read by your browser and stays on your device.",
              },
              {
                title: "Pick the pages",
                text: "Under **Options**, leave **Pages** blank to convert the whole document, or type the pages you need, such as 1-3, 5, 8- (8- means page 8 to the end).",
              },
              {
                title: "Decide about images",
                text: "Keep **Include images, placed roughly where they appear** ticked to carry the pictures across. Untick it when you only want the text, which also gives a smaller file.",
              },
              {
                title: "Convert and download",
                text: "Click **Convert to Word**. When **Word document ready** appears, read the summary of words, paragraphs, headings and list items, then click **Download .docx**.",
              },
            ],
          },
          {
            type: "tip",
            text: "Open the .docx next to the original PDF and compare them once before you start editing. It takes a minute and shows you straight away where the layout was simplified.",
          },
        ],
      },
      {
        heading: "What is kept in the Word file",
        blocks: [
          {
            type: "p",
            text: "A PDF records where each character sits on the page, not how the document is structured. The converter works the structure out again, so you get real paragraphs you can edit instead of one text box per line.",
          },
          {
            type: "list",
            items: [
              "**Paragraphs:** lines are joined back into paragraphs that reflow when you edit them.",
              "**Headings:** text that is clearly larger than the body text becomes a Word heading, in up to three levels.",
              "**Bold and italic:** kept, based on the fonts used in the PDF.",
              "**Lists:** simple bulleted and numbered lists become Word lists, and a list that starts at 3 still starts at 3.",
              "**Page breaks:** each PDF page starts on a new page in Word.",
              "**Images:** placed in the text roughly where they appear and scaled to fit, when the option is ticked.",
            ],
          },
        ],
      },
      {
        heading: "What does not convert exactly",
        blocks: [
          {
            type: "p",
            text: "The result is an editable document, not a copy of the page. These are the limits to expect:",
          },
          {
            type: "list",
            items: [
              "**Tables:** the text of each row is kept, but as plain paragraphs, not a Word table.",
              "**Multi-column pages and forms:** these also come out as plain paragraphs, so check the reading order.",
              "**Fonts:** replaced with one standard font, so line breaks and page lengths will differ from the PDF.",
              "**Headers, footers and page numbers:** they arrive as ordinary text in the body, and you may want to delete them.",
              "**Rotated text:** a diagonal watermark or a sideways label is left out, and the tool tells you how many pieces it skipped.",
            ],
          },
          {
            type: "p",
            text: "If the layout matters more than the wording, for example a brochure or a form, it is usually better to keep the PDF and change it directly with [Edit PDF](/edit-pdf). If you only need the words, [PDF to TXT](/pdf-to-txt) gives you plain text, and its Keep layout option keeps table columns lined up with spaces.",
          },
        ],
      },
      {
        heading: "How to convert a scanned PDF to Word",
        blocks: [
          {
            type: "p",
            text: "A scanned PDF is a set of photos of pages. It has no text to convert, so the tool shows **No text found** and makes no file instead of handing you an empty document. Recognise the text first:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Run OCR on the scan",
                text: "Open [OCR PDF](/ocr-pdf), choose the scan, tick the languages it contains and click **Make PDF searchable**. Download the searchable PDF.",
              },
              {
                title: "Convert the searchable PDF",
                text: "Bring that new file back to PDF to Word and convert it as usual. The recognised text becomes editable paragraphs.",
              },
            ],
          },
          {
            type: "p",
            text: "Expect plainer formatting and a few misread words from a scan, so proofread names and numbers. The full OCR steps are in [how to make a scanned PDF searchable](/guides/how-to-make-a-scanned-pdf-searchable). When only some pages are scanned, the tool lists the page numbers that had no text.",
          },
        ],
      },
      {
        heading: "Convert PDF to Word without uploading the file",
        blocks: [
          {
            type: "p",
            text: "Most online converters send your PDF to a server and return the Word file. Here the PDF is read and the .docx is built inside your browser, so contracts, CVs and statements never leave your device. There is no sign-up and no watermark. The download is a standard .docx that opens in Microsoft Word, LibreOffice Writer and Google Docs.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is PDF to Word free?",
        answer: "Yes. There is no account, no watermark and no limit on the number of conversions.",
      },
      {
        question: "Is my PDF uploaded?",
        answer: "No. The PDF is read and the Word file is built in your browser, so the document never leaves your device.",
      },
      {
        question: "Will the Word file look exactly like my PDF?",
        answer: "No. Text, headings, bold and italic, simple lists and images are rebuilt so you can edit them, but the layout is approximated. Tables, forms and multi-column pages become plain paragraphs, and fonts are replaced with a standard one.",
      },
      {
        question: "Why does it say no text was found?",
        answer: "The PDF is scanned, so its pages are pictures of text. Run it through [OCR PDF](/ocr-pdf) first, then convert the searchable PDF it gives you.",
      },
      {
        question: "Can I convert only a few pages?",
        answer: "Yes. Type them in **Pages**, for example 2-4, 7. To save those pages as a separate PDF instead, use [Extract PDF Pages](/extract-pdf-pages).",
      },
      {
        question: "Which apps can open the .docx?",
        answer: "Microsoft Word, LibreOffice Writer, Google Docs and Apple Pages all open it. It is the standard Word format, not a special one.",
      },
    ],
    relatedGuides: ["how-to-make-a-scanned-pdf-searchable", "how-to-edit-a-pdf", "how-to-extract-pages-from-pdf", "how-to-convert-pdf-to-png"],
  },
  {
    slug: "how-to-make-a-scanned-pdf-searchable",
    toolId: "ocr-pdf",
    title: "How to Make a Scanned PDF Searchable with OCR (Without Uploading It)",
    seoTitle: "How to Make a Scanned PDF Searchable (Free OCR)",
    description:
      "Make a scanned PDF searchable with free OCR that runs in your browser. Adds an invisible text layer in 8 languages, plus a .txt copy. Nothing is uploaded.",
    summary:
      "To make a scanned PDF searchable, open KissThePDF's OCR PDF tool, choose the scan, tick the languages in the document and click **Make PDF searchable**. You get the same pages with an invisible text layer you can search, select and copy, plus the text as a .txt file. The document is not uploaded.",
    published: "2026-12-02",
    sections: [
      {
        heading: "OCR a scanned PDF online in 4 steps",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Choose your scanned PDF",
                text: "Open [OCR PDF](/ocr-pdf) and drop your file onto **Select a PDF file**, or click **Choose file** to browse. The pages are read on your device.",
              },
              {
                title: "Tick the languages",
                text: "Under **Languages in the document**, tick every language that appears: English, Hindi, Spanish, French, German, Portuguese, Indonesian or Italian. English is ticked to start with. Pick only the ones you need, because each extra language makes recognition slower.",
              },
              {
                title: "Run OCR",
                text: "Click **Make PDF searchable**. Progress is shown page by page, usually a few seconds per page on a laptop and longer on a phone. You can cancel at any time.",
              },
              {
                title: "Download the result",
                text: "Click **Download searchable PDF**. To take just the words, use **Download text (.txt)** or **Copy text** under the preview.",
              },
            ],
          },
          {
            type: "tip",
            text: "Not sure whether a PDF is scanned? Try to select a word with your mouse. If you can only draw a box over the page, like on a photo, it is a scan and needs OCR.",
          },
        ],
      },
      {
        heading: "What you get after OCR",
        blocks: [
          {
            type: "list",
            items: [
              "**A searchable PDF:** the original page images are left untouched and the recognised words are added as invisible text on top of them, in the same positions. The pages look exactly as before, but Ctrl+F, select and copy now work.",
              "**A plain text file:** all the recognised text, with a separator line before each page so you know where it came from.",
              "**A page report:** the tool tells you which pages it found hard to read (confidence under 60%), which had no text at all, and which were skipped.",
            ],
          },
          {
            type: "p",
            text: "Once the PDF has a text layer, the other text tools work on it: find words with [PDF Search](/pdf-search), pull the text out again with [PDF to TXT](/pdf-to-txt), or turn it into an editable document with [PDF to Word](/pdf-to-word).",
          },
        ],
      },
      {
        heading: "How to get more accurate OCR",
        blocks: [
          {
            type: "p",
            text: "The tool reads each page as it is. It does not straighten, sharpen or clean the scan first, so the quality of the result depends on the quality of the scan.",
          },
          {
            type: "list",
            items: [
              "**Scan sharp and straight:** 300 DPI is a good setting for normal print. Blurry phone photos, tilted pages and shadows cause most mistakes.",
              "**Turn pages the right way up:** fix sideways or upside-down pages with [Rotate PDF](/rotate-pdf) before you run OCR.",
              "**Tick the right languages:** a Hindi page read as English comes out as nonsense. For mixed documents, tick each language that appears.",
              "**Expect less from handwriting:** the engine is built for printed text. Handwriting, very small print and decorative fonts are often misread.",
            ],
          },
          {
            type: "p",
            text: "OCR makes mistakes even on good scans, typically in names, numbers and similar-looking characters such as 0 and O. Check anything important against the page before relying on it.",
          },
        ],
      },
      {
        heading: "Can I edit the text of a scanned PDF after OCR?",
        blocks: [
          {
            type: "p",
            text: "Not in place. OCR makes a scan searchable and copyable, but what you see on each page is still the original picture, so the printed words cannot be retyped. You have two honest options:",
          },
          {
            type: "list",
            items: [
              "**Rewrite the document:** run the searchable PDF through [PDF to Word](/pdf-to-word) to get the recognised text as an editable .docx. The steps are in [how to convert a PDF to Word](/guides/how-to-convert-pdf-to-word).",
              "**Add to the page:** use [Edit PDF](/edit-pdf) to put new text, highlights or notes on top of the scan.",
            ],
          },
        ],
      },
      {
        heading: "Pages that already have text",
        blocks: [
          {
            type: "p",
            text: "Pages with selectable text are skipped, so a file that mixes typed and scanned pages only has the scanned ones read. If every page already has text, the tool says so instead of giving you an unchanged file.",
          },
          {
            type: "p",
            text: "Tick **Force OCR on all pages** only when the existing text is wrong or garbled, for example after a poor earlier OCR pass. It adds a second text layer to those pages, so a search there can match twice.",
          },
        ],
      },
      {
        heading: "OCR a PDF without uploading it",
        blocks: [
          {
            type: "p",
            text: "Text recognition runs in your browser with the Tesseract engine, so the PDF, its page images and the recognised text stay on your device. Two things are downloaded: the OCR engine, from this site, and the language files you tick, from the jsDelivr CDN. Each language is a 1 to 3 MB download the first time, and your browser keeps it for later runs. Nothing from your document is sent with those requests.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is OCR PDF free?",
        answer: "Yes. There is no account, no watermark and no limit on the number of files.",
      },
      {
        question: "Is my scanned document uploaded?",
        answer: "No. The pages are read in your browser. Only the OCR engine and the language files you select are downloaded, and your browser stores them for next time.",
      },
      {
        question: "Does OCR change how my PDF looks?",
        answer: "No. The original pages are kept as they are. The recognised words are added as invisible text over the same positions.",
      },
      {
        question: "Which languages can it read?",
        answer: "English, Hindi, Spanish, French, German, Portuguese, Indonesian and Italian. You can tick more than one for mixed documents.",
      },
      {
        question: "Why did OCR find no text?",
        answer: "Usually the wrong language is ticked, or the scan is blurry, very faint or sideways. Fix the scan or the language and run it again. When nothing is recognised, no searchable PDF is made, because it would be the same as your original.",
      },
      {
        question: "Can I OCR a photo or a JPG?",
        answer: "Turn it into a PDF first with [JPG to PDF](/jpg-to-pdf), then run OCR on that PDF.",
      },
    ],
    relatedGuides: ["how-to-convert-pdf-to-word", "how-to-convert-jpg-to-pdf", "how-to-combine-images-into-one-pdf", "how-to-edit-a-pdf"],
  },
];
