import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

export const defs: ToolDefinition[] = [
  {
    id: "regex-tester",
    name: "Regex Tester",
    description: "Test JavaScript regular expressions live with highlighted matches, capture groups, replace preview and plain-English errors.",
    category: "Developer",
    href: "/regex-tester",
    icon: "Regex",
    status: "implemented",
    seoTitle: "Regex Tester: Test Regular Expressions Online",
    seoDescription:
      "Test regex online with live match highlighting, named capture groups, a match table, replace preview and clear error help. Free, private, runs in your browser.",
    keywords: ["regex tester", "regex test online", "regular expression tester", "javascript regex tester", "regex checker", "test regex", "regex match online", "regex101 alternative"],
    seoH1: "Regex Tester",
    seoH2s: ["How to Test a Regular Expression", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Write a regular expression and see what it matches while you type. Every match is highlighted in the test string in alternating colours, with each capture group underlined in its own colour, and the match table lists the position, the full match and every numbered and named group, ready to download as CSV. Toggle the flags g, i, m, s, u, v, y and d with one click, or paste a whole literal like /^\\d+$/gm and the pattern and flags are split for you. Switch to Replace to preview a substitution using $1, $<name>, $& and $$ before you put it in code. When a pattern is invalid you get a plain explanation of what is wrong, such as an unclosed group or a quantifier with nothing to repeat, next to the engine's own message. Matching runs in a background worker with a time limit, so a catastrophically backtracking pattern is stopped and explained instead of freezing the page. The tester uses your browser's JavaScript engine, so results are exactly what Node.js and the browser will do, and nothing is uploaded.",
    howTo: {
      name: "How to Test a Regular Expression",
      description: "Check what a JavaScript regex matches in four steps.",
      steps: [
        { name: "Enter the pattern", text: "Type the pattern into the Regular expression box, or paste a full /pattern/flags literal. Click Sample to load an example." },
        { name: "Set the flags", text: "Click the flag buttons (global, ignore case, multiline, dotAll, unicode and others) to turn them on or off." },
        { name: "Add test text", text: "Paste text into Test string. Matches are highlighted and listed in the Matches table with their capture groups." },
        { name: "Preview a replacement", text: "Switch Mode to Replace, type the replacement using $1 or $<name>, and copy the result or download the matches as CSV." },
      ],
    },
    faqs: [
      { question: "Which regex flavour does this tester use?", answer: "JavaScript (ECMAScript), using the regex engine built into your browser. Patterns behave exactly as they will in browser code and Node.js. Most syntax is shared with PCRE, Python and Java, but some features differ: JavaScript has no possessive quantifiers, atomic groups or inline flags such as (?i)." },
      { question: "Why does my regex only find the first match?", answer: "Without the g (global) flag, JavaScript stops after the first match. Turn on g to find every match. The status line under the panels tells you when only the first match is shown." },
      { question: "How do named capture groups work in JavaScript?", answer: "Write (?<name>…) to name a group, for example (?<year>\\d{4}). In a replacement, use $<year> to insert it, and refer back to it inside the pattern with \\k<year>. The match table shows each group under its name." },
      { question: "What is catastrophic backtracking?", answer: "Patterns with nested quantifiers like (a+)+ or (.*)*$ can try an exponential number of ways to match before failing. On a long string that can take minutes. This tester runs matching in a worker and stops it after two seconds, then explains the likely cause so you can rewrite it, for example (a+)+ as a+." },
      { question: "What do the m and s flags change?", answer: "With m (multiline), ^ and $ match at the start and end of every line instead of the whole text. With s (dotAll), the dot also matches line breaks. They are independent, so you can use both." },
      { question: "Is my test data uploaded anywhere?", answer: "No. The pattern and the text stay in your browser tab and are never sent to a server, so you can safely test against logs, tokens or customer data." },
    ],
    relatedTools: ["regex-library", "regex-match-extractor", "regex-escape", "diff-checker", "json-formatter"],
  },
  {
    id: "regex-library",
    name: "Regex Library",
    description: "Ready-made, tested regex patterns for emails, URLs, IPs, dates, phone numbers, Indian PAN, GSTIN, PIN and more, with code for five languages.",
    category: "Developer",
    href: "/regex-library",
    icon: "BookMarked",
    status: "implemented",
    seoTitle: "Regex Library: Common Patterns, Tested",
    seoDescription:
      "Copy tested regex patterns for email, URL, IPv4/IPv6, dates, phone, UUID, PAN, GSTIN, IFSC and PIN codes, with examples and a built-in tester. Free and private.",
    keywords: ["regex library", "common regex patterns", "regex for email", "regex for phone number", "regex for date", "pan card regex", "gst number regex", "ipv4 regex", "regex examples"],
    seoH1: "Regex Library: Common Patterns",
    seoH2s: ["How to Use a Regex Pattern", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A searchable collection of regular expressions for the values developers validate every day, each one tested against real examples before it was added. You will find practical patterns for email addresses, URLs, domains, IPv4 and IPv6 addresses, CIDR blocks, MAC addresses, ISO dates, day-first and month-first dates, 12 and 24-hour times, E.164 and US phone numbers, ZIP codes, UK and Canadian postcodes, card number shapes, IBANs, UUIDs, semantic versions and more. There is a dedicated India section with PAN, GSTIN, Aadhaar shape, IFSC, PIN code, mobile number and vehicle registration patterns. Every entry explains what it accepts, shows examples it matches and rejects, and is honest about limits: a regex can't check a Luhn or GST checksum or whether 31 April exists, and the notes say so. Copy the pattern on its own or as ready code for a JavaScript literal, new RegExp, Python, PHP or Java, with named groups and flags converted. Then type your own values into the built-in tester to check them line by line.",
    howTo: {
      name: "How to Use a Pattern from the Regex Library",
      description: "Find, check and copy a tested regex.",
      steps: [
        { name: "Find a pattern", text: "Type in the search box (for example email, PAN or date) or pick a category such as India or Network." },
        { name: "Read the examples", text: "Open a pattern to see what it matches, what it rejects, and any limits in the note." },
        { name: "Try your own values", text: "Type values into Try it, one per line; each line is marked as matching or not." },
        { name: "Copy the code", text: "Choose JS literal, new RegExp, Python, PHP or Java, then click Copy code or Copy pattern." },
      ],
    },
    faqs: [
      { question: "What is the best regex for validating an email address?", answer: "There is no perfect one. The full RFC 5322 grammar allows quoted local parts and IP-literal domains that real sign-up forms reject, so most apps use a practical pattern like the one here: letters, digits and . _ % + - before the @, no leading or double dots, and a domain with a TLD of at least two letters. The only real proof an address works is a confirmation email." },
      { question: "What is the regex for an Indian PAN number?", answer: "^[A-Z]{3}[ABCFGHLJPT][A-Z]\\d{4}[A-Z]$. That is three letters, a fourth letter for the holder type (P for a person, C for a company and so on), a fifth letter, four digits and a final letter, for example ABCPE1234F." },
      { question: "Can a regex validate a credit card or GST number completely?", answer: "No. A regex can check the shape (prefix, length, character types), but card numbers use the Luhn checksum and GSTINs end with a check character that need real arithmetic. Use the regex as a first filter, then verify the checksum in code." },
      { question: "Will these patterns work in Python, PHP or Java?", answer: "Mostly yes. Use the language buttons to get converted code: named groups become (?P<name>…) for Python, flags become re.IGNORECASE or Pattern.CASE_INSENSITIVE, and PHP gets delimiters. Python's built-in re module has no \\p{…} classes, which the tool points out when a pattern uses them." },
      { question: "Why does a date regex accept 2023-02-31?", answer: "Regular expressions match characters, not calendars, so they can't know month lengths or leap years without becoming unreadable. Check the format with the regex, then confirm the date is real with your language's date functions." },
    ],
    relatedTools: ["regex-tester", "regex-match-extractor", "uuid-generator", "regex-escape"],
  },
  {
    id: "regex-escape",
    name: "Regex Escape",
    description: "Escape special characters so literal text is safe inside a regular expression, for JavaScript, Python, POSIX or a character class.",
    category: "Developer",
    href: "/regex-escape",
    icon: "SquareSlash",
    status: "implemented",
    seoTitle: "Regex Escape: Escape Special Characters",
    seoDescription:
      "Escape regex special characters like . * + ? ( ) [ ] for JavaScript, Python re.escape or POSIX, or unescape a pattern. Copy ready code. Free, runs in your browser.",
    keywords: ["regex escape", "escape regex special characters", "regex escape online", "javascript escape regex", "python re.escape online", "escape string for regex", "regex unescape"],
    seoH1: "Regex Escape Tool",
    seoH2s: ["How to Escape Text for a Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "When you build a regex from user input, a file name or a price like $9.99, characters such as . $ ( and ? stop being text and start acting as operators. This tool adds a backslash in front of every character that has a special meaning, so the pattern matches your text exactly and nothing else. Choose the rules you need: JavaScript escapes the full set including / so the result works in both new RegExp() and a /…/ literal, with or without the u flag; Python follows the behaviour of re.escape() in Python 3.7 and later; POSIX ERE suits grep -E, sed -E and awk; and Inside [ ] escapes only the four characters that matter within a character class. The Ready to paste box turns the result into working code. Unescape goes the other way, turning \\. back into a dot and \\x41 into A, and it refuses classes like \\d that stand for many characters. Everything runs locally in your browser.",
    howTo: {
      name: "How to Escape Text for a Regular Expression",
      description: "Make literal text safe to use in a regex.",
      steps: [
        { name: "Pick the direction", text: "Leave Direction on Escape, or choose Unescape to turn an escaped pattern back into plain text." },
        { name: "Choose the syntax", text: "Select JavaScript, Python re.escape, POSIX ERE or Inside [ ]." },
        { name: "Enter the text", text: "Type or paste into Literal text; the escaped version appears on the right as you type." },
        { name: "Copy", text: "Copy the escaped text, or copy the code from Ready to paste." },
      ],
    },
    faqs: [
      { question: "Which characters need escaping in a regex?", answer: "In JavaScript: . * + ? ^ $ { } ( ) | [ ] \\ and, inside a /…/ literal, the forward slash /. Inside a character class only \\ ] [ ^ and - need escaping. Letters and digits must not be escaped, because \\d, \\w or \\b have special meanings." },
      { question: "How do I escape a string for RegExp in JavaScript?", answer: "Replace each special character with a backslash plus the character: str.replace(/[.*+?^${}()|[\\]\\\\/]/g, '\\\\$&'). Newer engines also offer RegExp.escape(), which escapes even more characters for extra safety. This tool produces the same safe result." },
      { question: "What does Python's re.escape do?", answer: "Since Python 3.7, re.escape() puts a backslash before regex-special characters and some whitespace and symbols, such as . ^ $ * + ? { } [ ] \\ | ( ) - # & ~ and space, and leaves letters, digits and underscore alone. The Python option here follows the same rules." },
      { question: "Why do backslashes double in new RegExp strings?", answer: "In a JavaScript string literal, a backslash is itself an escape character, so the regex \\. must be written \"\\\\.\" inside quotes. The Ready to paste box shows both forms so you don't have to count backslashes." },
    ],
    relatedTools: ["regex-tester", "url-encoder", "html-entity-encoder", "unicode-escape-converter"],
  },
  {
    id: "regex-match-extractor",
    name: "Regex Match Extractor",
    description: "Extract every regex match or capture group from text into a clean list, JSON array or CSV, with presets, de-duplication and sorting.",
    category: "Developer",
    href: "/regex-match-extractor",
    icon: "TextSearch",
    status: "implemented",
    seoTitle: "Regex Extractor: Pull Matches from Text",
    seoDescription:
      "Extract all regex matches or capture groups from text into a list, JSON or CSV. Presets for emails, URLs, IPs and phone numbers. Free, private, no upload.",
    keywords: ["regex extractor", "extract regex matches", "extract emails from text", "extract urls from text", "regex capture group extractor", "extract numbers from text", "regex to csv"],
    seoH1: "Regex Match Extractor",
    seoH2s: ["How to Extract Matches with Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste a log file, an email thread, an HTML page or a spreadsheet column and pull out exactly the pieces you need. Pick a preset for email addresses, URLs, numbers, hashtags, @mentions, IPv4 addresses, phone numbers, ISO dates, quoted strings or key=value pairs, or write your own JavaScript regex. By default you get the whole match; type a group number or a group name to extract just that capture group, such as only the domain of each email. Remove duplicates (optionally ignoring case), sort naturally so 9 comes before 10, trim stray spaces, and choose the output: one per line, comma separated, a custom separator, a JSON array, or CSV with one column for every capture group. The counts show how many matches were found and how many were unique. Matching runs in a background worker with a time limit, so even large files stay responsive, and the text never leaves your browser.",
    howTo: {
      name: "How to Extract Regex Matches from Text",
      description: "Turn matches in any text into a list, JSON or CSV.",
      steps: [
        { name: "Choose what to find", text: "Pick a Preset such as Email addresses or URLs, or type your own pattern and flags." },
        { name: "Add your text", text: "Paste text into the Text panel, click Open to load a file, or click Sample." },
        { name: "Pick a group and output", text: "Set Group to 0 for the whole match or a group number or name, then choose the Output format and Sort order." },
        { name: "Copy or download", text: "Tick Remove duplicates if needed, then copy the extracted list or download it." },
      ],
    },
    faqs: [
      { question: "How do I extract all email addresses from text?", answer: "Choose the Email addresses preset, paste the text, and keep Remove duplicates ticked. Every address appears one per line on the right. Tick Ignore case for duplicates so that Bob@Example.com and bob@example.com count once." },
      { question: "How do I extract only a capture group?", answer: "Put the part you want inside brackets in the pattern, for example ([\\w.+-]+)@([\\w.-]+) to capture the user and the domain, then enter 2 in Group to extract only domains. With a named group like (?<domain>…) you can type the name instead." },
      { question: "Do I need the g flag?", answer: "No. The extractor always searches the whole text for every match, whether or not g is on." },
      { question: "What does the CSV output contain?", answer: "One row per match, with the whole match in the first column and one column per capture group, named after the group if it has a name. It opens directly in Excel or Google Sheets." },
      { question: "Is there a size limit?", answer: "Files of several megabytes work. Matching stops at 100,000 matches and tells you so, and a pattern that takes more than two seconds is stopped with an explanation instead of freezing the tab." },
    ],
    relatedTools: ["regex-tester", "regex-splitter", "regex-library", "whitespace-visualizer", "extract-links"],
  },
  {
    id: "regex-splitter",
    name: "Regex Splitter",
    description: "Split text on a regex or plain delimiter, keep or drop the delimiters, limit the splits, and get lines, a JSON array or CSV.",
    category: "Developer",
    href: "/regex-splitter",
    icon: "Split",
    status: "implemented",
    seoTitle: "Regex Split: Split Text by Pattern Online",
    seoDescription:
      "Split text by a regex or plain delimiter with max splits, kept delimiters, trimming and empty-item removal. Output lines, JSON or CSV. Free and runs locally.",
    keywords: ["regex split", "split text by regex", "split string online", "split text by delimiter", "string split tool", "split by multiple delimiters", "javascript split regex"],
    seoH1: "Split Text by Regex",
    seoH2s: ["How to Split Text with a Regex", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Break a string into pieces wherever a pattern matches. Split on several delimiters at once (commas, semicolons and pipes with any spaces around them is the default), on blank lines, on sentence endings, before capital letters with a lookahead, or on any JavaScript regex you write. Switch to Plain text to split on an exact delimiter such as || without worrying about escaping. Decide what happens to the delimiters: remove them, keep each as its own item, attach it to the piece before (handy for keeping the full stop on each sentence) or to the piece after, or mimic JavaScript's String.split exactly, where capture groups in the pattern are inserted between pieces. Set Max splits to stop after a few cuts and keep the rest of the text together, like Python's maxsplit. Trim each piece and drop empty ones to clean up messy input, then copy the result as numbered lines, a JSON array or CSV. Splitting runs in your browser with a time limit, so nothing is uploaded and a runaway pattern can't hang the page.",
    howTo: {
      name: "How to Split Text with a Regular Expression",
      description: "Split text into a list in four steps.",
      steps: [
        { name: "Choose the delimiter", text: "Under Split on pick Regex or Plain text, then type the delimiter pattern or text." },
        { name: "Paste the text", text: "Paste into the Text panel or click Sample." },
        { name: "Set the options", text: "Choose what happens to Delimiters, set Max splits, and tick Trim each piece or Remove empty pieces." },
        { name: "Copy the pieces", text: "Pick Lines, JSON array or CSV as the Output, then copy or download." },
      ],
    },
    faqs: [
      { question: "How do I split a string by multiple delimiters?", answer: "Use a character class or alternation, such as [,;|] for comma, semicolon or pipe, or \\s*[,;|]\\s* to also swallow surrounding spaces. In JavaScript code this is text.split(/\\s*[,;|]\\s*/)." },
      { question: "Why does String.split include extra items when my regex has brackets?", answer: "In JavaScript, if the split pattern contains capture groups, the captured text is inserted into the result between the pieces. Use (?:…) for grouping without capturing, or choose Insert capture groups here to see exactly what String.split returns." },
      { question: "How do I keep the delimiter when splitting?", answer: "Choose Keep as separate items, Attach to the piece before, or Attach to the piece after under Delimiters. In code you can split on a lookahead or lookbehind, for example /(?<=[.!?])\\s+/ keeps the punctuation on each sentence." },
      { question: "What does Max splits do?", answer: "It limits how many times the text is cut; whatever is left stays in the last piece, like Python's str.split(sep, maxsplit). Note that JavaScript's own split(sep, limit) is different: it drops everything after the limit." },
    ],
    relatedTools: ["regex-match-extractor", "regex-tester", "case-converter", "whitespace-visualizer"],
  },
  {
    id: "diff-checker",
    name: "Diff Checker",
    description: "Compare two texts by line, word or character, side by side or unified, with ignore options, stats and a downloadable patch.",
    category: "Developer",
    href: "/diff-checker",
    icon: "GitCompare",
    status: "implemented",
    seoTitle: "Diff Checker: Compare Text Online",
    seoDescription:
      "Compare two texts and see every difference side by side or unified, by line, word or character. Ignore whitespace or case and download a .diff. Free, no upload.",
    keywords: ["diff checker", "text compare", "compare text online", "diff tool online", "compare two texts", "find difference between two texts", "online diff", "side by side diff"],
    seoH1: "Diff Checker: Compare Text",
    seoH2s: ["How to Compare Two Texts", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste two versions of anything (code, a contract clause, a config file, an API response, a translated paragraph) and see exactly what changed. In Lines mode the side-by-side view lines up both versions with their original line numbers, colours removed lines red and added lines green, and highlights the words that changed inside each modified line, so a single edited number stands out. The Unified view shows the same changes in the familiar plus-and-minus format from git. Switch to Words for prose or Characters for typos and IDs. Ignore whitespace, case or blank lines when formatting noise hides the real edits, and long unchanged stretches fold away with a click to expand. The header counts additions, deletions, changed and unchanged lines with a similarity percentage. Open files directly on either side, swap them, and download a standard .diff patch that git apply and patch understand. Everything is compared in your browser, so private documents and source code stay on your device.",
    howTo: {
      name: "How to Compare Two Texts",
      description: "Find every difference between two versions.",
      steps: [
        { name: "Add both versions", text: "Paste the old version into Original and the new one into Changed, or use Open on each side to load files." },
        { name: "Choose how to compare", text: "Under Compare by pick Lines, Words or Characters; for lines, choose Side by side or Unified." },
        { name: "Filter out noise", text: "Tick Ignore whitespace, Ignore case or Ignore blank lines, and Hide unchanged lines to focus on the edits." },
        { name: "Save the result", text: "Click Copy patch or .diff to get a unified diff of the changes." },
      ],
    },
    faqs: [
      { question: "How do I compare two text files?", answer: "Click Open above each panel and choose the two files, or drag a file onto each side. The comparison updates instantly and the files never leave your computer." },
      { question: "What is the difference between side-by-side and unified diff?", answer: "Side by side shows the old and new versions in two columns, aligned line by line, which is easiest to read. Unified shows one column where removed lines start with − and added lines with +, the format used by git diff and code review tools." },
      { question: "What does Ignore whitespace do?", answer: "Lines that differ only in spaces, tabs or indentation are treated as the same, like git diff -w. It's useful when code was re-indented or reformatted and you only care about real changes." },
      { question: "Can I apply the downloaded .diff file?", answer: "Yes. It is a standard unified diff of the exact texts with three lines of context, so git apply changes.diff or patch -p0 < changes.diff can apply it. Ignore options only change what you see, never the patch." },
      { question: "How does the diff work?", answer: "It uses the Myers difference algorithm (via the open-source diff library), which finds the smallest set of insertions and deletions that turns one text into the other, then pairs removed and added lines to show word-level changes." },
    ],
    relatedTools: ["diff-pdf", "compare-pdf", "json-formatter", "whitespace-visualizer", "regex-tester"],
  },
];

export const variants: ToolVariant[] = [
  {
    slug: "regex-replace",
    baseToolId: "regex-tester",
    label: "Replace",
    toolProps: { mode: "replace" },
    definition: {
      name: "Regex Replace",
      description: "Find and replace with a regular expression and preview the result live, including $1 and named group substitutions.",
      seoTitle: "Regex Replace Online: Find & Replace Tester",
      seoDescription:
        "Find and replace text with a regular expression and preview the result live. Use $1, $<name> and $& in the replacement. Free, private, runs in your browser.",
      keywords: ["regex replace", "regex replace online", "find and replace regex", "regex substitution", "javascript regex replace", "replace with capture group", "regex replace tester"],
      seoH1: "Regex Find and Replace",
      introParagraph:
        "Rewrite text with a pattern instead of by hand. Type a JavaScript regular expression, a replacement and your text, and the Result tab shows the rewritten text immediately, while the highlights on the left show exactly which parts will change. Reorder pieces with capture groups, for example turning 2024-03-15 into 15/03/2024 with the replacement $3/$2/$1, or use named groups and $<day>/$<month>/$<year> for something readable months later. $& inserts the whole match, $` and $' the text before and after it, and $$ a literal dollar sign. Turn the global flag off to replace only the first match, and the status line tells you how many replacements were made. Copy the result straight from the panel. Invalid patterns get a plain explanation, and a pattern that backtracks for too long is stopped instead of freezing the tab. Everything happens in your browser, so the text you edit is never uploaded.",
      howTo: {
        name: "How to Find and Replace with Regex",
        description: "Preview a regex replacement before using it in code.",
        steps: [
          { name: "Write the pattern", text: "Enter the regex in Regular expression and keep the global flag on to replace every match." },
          { name: "Write the replacement", text: "Type into Replace with, using $1, $<name> or $& to reuse matched text." },
          { name: "Paste your text", text: "Paste into Test string; the Result tab shows the rewritten text as you type." },
          { name: "Copy the result", text: "Click Copy on the Result tab, or switch to Matches to check each match." },
        ],
      },
      faqs: [
        { question: "How do I use a capture group in a regex replacement?", answer: "Wrap part of the pattern in brackets and refer to it as $1, $2 and so on in the replacement. For example, the pattern (\\w+)\\s(\\w+) with the replacement $2 $1 swaps two words." },
        { question: "How do I replace all matches, not just the first?", answer: "Turn on the g (global) flag. Without it, JavaScript's replace changes only the first match. In code, you can also use replaceAll with a global regex." },
        { question: "How do I insert a literal dollar sign?", answer: "Write $$ in the replacement. A single $ followed by a digit, &, `, ' or <name> has a special meaning, so doubling it is the safe way to get one $." },
        { question: "Is the replacement the same as in JavaScript code?", answer: "Yes. The preview runs String.prototype.replace in your browser with the same pattern, flags and replacement string, so the result matches text.replace(/pattern/flags, replacement)." },
      ],
    },
  },
  {
    slug: "text-compare",
    baseToolId: "diff-checker",
    label: "Compare words",
    toolProps: { granularity: "word" },
    definition: {
      name: "Text Compare",
      description: "Compare two pieces of text word by word and see every insertion and deletion highlighted inline.",
      seoTitle: "Text Compare: Find Differences Between Texts",
      seoDescription:
        "Compare two texts word by word and see insertions and deletions highlighted inline. Ideal for essays, contracts and translations. Free, private, no upload.",
      keywords: ["text compare", "compare two texts", "compare text online", "find differences in text", "word compare", "compare documents online", "text difference checker"],
      seoH1: "Text Compare",
      introParagraph:
        "For prose, a line-by-line diff isn't much help: change one word in a long paragraph and the whole paragraph is flagged. Text Compare works word by word instead, so an edited essay, a revised contract clause, a rewritten product description or two translations of the same paragraph show precisely which words were removed (struck through in red) and which were added (in green), in the flow of the text. Ignore case to skip capitalisation changes, and ignore whitespace so doubled spaces and re-wrapped lines don't count as edits. The header counts what was added and removed. Need more detail? Switch to Characters to catch single-letter typos and changed digits, or to Lines with the side-by-side view for code and structured files, and download the changes as a standard .diff patch. Open .txt or .md files on either side or paste directly. Nothing is uploaded: both texts are compared on your own device, which matters for unpublished writing and confidential documents.",
      howTo: {
        name: "How to Compare Two Texts Word by Word",
        description: "Spot every changed word between two versions.",
        steps: [
          { name: "Paste both versions", text: "Put the earlier text in Original and the revised text in Changed, or click Open to load files." },
          { name: "Keep Words selected", text: "Compare by is set to Words; switch to Characters for typos or Lines for code." },
          { name: "Ignore noise", text: "Tick Ignore case or Ignore whitespace if formatting changes don't matter." },
          { name: "Read the changes", text: "Removed words are struck through in red and added words are green in the Differences panel." },
        ],
      },
      faqs: [
        { question: "How can I compare two documents for differences?", answer: "Copy the text of each document into the two panels, or open .txt and .md files directly. For Word or PDF files, extract the text first, for example with [PDF to Text](/pdf-to-txt), then compare. To compare PDFs visually, use [Diff PDF](/diff-pdf)." },
        { question: "What is the difference between comparing by words and by lines?", answer: "Line mode marks whole lines as changed, which suits code. Word mode marks only the words that differ inside the text, which suits paragraphs where a line can hold many sentences." },
        { question: "Does it detect moved paragraphs?", answer: "A moved block shows as deleted in its old position and added in its new one. Diff algorithms find the smallest set of insertions and deletions; they don't track moves." },
        { question: "Is my text private?", answer: "Yes. The comparison runs entirely in your browser and nothing is sent to a server or stored." },
      ],
    },
  },
];
