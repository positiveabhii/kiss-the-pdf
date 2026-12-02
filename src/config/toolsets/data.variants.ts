import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const dataVariants: ToolVariant[] = [
  // ---- CSV variants ----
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
