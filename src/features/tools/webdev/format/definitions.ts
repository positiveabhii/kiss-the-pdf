import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Tool definitions (full SEO copy) for webdev/format, category "Developer". */
export const formatDefinitions: ToolDefinition[] = [
  {
    id: "sql-formatter",
    name: "SQL Formatter",
    description: "Beautify or minify SQL for 20 dialects with keyword case and indent options.",
    category: "Developer",
    href: "/sql-formatter",
    icon: "Database",
    status: "implemented",
    seoTitle: "SQL Formatter & Beautifier Online (Free)",
    seoDescription:
      "Format SQL queries for MySQL, PostgreSQL, SQL Server, Oracle, BigQuery and more. Pick keyword case and indent, or minify. Free and private, runs in-browser.",
    keywords: ["sql formatter", "sql beautifier", "format sql online", "sql pretty print", "postgresql formatter", "mysql query formatter", "t-sql formatter", "sql minifier", "sql indent online"],
    seoH1: "SQL Formatter",
    seoH2s: ["How to Format SQL", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a one-line query copied from a log, an ORM debug print or a colleague's message and get readable SQL back: every clause on its own line, columns and conditions indented, joins and subqueries lined up. The formatter understands 20 dialects, including PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Redshift, Spark, Trino and DuckDB, so dialect-specific syntax such as backtick identifiers, square brackets, dollar-quoted function bodies and :: casts is handled correctly. Choose UPPER, lower or as-typed keywords, 2 or 4 spaces or tabs, and whether AND and OR start or end a line. Switch to Minify to squeeze a query onto one line for a config file or a code string; comments are removed but text inside quotes is never touched. Several statements separated by semicolons are formatted in one go. Queries often contain table names and customer data, so everything runs in your browser and nothing is uploaded. Optional AI help can explain what a query does or fix syntax errors, using your own AI key; only the query is sent, straight to your provider.",
    howTo: {
      name: "How to Format a SQL Query",
      description: "Beautify or minify SQL in three steps.",
      steps: [
        { name: "Paste your SQL", text: "Paste one or more statements into the SQL pane, open a .sql file, or click Sample." },
        { name: "Pick dialect and style", text: "Choose the Dialect your database uses, then set Keywords (UPPER, lower or As typed) and Indent. Choose Minify instead to get one line." },
        { name: "Copy or download", text: "The formatted SQL appears on the right as you type. Copy it or download it as a .sql file." },
      ],
    },
    faqs: [
      { question: "Why does the formatter say it could not parse my query?", answer: "Each database has its own syntax. Backtick identifiers need MySQL, MariaDB or BigQuery, square brackets need SQL Server, and $$ function bodies need PostgreSQL. Pick the dialect your database uses and check the line and column in the message for a typo." },
      { question: "Should SQL keywords be upper case?", answer: "SQL is case-insensitive for keywords, so it is a style choice. Upper-case keywords are the most common convention because they separate SELECT, FROM and WHERE from table and column names at a glance. Many teams use lower case for a calmer look; pick one and stay consistent." },
      { question: "Does formatting change what my query does?", answer: "No. Only whitespace, line breaks and, if you choose, the case of keywords change. Table names, column names and string values are kept exactly as written, so the query returns the same result." },
      { question: "Can I format several queries at once?", answer: "Yes. Paste a whole script; statements separated by semicolons are formatted one after another with a blank line between them." },
      { question: "Is it safe to paste production queries?", answer: "Yes. The formatter runs entirely in your browser. Queries, table names and any values in them are never sent to a server." },
      { question: "Can AI explain or fix my SQL?", answer: "Yes, optionally. Connect your own Claude, OpenAI, Gemini, DeepSeek, OpenRouter or compatible key in AI settings, then use the AI button to explain a query or fix syntax errors. Only the SQL in the input (and the formatter's error) is sent, directly from your browser to your provider; formatting itself never needs AI." },
    ],
    relatedTools: ["json-formatter", "yaml-formatter", "xml-formatter", "javascript-formatter"],
  },
  {
    id: "yaml-formatter",
    name: "YAML Formatter & Validator",
    description: "Validate YAML with line and column errors, re-indent it and keep comments.",
    category: "Developer",
    href: "/yaml-formatter",
    icon: "AlignLeft",
    status: "implemented",
    seoTitle: "YAML Formatter & Validator Online (Free)",
    seoDescription:
      "Validate and format YAML with exact line and column errors. Re-indent, expand inline lists, sort keys and keep comments. Free and private, nothing is uploaded.",
    keywords: ["yaml formatter", "yaml validator", "yaml lint", "format yaml online", "yaml beautifier", "validate yaml", "yaml checker", "kubernetes yaml validator"],
    seoH1: "YAML Formatter & Validator",
    seoH2s: ["How to Validate and Format YAML", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "YAML breaks in quiet ways: a tab instead of spaces, a key indented one space too far, a duplicate key that silently overwrites the first one. Paste a Kubernetes manifest, a docker-compose file, a GitHub Actions workflow or an Ansible playbook and this validator tells you exactly what is wrong and where, with the line and column of the first problem. Valid YAML is re-indented consistently with 2 or 4 spaces, while your comments, anchors and aliases stay in place. You can expand inline [lists] and {maps} into block style, and sort keys alphabetically at every level when you want two files to be easy to compare. Files with several documents separated by --- are supported, and the result tells you how many documents it found. The parser follows YAML 1.2, the version used by most modern tools, and it runs in your browser, so secrets, tokens and internal hostnames in your config never leave your device. Optional AI help can repair invalid YAML or explain a config file with your own AI key, sending only that YAML straight to your provider.",
    howTo: {
      name: "How to Validate and Format YAML",
      description: "Check and tidy a YAML file in three steps.",
      steps: [
        { name: "Paste or open YAML", text: "Paste YAML into the left pane, open a .yaml or .yml file, or click Sample." },
        { name: "Fix any error", text: "If the YAML is invalid, the message under the panes gives the line, the column and the reason. Fix it and the output updates." },
        { name: "Choose the style and copy", text: "Pick 2 or 4 spaces, optionally expand inline lists or sort keys, then copy or download the formatted YAML." },
      ],
    },
    faqs: [
      { question: "Why is my YAML invalid?", answer: "The most common causes are tabs used for indentation (YAML only allows spaces), inconsistent indentation inside a list or map, a missing space after a colon, an unquoted value containing ': ' or ' #', and duplicate keys. The error message points at the line and column where the parser gave up." },
      { question: "Does formatting keep my comments?", answer: "Yes, as long as Sort keys is off. Comments, anchors (&name) and aliases (*name) stay where they are. Sorting rebuilds the data from scratch, which drops comments, and the tool warns you when that happens." },
      { question: "Should YAML use 2 or 4 spaces?", answer: "Both are valid; YAML only requires consistency within a block. Two spaces is the convention for Kubernetes, docker-compose, GitHub Actions and most other tools, so it is the default here." },
      { question: "Can it validate a Kubernetes manifest?", answer: "It checks that the file is valid YAML, including multi-document files separated by ---. It does not check Kubernetes-specific fields such as apiVersion or kind against the Kubernetes schema." },
      { question: "Is YAML 1.1 or 1.2 used?", answer: "The parser follows YAML 1.2. The main difference is that 1.2 reads yes, no, on and off as plain text, while YAML 1.1 parsers such as PyYAML read them as booleans. Quote such values if both kinds of tools read your file." },
      { question: "Can AI fix invalid YAML?", answer: "Yes, if you want it. Add your own AI key in AI settings and click AI to fix the YAML (you see each change and choose whether to replace the input) or to explain the config. Only the YAML in the input is sent, from your browser to your provider, so remove secrets first." },
    ],
    relatedTools: ["yaml-to-json", "json-formatter", "xml-formatter", "gitignore-generator"],
  },
  {
    id: "yaml-to-json",
    name: "YAML to JSON Converter",
    description: "Convert YAML to JSON and JSON to YAML, with anchors, multi-docs and safe quoting.",
    category: "Developer",
    href: "/yaml-to-json",
    icon: "ArrowLeftRight",
    status: "implemented",
    seoTitle: "YAML to JSON Converter Online (Free)",
    seoDescription:
      "Convert YAML to JSON or JSON to YAML instantly. Expands anchors, handles multi-document files and quotes risky strings. Free, private and runs in your browser.",
    keywords: ["yaml to json", "convert yaml to json", "yaml to json converter", "yaml to json online", "yml to json", "json to yaml", "yaml json converter", "convert yml to json online"],
    seoH1: "YAML to JSON Converter",
    seoH2s: ["How to Convert YAML to JSON", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Turn a YAML config into JSON for an API request, a test fixture or a tool that only reads JSON, or go the other way and turn JSON into tidy YAML for Kubernetes, docker-compose or a CI pipeline. The converter is a real YAML parser, not a find-and-replace: anchors and aliases are expanded, merge keys (<<) are applied, numbers, booleans and nulls become proper JSON types, and a file with several documents separated by --- becomes a JSON array. Errors come with the line and column, in both directions. When converting JSON to YAML, strings that some parsers would misread, such as yes, no, on, 12:30 or 007, are quoted, so the result means the same thing to PyYAML, Go and JavaScript readers alike. Choose 2 or 4 spaces, swap direction with one click to round-trip a file, and download the result. Conversion happens in your browser, so configuration secrets are never uploaded.",
    howTo: {
      name: "How to Convert YAML to JSON",
      description: "Convert between YAML and JSON in three steps.",
      steps: [
        { name: "Pick the direction", text: "Choose YAML → JSON or JSON → YAML under Direction." },
        { name: "Paste or open a file", text: "Paste your YAML or JSON into the left pane, open a file, or click Sample. Any error shows its line and column." },
        { name: "Copy, download or swap", text: "Copy or download the converted output, or click Swap to convert it back the other way." },
      ],
    },
    faqs: [
      { question: "What happens to YAML comments when converting to JSON?", answer: "They are dropped, because JSON has no comment syntax. If you need to keep them, keep the YAML file as the source of truth and generate JSON from it when needed." },
      { question: "How are anchors and aliases converted?", answer: "They are expanded: every *alias is replaced by a full copy of the anchored value, and merge keys (<<: *base) are merged into the map. JSON has no references, so this is the only faithful conversion." },
      { question: "What does a YAML file with several documents become?", answer: "A JSON array with one element per document, in the same order. A single document becomes a single JSON value." },
      { question: "Why are some strings quoted in the YAML output?", answer: "Values like yes, no, on, off, 1e3, 0x1F and 12:30 would be read as booleans or numbers by some YAML parsers. Quoting them keeps them as text everywhere." },
      { question: "Is YAML a superset of JSON?", answer: "YAML 1.2 is designed to be a superset of JSON, so almost any JSON document is already valid YAML. Converting to block-style YAML mostly makes it easier for people to read and edit." },
    ],
    relatedTools: ["yaml-formatter", "json-formatter", "xml-formatter", "url-parser"],
  },
  {
    id: "xml-formatter",
    name: "XML Formatter",
    description: "Pretty-print, minify and validate XML with line and column errors.",
    category: "Developer",
    href: "/xml-formatter",
    icon: "FileCode",
    status: "implemented",
    seoTitle: "XML Formatter & Beautifier Online (Free)",
    seoDescription:
      "Format, beautify and minify XML with exact line and column errors for malformed tags. Choose indentation and attribute wrapping. Free and runs in your browser.",
    keywords: ["xml formatter", "xml beautifier", "format xml online", "xml pretty print", "xml minifier", "xml viewer", "beautify xml", "xml indent online"],
    seoH1: "XML Formatter",
    seoH2s: ["How to Format XML", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste XML from a SOAP response, an RSS or Atom feed, an Android layout, a Maven pom.xml, an SVG or a sitemap and get it back cleanly indented, one element per line, with short text elements kept on a single line so the structure is easy to scan. Pick 2 spaces, 4 spaces or tabs, and put each attribute on its own line when tags get long. Minify does the opposite: it removes whitespace between tags and, if you like, comments, for smaller payloads. Before formatting, the document is checked for well-formedness, and problems are reported with a line and column and a plain explanation: a closing tag that does not match, a second root element, an unescaped & or <, a duplicate attribute or an unknown entity such as &nbsp;. CDATA sections, comments, processing instructions and the DOCTYPE are preserved exactly. Everything runs in your browser, so internal service payloads are never uploaded. If the XML is broken, optional AI help can propose a minimal fix using your own AI key; only the XML is sent, straight to your provider.",
    howTo: {
      name: "How to Format XML",
      description: "Beautify or minify XML in three steps.",
      steps: [
        { name: "Paste or open XML", text: "Paste XML into the left pane, open an .xml, .svg or feed file, or click Sample." },
        { name: "Choose Format or Minify", text: "Under Mode pick Format, then choose the Indentation and whether to put one attribute per line, or pick Minify to strip whitespace." },
        { name: "Fix errors and copy", text: "If the XML is malformed, fix the line and column shown, then copy or download the result." },
      ],
    },
    faqs: [
      { question: "What does well-formed XML mean?", answer: "Every opening tag has a matching closing tag with exactly the same case, elements nest without overlapping, there is exactly one root element, attribute values are quoted, and & and < in text are escaped as &amp; and &lt;. A well-formed document can be read by any XML parser." },
      { question: "Why is &nbsp; an error in XML?", answer: "XML only predefines five entities: &amp;, &lt;, &gt;, &quot; and &apos;. &nbsp; comes from HTML. Use the numeric reference &#160; instead, or declare the entity in a DOCTYPE." },
      { question: "Does formatting change my data?", answer: "Formatting only adds or removes whitespace between tags. Text inside elements is trimmed for display, and CDATA sections are kept byte for byte. If whitespace inside mixed content matters to you, check the output before replacing the original." },
      { question: "Can it check my XML against an XSD schema?", answer: "No. It checks that the XML is well-formed, which is what most errors are. Validating against an XSD or DTD needs the schema files and a validating parser." },
      { question: "Is my XML uploaded?", answer: "No. Parsing and formatting run entirely in your browser." },
      { question: "Can AI fix malformed XML?", answer: "Yes, optionally. With your own AI key connected in AI settings, the AI button sends the XML and the parser's error to your provider and returns a minimally corrected version with a list of changes. You choose whether to replace the input; validation and formatting still run locally." },
    ],
    relatedTools: ["json-formatter", "yaml-formatter", "html-formatter", "sql-formatter"],
  },
  {
    id: "html-formatter",
    name: "HTML Formatter",
    description: "Beautify messy HTML with clean indentation, or minify it for production.",
    category: "Developer",
    href: "/html-formatter",
    icon: "SquareCode",
    status: "implemented",
    seoTitle: "HTML Formatter & Beautifier Online (Free)",
    seoDescription:
      "Beautify messy or minified HTML with clean indentation, including inline CSS and JavaScript, or minify it. Free and private: it runs in your browser.",
    keywords: ["html formatter", "html beautifier", "format html online", "html pretty print", "beautify html", "html indent", "unminify html", "html code formatter"],
    seoH1: "HTML Formatter",
    seoH2s: ["How to Format HTML", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "View source on a minified page, copy markup out of a CMS or an email template, or open an exported HTML file, and you usually get one enormous line. Paste it here to get properly nested HTML: each block element on its own line, children indented, and the CSS inside <style> and the JavaScript inside <script> formatted as well. Choose 2 spaces, 4 spaces or tabs, wrap long lines at 80, 100 or 120 characters, and decide how attributes behave on long tags, from wrapping only when needed to one attribute per line. Inline elements such as links and bold text stay with their sentence, and <pre> and <textarea> content is never reflowed. Switch to Minify to remove comments and collapse whitespace for production, with an option to also minify inline styles and scripts. The formatter is built on the widely used js-beautify engine and runs entirely in your browser. Optional AI help can explain markup or repair broken HTML with your own AI key, sending only that HTML straight to your provider.",
    howTo: {
      name: "How to Format HTML",
      description: "Beautify or minify HTML in three steps.",
      steps: [
        { name: "Paste or open HTML", text: "Paste HTML into the left pane, open an .html file, or click Sample." },
        { name: "Choose the style", text: "Keep Mode on Beautify and set Indent, Braces, Attributes and Wrap at, or switch Mode to Minify." },
        { name: "Copy or download", text: "Copy the result or download it as an .html file." },
      ],
    },
    faqs: [
      { question: "Will beautifying change how my page looks?", answer: "In almost all cases, no. Browsers collapse whitespace between most elements. The exception is whitespace-sensitive content such as inline-block elements placed side by side, where a new line can add a small gap; <pre> and <textarea> are left untouched." },
      { question: "Does it format CSS and JavaScript inside the HTML?", answer: "Yes. Code inside <style> and <script> tags is indented with the same settings as the rest of the document." },
      { question: "Can it fix broken HTML?", answer: "It formats whatever you paste but does not repair missing closing tags. If indentation looks off from some point on, check that area for an unclosed element." },
      { question: "How do I unminify HTML?", answer: "Paste the minified HTML and keep Mode on Beautify. Line breaks and indentation are added back, though comments removed during minification cannot be recovered." },
      { question: "Is my HTML uploaded?", answer: "No. Formatting runs in your browser and nothing is sent to a server." },
      { question: "Can AI explain or fix my HTML?", answer: "Yes, optionally. Connect your own AI key in AI settings, then click AI to get a plain-language walkthrough of the markup or a minimal fix for unclosed and misnested tags. Only the HTML in the input is sent, directly from your browser to your provider." },
    ],
    relatedTools: ["css-formatter", "javascript-formatter", "html-css-js-playground", "html-to-pdf", "xml-formatter"],
  },
  {
    id: "css-formatter",
    name: "CSS Formatter",
    description: "Beautify minified CSS into readable rules, or minify it safely.",
    category: "Developer",
    href: "/css-formatter",
    icon: "Paintbrush",
    status: "implemented",
    seoTitle: "CSS Formatter & Beautifier Online (Free)",
    seoDescription:
      "Beautify minified CSS into readable, indented rules or minify it safely. Handles media queries, variables and calc(). Free, private, runs in your browser.",
    keywords: ["css formatter", "css beautifier", "format css online", "unminify css", "css pretty print", "beautify css", "css indent", "css code formatter"],
    seoH1: "CSS Formatter",
    seoH2s: ["How to Format CSS", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Grab a minified stylesheet from a production site, a theme or a component library and make it readable again: one declaration per line, rules separated by a blank line, selectors in a group split onto their own lines, and media queries, @supports blocks and keyframes indented properly. Choose 2 spaces, 4 spaces or tabs, an optional line width, and whether to keep blank lines. It also works on SCSS and Less that stays close to plain CSS syntax. Switch to Minify to go the other way: comments and unnecessary whitespace are removed and the last semicolon in each block is dropped, while strings, url() paths, calc() expressions and descendant selectors like .menu :hover are kept exactly, so the stylesheet behaves the same. Licence comments starting with /*! can be kept. The tool runs entirely in your browser, so private design systems and unreleased styles never leave your device. Optional AI help can explain a stylesheet, including selectors and specificity, using your own AI key; only the CSS is sent to your provider.",
    howTo: {
      name: "How to Format CSS",
      description: "Beautify or minify CSS in three steps.",
      steps: [
        { name: "Paste or open CSS", text: "Paste CSS into the left pane, open a .css file, or click Sample." },
        { name: "Choose Beautify or Minify", text: "Under Mode keep Beautify and pick Indent and Wrap at, or choose Minify and decide whether to keep /*! licence */ comments." },
        { name: "Copy or download", text: "Copy the result or download it as a .css file." },
      ],
    },
    faqs: [
      { question: "How do I unminify CSS?", answer: "Paste the minified CSS and keep Mode on Beautify. Each rule and declaration is put on its own line with indentation. Comments that were removed during minification cannot be restored." },
      { question: "Is it safe to minify CSS this way?", answer: "Yes. Only comments and whitespace that CSS ignores are removed, plus the optional last semicolon in a block. Spaces that matter, such as those inside calc() and before a pseudo-class in a descendant selector, are kept." },
      { question: "How much smaller does minified CSS get?", answer: "It depends on how many comments, blank lines and how much indentation the stylesheet has; an already minified file barely changes. The tool shows the exact size and saving. Serving the file with gzip or Brotli compression shrinks it much further." },
      { question: "Does it work with SCSS or Less?", answer: "Beautifying works for most SCSS and Less because the syntax is close to CSS, including nesting. It does not compile them to CSS." },
      { question: "Is my CSS uploaded?", answer: "No. Everything happens in your browser." },
      { question: "Can AI explain my CSS?", answer: "Yes, if you connect your own AI key in AI settings. The AI button sends the CSS in the input straight from your browser to your provider and returns a walkthrough of what the rules do and anything likely to be a mistake. Formatting and minifying never use AI." },
    ],
    relatedTools: ["html-formatter", "javascript-formatter", "html-css-js-playground", "gradient-generator"],
  },
  {
    id: "javascript-formatter",
    name: "JavaScript Formatter",
    description: "Beautify minified JavaScript, or minify it safely by removing comments and whitespace.",
    category: "Developer",
    href: "/javascript-formatter",
    icon: "Brackets",
    status: "implemented",
    seoTitle: "JavaScript Formatter & Beautifier (Free)",
    seoDescription:
      "Beautify minified or messy JavaScript with clean indentation and brace styles, or minify it safely. Handles modern syntax. Free and runs in your browser.",
    keywords: ["javascript formatter", "js beautifier", "format javascript online", "javascript beautifier", "unminify js", "js pretty print", "js formatter online", "deobfuscate javascript formatting"],
    seoH1: "JavaScript Formatter",
    seoH2s: ["How to Format JavaScript", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a minified bundle, a snippet from a bug report or code someone wrote without a formatter, and get readable JavaScript back: statements on their own lines, blocks indented, operators spaced, and long chains broken where you choose. Modern syntax is supported, including arrow functions, classes, async and await, optional chaining, template literals, spread and JSX. Pick 2 spaces, 4 spaces or tabs, keep braces on the same line or move them to their own line, wrap at 80 to 120 characters, and keep or remove blank lines. Switch to Minify for a safe, quick shrink: comments and indentation are removed and spaces next to punctuation are dropped, while strings, regular expressions and template literals are copied exactly and line breaks are kept, so automatic semicolon insertion behaves the same. It does not rename variables or remove dead code, so the logic of the code stays as written. Beautifying uses the js-beautify engine, and nothing leaves your browser. Optional AI help can explain code or point out likely bugs using your own AI key; only the code in the input is sent to your provider.",
    howTo: {
      name: "How to Format JavaScript",
      description: "Beautify or minify JavaScript in three steps.",
      steps: [
        { name: "Paste or open code", text: "Paste JavaScript into the left pane, open a .js file, or click Sample." },
        { name: "Choose the style", text: "Keep Mode on Beautify and set Indent, Braces and Wrap at, or switch to Minify for a smaller file." },
        { name: "Copy or download", text: "Copy the result or download it. A warning appears if brackets look unbalanced." },
      ],
    },
    faqs: [
      { question: "Can this unminify JavaScript?", answer: "It restores line breaks and indentation so the code is readable. Short variable names chosen by the minifier, such as a, b and e, cannot be turned back into the original names; that information is gone unless you have a source map." },
      { question: "Is beautifying the same as deobfuscating?", answer: "No. Formatting only changes layout. Obfuscated code that hides strings in arrays or uses eval stays obfuscated, just easier to read." },
      { question: "Why is the minified output bigger than what a bundler produces?", answer: "This minifier only removes comments and whitespace and keeps one statement per line, which keeps the risk of breaking your code low. Tools such as esbuild or Terser also rename variables, remove unused code and join lines, which saves more but requires parsing the whole program." },
      { question: "Does it work with TypeScript or JSX?", answer: "Beautifying works well for JSX and most TypeScript, since the layout rules are the same. Type annotations are kept as written; nothing is compiled." },
      { question: "Is my code uploaded?", answer: "No. Formatting and minifying run in your browser." },
      { question: "Can AI explain my JavaScript or find bugs?", answer: "Yes, optionally. With your own AI key connected in AI settings, click AI to get an explanation of the code or a list of likely bugs, most serious first, each with a suggested fix. Only the code in the input is sent, from your browser directly to your provider." },
    ],
    relatedTools: ["json-formatter", "html-formatter", "css-formatter", "html-css-js-playground"],
  },
];

/** Preset pages of the tools above. */
export const formatVariants: ToolVariant[] = [
  {
    slug: "sql-minifier",
    baseToolId: "sql-formatter",
    label: "Minify",
    toolProps: { mode: "minify" },
    definition: {
      name: "SQL Minifier",
      description: "Compress SQL to one line without touching anything inside quotes.",
      seoTitle: "SQL Minifier: Compress SQL to One Line",
      seoDescription:
        "Minify SQL to a single line by removing comments and extra whitespace. Strings, quoted names and optimizer hints stay intact. Free and private in your browser.",
      keywords: ["sql minifier", "minify sql", "compress sql", "sql to one line", "remove comments from sql", "sql minify online"],
      seoH1: "SQL Minifier",
      introParagraph:
        "Need a query on one line for a JSON config, an environment variable, a Java or Python string, or a log search? Paste it here and every comment, line break and run of spaces disappears, leaving a single compact line. The minifier reads SQL the way a database does: text inside single quotes, double-quoted and backtick identifiers, SQL Server [bracket] names and PostgreSQL $$ function bodies are copied byte for byte, so a string like 'a  --  b' is never mistaken for a comment. Optimizer hints written as /*+ ... */ and MySQL /*! ... */ comments are kept because they change how the query runs. Spaces are only removed next to commas, parentheses, semicolons and comparison operators, and two minus signs are never joined into a comment. The saving in bytes is shown. Switch Mode back to Format at any time to pretty-print the query for one of 20 SQL dialects. It runs in your browser, so queries are never uploaded.",
      howTo: {
        name: "How to Minify SQL",
        description: "Put a SQL query on one line in three steps.",
        steps: [
          { name: "Paste your SQL", text: "Paste one or more statements into the SQL pane or open a .sql file." },
          { name: "Check the result", text: "The one-line version appears on the right with the bytes saved." },
          { name: "Copy it", text: "Copy the minified SQL or download it as a file." },
        ],
      },
      faqs: [
        { question: "Does minifying SQL make it run faster?", answer: "No. Databases ignore whitespace and comments when they parse a query, so execution time is the same. Minifying helps when the query has to fit on one line or be embedded in a string." },
        { question: "Are comments inside strings removed?", answer: "No. Anything between quotes is copied exactly, so '-- not a comment' stays in the string." },
        { question: "Why are some comments kept?", answer: "Comments that start with /*+ are optimizer hints in Oracle, MySQL and others, and /*! comments are executed by MySQL. Removing them could change how the query runs." },
        { question: "Can I turn minified SQL back into readable SQL?", answer: "Yes. Switch Mode to Format, choose your dialect, and the query is laid out on multiple lines again. Removed comments cannot be restored." },
      ],
    },
  },
  {
    slug: "json-to-yaml",
    baseToolId: "yaml-to-json",
    label: "JSON → YAML",
    toolProps: { direction: "json-to-yaml" },
    definition: {
      name: "JSON to YAML Converter",
      description: "Convert JSON to clean, correctly quoted YAML.",
      seoTitle: "JSON to YAML Converter Online (Free)",
      seoDescription:
        "Convert JSON to clean, block-style YAML with 2 or 4 space indent. Quotes values like yes, no and 007 so every parser agrees. Free and private in your browser.",
      keywords: ["json to yaml", "convert json to yaml", "json to yaml converter", "json to yml", "json to yaml online", "json2yaml"],
      seoH1: "JSON to YAML Converter",
      introParagraph:
        "Turn a JSON object into YAML you can drop into a Kubernetes manifest, a Helm values file, docker-compose, a GitHub Actions workflow or an OpenAPI spec. Objects become indented maps, arrays become dash lists, and null, true, false and numbers keep their types. The converter takes care of the details that trip people up: strings that YAML 1.1 parsers would misread as booleans or numbers, such as yes, no, on, off, NO (the country code), 1e3 or 012, are wrapped in quotes so PyYAML, Ansible, Go and JavaScript all read the same value. Long strings stay on one line instead of being folded, so diffs stay clean. If the JSON is invalid you get the line and column of the problem, for example a trailing comma. Choose 2 or 4 spaces, and use Swap to convert the YAML back to JSON to double-check a round trip. Everything happens in your browser and nothing is uploaded.",
      howTo: {
        name: "How to Convert JSON to YAML",
        description: "Turn JSON into YAML in three steps.",
        steps: [
          { name: "Paste JSON", text: "Paste JSON into the left pane, open a .json file, or click Sample." },
          { name: "Choose the indentation", text: "Pick 2 spaces or 4 spaces. Fix any error shown with its line and column." },
          { name: "Copy or download", text: "Copy the YAML or download it as a .yaml file. Click Swap to convert it back." },
        ],
      },
      faqs: [
        { question: "Why are some values quoted in the YAML?", answer: "Older YAML 1.1 parsers read yes, no, on, off, y and n as booleans, and values like 012 or 1e3 as numbers. Quoting them keeps them as strings, exactly as they were in your JSON." },
        { question: "Is the YAML output valid for Kubernetes?", answer: "Yes. The output is standard block-style YAML with 2-space indentation by default, which kubectl, Helm and other Kubernetes tools accept." },
        { question: "Can YAML represent everything JSON can?", answer: "Yes. YAML 1.2 is a superset of JSON, so every JSON value has a YAML equivalent. The JSON is read with the browser's JSON parser, though, so integers above 9007199254740991 lose precision, a repeated key keeps only its last value, and 1.50 is written as 1.5. Quote such values in the JSON if they must stay exact." },
        { question: "Is my JSON uploaded?", answer: "No. The conversion runs in your browser." },
      ],
    },
  },
  {
    slug: "xml-validator",
    baseToolId: "xml-formatter",
    label: "Validate",
    toolProps: { mode: "validate" },
    definition: {
      name: "XML Validator",
      description: "Check XML is well-formed and see the exact line and column of each error.",
      seoTitle: "XML Validator: Check XML Syntax Online",
      seoDescription:
        "Validate XML syntax and find errors by line and column: mismatched tags, bad entities, duplicate attributes. Shows element stats. Free and private.",
      keywords: ["xml validator", "validate xml", "xml syntax checker", "xml checker online", "check xml online", "xml lint", "well formed xml checker"],
      seoH1: "XML Validator",
      introParagraph:
        "When an import fails with \"XML parsing error\" or a feed reader refuses your file, paste the XML here to see exactly what is wrong. The validator checks well-formedness, the rules every XML document must follow, and stops at the first problem with its line and column and a plain explanation: a closing tag that does not match the one opened (including case differences like <Item> and </item>), a missing closing tag, text or a second element after the root, an unescaped & or < in text, an attribute without quotes, a duplicate attribute, an HTML entity such as &nbsp; that XML does not know, or an XML declaration that is not at the very start. When the document passes, you get a summary with the root element, the number of elements and attributes and the nesting depth, plus a neatly formatted copy. Your browser's own XML parser double-checks the result. Nothing is uploaded, so invoices, feeds and SOAP payloads stay private.",
      howTo: {
        name: "How to Validate XML",
        description: "Check XML for syntax errors in three steps.",
        steps: [
          { name: "Paste or open XML", text: "Paste XML into the left pane or open an .xml file." },
          { name: "Read the result", text: "An error shows its line, column and reason. Valid XML shows a summary with the root element and counts." },
          { name: "Fix and recheck", text: "Edit the XML on the left; the check reruns as you type. Copy the formatted version when it passes." },
        ],
      },
      faqs: [
        { question: "What is the difference between well-formed and valid XML?", answer: "Well-formed XML follows XML's syntax rules, so any parser can read it. Valid XML is also well-formed and matches a specific DTD or XSD schema. This tool checks well-formedness, which catches the errors that stop parsers." },
        { question: "Why does my XML fail with an error about &?", answer: "A plain & in text or an attribute must be written as &amp;, because & starts an entity reference. The same goes for < which must be written as &lt;." },
        { question: "Are XML tag names case-sensitive?", answer: "Yes. <Item> and </item> are different tags, so that pair is an error." },
        { question: "Can an XML file have two root elements?", answer: "No. A document has exactly one root element. Wrap the elements in a single parent, for example <items>…</items>." },
      ],
    },
  },
  {
    slug: "html-minifier",
    baseToolId: "html-formatter",
    label: "Minify",
    toolProps: { mode: "minify" },
    definition: {
      name: "HTML Minifier",
      description: "Minify HTML by removing comments and collapsing whitespace, with inline CSS and JS.",
      seoTitle: "HTML Minifier: Compress HTML Online",
      seoDescription:
        "Minify HTML by removing comments and extra whitespace, and optionally compress inline CSS and JavaScript. Keeps <pre> intact. Free, runs in your browser.",
      keywords: ["html minifier", "minify html", "compress html", "html minify online", "remove whitespace from html", "html compressor"],
      seoH1: "HTML Minifier",
      introParagraph:
        "Shrink an HTML page, an email template or a component before you ship it. The minifier removes comments, collapses every run of spaces, tabs and line breaks into a single space, and tidies the whitespace inside tags between attributes, without touching attribute values. With the inline option on, the CSS inside <style> blocks and the JavaScript inside <script> blocks is minified too, and JSON-LD structured data is compacted. Content where whitespace matters is left exactly as written: <pre> and <textarea> blocks, and scripts with an unknown type such as text/template. IE conditional comments are kept. You can also remove the whitespace between tags entirely for the smallest result, which is optional because it can join two inline elements, such as adjacent links, that were separated only by a space. The output size and the percentage saved are shown. Everything runs in your browser and nothing is uploaded.",
      howTo: {
        name: "How to Minify HTML",
        description: "Compress HTML in three steps.",
        steps: [
          { name: "Paste or open HTML", text: "Paste HTML into the left pane or open an .html file." },
          { name: "Choose the options", text: "Keep Minify inline <style> and <script> on, and turn on Remove spaces between tags if you want the smallest output." },
          { name: "Copy or download", text: "Check the saving shown under the panes, then copy or download the minified HTML." },
        ],
      },
      faqs: [
        { question: "Is minifying HTML worth it?", answer: "The saving depends on how many comments and how much indentation the page has, and the tool shows it exactly. Gzip or Brotli on the server saves far more, but minifying first still helps, especially for pages with many comments or deeply indented markup." },
        { question: "Can minifying HTML break my page?", answer: "Collapsing whitespace is safe for normal text. Removing all whitespace between tags can join inline elements visually, which is why that option is off by default. Content in <pre> and <textarea> is never changed." },
        { question: "Does it minify CSS and JavaScript inside the page?", answer: "Yes, when Minify inline <style> and <script> is on. The JavaScript minifier is conservative: it removes comments and whitespace but does not rename variables." },
        { question: "Is my HTML uploaded?", answer: "No. Minification runs entirely in your browser." },
      ],
    },
  },
  {
    slug: "css-minifier",
    baseToolId: "css-formatter",
    label: "Minify",
    toolProps: { mode: "minify" },
    definition: {
      name: "CSS Minifier",
      description: "Minify CSS safely by removing comments and whitespace.",
      seoTitle: "CSS Minifier: Compress CSS Online (Free)",
      seoDescription:
        "Minify CSS by stripping comments and unneeded whitespace while keeping calc(), strings and selectors intact. See the bytes saved. Free and runs in your browser.",
      keywords: ["css minifier", "minify css", "compress css", "css minify online", "css compressor", "reduce css file size"],
      seoH1: "CSS Minifier",
      introParagraph:
        "Make a stylesheet smaller before you deploy it or paste it into a <style> tag. The minifier removes comments, line breaks and indentation, drops the spaces around braces, colons, semicolons, commas and child combinators, and removes the last semicolon in each block. It is careful about the places where whitespace carries meaning: the spaces inside calc(100% - 2rem) are required, a space before a pseudo-class as in .menu :hover means something different from .menu:hover, and text inside quotes or an unquoted url() path is copied unchanged. Licence comments that start with /*! are kept by default, as most open-source licences require. Rules are not merged, reordered or rewritten, so the minified file behaves exactly like the original and there are no surprises in older browsers. The output size and saving are shown, and you can download the result as a .min.css file. Everything happens locally in your browser.",
      howTo: {
        name: "How to Minify CSS",
        description: "Compress a stylesheet in three steps.",
        steps: [
          { name: "Paste or open CSS", text: "Paste CSS into the left pane or open a .css file." },
          { name: "Decide on licence comments", text: "Keep /*! licence */ comments is on by default; turn it off to remove every comment." },
          { name: "Copy or download", text: "Copy the minified CSS or download it as a .min.css file." },
        ],
      },
      faqs: [
        { question: "How much does minifying CSS save?", answer: "It depends on how many comments, blank lines and how much indentation the stylesheet has. The exact size and saving are shown under the panes." },
        { question: "Will minified CSS work the same?", answer: "Yes. Only characters that CSS ignores are removed. Selectors, values and the order of rules are unchanged." },
        { question: "What is the difference between minifying and compressing CSS?", answer: "Minifying removes characters from the file itself. Compression such as gzip or Brotli is applied by the web server on the fly. Both together give the smallest download." },
        { question: "Can I get readable CSS back?", answer: "Yes. Switch Mode to Beautify to indent the minified CSS again. Removed comments cannot be recovered." },
      ],
    },
  },
  {
    slug: "javascript-minifier",
    baseToolId: "javascript-formatter",
    label: "Minify",
    toolProps: { mode: "minify" },
    definition: {
      name: "JavaScript Minifier",
      description: "Safely minify JavaScript by removing comments and whitespace.",
      seoTitle: "JavaScript Minifier: Minify JS Online",
      seoDescription:
        "Minify JavaScript safely by removing comments and extra whitespace. Strings, regex and template literals stay intact, line breaks keep ASI safe. Free.",
      keywords: ["javascript minifier", "minify js", "js minifier online", "minify javascript online", "compress javascript", "remove comments from javascript"],
      seoH1: "JavaScript Minifier",
      introParagraph:
        "Shrink a script for an inline <script> tag, a bookmarklet, a code snippet in a CMS or a quick deploy without a build step. This minifier is deliberately conservative. It removes line and block comments, indentation, trailing spaces and blank lines, and the spaces next to punctuation such as braces, brackets, commas and equals signs. It reads the code as tokens, so text inside strings, template literals and regular expressions is copied exactly and a // inside a string is never treated as a comment. Each statement keeps its own line, which means automatic semicolon insertion works exactly as it did before and code without semicolons is safe. What it does not do: rename variables, inline functions, remove unused code or join lines. Those optimisations need a full parser such as esbuild or Terser in your build. Licence comments that begin with /*! are kept unless you turn that off, and the bytes saved are shown. It runs in your browser.",
      howTo: {
        name: "How to Minify JavaScript",
        description: "Compress JavaScript in three steps.",
        steps: [
          { name: "Paste or open code", text: "Paste JavaScript into the left pane or open a .js file." },
          { name: "Choose licence handling", text: "Keep /*! licence */ comments is on by default; turn it off to strip every comment." },
          { name: "Copy or download", text: "Copy the minified code or download it as a .min.js file." },
        ],
      },
      faqs: [
        { question: "Is this minifier safe for code without semicolons?", answer: "Yes. Line breaks between statements are kept, so automatic semicolon insertion behaves exactly as in the original file." },
        { question: "Does it rename variables or remove unused code?", answer: "No. It only removes comments and whitespace. Renaming and dead-code removal need a full JavaScript parser and are best done by a bundler such as esbuild or Terser." },
        { question: "Why keep /*! comments?", answer: "By convention, comments starting with /*! hold licence notices that many open-source licences require you to keep in distributed code." },
        { question: "Is my code uploaded?", answer: "No. Minification runs entirely in your browser." },
      ],
    },
  },
];
