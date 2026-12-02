import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

export const defs: ToolDefinition[] = [
  {
    id: "unicode-character-inspector",
    name: "Unicode Character Inspector",
    description: "See every character's code point, name, category, script and UTF-8/UTF-16 bytes.",
    category: "Developer",
    href: "/unicode-character-inspector",
    icon: "ScanSearch",
    status: "implemented",
    seoTitle: "Unicode Character Inspector & Identifier",
    seoDescription:
      "Identify any character: code point, Unicode name, category, script and UTF-8/UTF-16 bytes. Spots invisible and look-alike characters. Free and private.",
    keywords: ["unicode character inspector", "identify unicode character", "what character is this", "unicode lookup", "code point lookup", "utf-8 bytes of character", "find invisible characters", "homoglyph detector"],
    seoH1: "Unicode Character Inspector",
    seoH2s: ["How to Inspect Unicode Characters", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste any text and see exactly what it is made of. The inspector splits it into grapheme clusters, the symbols a reader actually sees, and then into the code points inside each one, so an accented letter typed as e plus a combining accent, a family emoji built from three people and two joiners, or a flag made of two regional indicators are all laid out piece by piece. Every code point shows its U+ number, general category, script, UTF-8 bytes, UTF-16 units and ready-to-paste JavaScript and HTML escapes. Names come from a built-in table covering ASCII, Latin-1, Greek, Cyrillic, spaces and format characters, plus the rule-based names for Hangul syllables and CJK ideographs; anything outside that is labelled honestly instead of guessed. Invisible characters, bidirectional controls and Cyrillic or Greek letters hiding in Latin words are highlighted, which makes phishing links and copy-paste bugs easy to spot. The totals compare graphemes, code points, JavaScript length and UTF-8 bytes. Nothing leaves your browser.",
    howTo: {
      name: "How to Inspect Unicode Characters",
      description: "Identify every character in a piece of text.",
      steps: [
        { name: "Paste text", text: "Paste text, an emoji or a link into the Text box, or click Sample to see a mix of tricky characters." },
        { name: "Read the table", text: "Each row shows a code point with its name, category, script, UTF-8 and UTF-16 bytes and escapes. Grouped rows are one visible symbol." },
        { name: "Check the warnings", text: "Rows highlighted in red are invisible, control or look-alike characters. Tick Flagged only to see just those." },
        { name: "Copy or export", text: "Copy any single character with its copy button, or click CSV to download the full breakdown." },
      ],
    },
    faqs: [
      { question: "Why does an emoji count as more than one character?", answer: "Many emoji are sequences. A family emoji is three person emoji joined by two zero width joiners (five code points), and a flag is two regional indicator letters. A reader sees one grapheme, but JavaScript's .length counts UTF-16 units, so the same emoji can have a length of 8 or more." },
      { question: "What is the difference between a code point, a grapheme and a byte?", answer: "A code point is one Unicode number such as U+00E9. A grapheme is what a person sees as one character and can contain several code points. Bytes are how the code points are stored: UTF-8 uses 1 to 4 bytes per code point, UTF-16 uses one or two 16-bit units." },
      { question: "How can I tell if a link uses look-alike letters?", answer: "Paste the link. Cyrillic or Greek letters that look like Latin ones, such as the Cyrillic a in a fake paypal address, are flagged with the Latin letter they imitate, and words that mix alphabets are listed in a warning." },
      { question: "Why do some characters have no name?", answer: "The full Unicode name list is a large database. To keep the page fast and offline, names are built in for ASCII, Latin-1, Greek, Cyrillic, spaces, format characters and the ranges whose names follow a rule (Hangul, CJK, tags, variation selectors). Category, script and bytes are shown for every character." },
      { question: "Is my text sent anywhere?", answer: "No. All analysis uses your browser's built-in Unicode support. Nothing is uploaded or stored." },
    ],
    relatedTools: ["whitespace-visualizer", "unicode-escape-converter", "code-point-converter", "text-to-hex", "case-converter"],
  },
  {
    id: "whitespace-visualizer",
    name: "Whitespace Visualizer & Cleaner",
    description: "Reveal tabs, NBSP, zero-width characters and mixed line endings, then clean them.",
    category: "Developer",
    href: "/whitespace-visualizer",
    icon: "Pilcrow",
    status: "implemented",
    seoTitle: "Show Hidden Characters & Whitespace Online",
    seoDescription:
      "Reveal invisible whitespace: tabs, NBSP, zero-width spaces, BOM and mixed CRLF/LF line endings, then clean them in one click. Free, runs in your browser.",
    keywords: ["show hidden characters", "whitespace visualizer", "remove zero width space", "find invisible characters", "remove non breaking space", "crlf to lf converter", "show tabs and spaces", "remove trailing whitespace"],
    seoH1: "Whitespace Visualizer and Hidden Character Remover",
    seoH2s: ["How to Find and Remove Hidden Whitespace", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "When a string comparison fails for no visible reason, a YAML file refuses to parse or a password copied from an email does not work, the culprit is usually a character you cannot see. Paste the text here and the Revealed view marks every one of them: dots for spaces, arrows for tabs, labelled badges for no-break and narrow no-break spaces, thin and other Unicode spaces, zero width spaces and joiners, byte order marks, soft hyphens and the bidirectional controls used in Trojan Source attacks. Each line ending is shown as LF, CRLF or CR, and the tool warns when a file mixes them or when lines carry trailing spaces or mixed tab and space indentation. Choose what to fix, such as removing invisible characters, turning NBSP into normal spaces, trimming line ends, converting tabs with a 2, 4 or 8 column width or normalising line endings, then check the Cleaned view and copy or download the result. Emoji joiners are kept so emoji stay intact, and everything runs locally.",
    howTo: {
      name: "How to Find and Remove Hidden Whitespace",
      description: "Reveal invisible characters and clean them up.",
      steps: [
        { name: "Paste or open text", text: "Paste text into the Text box, open a file, or click Sample to see common problems." },
        { name: "Review what was found", text: "The Revealed view marks each hidden character, and the summary under it counts them by type with any line-ending warnings." },
        { name: "Choose the fixes", text: "Tick options such as Remove zero-width & BOM, NBSP → space and Trim line ends, and pick Line endings and Tabs." },
        { name: "Copy the cleaned text", text: "Switch to Cleaned to check the result, then use Copy cleaned or download it." },
      ],
    },
    faqs: [
      { question: "What is a zero width space and why is it a problem?", answer: "U+200B is a character with no width that marks a possible line break. It is invisible, so text that contains it looks identical to text that does not, yet string comparisons, searches, URLs and code identifiers break. It often arrives through copy-paste from web pages, chat apps and PDFs." },
      { question: "How do I convert CRLF to LF?", answer: "Paste the text, set Line endings to LF (Unix, macOS) and copy the cleaned output. CRLF is the Windows convention (carriage return plus line feed), LF is used by Linux, macOS and most Git repositories." },
      { question: "What is a non-breaking space?", answer: "U+00A0 looks like a normal space but stops a line break between two words. Word processors and web pages insert it, and code or spreadsheets then fail to match it against a normal space. The NBSP → space option replaces it and other Unicode spaces with U+0020." },
      { question: "What are bidirectional control characters?", answer: "Characters such as U+202E (right-to-left override) change the display order of text. In source code they can make code look different from how it runs, an attack known as Trojan Source. Remove them unless your text really needs right-to-left formatting." },
      { question: "Will removing zero width joiners break emoji?", answer: "No. Joiners between two emoji, as in family or profession emoji, are kept. Only stray joiners in ordinary text are removed." },
    ],
    relatedTools: ["unicode-character-inspector", "diff-checker", "case-converter", "json-formatter"],
  },
  {
    id: "case-converter",
    name: "Case Converter",
    description: "Convert text to camelCase, snake_case, kebab-case, Title Case and 10 more at once.",
    category: "Developer",
    href: "/case-converter",
    icon: "CaseSensitive",
    status: "implemented",
    seoTitle: "Case Converter: camelCase, snake_case & More",
    seoDescription:
      "Convert text between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, Sentence case and more, all at once. Free and in your browser.",
    keywords: ["case converter", "text case converter", "convert case online", "camelcase converter", "snake case converter", "title case converter", "change case of text", "uppercase to lowercase"],
    seoH1: "Case Converter",
    seoH2s: ["How to Convert Text Case", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type or paste text once and get it in fourteen cases side by side: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case, path/case, Train-Case, Title Case, Sentence case, lowercase, UPPERCASE, aLtErNaTiNg and iNVERSE. The word splitter understands every naming style, so XMLHttpRequest becomes xml_http_request, getHTTPResponseCode becomes get-http-response-code and a mix of underscores, hyphens and spaces is handled in one pass. Accented and non-Latin letters stay intact. Title Case follows editorial rules rather than capitalising everything: articles, short conjunctions and short prepositions stay lowercase unless they open or close the title or follow a colon, and acronyms, brand names like iPhone and URLs keep their casing. With Each line separately on, a pasted list of column names or variables converts line by line, ready for a schema, a migration or an enum. Click any case to see it in full, then copy or download it. Conversion happens in your browser as you type.",
    howTo: {
      name: "How to Convert Text Case",
      description: "Change text to any programming or writing case.",
      steps: [
        { name: "Enter text", text: "Type or paste text into the Text box, open a text file, or click Sample." },
        { name: "Pick a case", text: "Every case updates live in the All cases list. Click one to show its full result under the text." },
        { name: "Choose line handling", text: "Keep Each line separately on to convert a list line by line, or turn it off to join everything into one identifier." },
        { name: "Copy the result", text: "Copy a case from its row, or use Copy or Download on the full result." },
      ],
    },
    faqs: [
      { question: "What is the difference between camelCase and PascalCase?", answer: "Both join words without spaces and capitalise each word, but camelCase starts with a lowercase letter (userName) and PascalCase starts with a capital (UserName). JavaScript and Java use camelCase for variables and PascalCase for classes and React components." },
      { question: "When should I use snake_case or kebab-case?", answer: "snake_case is the convention for Python variables and functions, Ruby, and most SQL column names. kebab-case is used for URLs, CSS class names, HTML attributes and command-line flags, where underscores are awkward or invisible when underlined." },
      { question: "How does the tool split words in XMLHttpRequest?", answer: "It breaks between a lowercase letter or digit and a capital (userName → user, Name) and before the last capital of an acronym followed by lowercase letters (XMLHttp → XML, Http), plus at every space, underscore, hyphen and punctuation mark." },
      { question: "Which words stay lowercase in Title Case?", answer: "Articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions (as, at, by, in, of, off, on, per, to, up, via) stay lowercase unless they are the first or last word or follow a colon. Words of four letters or more are capitalised." },
      { question: "Does it work with accented and non-English letters?", answer: "Yes. Words are split using Unicode letter classes, so café, straße and Cyrillic or Greek words convert correctly, and uppercasing follows Unicode rules (straße becomes STRASSE)." },
    ],
    relatedTools: ["slug-generator", "whitespace-visualizer", "regex-tester", "json-formatter"],
  },
  {
    id: "slug-generator",
    name: "Slug Generator",
    description: "Turn titles into clean URL slugs with accent transliteration and length limits.",
    category: "Developer",
    href: "/slug-generator",
    icon: "Link2",
    status: "implemented",
    seoTitle: "URL Slug Generator: Title to Slug Online",
    seoDescription:
      "Turn titles into clean, SEO-friendly URL slugs. Transliterates accents, removes stop words, sets a separator and max length, and works in bulk. Free, private.",
    keywords: ["slug generator", "url slug generator", "title to slug", "slugify online", "seo friendly url generator", "convert text to url slug", "permalink generator", "remove accents from url"],
    seoH1: "URL Slug Generator",
    seoH2s: ["How to Create a URL Slug", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A slug is the readable part of a URL that identifies a page, like how-to-write-great-urls. Paste one title or a whole list, one per line, and get slugs that are lowercase, free of punctuation and safe in any address bar. Accented letters are transliterated rather than dropped, so Crème Brûlée becomes creme-brulee, and letters without a simple accent such as ß, æ, ø, ł and þ map to ss, ae, o, l and th. Turn on German ä → ae for German-language sites, choose a hyphen, underscore or dot as the separator, and replace symbols with words using the Replace field, which turns & into and by default. Remove stop words to shorten long headlines, and set a maximum length that cuts at a word boundary instead of mid-word. Text in Hindi, Russian, Chinese or other scripts is either dropped with a clear warning or kept as Unicode, your choice. Slugs are generated in your browser as you type.",
    howTo: {
      name: "How to Create a URL Slug",
      description: "Turn titles into slugs in three steps.",
      steps: [
        { name: "Paste titles", text: "Paste a title, or several with One per line ticked, or click Sample." },
        { name: "Set the options", text: "Choose the Separator, a Max length, symbol replacements and whether to Remove stop words or Keep non-Latin letters." },
        { name: "Copy the slugs", text: "Copy the slugs from the right-hand pane or download them as a text file." },
      ],
    },
    faqs: [
      { question: "What makes a good URL slug?", answer: "Short, lowercase, words separated by hyphens, and describing the page. Leave out dates and filler words unless they matter, avoid special characters, and keep it stable once the page is published, because changing a slug breaks existing links." },
      { question: "Should I use hyphens or underscores in URLs?", answer: "Hyphens. Google treats a hyphen as a word separator but historically joined words around an underscore, and hyphens stay visible when a link is underlined. Underscores are common in file names and some APIs." },
      { question: "Should I remove stop words from slugs?", answer: "Often yes for long titles: the-best-way-to-learn-a-language becomes best-way-learn-language. Keep them when removing them changes the meaning or makes the slug unreadable. The tool never removes every word." },
      { question: "How are accents and special letters handled?", answer: "Accents are stripped using Unicode decomposition (é → e, ñ → n), and letters that do not decompose are mapped by hand: ß → ss, æ → ae, œ → oe, ø → o, ł → l, đ → d, þ → th. With German ä → ae on, umlauts follow German spelling (ü → ue)." },
      { question: "Can URLs contain Hindi, Chinese or Cyrillic letters?", answer: "Yes. Modern browsers display them and search engines index them, but they are percent-encoded when copied, which makes links long. Tick Keep non-Latin letters to keep them, or write a Latin transliteration yourself." },
    ],
    relatedTools: ["case-converter", "url-encoder", "whitespace-visualizer", "regex-tester"],
  },
];

export const variants: ToolVariant[] = [
  {
    slug: "camel-case-converter",
    baseToolId: "case-converter",
    label: "camelCase",
    toolProps: { mode: "camel" },
    definition: {
      name: "camelCase Converter",
      description: "Convert words, snake_case or kebab-case names to camelCase.",
      seoTitle: "camelCase Converter: Text to camelCase Online",
      seoDescription:
        "Convert text, snake_case, kebab-case or CONSTANT_CASE names to camelCase instantly. Handles acronyms and converts whole lists line by line. Free and private.",
      seoH1: "camelCase Converter",
      introParagraph:
        "camelCase writes words together with no separator, starting lowercase and capitalising every following word: userAccountId, fetchOrderHistory, isLoggedIn. It is the standard for variables, functions and object properties in JavaScript, TypeScript, Java, Kotlin, Swift and C#, and the default key style in most JSON APIs. Paste plain words, a snake_case column name from a database, a kebab-case CSS class or a SHOUTING_CONSTANT and get the camelCase form immediately. Acronyms are split sensibly, so XML_HTTP_REQUEST becomes xmlHttpRequest and user_ID becomes userId, and apostrophes are dropped rather than turned into breaks. Paste a whole list, such as the columns of a table you are mapping to a TypeScript interface, and each line converts separately. The other thirteen cases are shown alongside, so you can grab PascalCase for the type name in the same step. Everything runs in your browser.",
      howTo: {
        name: "How to Convert Text to camelCase",
        description: "Get camelCase names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the camelCase result", text: "camelCase is selected, so the converted text shows under the Text box as you type." },
          { name: "Copy", text: "Click Copy or Download, or copy another case from the All cases list." },
        ],
      },
      faqs: [
        { question: "What is camelCase?", answer: "A naming style where words are joined without spaces, the first word is lowercase and each following word starts with a capital, like totalPrice. The capitals in the middle look like a camel's humps." },
        { question: "Which languages use camelCase?", answer: "JavaScript, TypeScript, Java, Kotlin, Swift, Dart and C# use it for variables, functions and properties. Go uses it for unexported names. Python and Ruby prefer snake_case instead." },
        { question: "How should acronyms look in camelCase?", answer: "Most style guides (Google's Java and JavaScript guides, Microsoft's .NET guidelines for longer acronyms) treat an acronym as a word: xmlHttpRequest, userId, parseHtml. This tool follows that convention." },
        { question: "Is camelCase the same as lowerCamelCase?", answer: "Yes. lowerCamelCase is a more explicit name for it. UpperCamelCase is another name for PascalCase." },
      ],
      keywords: ["camelcase converter", "convert to camelcase", "text to camel case", "snake case to camel case", "camel case generator", "kebab case to camel case", "camelcase online"],
    },
  },
  {
    slug: "pascal-case-converter",
    baseToolId: "case-converter",
    label: "PascalCase",
    toolProps: { mode: "pascal" },
    definition: {
      name: "PascalCase Converter",
      description: "Convert text and identifiers to PascalCase for classes, types and components.",
      seoTitle: "PascalCase Converter: Text to PascalCase",
      seoDescription:
        "Convert words, snake_case or camelCase names to PascalCase for class, type and component names. Handles acronyms and lists line by line. Free, in-browser.",
      seoH1: "PascalCase Converter",
      introParagraph:
        "PascalCase capitalises the first letter of every word and joins them without separators: OrderSummary, PaymentGateway, UserProfileCard. It is the convention for class names in almost every object-oriented language, for types and interfaces in TypeScript, for React, Vue and Svelte component names, for C# methods and properties, and for exported identifiers in Go. Paste a sentence, a database table name like order_line_items, or a camelCase variable and the PascalCase version appears instantly. Acronyms are treated as words, so html_parser becomes HtmlParser and XMLHttpRequest becomes XmlHttpRequest, which matches the most common style guides; if your codebase keeps acronyms in capitals, adjust the few that need it by hand. Lists convert line by line, which is handy when generating a set of model or component names from a spec. The other cases sit alongside for the matching file names and variables. Your text stays in your browser.",
      howTo: {
        name: "How to Convert Text to PascalCase",
        description: "Get PascalCase names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for several." },
          { name: "Read the PascalCase result", text: "PascalCase is selected, so its result appears under the Text box as you type." },
          { name: "Copy", text: "Use Copy or Download, or pick kebab-case from All cases for matching file names." },
        ],
      },
      faqs: [
        { question: "What is PascalCase?", answer: "A naming style where every word starts with a capital letter and words are joined without spaces, like ShoppingCart. The name comes from the Pascal programming language, which popularised it." },
        { question: "What is the difference between PascalCase and camelCase?", answer: "Only the first letter. PascalCase starts with a capital (UserService), camelCase starts lowercase (userService). Classes and types usually use PascalCase, variables and functions camelCase." },
        { question: "Why must React components use PascalCase?", answer: "JSX treats a lowercase tag like <button> as a built-in HTML element and a capitalised one like <Button> as a component. A component named in lowercase would be rendered as an unknown HTML tag." },
        { question: "Is PascalCase the same as UpperCamelCase?", answer: "Yes. UpperCamelCase, StudlyCase and PascalCase all describe the same style." },
      ],
      keywords: ["pascal case converter", "pascalcase converter", "convert to pascal case", "text to pascal case", "upper camel case converter", "snake case to pascal case", "class name generator"],
    },
  },
  {
    slug: "snake-case-converter",
    baseToolId: "case-converter",
    label: "snake_case",
    toolProps: { mode: "snake" },
    definition: {
      name: "snake_case Converter",
      description: "Convert text, camelCase or PascalCase names to snake_case.",
      seoTitle: "snake_case Converter: Text to Snake Case",
      seoDescription:
        "Convert text, camelCase or PascalCase to snake_case for Python, SQL columns and file names. Splits acronyms correctly and converts lists line by line. Free.",
      seoH1: "snake_case Converter",
      introParagraph:
        "snake_case writes every word in lowercase and joins them with underscores: order_total, created_at, send_welcome_email. PEP 8 makes it the standard for Python variables, functions and module names, Ruby and Rust use it for methods and variables, and it is the most common style for SQL table and column names because many databases fold unquoted identifiers to one case. Paste a camelCase property from a JSON response, a PascalCase class or a plain English label and get the snake_case version straight away. The splitter knows where words begin inside acronyms, so getHTTPResponse becomes get_http_response and userID becomes user_id rather than user_i_d. Paste every field of an API payload, one per line, to get the matching column list for a migration or a Pydantic model. CONSTANT_CASE, the uppercase form used for constants, is one click away in the All cases list. Conversion runs entirely in your browser.",
      howTo: {
        name: "How to Convert Text to snake_case",
        description: "Get snake_case names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words, camelCase or PascalCase names into the Text box, one per line." },
          { name: "Read the snake_case result", text: "snake_case is selected, so the converted names show under the Text box." },
          { name: "Copy", text: "Copy or download the list, or take CONSTANT_CASE from All cases." },
        ],
      },
      faqs: [
        { question: "What is snake_case?", answer: "A naming style where words are lowercase and separated by underscores, like max_retry_count. The underscores sit low like a snake along the ground." },
        { question: "Why does Python use snake_case?", answer: "Python's style guide, PEP 8, recommends lowercase with underscores for functions, variables and modules because it reads more easily than squashed-together words. Classes use PascalCase and constants use UPPER_SNAKE_CASE." },
        { question: "Should database columns be snake_case?", answer: "It is the most common choice. PostgreSQL folds unquoted names to lowercase, so camelCase columns need quoting everywhere, while snake_case works without quotes in every major database." },
        { question: "How do I convert camelCase to snake_case?", answer: "Paste the camelCase names here. The tool inserts a break before each capital that follows a lowercase letter or digit, and inside acronyms before the last capital, then lowercases everything and joins the words with underscores." },
      ],
      keywords: ["snake case converter", "convert to snake case", "camelcase to snake case", "text to snake case", "snake_case converter", "pascal case to snake case", "snake case online"],
    },
  },
  {
    slug: "kebab-case-converter",
    baseToolId: "case-converter",
    label: "kebab-case",
    toolProps: { mode: "kebab" },
    definition: {
      name: "kebab-case Converter",
      description: "Convert text and identifiers to kebab-case for URLs, CSS and file names.",
      seoTitle: "kebab-case Converter: Text to Kebab Case",
      seoDescription:
        "Convert text, camelCase or snake_case to kebab-case for CSS classes, URLs, file names and CLI flags. Handles acronyms and whole lists. Free, runs locally.",
      seoH1: "kebab-case Converter",
      introParagraph:
        "kebab-case writes words in lowercase joined by hyphens: primary-button, user-settings-page, --dry-run. It is how CSS class names and custom properties are usually written, how HTML data attributes and custom elements are named, the standard for command-line flags, and the preferred format for URL paths and many file names, such as Angular and Vue component files. Paste a camelCase prop, a PascalCase component name or a sentence and get the kebab-case form instantly, ready to use as a class, a route or a file name. Acronyms split cleanly, so SVGIcon becomes svg-icon and getHTTPStatus becomes get-http-status. Paste a list of component names one per line to get the matching file names in one go. If you need a URL slug from a full title with punctuation, accents and stop words, the [Slug Generator](/slug-generator) has extra options for that. Nothing you type leaves your browser.",
      howTo: {
        name: "How to Convert Text to kebab-case",
        description: "Get kebab-case names from any text.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the kebab-case result", text: "kebab-case is selected, so the result shows under the Text box." },
          { name: "Copy", text: "Copy or download it, or pick another case from All cases." },
        ],
      },
      faqs: [
        { question: "What is kebab-case?", answer: "A naming style with lowercase words joined by hyphens, like main-nav-item. The words look skewered on a stick. It is also called dash-case, lisp-case or spinal-case." },
        { question: "Why can't I use kebab-case for JavaScript variables?", answer: "Because the hyphen is the minus operator: user-name would be read as user minus name. That is why JavaScript uses camelCase, and why CSS properties like background-color become backgroundColor in the DOM style API." },
        { question: "Is kebab-case good for URLs?", answer: "Yes. Hyphens are treated as word separators by search engines and stay readable when a link is underlined, so lowercase hyphenated paths are the usual recommendation." },
        { question: "What is the difference between kebab-case and Train-Case?", answer: "Train-Case also uses hyphens but capitalises each word (Content-Type), as seen in HTTP header names. kebab-case is all lowercase." },
      ],
      keywords: ["kebab case converter", "convert to kebab case", "camelcase to kebab case", "text to kebab case", "kebab-case converter", "dash case converter", "css class name converter"],
    },
  },
  {
    slug: "constant-case-converter",
    baseToolId: "case-converter",
    label: "CONSTANT_CASE",
    toolProps: { mode: "constant" },
    definition: {
      name: "CONSTANT_CASE Converter",
      description: "Convert text and identifiers to CONSTANT_CASE for constants and environment variables.",
      seoTitle: "CONSTANT_CASE Converter (UPPER_SNAKE_CASE)",
      seoDescription:
        "Convert text or camelCase names to CONSTANT_CASE (UPPER_SNAKE_CASE) for constants, enums and environment variables. Converts lists line by line. Free.",
      seoH1: "CONSTANT_CASE Converter",
      introParagraph:
        "CONSTANT_CASE, also called UPPER_SNAKE_CASE or SCREAMING_SNAKE_CASE, writes every word in capitals joined by underscores: MAX_UPLOAD_SIZE, DATABASE_URL, ORDER_STATUS_SHIPPED. It marks values that never change, so it is the convention for constants in JavaScript, Java, C, Python and Rust, for enum members in many languages, for C preprocessor macros, and above all for environment variable names in .env files, Docker, CI pipelines and cloud dashboards. Paste a list of config keys in camelCase from a settings object, or plain words from a spec, and get the matching environment variable names ready for a .env.example file. Acronyms and digits are handled: apiBaseURL becomes API_BASE_URL and oauth2ClientId becomes OAUTH2_CLIENT_ID. Each line converts separately, and the other cases are shown alongside in case you need the camelCase form for the code that reads them. Everything happens in your browser, so internal setting names stay private.",
      howTo: {
        name: "How to Convert Text to CONSTANT_CASE",
        description: "Get CONSTANT_CASE names from any text.",
        steps: [
          { name: "Paste names", text: "Paste setting names or words into the Text box, one per line." },
          { name: "Read the CONSTANT_CASE result", text: "CONSTANT_CASE is selected, so the converted names appear under the Text box." },
          { name: "Copy", text: "Copy or download them for your code or .env file." },
        ],
      },
      faqs: [
        { question: "What is CONSTANT_CASE?", answer: "Uppercase words separated by underscores, like RETRY_LIMIT. It is the same as snake_case but in capitals, which is why it is also called UPPER_SNAKE_CASE or SCREAMING_SNAKE_CASE." },
        { question: "Why are environment variables written in uppercase?", answer: "By long Unix convention, uppercase names are reserved for environment and shell variables shared between programs, while lowercase names are left for local shell variables. POSIX environment variable names use uppercase letters, digits and underscores." },
        { question: "Can an environment variable name start with a digit?", answer: "No. Most shells require names to start with a letter or underscore. If a converted name starts with a digit, add a prefix such as APP_." },
        { question: "When should I use CONSTANT_CASE in JavaScript?", answer: "For true module-level constants whose value is fixed and known ahead of time, such as const MAX_ITEMS = 50. Ordinary const variables that hold computed values usually stay camelCase." },
      ],
      keywords: ["constant case converter", "upper snake case converter", "screaming snake case", "convert to constant case", "environment variable name converter", "camelcase to constant case", "uppercase with underscores"],
    },
  },
  {
    slug: "title-case-converter",
    baseToolId: "case-converter",
    label: "Title Case",
    toolProps: { mode: "title" },
    definition: {
      name: "Title Case Converter",
      description: "Capitalise headlines and titles with proper small-word rules.",
      seoTitle: "Title Case Converter: Capitalize Headlines",
      seoDescription:
        "Capitalize titles and headlines correctly. Keeps articles and short prepositions lowercase, preserves acronyms and brand names, and handles hyphens. Free.",
      seoH1: "Title Case Converter",
      introParagraph:
        "Title Case capitalises the important words of a headline and leaves the small ones lowercase: The Lord of the Rings, A Guide to Writing for the Web. Capitalising every word looks amateurish, and doing it by hand means remembering which words count as small. This converter applies rules shared by the major style guides: articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions such as at, by, in, of, on, to and via stay lowercase, while the first and last word, and the word after a colon, are always capitalised. Words of four letters or more are capitalised, which matches AP and APA style. Hyphenated compounds become Step-by-Step and Self-Hosted, acronyms like NASA and SQL, brand names like iPhone and eBay, and web addresses keep their casing. Text typed entirely in capitals is lowercased first, so shouted headlines come out right. Paste several headlines, one per line, and each is treated as its own title. Nothing is uploaded.",
      howTo: {
        name: "How to Convert a Headline to Title Case",
        description: "Capitalise titles in three steps.",
        steps: [
          { name: "Paste headlines", text: "Paste one or more headlines into the Text box, one per line." },
          { name: "Read the Title Case result", text: "Title Case is selected, so the capitalised headlines show under the Text box." },
          { name: "Copy", text: "Copy or download the result, or choose Sentence case from All cases for a softer style." },
        ],
      },
      faqs: [
        { question: "Which words should not be capitalised in a title?", answer: "Articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions (at, by, in, of, on, to, up, via) stay lowercase unless they are the first or last word or follow a colon. Everything else, including short verbs like is and be, is capitalised." },
        { question: "Is it Title Case or title case for prepositions like over and with?", answer: "Style guides differ. AP and APA capitalise words of four or more letters (Over, With, From), Chicago lowercases all prepositions. This tool follows the four-letter rule, which is the most common online." },
        { question: "How are hyphenated words capitalised?", answer: "Each part is capitalised (Self-Driving Cars), except small words inside the compound (Step-by-Step, Up-to-Date)." },
        { question: "What is the difference between Title Case and Sentence case?", answer: "Title Case capitalises most words in a heading. Sentence case capitalises only the first word and proper nouns, as in a normal sentence. Many publications, including Wikipedia and government style guides, use sentence case for headings." },
      ],
      keywords: ["title case converter", "capitalize title", "headline capitalization", "title capitalization tool", "convert to title case", "capitalize first letter of each word", "title case generator", "ap style title case"],
    },
  },
  {
    slug: "sentence-case-converter",
    baseToolId: "case-converter",
    label: "Sentence case",
    toolProps: { mode: "sentence" },
    definition: {
      name: "Sentence Case Converter",
      description: "Fix ALL CAPS or Title Case text to normal sentence case.",
      seoTitle: "Sentence Case Converter: Fix CAPS Lock Text",
      seoDescription:
        "Convert ALL CAPS or Title Case text to sentence case: capitals only at the start of sentences and for I. Keeps acronyms in mixed text. Free, in-browser.",
      seoH1: "Sentence Case Converter",
      introParagraph:
        "Sentence case writes text the way a normal sentence is written: a capital at the start of each sentence and lowercase everywhere else. It is the fix for paragraphs typed with Caps Lock on, for over-capitalised Title Case headings, and for product data or form entries that arrive in shouting capitals. Paste the text and every sentence is rebuilt: the first letter after a full stop, question mark, exclamation mark or line break is capitalised, the pronoun I is restored, and the rest is lowercased. In mixed-case text the converter assumes capitals inside a word are deliberate, so NASA, SQL and iPhone survive, while a sentence typed entirely in capitals is lowercased in full. Names of people and places cannot be detected automatically, so read the result and recapitalise those. Many style guides, including Wikipedia, GOV.UK and Material Design, use sentence case for headings and buttons because it reads faster. Your text is converted in your browser.",
      howTo: {
        name: "How to Convert Text to Sentence Case",
        description: "Fix capitalisation in three steps.",
        steps: [
          { name: "Paste text", text: "Paste the ALL CAPS or over-capitalised text into the Text box." },
          { name: "Read the Sentence case result", text: "Sentence case is selected, so the corrected text appears under the Text box." },
          { name: "Check names and copy", text: "Recapitalise any names of people or places, then Copy or Download the text." },
        ],
      },
      faqs: [
        { question: "What is sentence case?", answer: "Capitalising only the first word of a sentence and proper nouns, like this sentence. It is the normal way prose is written." },
        { question: "How do I fix text typed in Caps Lock?", answer: "Paste it here with Sentence case selected. Sentences written entirely in capitals are lowercased and their first letters recapitalised. Then fix any names, which no tool can detect reliably." },
        { question: "Will it keep acronyms like NASA?", answer: "Yes, in text that is not all capitals. A word with a capital after its first letter is treated as intentional and kept. In an all-caps sentence there is no way to tell acronyms from shouting, so they are lowercased." },
        { question: "Should headings use sentence case or title case?", answer: "Both are correct; pick one and stay consistent. Sentence case is the default for Wikipedia, GOV.UK, Google's Material Design and most UI text. Title case is common in news headlines and book titles, see the [Case Converter](/case-converter)." },
      ],
      keywords: ["sentence case converter", "convert to sentence case", "fix caps lock text", "all caps to normal text", "uppercase to sentence case", "sentence case online", "capitalize first letter of sentence"],
    },
  },
  {
    slug: "uppercase-converter",
    baseToolId: "case-converter",
    label: "UPPERCASE",
    toolProps: { mode: "upper" },
    definition: {
      name: "Uppercase Converter",
      description: "Convert text to UPPERCASE, with correct handling of accents and ß.",
      seoTitle: "Uppercase Converter: Text to CAPITAL Letters",
      seoDescription:
        "Convert any text to UPPERCASE capital letters instantly, with correct Unicode rules for accents, Greek, Cyrillic and German ß. Free, private, no sign-up.",
      seoH1: "Uppercase Converter",
      introParagraph:
        "Turn any text into capital letters at once, without retyping it or hunting for a format menu. Paste a heading, a part number, a postcode list or a paragraph and the UPPERCASE version is ready to copy. The conversion follows Unicode case rules rather than just shifting a to z, so accented letters keep their accents (é becomes É), Greek and Cyrillic convert properly, and the German ß becomes SS as the standard requires. Line breaks, punctuation, numbers and emoji are left exactly as they are. Uppercase is useful for things like form fields that demand capitals, ticket and booking references, short labels and acronyms, legal defined terms and spreadsheet keys you want to match regardless of case. For long passages, remember that text in all capitals is harder to read and comes across as shouting in messages. The other cases sit alongside if you need CONSTANT_CASE for code or Title Case for a heading. Your text is converted in your browser and never uploaded.",
      howTo: {
        name: "How to Convert Text to Uppercase",
        description: "Capitalise every letter in two steps.",
        steps: [
          { name: "Paste text", text: "Type or paste text into the Text box." },
          { name: "Copy the uppercase text", text: "UPPERCASE is selected, so the result appears under the Text box. Click Copy or Download." },
        ],
      },
      faqs: [
        { question: "How do I change lowercase to uppercase without retyping?", answer: "Paste the text here and copy the UPPERCASE result. In Word you can also press Shift+F3, and in Google Docs use Format > Text > Capitalization." },
        { question: "Why does ß become SS?", answer: "German has no traditional capital form of ß, so the Unicode standard uppercases it to SS (straße → STRASSE). A capital ẞ exists since 2017 but is optional." },
        { question: "Does it work with accented and non-Latin letters?", answer: "Yes. It uses Unicode case mapping, so é → É, ñ → Ñ, Greek α → Α and Cyrillic д → Д. Scripts without case, such as Hindi, Arabic or Chinese, are left unchanged." },
        { question: "Is writing in all caps bad?", answer: "For short labels, codes and acronyms it is fine. For sentences it is slower to read because word shapes disappear, and in emails or chat it reads as shouting." },
      ],
      keywords: ["uppercase converter", "convert to uppercase", "lowercase to uppercase", "text to capital letters", "all caps converter", "make text uppercase", "caps converter online"],
    },
  },
  {
    slug: "lowercase-converter",
    baseToolId: "case-converter",
    label: "lowercase",
    toolProps: { mode: "lower" },
    definition: {
      name: "Lowercase Converter",
      description: "Convert text to lowercase, with correct Unicode case rules.",
      seoTitle: "Lowercase Converter: Text to Small Letters",
      seoDescription:
        "Convert any text to lowercase letters instantly. Fixes Caps Lock text, normalises emails, tags and keys, and follows Unicode case rules. Free and private.",
      seoH1: "Lowercase Converter",
      introParagraph:
        "Paste text in capitals or mixed case and get it back entirely in small letters, ready to copy. Lowercasing is the quickest way to normalise data before comparing or importing it: email addresses, usernames, hashtags, tags, file extensions and lookup keys all match more reliably when case is removed. It also rescues a paragraph typed with Caps Lock on, although for readable prose the Sentence case option in the list will restore capitals at the start of each sentence for you. The conversion uses Unicode rules, so accented capitals keep their accents (É becomes é), Greek and Cyrillic are handled, and punctuation, numbers, line breaks and emoji are left untouched. Paste a whole column from a spreadsheet and every line is converted in one go. Everything runs in your browser, so lists of customer emails or internal identifiers are never uploaded.",
      howTo: {
        name: "How to Convert Text to Lowercase",
        description: "Lowercase any text in two steps.",
        steps: [
          { name: "Paste text", text: "Type or paste text into the Text box, or open a text file." },
          { name: "Copy the lowercase text", text: "lowercase is selected, so the result shows under the Text box. Click Copy or Download." },
        ],
      },
      faqs: [
        { question: "How do I convert capital letters to small letters?", answer: "Paste the text here and copy the lowercase result. In Excel or Google Sheets the LOWER() function does the same for a cell." },
        { question: "Are email addresses case-sensitive?", answer: "The domain part never is. The part before the @ technically can be, but virtually every provider treats it as case-insensitive, so lowercasing emails before storing or comparing them is standard practice." },
        { question: "Does lowercase work for every language?", answer: "It works for every script that has case, including Latin, Greek, Cyrillic and Armenian. Scripts without case, such as Devanagari, Arabic, Chinese and Japanese, are left as they are." },
        { question: "How do I fix text typed with Caps Lock on?", answer: "Lowercase removes the capitals, but Sentence case is usually better because it also capitalises the first letter of each sentence. Both are in the All cases list." },
      ],
      keywords: ["lowercase converter", "convert to lowercase", "uppercase to lowercase", "capital to small letters", "make text lowercase", "lower case converter online", "caps lock fix"],
    },
  },
];
