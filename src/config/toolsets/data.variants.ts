import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const dataVariants: ToolVariant[] = [
  // ---- CSV variants ----
  {
    slug: "sort-and-filter-csv",
    baseToolId: "csv-viewer",
    label: "Sort & filter",
    toolProps: { panel: "filter" },
    definition: {
      name: "Sort and Filter CSV",
      description: "Sort a CSV by one or more columns, filter rows by conditions, and download only the rows you need.",
      seoTitle: "Sort & Filter CSV Online (Free, No Upload)",
      seoDescription:
        "Sort a CSV by any column, filter rows with conditions like contains, equals or greater than, and download just those rows as CSV or JSON. Free and private.",
      keywords: ["sort csv", "filter csv", "sort csv online", "filter csv file online", "csv filter rows", "sort csv by column", "extract rows from csv"],
      seoH1: "Sort and Filter a CSV File",
      introParagraph:
        "Need only the orders from one country, the customers who spent more than 500, or a list sorted by date? Open the CSV and the filter bar is ready. Add as many conditions as you like (contains, does not contain, is, starts with, greater than, less than, is empty, or a regular expression) and choose whether rows must match all of them or any of them. Number columns compare as numbers, so 100 comes after 20, and text sorts naturally, so file2 comes before file10. Click a column header to sort it, and Shift-click another header to break ties. The status line shows how many rows match. When the view is right, Export saves exactly those rows and columns, in that order, as CSV, Excel-friendly CSV, TSV or JSON. You can also delete the matching rows or keep only them. Everything runs in your browser, even for files with hundreds of thousands of rows.",
      howTo: {
        name: "How to Sort and Filter a CSV",
        description: "Extract the rows you need in four steps.",
        steps: [
          { name: "Open the CSV", text: "Drop the file on the page or paste the data. The filter bar opens automatically." },
          { name: "Add filters", text: "Click Add filter, pick a column and a condition such as > (greater than), and type the value. Add more and choose Match all or Match any." },
          { name: "Sort", text: "Click a column header to sort ascending, again for descending. Shift-click a second header for a tie-breaker." },
          { name: "Export the result", text: "Open Export, keep What you see selected, and download CSV, TSV or JSON." },
        ],
      },
      faqs: [
        { question: "How do I filter a CSV file without Excel?", answer: "Open it here, click Add filter, choose the column, a condition and a value. Only matching rows are shown, and Export saves just those rows." },
        { question: "Can I sort by more than one column?", answer: "Yes. Click the first column header, then hold Shift and click the next one. Small numbers on the headers show the sort order." },
        { question: "Why does 100 sort after 20 here but not in other tools?", answer: "Columns that contain only numbers are compared as numbers, not as text. Text is sorted naturally, so item2 comes before item10. Blank cells always go last." },
        { question: "Does filtering delete rows from my file?", answer: "No. Filters only hide rows from view. Your data changes only if you choose Delete the rows shown or Keep only the rows shown, and Undo reverses either." },
      ],
    },
  },
  {
    slug: "remove-duplicate-rows",
    baseToolId: "csv-cleaner",
    label: "Remove duplicates",
    toolProps: { op: "dedupe" },
    definition: {
      name: "Remove Duplicate Rows from CSV",
      description: "Find and remove duplicate rows in a CSV, by whole row or by key columns, keeping the first or last copy.",
      seoTitle: "Remove Duplicate Rows from CSV (Free, Online)",
      seoDescription:
        "Remove duplicate rows from a CSV file by whole row or chosen columns, ignoring case and spaces, keeping the first or last copy. Free, private, runs in browser.",
      keywords: ["remove duplicates from csv", "remove duplicate rows csv", "csv deduplicate", "dedupe csv online", "delete duplicate rows csv", "csv duplicate remover", "find duplicates in csv"],
      seoH1: "Remove Duplicate Rows from a CSV",
      introParagraph:
        "Duplicate rows creep in when exports are merged, forms are submitted twice or a sync runs again. Open your CSV and the duplicates are found and highlighted straight away, with a count of how many rows and groups are affected. Compare whole rows, or only the columns that identify a record, such as email or order number, so two rows with the same email but a different timestamp still count as one person. Options let you ignore upper and lower case and surrounding spaces, so Ada@Example.com and ada@example.com match, and choose whether to keep the first copy or the most recent one further down the file. Click Show only duplicates to review them before removing anything. One click removes them, Undo puts them back, and Export downloads the clean file as CSV, TSV or JSON. The file never leaves your browser, so customer lists stay private.",
      howTo: {
        name: "How to Remove Duplicate Rows from a CSV",
        description: "Deduplicate a CSV in four steps.",
        steps: [
          { name: "Open the CSV", text: "Drop the file on the page or paste the data. Remove duplicates is already open." },
          { name: "Choose what counts as a duplicate", text: "Leave Whole row, or tick only the key columns such as email. Set Ignore upper/lower case, Ignore surrounding spaces and which copy to keep." },
          { name: "Review and remove", text: "Duplicates are highlighted in red. Click Show only duplicates to check them, then click Remove duplicates." },
          { name: "Download", text: "Open Export and save the deduplicated file." },
        ],
      },
      faqs: [
        { question: "How do I remove duplicates based on one column?", answer: "In Compare columns, untick everything except that column, for example email. Rows with the same value in it count as duplicates even if other columns differ." },
        { question: "Which copy is kept?", answer: "By default the first one in the file. Choose Last copy to keep the one furthest down, which is usually the most recent in exports sorted by date." },
        { question: "Are 'ABC' and 'abc ' treated as the same?", answer: "Yes, with Ignore upper/lower case and Ignore surrounding spaces turned on (the default). Turn them off for exact matching." },
        { question: "Can I see the duplicates before deleting them?", answer: "Yes. They are highlighted in the table, and Show only duplicates narrows the table to just those rows." },
      ],
    },
  },
  {
    slug: "missing-value-finder",
    baseToolId: "csv-cleaner",
    label: "Missing values",
    toolProps: { op: "missing" },
    definition: {
      name: "Missing Value Finder",
      description: "Find blank and N/A cells in a CSV, see counts per column, then fill or drop them.",
      seoTitle: "Find Missing Values in CSV (Free, Online)",
      seoDescription:
        "Find missing values in a CSV: blank, NULL and N/A cells highlighted, counted per column, then filled with a value, mean, median or the value above. Free.",
      keywords: ["find missing values in csv", "csv missing values", "find blank cells csv", "fill missing values csv", "csv null values", "count missing data per column", "remove rows with missing values"],
      seoH1: "Find Missing Values in a CSV",
      introParagraph:
        "Gaps in a dataset break charts, skew averages and make imports fail. Open a CSV and every missing cell is highlighted in yellow, with a per-column list showing how many cells are missing and what share of the column that is, worst columns first. Missing means more than truly empty: NULL, NA, N/A, NaN, None, a lone dash and #N/A are counted too, because that's how most exports write a missing value. If those words are real values in your data, switch to blank cells only. Click Show only rows with blanks to review the incomplete rows. Then fix them in place: fill with a fixed value such as 0 or Unknown, the column mean or median for numbers, the most common value, or the value from the row above or below (handy for grouped reports). Or delete rows with a missing value in the columns that matter. Every step can be undone, and the file never leaves your browser.",
      howTo: {
        name: "How to Find and Fix Missing Values in a CSV",
        description: "Find, review and fill missing values in four steps.",
        steps: [
          { name: "Open the CSV", text: "Drop the file on the page or paste the data. Missing values is already open." },
          { name: "Review the gaps", text: "Check the per-column counts and the yellow cells. Click Show only rows with blanks to see just the incomplete rows." },
          { name: "Fill or drop", text: "Pick the columns in Apply to, choose Fill with (a fixed value, mean, median, most common, or value above), then click Fill missing values. Or delete those rows." },
          { name: "Download", text: "Open Export and save the completed file." },
        ],
      },
      faqs: [
        { question: "What counts as a missing value?", answer: "Empty cells, cells with only spaces, and the common placeholders NULL, NA, N/A, NaN, None, nil, -, ?, #N/A and undefined (any case). Tick Blank cells only to count truly empty cells only." },
        { question: "Should I fill missing numbers with the mean or the median?", answer: "Use the median when the column has outliers or is skewed, such as prices or incomes, because one huge value pulls the mean. The mean is fine for roughly symmetric data." },
        { question: "What does fill down do?", answer: "It copies the last value above into each missing cell below it. Reports often show a group name only on its first row, and fill down repeats it on every row." },
        { question: "Can I count missing values per column without changing the file?", answer: "Yes. The counts and highlights appear as soon as the file opens, and nothing changes until you click Fill or Delete." },
      ],
    },
  },
  {
    slug: "split-csv-column",
    baseToolId: "csv-cleaner",
    label: "Split column",
    toolProps: { op: "split" },
    definition: {
      name: "Split CSV Column",
      description: "Split one CSV column into several on a comma, space, any separator or pattern, with a live preview.",
      seoTitle: "Split a CSV Column into Multiple Columns",
      seoDescription:
        "Split a CSV column into several columns on a comma, space, hyphen or any text, with a part limit, new column names and a live preview. Free, no upload needed.",
      keywords: ["split csv column", "split column csv online", "split full name into first and last csv", "split csv column by delimiter", "text to columns online", "separate column csv"],
      seoH1: "Split a CSV Column into Multiple Columns",
      introParagraph:
        "This is the online version of Excel's Text to Columns, made for CSV files. Pick the column to split, such as a full name, an address or a City, Country field, and choose what to split on: a comma, a space, any run of spaces, a semicolon, pipe, hyphen, slash, the @ in email addresses, or your own separator. Set Max parts to control what happens with extra pieces. With 2 parts, Mary Ann Smith becomes Mary and Ann Smith instead of three columns. Name the new columns (for example first, last), keep or drop the original column, and check the live preview of the first rows before you apply. Parts are trimmed of stray spaces, and rows with fewer parts get blank cells rather than shifted data. Split again, merge columns back, undo any step, and export as CSV, TSV or JSON. Your data is processed in your browser and never uploaded.",
      howTo: {
        name: "How to Split a Column in a CSV",
        description: "Split one column into several in four steps.",
        steps: [
          { name: "Open the CSV", text: "Drop the file on the page or paste the data. Split column is already open." },
          { name: "Choose the column and separator", text: "Pick Column to split and Split on, for example Space for names or Comma for City, Country." },
          { name: "Set parts and names", text: "Set Max parts if needed, type New column names separated by commas, and check the preview." },
          { name: "Apply and export", text: "Click Split column, check the table, then open Export to download the file." },
        ],
      },
      faqs: [
        { question: "How do I split a full name into first and last name?", answer: "Choose the name column, split on Space, and set Max parts to 2. Name the new columns first, last. Middle names stay with the last name, so no data is lost." },
        { question: "What happens when rows have different numbers of parts?", answer: "The tool creates as many columns as the longest row needs, and fills missing parts with blank cells, so values never shift into the wrong column." },
        { question: "Can I split on more than one character?", answer: "Yes. Choose Other text and type any separator, such as ' - ' or '::'. Choose Any spaces to treat several spaces or tabs as one separator." },
        { question: "Is there a way to undo a split?", answer: "Click Undo, or use [CSV Cleaner](/csv-cleaner)'s Merge columns to join the parts back together with the separator you choose." },
      ],
    },
  },
  {
    slug: "merge-csv-columns",
    baseToolId: "csv-cleaner",
    label: "Merge columns",
    toolProps: { op: "merge" },
    definition: {
      name: "Merge CSV Columns",
      description: "Combine two or more CSV columns into one with a separator, skipping blanks, with a live preview.",
      seoTitle: "Merge CSV Columns into One (Free, Online)",
      seoDescription:
        "Merge two or more CSV columns into one with a space, comma, dash or any separator. Skips blank cells, keeps or drops the originals, live preview. Free, private.",
      keywords: ["merge csv columns", "combine columns csv", "concatenate csv columns", "join two columns csv online", "merge first and last name csv", "combine csv columns into one"],
      seoH1: "Merge CSV Columns into One",
      introParagraph:
        "Combine first and last name into a full name, build a single address line from street, city and postcode, or create a unique key from two ID columns. Tick the columns in the order you want them joined (numbers show the order), pick a separator such as a space, comma and space, dash or slash, or leave it empty to join directly, and name the new column. Skip empty cells is on by default, so a missing middle name doesn't leave a double space or a stray comma. Choose whether to keep the original columns next to the merged one or replace them. A live preview shows the first rows before anything changes, and the whole step can be undone. It works the same on ten rows or a hundred thousand, and the result exports as CSV, Excel-friendly CSV, TSV or JSON. Everything happens in your browser, so contact lists and customer data stay on your device.",
      howTo: {
        name: "How to Merge Columns in a CSV",
        description: "Combine columns in four steps.",
        steps: [
          { name: "Open the CSV", text: "Drop the file on the page or paste the data. Merge columns is already open." },
          { name: "Tick the columns in order", text: "Tick the columns in the order they should appear. The numbers beside them show the order." },
          { name: "Set separator and name", text: "Type the Separator (\\t for a tab), a New column name, and choose whether to keep the original columns. Check the preview." },
          { name: "Merge and export", text: "Click Merge columns, then open Export to download the file." },
        ],
      },
      faqs: [
        { question: "How do I combine first and last name in a CSV?", answer: "Tick first name, then last name, set the separator to a single space, name the column full_name and click Merge columns." },
        { question: "How do I avoid double commas when some cells are blank?", answer: "Keep Skip empty cells turned on. Blank values are left out, so 'Street, , City' becomes 'Street, City'." },
        { question: "Can I keep the original columns?", answer: "Yes. Tick Keep the original columns and the merged column is added after the last selected column." },
        { question: "How do I split a merged column again?", answer: "Use [Split CSV Column](/split-csv-column) with the same separator, or press Undo right after merging." },
      ],
    },
  },
  {
    slug: "tsv-to-csv",
    baseToolId: "csv-delimiter-converter",
    label: "TSV to CSV",
    toolProps: { from: "tab", to: "," },
    definition: {
      name: "TSV to CSV",
      description: "Convert tab-separated values to a comma-separated CSV file.",
      seoTitle: "TSV to CSV Converter Online (Free, No Upload)",
      seoDescription:
        "Convert TSV to CSV in your browser. Tabs become commas, values containing commas or quotes are quoted correctly, and the file is never uploaded. Free to use.",
      keywords: ["tsv to csv", "convert tsv to csv", "tab separated to comma separated", "tsv to csv converter", "tab delimited to csv", "tsv to csv online"],
      seoH1: "TSV to CSV Converter",
      introParagraph:
        "Tab-separated values are what you get when you copy cells out of Excel, Google Sheets or a database client, and what many bioinformatics and analytics exports use. Most importers, though, ask for a comma-separated CSV. Paste the tab-separated text or open a .tsv file and it is converted to CSV as you type. Because commas are common inside real data, such as addresses, names with titles and decimal numbers in some locales, any value that contains a comma, a double quote or a line break is wrapped in quotes and inner quotes are doubled, exactly as the CSV standard requires. Nothing else about the values changes. You can also choose to quote every cell, write Windows or Unix line endings, add a byte order mark for Excel, or switch to semicolons if your spreadsheet expects them. The conversion runs entirely in your browser.",
      howTo: {
        name: "How to Convert TSV to CSV",
        description: "Turn tab-separated data into CSV in three steps.",
        steps: [
          { name: "Paste or open the TSV", text: "Paste tab-separated text (for example copied from a spreadsheet) or open a .tsv file." },
          { name: "Check the options", text: "Input delimiter is Tab and Output delimiter is Comma. Adjust Quotes and Line endings if needed." },
          { name: "Copy or download", text: "Copy the CSV or click Download to save converted.csv." },
        ],
      },
      faqs: [
        { question: "What is the difference between TSV and CSV?", answer: "Both store a table as plain text, one row per line. TSV separates cells with a tab character, CSV with a comma. Because commas appear in ordinary data, CSV needs quoting rules; TSV rarely does." },
        { question: "Will commas in my data break the CSV?", answer: "No. Any cell containing a comma, quote or line break is wrapped in double quotes, so it stays in one column when the CSV is opened." },
        { question: "How do I copy data from a spreadsheet as TSV?", answer: "Select the cells in Excel or Google Sheets and copy them. The clipboard holds tab-separated text, which you can paste straight into the box above." },
        { question: "Is my file uploaded?", answer: "No. The conversion happens in your browser and the data stays on your device." },
      ],
    },
  },
  {
    slug: "csv-to-tsv",
    baseToolId: "csv-delimiter-converter",
    label: "CSV to TSV",
    toolProps: { from: ",", to: "tab" },
    definition: {
      name: "CSV to TSV",
      description: "Convert a comma-separated CSV file to tab-separated values.",
      seoTitle: "CSV to TSV Converter Online (Free, No Upload)",
      seoDescription:
        "Convert CSV to TSV (tab-separated values) in your browser. Quoted commas and line breaks are handled correctly, and nothing is uploaded. Free, instant, private.",
      keywords: ["csv to tsv", "convert csv to tsv", "comma to tab delimited", "csv to tab delimited", "csv to tsv converter", "csv to tsv online"],
      seoH1: "CSV to TSV Converter",
      introParagraph:
        "Tab-separated files are easier to paste into a spreadsheet, simpler to process with command-line tools like cut and awk, and expected by many genomics, search and machine-learning pipelines. This converter reads your CSV with a real parser, so a quoted value such as \"London, UK\" stays one cell instead of being split at the comma, and quoted line breaks are kept inside their cell. Each cell is then joined with a tab. Since values in a TSV rarely contain tabs, almost nothing needs quoting, which gives a clean, readable result; any cell that does contain a tab, quote or line break is still quoted safely. If your input actually uses semicolons or pipes, set the input delimiter or leave it on Detect. Choose Windows or Unix line endings, then copy the result or download it as a .tsv file. Your data is processed locally and never uploaded.",
      howTo: {
        name: "How to Convert CSV to TSV",
        description: "Turn a CSV into tab-separated values in three steps.",
        steps: [
          { name: "Paste or open the CSV", text: "Paste CSV text or open a .csv file. Click Sample to try it." },
          { name: "Check the options", text: "Input delimiter is Comma and Output delimiter is Tab. Change Line endings if your tool needs LF or CRLF." },
          { name: "Copy or download", text: "Copy the TSV to paste into a spreadsheet, or click Download to save converted.tsv." },
        ],
      },
      faqs: [
        { question: "Why convert CSV to TSV?", answer: "Tabs almost never occur inside data, so TSV files need little or no quoting and are easier to split reliably with simple tools. Pasting TSV into a spreadsheet also fills the columns automatically." },
        { question: "What happens to commas inside quoted values?", answer: "They are kept. The CSV is parsed properly first, so \"Smith, John\" becomes the single cell Smith, John in the TSV." },
        { question: "Does TSV use quotes?", answer: "Usually not. Only cells containing a tab, a double quote or a line break are quoted, using the same doubling rule as CSV." },
        { question: "Is there a size limit?", answer: "No fixed limit. Everything runs in your browser, so files of several megabytes convert in a moment." },
      ],
    },
  },
  // ---- JSON variants ----
  {
    slug: "json-unflatten",
    baseToolId: "json-flatten",
    label: "Unflatten",
    toolProps: { mode: "unflatten" },
    definition: {
      name: "JSON Unflatten",
      description: "Turn flat dot-notation keys back into nested JSON objects and arrays.",
      seoTitle: "Unflatten JSON: Dot Notation to Nested",
      seoDescription:
        "Unflatten JSON by turning dot-notation keys like user.address.city back into nested objects and arrays. Custom separator, [0] indexes. Free and in your browser.",
      keywords: ["unflatten json", "dot notation to nested json", "flat json to nested json", "unflatten json online", "convert dotted keys to json", "json unflatten"],
      seoH1: "Unflatten JSON",
      introParagraph:
        "Flat key-value data is everywhere: spreadsheet columns named address.city, environment variables, translation files with keys like home.hero.title, form fields, and exports from analytics or search tools. Unflattening rebuilds the nested structure an API or application expects. Paste a flat JSON object and every key is split on the separator into a path; objects are created along the way, and numeric segments such as items.0.name or items[0].name become real arrays, so {\"items.0.name\":\"Pen\"} turns into {\"items\":[{\"name\":\"Pen\"}]}. Set a different separator, such as / or __, if your keys use one. If a top-level key is a number, the result is an array. Switch Mode back to Flatten to go the other way and click Use as input to check a round trip. The conversion runs entirely in your browser, so your data never leaves your device.",
      howTo: {
        name: "How to Unflatten JSON",
        description: "Rebuild nested JSON from flat keys in three steps.",
        steps: [
          { name: "Paste flat JSON", text: "Paste a JSON object whose keys are paths, like {\"user.name\":\"Ada\"}, into the Flat JSON pane." },
          { name: "Check the separator", text: "Set Separator to the character your keys use between levels. The default is a dot." },
          { name: "Copy nested JSON", text: "Copy or download the Nested JSON. Switch Mode to Flatten to reverse it." },
        ],
      },
      faqs: [
        { question: "How are arrays rebuilt?", answer: "A path segment that is a whole number, like the 0 in tags.0 or tags[0], becomes an array position. Other segments become object keys." },
        { question: "What separator should I use?", answer: "Use the one your keys were written with: a dot for user.name, double underscore for USER__NAME style environment variables, or a slash for path-like keys." },
        { question: "What if two keys conflict?", answer: "If a key such as a is a plain value and another key a.b needs it to be an object, the later key wins. Check the input for duplicates when the output looks wrong." },
        { question: "Is my data uploaded?", answer: "No. Everything happens in your browser." },
      ],
    },
  },
  {
    slug: "json-unescape",
    baseToolId: "json-escape",
    label: "Unescape",
    toolProps: { mode: "unescape" },
    definition: {
      name: "JSON Unescape",
      description: "Turn an escaped JSON string back into readable text or JSON.",
      seoTitle: "JSON Unescape: Decode Escaped JSON Online",
      seoDescription:
        "Unescape a JSON string: turn \\\" \\n \\t and \\u00e9 back into readable text, and pretty-print it when the result is JSON. Shows bad escapes. Free and private.",
      keywords: ["json unescape", "unescape json string", "json unescape online", "remove backslashes from json", "decode escaped json", "unstringify json"],
      seoH1: "JSON Unescape",
      introParagraph:
        "Logs, message queues, webhooks and database columns often store JSON as an escaped string, full of backslashes: {\\\"event\\\":\\\"signup\\\"}. That's hard to read and impossible to use until it is decoded. Paste the escaped text, with or without the outer double quotes, and get the original back: \\\" becomes a quote, \\n a real line break, \\t a tab and \\u00e9 the letter é. If the decoded text is itself JSON, it is pretty-printed automatically so you can read it straight away, and you can turn that off to get the exact string. Line breaks pasted from a terminal are tolerated. When something is wrong, such as an invalid escape like \\x41 or an unescaped quote in the middle, the tool tells you what and at which character instead of failing silently. Switch Mode to Escape to go the other way. The text never leaves your browser.",
      howTo: {
        name: "How to Unescape a JSON String",
        description: "Decode an escaped JSON string in three steps.",
        steps: [
          { name: "Paste the escaped string", text: "Paste the text into the Escaped string pane, with or without the surrounding quotes." },
          { name: "Choose formatting", text: "Leave Pretty-print if the result is JSON ticked to format embedded JSON, or untick it for the raw string." },
          { name: "Copy the result", text: "Copy or download the unescaped text. Switch Mode to Escape to reverse it." },
        ],
      },
      faqs: [
        { question: "Why does my JSON have backslashes everywhere?", answer: "It has been stringified twice: a JSON document was stored as a string inside other JSON or a log line, so its quotes were escaped. Unescaping once gives the original JSON back." },
        { question: "What escapes does JSON support?", answer: "\\\" \\\\ \\/ \\b \\f \\n \\r \\t and \\uXXXX with four hex digits. Anything else, such as \\x41 or \\', is invalid JSON and is reported." },
        { question: "Do I need to include the outer quotes?", answer: "No. The tool works with or without them." },
        { question: "Is my text uploaded?", answer: "No. Unescaping happens in your browser." },
      ],
    },
  },
  // ---- SQL, statistics, mock data variants ----
  {
    slug: "variance-calculator",
    baseToolId: "standard-deviation-calculator",
    label: "Variance",
    toolProps: { focus: "variance" },
    definition: {
      name: "Variance Calculator",
      description: "Sample or population variance with the step-by-step working.",
      seoTitle: "Variance Calculator with Steps (Free)",
      seoDescription:
        "Calculate sample or population variance with every step: mean, deviations, squared deviations and their sum. Matches Excel VAR.S and VAR.P. Free, no upload.",
      keywords: ["variance calculator", "sample variance calculator", "population variance calculator", "how to calculate variance", "variance formula", "variance calculator with steps"],
      seoH1: "Variance Calculator",
      introParagraph:
        "Variance measures how far a set of numbers spreads out from its mean, and it is the step every standard deviation, ANOVA and regression builds on. Paste your values, say whether they are a sample or a whole population, and the calculator shows the variance together with the working: the mean, each value's deviation from it, the squared deviations, their sum, and the division by n − 1 for a sample or N for a population. The standard deviation, which is the square root of the variance, is shown alongside. The working table can be downloaded as CSV. Values can be separated by commas, spaces or new lines, so a column from a spreadsheet pastes straight in, and anything that isn't a number is listed so you can fix it. Results match Excel's VAR.S and VAR.P. All arithmetic happens in your browser.",
      howTo: {
        name: "How to Calculate Variance",
        description: "Find the variance of a data set with full working.",
        steps: [
          { name: "Enter the data", text: "Type or paste your numbers into the Data box, or click Sample." },
          { name: "Choose Sample or Population", text: "Select Sample (n − 1) or Population (N)." },
          { name: "Read the working", text: "See the variance, the steps and the table of squared deviations. Download the table if you need it." },
        ],
      },
      faqs: [
        { question: "What is the formula for variance?", answer: "Sample variance: s² = Σ(x − x̄)² / (n − 1). Population variance: σ² = Σ(x − μ)² / N. Subtract the mean from each value, square, add up, then divide." },
        { question: "Why is variance in squared units?", answer: "Because the deviations are squared. If the data is in centimetres, the variance is in square centimetres. Take the square root to get the standard deviation, which is back in centimetres." },
        { question: "Can variance be negative?", answer: "No. It is a sum of squares divided by a positive number, so it is zero when all values are equal and positive otherwise." },
        { question: "Which Excel function matches?", answer: "Sample matches VAR.S (and VAR); Population matches VAR.P (and VARP)." },
      ],
    },
  },
  {
    slug: "mock-json-generator",
    baseToolId: "mock-data-generator",
    label: "JSON",
    toolProps: { format: "json" },
    definition: {
      name: "Mock JSON Generator",
      description: "Generate fake JSON data from a schema: names, emails, dates, numbers and more.",
      seoTitle: "Mock JSON Generator: Fake JSON Data",
      seoDescription:
        "Generate realistic fake JSON for API mocks, fixtures and prototypes. Define fields, set row count and seed, then copy or download the JSON array. Free, private.",
      keywords: ["mock json generator", "fake json generator", "random json generator", "dummy json data", "json test data generator", "generate sample json", "mock api data"],
      seoH1: "Mock JSON Data Generator",
      introParagraph:
        "Front-end work often starts before the API exists. This generator gives you a realistic JSON array to mock an endpoint, fill a fixture file or demo a table: define the fields you need, choose how many records, and copy the result. Field types cover IDs, UUIDs and sequences, people (names with matching emails and usernames, phone numbers, job titles), companies, addresses and coordinates, dates and ISO timestamps, numbers and prices in a range, booleans, values picked from your own list, and text. Numbers and booleans come out as real JSON numbers and booleans, not strings, and a Blank % per field produces null values so you can test empty states. A seed makes every run repeatable, which keeps snapshot tests stable. Switch the output to CSV, SQL or TypeScript at any time from the same schema. The data is invented and generated in your browser; nothing is sent to a server.",
      howTo: {
        name: "How to Generate Mock JSON",
        description: "Create a fake JSON array in three steps.",
        steps: [
          { name: "Define the fields", text: "Edit the field names and types, or click Add field. Set ranges and list values where shown." },
          { name: "Set rows and seed", text: "Enter the number of records and keep or change the seed." },
          { name: "Copy the JSON", text: "Copy the JSON array or download it as a .json file." },
        ],
      },
      faqs: [
        { question: "What does the JSON look like?", answer: "An array of objects, one per row, with your field names as keys, for example [{\"id\": 1, \"first_name\": \"Mia\", \"active\": true}]. Numbers and booleans are typed values." },
        { question: "Can I use it with json-server or MSW?", answer: "Yes. Download the file and wrap it in the shape your mock server expects, for example {\"users\": [...]} for json-server." },
        { question: "Can I get the same data again?", answer: "Yes. Keep the same seed, fields and row count and the output is identical every time." },
        { question: "How do I get TypeScript types for it?", answer: "Switch Output to TypeScript to get an interface and a typed array, or paste any JSON into [JSON to TypeScript](/json-to-typescript)." },
      ],
    },
  },
  {
    slug: "mock-csv-generator",
    baseToolId: "mock-data-generator",
    label: "CSV",
    toolProps: { format: "csv" },
    definition: {
      name: "Mock CSV Generator",
      description: "Generate a CSV file of realistic fake data from your own columns.",
      seoTitle: "Mock CSV Generator: Fake CSV Test Data",
      seoDescription:
        "Generate a CSV of realistic fake data with your own columns: names, emails, addresses, dates and numbers. Up to 10,000 rows, seeded, free and private.",
      keywords: ["mock csv generator", "fake csv generator", "random csv generator", "sample csv file download", "dummy csv data", "test csv file generator", "generate csv with fake data"],
      seoH1: "Mock CSV Data Generator",
      introParagraph:
        "Need a CSV to test an import feature, try out a spreadsheet formula or demo a dashboard? Define the columns you want and download a file of up to 10,000 rows of believable fake data. Each column can be an ID or sequence, a person's name with a matching email, a phone number, company or job title, an address, city, country or postcode, a date or timestamp, a number or price within limits you set, a boolean, a value from your own list, or text. Add a Blank % to any column to see how your importer handles empty cells. Values containing commas, quotes or line breaks are quoted correctly, so the file opens cleanly in Excel, Google Sheets and database loaders. Keep the seed to regenerate exactly the same file later, or roll a new one. A Table view previews the first 100 rows. All of the data is invented, and it is generated locally in your browser rather than on a server.",
      howTo: {
        name: "How to Generate a Mock CSV File",
        description: "Create a CSV of fake data in three steps.",
        steps: [
          { name: "Define the columns", text: "Edit the field names and types, or click Add field. Set ranges, list values and Blank % where needed." },
          { name: "Set rows and seed", text: "Enter how many rows you need (up to 10,000) and keep or change the seed." },
          { name: "Download the CSV", text: "Check the preview, then click Download or Copy." },
        ],
      },
      faqs: [
        { question: "Will the CSV open in Excel?", answer: "Yes. It uses commas, a header row, and standard quoting for any value containing a comma, quote or line break." },
        { question: "How many rows can I generate?", answer: "Up to 10,000 per file. Generate more files with different seeds if you need a larger set." },
        { question: "Can I control the values in a column?", answer: "Yes. Use One of a list to pick from your own comma-separated values, Integer or Decimal in range for numbers, or Sequence with prefix for codes like INV-1001." },
        { question: "Is any of it real personal data?", answer: "No. Names, emails and addresses are made up by the faker library. You can safely share the file." },
      ],
    },
  },
];
