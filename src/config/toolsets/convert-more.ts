import type { ToolDefinition } from "@/types";

/**
 * More "Convert" tools: Word to PDF, CSV to PDF and PDF to Excel. Components
 * live in src/features/tools/convert/ (registry.ts there); search copy in
 * src/config/seo/tool-metadata.newtools.data.ts.
 */
export const convertMoreTools: ToolDefinition[] = [
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    description: "Turn a Word document (.docx) into a PDF in your browser, without Microsoft Office or uploading it.",
    category: "Convert",
    href: "/word-to-pdf",
    icon: "FileType",
    status: "implemented",
    seoTitle: "Word to PDF Without Office or Upload – Free",
    seoDescription: "Convert Word to PDF free without Microsoft Office: open a .docx, check every page in the preview and save a PDF. Nothing is uploaded.",
    keywords: ["word to pdf", "docx to pdf", "convert word to pdf without office", "word to pdf without uploading", "word to pdf free", "save docx as pdf"],
    seoH1: "Word to PDF Without Microsoft Office",
    seoH2s: ["How to Convert Word to PDF", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert Word to PDF without Microsoft Office and without uploading the file. Open a .docx and the open-source [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) library draws it on this page: text, headings, lists, tables, pictures, page size and orientation, margins, headers and footers. The tool then cuts the content into real pages and you check every one in the preview before saving. Save as PDF hands the pages to your browser's own print engine, the same one that prints web pages, so the PDF keeps selectable, searchable text and each section keeps its page size, including landscape sections. Before you save, the tool tells you what may not match Word for this particular file: fonts that aren't installed on your device, charts and SmartArt it can't draw, text boxes placed approximately and page-number fields. Pages can break a few lines earlier or later than in Word because the browser lays them out. Old .doc, .odt and .rtf files must be saved as .docx first, and password-protected documents must be unlocked in Word. Files up to 50 MB are read on your device only.",
    features: [
      "Kept: text, headings, bold and italic, lists, tables, pictures, headers and footers",
      "Page size, margins and landscape sections kept, one PDF page size per section",
      "Preview of every page before you save",
      "Per-file warnings: missing fonts, charts, SmartArt, text boxes, page-number fields",
      "Selectable, searchable text in the PDF",
      "Not supported: .doc, .odt, .rtf and password-protected files (save as .docx first)",
    ],
    howTo: {
      name: "How to Convert Word to PDF",
      description: "Turn a .docx into a PDF in your browser in three steps.",
      steps: [
        { name: "Open the Word file", text: "Drop a .docx on the page or click to choose it. It is read on your device and never uploaded." },
        { name: "Check the preview", text: "Scroll through the pages and read any notes about fonts or objects that may look different from Word." },
        { name: "Save as PDF", text: "Click Save as PDF and choose Save as PDF (or Microsoft Print to PDF) as the printer in the dialog that opens." },
      ],
    },
    faqs: [
      {
        question: "How do I convert Word to PDF without Microsoft Office?",
        answer:
          "Open the .docx here, check the preview and click Save as PDF, then pick Save as PDF as the printer. No Office, add-in or account is needed: the document is drawn by your browser from the file itself. LibreOffice Writer (free) and Google Docs can also export PDFs, but Google Docs needs the file uploaded to Google Drive first.",
      },
      {
        question: "Is my document uploaded anywhere?",
        answer:
          "No. The .docx is read and drawn in your browser, and the PDF is written by your browser's print engine on your device. Nothing is sent to a server, so confidential contracts, CVs and letters stay on your computer.",
      },
      {
        question: "Will the PDF look exactly like the Word document?",
        answer:
          "Close, but not always exact. Text, headings, lists, tables, pictures, margins and headers and footers come through. Page breaks can fall a few lines differently, fonts you don't have installed are replaced with similar ones, and charts, SmartArt and some text boxes can't be drawn. The tool lists what applies to your file before you save, and the preview shows every page.",
      },
      {
        question: "Can I convert an old .doc file?",
        answer:
          "Not directly. The old Word 97–2003 .doc format is a different, binary file format this tool can't read. Open it in Word, LibreOffice Writer or Google Docs, save it as .docx, and convert that. The same goes for .odt and .rtf files.",
      },
      {
        question: "Why does it open a print dialog instead of downloading?",
        answer:
          "Your browser's print engine makes the best PDF a web page can: real text you can select and search, sharp vector shapes and the exact page sizes the document uses. In the dialog, choose Save as PDF (Chrome, Edge, Firefox, Safari) or Microsoft Print to PDF (Windows) and click Save.",
      },
      {
        question: "Does it work with password-protected Word files?",
        answer:
          "No. A password-protected .docx is encrypted, so its content can't be read without Word. Open it in Word, remove the password under File › Info › Protect Document, save, and convert that copy.",
      },
      {
        question: "Does it work on a phone?",
        answer:
          "Yes. Open the .docx in your mobile browser, check the preview, tap Save as PDF and use the print sheet's Save or Share as PDF option. Long documents are easier to check on a larger screen.",
      },
    ],
    relatedTools: ["pdf-to-word", "merge-pdf", "compress-pdf", "protect-pdf", "html-to-pdf", "text-to-pdf"],
  },
  {
    id: "csv-to-pdf",
    name: "CSV to PDF",
    description: "Turn CSV data into a clean PDF report: pick columns, page size and one of 24 styles, with the header on every page.",
    category: "Convert",
    href: "/csv-to-pdf",
    icon: "Sheet",
    status: "implemented",
    seoTitle: "CSV to PDF Report – Free, Styled, No Upload",
    seoDescription: "Convert CSV to PDF online: choose columns, page size and one of 24 report styles, with the header row on every page. Nothing is uploaded.",
    keywords: ["csv to pdf", "convert csv to pdf", "csv to pdf report", "csv to pdf online free", "print csv as table", "csv to pdf landscape"],
    seoH1: "CSV to PDF Report Maker",
    seoH2s: ["How to Convert CSV to a PDF Report", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert CSV to PDF and get a tidy, printable report instead of a raw spreadsheet dump. Drop a CSV or TSV file, paste cells copied from Excel or Google Sheets, or try the sample. The delimiter and encoding are detected for you. Choose which columns to include, give the report a title and subtitle, and pick A4, Letter, Legal, A3 or A5 in portrait or landscape. The header row can repeat at the top of every page, number columns can be right-aligned, and Fit to page width shrinks the text just enough for every column to fit, so nothing is cut off at the edge. Long cells wrap inside their column and every page is numbered Page 1 of N. Twenty-four report styles, from board navy and ledger stripes to an ink-saving black-and-white grid and a journal table, change only the look, never your data. The live preview is the first page drawn by the same code that builds the PDF, and the PDF holds real text you can select and search. The CSV is read in your browser and never uploaded; one PDF holds up to 50,000 rows.",
    features: [
      "Choose which columns to include; header row on or off",
      "A4, Letter, Legal, A3 and A5, portrait or landscape",
      "Header row repeated on every page, Page 1 of N numbering",
      "Fit to page width, wrapping cells, right-aligned numbers",
      "24 report styles, live first-page preview",
      "Real, selectable text; up to 50,000 rows per PDF",
    ],
    howTo: {
      name: "How to Convert CSV to a PDF Report",
      description: "Make a PDF report from a CSV file in four steps.",
      steps: [
        { name: "Open the CSV", text: "Drop a CSV or TSV file, paste cells from a spreadsheet, or click Try sample data." },
        { name: "Choose columns and layout", text: "Untick the columns you don't need, then pick the page size, orientation, title and header options." },
        { name: "Pick a style", text: "Click Browse to open the report styles and choose one; the preview updates with your data." },
        { name: "Create the PDF", text: "Click Create PDF. The report is built in your browser and downloads straight away." },
      ],
    },
    faqs: [
      {
        question: "How do I convert a CSV file to a PDF report online?",
        answer:
          "Open the CSV here, untick any columns you don't want, choose the page size and a report style, and click Create PDF. The PDF downloads with a title, the header row on each page and page numbers. It's free, needs no sign-up, and the CSV never leaves your browser.",
      },
      {
        question: "My CSV has many columns. How do I fit them on the page?",
        answer:
          "Switch to Landscape and keep Fit to page width ticked: the text is shrunk just enough (down to 5 pt) for every column's longest word to fit, and long cells wrap. If the text gets too small, leave out columns you don't need or choose A3. Columns are never cut off or split onto separate pages.",
      },
      {
        question: "Can the header row repeat on every page?",
        answer:
          "Yes. Repeat the header row on every page is on by default, so each page of a long table starts with the column names. Untick First row is the header if your file has no header row.",
      },
      {
        question: "Which languages and characters are supported?",
        answer:
          "Noto Sans, the default font, covers Latin, Greek and Cyrillic alphabets, including accents such as é, ü and ł. Chinese, Japanese, Korean, emoji and scripts that need joining, such as Hindi or Arabic, aren't supported yet: such characters are replaced with “?” and the tool tells you how many, instead of hiding it.",
      },
      {
        question: "Is my data uploaded?",
        answer:
          "No. The CSV is read and the PDF is built with the open-source pdf-lib library in your browser. Nothing is sent to a server, so customer lists, payroll exports and bank statements stay on your device.",
      },
      {
        question: "Is there a row limit?",
        answer:
          "One PDF holds up to 50,000 rows, which is already well over a thousand pages. For larger exports, split the CSV or filter it first in the CSV Cleaner or CSV Viewer.",
      },
    ],
    relatedTools: ["pdf-to-excel", "csv-viewer", "csv-chart-maker", "csv-cleaner", "merge-pdf", "text-to-pdf"],
  },
  {
    id: "pdf-to-excel",
    name: "PDF to Excel",
    description: "Pull the tables out of a PDF into an Excel (.xlsx) or CSV file, with a preview of the rows and columns first.",
    category: "Convert",
    href: "/pdf-to-excel",
    icon: "Table2",
    status: "implemented",
    seoTitle: "PDF to Excel Converter – Free, No Upload (XLSX)",
    seoDescription: "Free PDF to Excel converter that never uploads your file: preview the rows and columns, then download .xlsx or CSV. Scans need OCR first.",
    keywords: ["pdf to excel", "pdf to xlsx", "convert pdf to excel without uploading", "pdf table to excel", "pdf to csv", "extract tables from pdf"],
    seoH1: "PDF to Excel Converter, Nothing Uploaded",
    seoH2s: ["How to Convert PDF to Excel", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert PDF to Excel in your browser: the tables in a PDF become rows and columns in an .xlsx workbook or a CSV file, and the PDF is never uploaded. The open-source [pdf.js](https://mozilla.github.io/pdf.js/) library reads where every piece of text sits on the page; the tool groups text on the same line into a row and finds the columns from the white space between them, so both ruled and unruled tables work. Numbers are stored as real numbers that sum and sort, including 1,234.50, (45) for negatives and 12%, while IDs with leading zeros stay text. Before downloading you see a preview grid of each page. Choose one sheet per page or all pages on one sheet, a page range such as 1-3, and whether to skip titles and paragraphs. Bank statements, invoices, price lists and reports exported from software convert best. Merged cells, cells whose text wraps onto two lines and charts come out imperfectly. Scanned PDFs are pictures with no text, so the tool says so and points you to [OCR PDF](/ocr-pdf) first.",
    features: [
      "Rows and columns found from text positions; ruled and unruled tables",
      "Excel .xlsx (one sheet per page or one sheet) or CSV",
      "Preview grid of every page before you download",
      "Numbers stored as numbers; leading zeros kept as text",
      "Page ranges such as 1-3, 5; option to skip non-table lines",
      "Scanned pages detected and pointed to OCR PDF, never faked",
    ],
    howTo: {
      name: "How to Convert PDF to Excel",
      description: "Turn the tables in a PDF into a spreadsheet in three steps.",
      steps: [
        { name: "Open the PDF", text: "Drop the PDF on the page or click to choose it. It is read in your browser, not uploaded." },
        { name: "Choose the format and pages", text: "Pick Excel .xlsx or CSV, a page range if you only need some pages, and one sheet per page or all on one sheet." },
        { name: "Preview and download", text: "Click Convert, check the preview grid page by page, then download the .xlsx or the CSV." },
      ],
    },
    faqs: [
      {
        question: "Is there a free way to convert a PDF to Excel without uploading it?",
        answer:
          "Yes. This converter runs entirely in your browser: open the PDF, click Convert to Excel, check the preview and download the .xlsx. The file never leaves your device, there is no sign-up or watermark, and you can confirm in your browser's Network tab that nothing is sent.",
      },
      {
        question: "Does it work on scanned PDFs?",
        answer:
          "Not directly. A scanned page is a picture with no text, so there is nothing to put in cells; the tool tells you which pages had no text instead of giving you an empty sheet. Run the file through [OCR PDF](/ocr-pdf) to add a text layer, then convert the OCR'd copy here.",
      },
      {
        question: "How accurate is the table detection?",
        answer:
          "Tables with clear white space between columns, such as bank statements, invoices and software reports, usually convert cell for cell. Merged cells, text that wraps onto a second line inside a cell, and columns that touch each other can land in the wrong column or on an extra row. Check the preview grid, and tidy the sheet in Excel if needed.",
      },
      {
        question: "Are numbers converted to real numbers?",
        answer:
          "Yes, with Store numbers as numbers ticked: 1,234.50 becomes 1234.5, (45) becomes -45 and 12% becomes 0.12 formatted as a percentage, so they sum and sort. Values with leading zeros, such as account numbers and PINs, and dates stay as text so nothing changes.",
      },
      {
        question: "Can I get CSV instead of Excel?",
        answer:
          "Yes. Choose CSV before converting, or use the second download button in the result. The CSV is UTF-8 with a byte-order mark, so Excel opens accented characters correctly, and all pages are stacked in one table.",
      },
      {
        question: "Can I convert a password-protected PDF?",
        answer: "Not while it's locked. Remove the password with [Remove PDF Password](/remove-pdf-password) (you'll need the password), then convert the unlocked copy.",
      },
    ],
    relatedTools: ["ocr-pdf", "pdf-to-word", "pdf-to-txt", "csv-to-pdf", "csv-viewer", "remove-pdf-password"],
  },
];
