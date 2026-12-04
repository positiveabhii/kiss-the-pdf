import type { ToolVariant } from "@/config/tool-variants";

/** Preset pages of the Text tools. */
export const textVariants: ToolVariant[] = [
  // --- Text Cleaner presets ---------------------------------------------------------
  {
    slug: "remove-duplicate-lines",
    baseToolId: "text-cleaner",
    label: "Remove duplicate lines",
    toolProps: { preset: "remove-duplicates" },
    definition: {
      name: "Remove Duplicate Lines",
      description: "Delete repeated lines from a list and keep the first copy of each, in the original order.",
      seoTitle: "Remove Duplicate Lines Online (Keep Order)",
      seoDescription:
        "Remove duplicate lines from text or a list and keep the first copy of each in its original order. Ignore case and spaces if you like. Free and private.",
      seoH1: "Remove Duplicate Lines",
      keywords: ["remove duplicate lines", "delete duplicate lines online", "remove duplicates from list", "dedupe lines", "unique lines online", "remove repeated lines", "remove duplicate words from list", "duplicate line remover"],
      introParagraph:
        "Mailing lists, keyword lists, log extracts and merged spreadsheets collect repeats fast. Paste the list here and every line that already appeared earlier is removed, while the first copy stays exactly where it was, so the order you built is preserved, unlike a sort-then-dedupe in a spreadsheet. Lines are trimmed before they are compared, so \"apple\" and \"apple \" with a trailing space count as the same entry, and you can tick Ignore case to treat Apple and apple as duplicates too. Blank lines are left to the Empty lines setting, which can keep them, allow at most one in a row or remove them all. The summary under the panes tells you exactly how many duplicates were dropped, and the line count before and after confirms it. Other clean-up options sit alongside if the list needs more work: collapse double spaces, strip HTML or remove invisible characters that make two identical-looking lines different. The list never leaves your browser.",
      howTo: {
        name: "How to Remove Duplicate Lines",
        description: "De-duplicate a list in three steps.",
        steps: [
          { name: "Paste the list", text: "Paste one item per line into the Text box, or open a .txt or .csv file." },
          { name: "Check the options", text: "Remove duplicate lines is on. Tick Ignore case if Apple and apple should match, and set Empty lines to Remove all if needed." },
          { name: "Copy the unique lines", text: "Read how many duplicates were removed, then Copy or Download the cleaned list." },
        ],
      },
      faqs: [
        { question: "Which copy of a duplicate is kept?", answer: "The first one. Later copies are removed and everything else stays in its original position." },
        { question: "Why weren't two identical-looking lines treated as duplicates?", answer: "They differ in a way you can't see, often a non-breaking space or a zero-width character. Keep Remove invisible characters and Normalise odd spaces ticked, or inspect the lines with the [Whitespace Visualizer](/whitespace-visualizer)." },
        { question: "Can I remove duplicates and sort at the same time?", answer: "Use [Sort Lines](/sort-lines) with Remove duplicates ticked. This page keeps your original order instead." },
        { question: "How do I remove duplicate rows from a CSV?", answer: "If whole rows repeat exactly, this works on CSV text too. To de-duplicate by one column, use the [CSV Cleaner](/csv-cleaner)." },
      ],
    },
  },
  {
    slug: "remove-empty-lines",
    baseToolId: "text-cleaner",
    label: "Remove empty lines",
    toolProps: { preset: "remove-empty" },
    definition: {
      name: "Remove Empty Lines",
      description: "Delete blank lines from text, including lines that only contain spaces or tabs.",
      seoTitle: "Remove Empty Lines From Text Online",
      seoDescription:
        "Remove empty lines from text, including lines with only spaces or tabs, or keep at most one blank line between paragraphs. Instant, free and private.",
      seoH1: "Remove Empty Lines",
      keywords: ["remove empty lines", "remove blank lines", "delete empty lines online", "remove blank lines from text", "remove empty rows text", "strip blank lines", "remove extra blank lines", "delete blank lines notepad"],
      introParagraph:
        "Copying from web pages, emails, PDFs and chat exports often leaves gaps: double or triple blank lines between paragraphs, or an empty line after every single line of a list. Paste the text and every empty line disappears, including lines that look empty but contain spaces or tabs, which many editors miss. If you want to keep paragraphs readable rather than squash everything together, switch Empty lines to Max one in a row: runs of blank lines shrink to a single one and blank lines at the very start and end are removed. The rest of your text is left untouched, apart from trailing spaces, which are trimmed by default and can be kept by changing Trim to Don't trim. A summary reports how many lines were removed and the line count before and after. The same page can also join broken lines, remove duplicates, collapse spaces or strip HTML when the text needs more than one fix. Nothing is uploaded; it all runs in your browser.",
      howTo: {
        name: "How to Remove Empty Lines",
        description: "Delete blank lines in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste into the Text box or open a file." },
          { name: "Choose how many to keep", text: "Empty lines is set to Remove all. Choose Max one in a row to keep single gaps between paragraphs." },
          { name: "Copy the result", text: "Copy or Download the text without blank lines." },
        ],
      },
      faqs: [
        { question: "Are lines with only spaces removed?", answer: "Yes. A line counts as empty if it contains nothing but spaces, tabs or other whitespace." },
        { question: "How do I keep paragraph breaks?", answer: "Set Empty lines to Max one in a row. Paragraphs stay separated by exactly one blank line while extra gaps are removed." },
        { question: "How do I remove the line breaks too?", answer: "Set Line breaks to Join everything to put all the text on one line, or use [Remove Line Breaks](/remove-line-breaks) to join lines inside paragraphs." },
        { question: "Can I remove blank pages from a PDF instead?", answer: "Yes, with [Remove Blank Pages](/remove-blank-pages), which detects empty pages in a PDF file." },
      ],
    },
  },
  {
    slug: "remove-extra-spaces",
    baseToolId: "text-cleaner",
    label: "Remove extra spaces",
    toolProps: { preset: "remove-spaces" },
    definition: {
      name: "Remove Extra Spaces",
      description: "Collapse double spaces and tabs into single spaces and trim spaces at the start and end of every line.",
      seoTitle: "Remove Extra Spaces From Text Online",
      seoDescription:
        "Remove extra spaces from text: collapse double spaces and tabs, trim the start and end of each line and fix non-breaking spaces. Free, instant and private.",
      seoH1: "Remove Extra Spaces",
      keywords: ["remove extra spaces", "remove double spaces", "remove extra spaces from text", "trim whitespace online", "remove spaces between words", "collapse multiple spaces", "remove leading and trailing spaces", "fix spacing in text"],
      introParagraph:
        "Double spaces after full stops, columns of spaces copied from a PDF, tabs mixed with spaces and stray spaces at the ends of lines make text look sloppy and break comparisons, imports and formulas. Paste your text and every run of spaces or tabs inside a line becomes a single space, spaces at the start and end of each line are trimmed, and runs of blank lines are reduced to one. Non-breaking spaces and other unusual Unicode spaces that look normal but aren't are converted into ordinary spaces, and invisible zero-width characters are removed, both common reasons why two cells or lines that look identical don't match. Words are never joined: only the extra spacing goes. If you need to keep indentation at the start of lines, as in code or a nested list, change Trim to Trailing spaces and only the spaces inside lines are collapsed. The summary shows how many runs and lines were changed. Your text stays in your browser.",
      howTo: {
        name: "How to Remove Extra Spaces",
        description: "Fix spacing in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste into the Text box or open a file." },
          { name: "Check the options", text: "Collapse extra spaces and Trim: Both ends are on. Choose Trailing spaces instead to keep indentation." },
          { name: "Copy the result", text: "Copy or Download the cleaned text." },
        ],
      },
      faqs: [
        { question: "Will it remove the spaces between words?", answer: "No. Runs of two or more spaces (or tabs) become exactly one space, so words stay separated." },
        { question: "What is a non-breaking space?", answer: "A space character (U+00A0) that stops a line from wrapping between two words. It looks like a normal space but isn't equal to one, which breaks searches, VLOOKUPs and CSV imports. Normalise odd spaces converts it." },
        { question: "How do I see where the extra spaces are?", answer: "Paste the text into the [Whitespace Visualizer](/whitespace-visualizer), which shows every space, tab and invisible character." },
        { question: "Does it work on code?", answer: "Collapsing spaces inside code can change string values and alignment, so for code set Trim to Trailing spaces and untick Collapse extra spaces, or use a code formatter instead." },
      ],
    },
  },
  {
    slug: "remove-line-breaks",
    baseToolId: "text-cleaner",
    label: "Remove line breaks",
    toolProps: { preset: "remove-line-breaks" },
    definition: {
      name: "Remove Line Breaks",
      description: "Join broken lines into flowing paragraphs, or put all text on one line with any separator.",
      seoTitle: "Remove Line Breaks: Join Lines Online",
      seoDescription:
        "Remove line breaks from text copied from PDFs or emails. Join lines into flowing paragraphs, or into one line with commas or any separator. Free, private.",
      seoH1: "Remove Line Breaks",
      keywords: ["remove line breaks", "remove line breaks from text", "join lines online", "remove paragraph breaks", "fix line breaks pdf text", "convert lines to one line", "remove newlines", "line break remover"],
      introParagraph:
        "Text copied from a PDF, an old email or a terminal is often hard-wrapped: every line ends with a break, so pasting it into a document, a form or a translation tool leaves ragged lines and sentences split in two. Paste it here and the lines inside each paragraph are joined with a space, while the blank lines between paragraphs are kept, so the structure survives and sentences flow again. Spaces left over at the joins are collapsed and each line is trimmed first, so you don't end up with double spaces. Need everything on a single line instead? Set Line breaks to Join everything and choose the separator: a space, a comma and space for a list, a semicolon, a pipe, or \\t for tab-separated values. Turning a column of email addresses or IDs into one comma-separated line for a query or a To field takes a second. Undo and Use as input let you try combinations safely. Your text never leaves the browser.",
      howTo: {
        name: "How to Remove Line Breaks",
        description: "Join broken lines in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste the hard-wrapped text into the Text box." },
          { name: "Choose how to join", text: "Join lines in paragraphs is selected. Choose Join everything for one line, and set Join with to a space, a comma or \\t." },
          { name: "Copy the result", text: "Copy or Download the joined text." },
        ],
      },
      faqs: [
        { question: "Will my paragraphs be merged?", answer: "Not with Join lines in paragraphs: a blank line marks a paragraph break and is kept. Only the breaks inside a paragraph are removed." },
        { question: "How do I turn a list into comma-separated values?", answer: "Set Line breaks to Join everything and Join with to , (comma and space). Empty lines are skipped automatically." },
        { question: "What about words hyphenated at the end of a line?", answer: "They are joined with a space, for example \"exam- ple\", because some hyphens are real (\"well-known\"). Fix the few broken words with [Find and Replace](/find-and-replace)." },
        { question: "How do I get the text out of a PDF first?", answer: "Use [PDF to TXT](/pdf-to-txt) to extract the text, then paste it here to fix the line breaks." },
      ],
    },
  },
  {
    slug: "smart-quotes-to-straight-quotes",
    baseToolId: "text-cleaner",
    label: "Straighten quotes",
    toolProps: { preset: "smart-quotes" },
    definition: {
      name: "Smart Quotes to Straight Quotes",
      description: "Replace curly quotes, apostrophes, en and em dashes and ellipses with plain ASCII characters.",
      seoTitle: "Smart Quotes to Straight Quotes Converter",
      seoDescription:
        "Convert curly smart quotes and apostrophes to straight ' and \" quotes, and dashes and ellipses to plain ASCII, for code, CSV and forms. Free and private.",
      seoH1: "Convert Smart Quotes to Straight Quotes",
      keywords: ["smart quotes to straight quotes", "convert curly quotes", "remove smart quotes", "straight quotes converter", "replace curly apostrophe", "fix quotes in code", "curly quotes to straight online", "convert em dash to hyphen"],
      introParagraph:
        "Word processors, phones and publishing tools quietly turn \"straight\" quotes into “curly” ones and ' into ’. That looks nice in print, but breaks things elsewhere: code and JSON stop parsing, shell commands fail, CSV imports split columns oddly, and some forms and older systems reject or garble the characters. Paste the text and every curly double quote, single quote, apostrophe and low quote (including „ and the angled « » guillemets) becomes a plain ASCII quote, and with Dashes and … to ASCII on, en dashes become hyphens, em dashes become two hyphens, ellipses become three dots and bullet characters become hyphens. Prime marks for feet and inches are straightened too. The summary tells you how many characters were replaced, so you can confirm the paste was affected. Other clean-up options such as removing invisible characters and normalising non-breaking spaces are on by default, because they come from the same word-processor sources. Everything runs in your browser.",
      howTo: {
        name: "How to Convert Smart Quotes to Straight Quotes",
        description: "Straighten quotes in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste text from Word, Google Docs, a website or your phone." },
          { name: "Check the options", text: "Straighten quotes and Dashes and … to ASCII are on. Untick the second to keep dashes and ellipses." },
          { name: "Copy the result", text: "Copy or Download the plain-quote text." },
        ],
      },
      faqs: [
        { question: "Why do smart quotes break code?", answer: "Programming languages, JSON and shells only recognise the ASCII characters \" (U+0022) and ' (U+0027) as quotes. “ (U+201C) and ’ (U+2019) are different characters, so the code sees them as text and fails." },
        { question: "How do I stop Word from adding smart quotes?", answer: "In Word, go to AutoCorrect Options, AutoFormat As You Type, and untick \"Straight quotes\" with “smart quotes”. On a Mac, turn off Use smart quotes and dashes in Keyboard, Text settings." },
        { question: "Are apostrophes converted too?", answer: "Yes: ’ in words like don’t becomes ', along with ‘ ‚ ‛ and the prime ′." },
        { question: "Is anything else changed?", answer: "Only what you tick. By default invisible characters are removed and unusual spaces become normal ones; untick those boxes to keep them." },
      ],
    },
  },
  {
    slug: "strip-html-tags",
    baseToolId: "text-cleaner",
    label: "Strip HTML tags",
    toolProps: { preset: "strip-html" },
    definition: {
      name: "Strip HTML Tags",
      description: "Convert HTML to plain, readable text: tags removed, entities decoded, paragraphs and list items kept on their own lines.",
      seoTitle: "Strip HTML Tags: HTML to Plain Text",
      seoDescription:
        "Strip HTML tags and get clean, readable plain text: entities decoded, scripts removed, paragraphs, list items and table rows kept on their own lines. Free.",
      seoH1: "Strip HTML Tags",
      keywords: ["strip html tags", "remove html tags", "html to text", "html to plain text", "remove html from text", "convert html to text online", "strip tags online", "extract text from html"],
      introParagraph:
        "Need the words from a web page, an email template, a CMS export or a database field full of markup? Paste the HTML and get plain text that reads the way the page did. Tags are removed, but structure is respected: paragraphs and headings are separated by a blank line, line breaks stay line breaks, list items become lines starting with a dash (numbered lists keep their numbers), table cells are separated by tabs so rows paste neatly into a spreadsheet, and whitespace is collapsed the way a browser does it. Entities such as &amp;, &nbsp;, &eacute; and &#8217; are decoded into real characters. Scripts, styles, the head section, SVG and form controls are dropped entirely rather than leaving code behind, and images are replaced by their alt text. The HTML is parsed as text and never loaded, so nothing in it can run or fetch anything. Extra spaces and blank lines are tidied afterwards, and the other cleaners are one tick away.",
      howTo: {
        name: "How to Strip HTML Tags",
        description: "Turn HTML into plain text in three steps.",
        steps: [
          { name: "Paste the HTML", text: "Paste HTML source or open an .html file in the Text box." },
          { name: "Check the result", text: "Strip HTML tags is on, and spaces and blank lines are tidied. Adjust Empty lines or Trim if needed." },
          { name: "Copy the text", text: "Copy or Download the plain text." },
        ],
      },
      faqs: [
        { question: "What happens to links?", answer: "The link text is kept and the URL is dropped. To keep links as Markdown, convert with [HTML to Markdown](/html-to-markdown) instead." },
        { question: "Is script and style content removed?", answer: "Yes. Everything inside <script>, <style>, <head>, <template>, <noscript> and <svg> is removed, not just the tags, so no code ends up in your text." },
        { question: "Are HTML entities converted?", answer: "Yes. Numeric references, the HTML 4 named entities and the common HTML5 additions are decoded: &amp; becomes &, &nbsp; a space and &#8217; an apostrophe." },
        { question: "Is it safe to paste HTML from an unknown source?", answer: "Yes. The HTML is read as text by a parser in this page and never inserted into it, so scripts can't run and images can't load." },
      ],
    },
  },

  // --- Sort Lines presets ---------------------------------------------------------------
  {
    slug: "alphabetical-order",
    baseToolId: "sort-lines",
    label: "Alphabetical order",
    toolProps: { mode: "alpha" },
    definition: {
      name: "Alphabetical Order Sorter",
      description: "Put a list in alphabetical order, A to Z or Z to A, with accents and capitals handled correctly.",
      seoTitle: "Alphabetical Order: Alphabetize a List",
      seoDescription:
        "Put any list in alphabetical order, A to Z or Z to A. Handles accents and capitals, can ignore The and A, and removes duplicates. Free, instant, private.",
      seoH1: "Put a List in Alphabetical Order",
      keywords: ["alphabetical order", "alphabetize list", "alphabetical order generator", "sort words alphabetically", "put in abc order", "alphabetize names", "a to z sorter", "sort list alphabetically online"],
      introParagraph:
        "Alphabetize names for a class register, references for an essay, products for a menu, tags, glossary terms or any list, one item per line. Paste it and get it back in A to Z order instantly, or Z to A with one click. Sorting follows your browser's language rules rather than raw character codes, so capital and lower-case letters sort together, Émile files next to Emily instead of after Zoe, and German, Spanish, Swedish or Turkish letters land where native speakers expect. For titles of books, films and songs, tick Ignore The / A / An to sort The Hobbit under H, as libraries do. Lines that start with numbers can be sorted naturally, so item 2 comes before item 10. Duplicates and empty lines can be removed in the same step, and spaces around each item are trimmed so a stray space doesn't push an entry to the top. Copy the result or download it as a text file. Your list stays in your browser.",
      howTo: {
        name: "How to Put a List in Alphabetical Order",
        description: "Alphabetize a list in three steps.",
        steps: [
          { name: "Paste your list", text: "Paste one item per line into the Lines box." },
          { name: "Choose the direction", text: "A–Z is selected. Choose Z → A for reverse order, and tick Ignore The / A / An or Remove duplicates if needed." },
          { name: "Copy", text: "Copy or Download the alphabetized list." },
        ],
      },
      faqs: [
        { question: "How do I alphabetize by last name?", answer: "Write names as \"Last, First\" first. [Find and Replace](/find-and-replace) can swap \"John Smith\" to \"Smith, John\" with the regex (\\S+) (\\S+) and replacement $2, $1." },
        { question: "Do capital letters come first?", answer: "Not by default: Apple, apple and APPLE sort together. Tick Case sensitive to place capitals before lower-case versions of the same word." },
        { question: "Where do numbers and symbols go?", answer: "Lines starting with symbols come first, then numbers, then letters. Choose Natural (2 before 10) so numbers inside text sort by value." },
        { question: "Can I alphabetize words in a sentence?", answer: "Put each word on its own line first: in [Find and Replace](/find-and-replace) with Regex on, replace a space with \\n, then sort here." },
      ],
    },
  },
  {
    slug: "reverse-lines",
    baseToolId: "sort-lines",
    label: "Reverse lines",
    toolProps: { mode: "reverse" },
    definition: {
      name: "Reverse Lines",
      description: "Flip the order of lines so the last line comes first, without sorting them.",
      seoTitle: "Reverse Lines: Flip Line Order Online",
      seoDescription:
        "Reverse the order of lines in text or a list so the last line comes first, without sorting. Handy for logs, chats and timelines. Free, instant and private.",
      seoH1: "Reverse the Order of Lines",
      keywords: ["reverse lines", "reverse line order", "flip lines", "reverse list order", "reverse order of lines online", "invert line order", "last line first", "reverse text lines"],
      introParagraph:
        "Some text arrives upside down in time: log files and chat exports put the newest entry last when you want it first, a timeline was written newest first but you need it in chronological order, or a numbered list was built backwards. Paste the lines and their order is flipped exactly, so the last line becomes the first, without sorting or otherwise changing anything. The text of each line stays as it was, including capitals and punctuation. Empty lines are removed by default, which is usually what you want for lists; untick Remove empty lines to keep blank lines in their mirrored positions, for example between blocks of a log, and untick Trim spaces to preserve indentation. You can also remove duplicate lines in the same pass. If you need the characters within each line reversed rather than the order of the lines, use Reverse Text instead. Copy the result or download it as a text file; nothing is uploaded.",
      howTo: {
        name: "How to Reverse Lines",
        description: "Flip line order in three steps.",
        steps: [
          { name: "Paste the lines", text: "Paste your list or text into the Lines box." },
          { name: "Keep Reverse order", text: "Reverse order is selected. Untick Remove empty lines or Trim spaces to keep blank lines and indentation." },
          { name: "Copy", text: "Copy or Download the reversed lines." },
        ],
      },
      faqs: [
        { question: "Does reversing also sort the lines?", answer: "No. The lines keep their content and relative positions are simply mirrored. To sort Z to A, choose A–Z with the Z → A direction." },
        { question: "How do I reverse the text on each line?", answer: "Use [Reverse Text](/reverse-text), which writes characters or words backwards instead of changing the order of lines." },
        { question: "Can I reverse paragraphs instead of lines?", answer: "Join each paragraph onto one line first with [Remove Line Breaks](/remove-line-breaks), reverse here, then add blank lines back with Find and Replace if needed." },
        { question: "Is there a size limit?", answer: "There is no fixed limit; very large lists depend on your device's memory. Tens of thousands of lines are no problem on a typical computer." },
      ],
    },
  },
  {
    slug: "shuffle-lines",
    baseToolId: "sort-lines",
    label: "Shuffle lines",
    toolProps: { mode: "shuffle" },
    definition: {
      name: "Shuffle Lines",
      description: "Put lines in a random order with a fair, secure shuffle, and shuffle again with one click.",
      seoTitle: "Shuffle Lines: Randomize a List Online",
      seoDescription:
        "Shuffle lines of text or a list into a random order with a fair, cryptographically secure shuffle. Shuffle again in one click. Free and private.",
      seoH1: "Shuffle Lines Randomly",
      keywords: ["shuffle lines", "randomize list", "random order generator", "shuffle list online", "randomize lines", "list randomizer", "shuffle names", "mix up list order"],
      introParagraph:
        "Randomize the order of quiz questions, a presentation running order, names for a draw, a playlist, test cases or flashcards. Paste one item per line and the list is shuffled immediately with the Fisher–Yates algorithm, driven by your browser's cryptographically secure random number generator, so every possible order is equally likely and there's no hidden bias toward the start or end of the list. Click Shuffle again for a fresh order as often as you like. Empty lines are dropped so they don't count as entries, spaces around each line are trimmed, and you can remove duplicates first so nobody gets two chances. Each line is moved as a whole and its text never changes. When you need the result to be visible to others, as in a giveaway, the Random Picker and Random Team Generator show the draw on screen, while this page is the fastest way to get a shuffled list to paste elsewhere. Nothing is uploaded or recorded.",
      howTo: {
        name: "How to Shuffle Lines",
        description: "Randomize a list in three steps.",
        steps: [
          { name: "Paste the list", text: "Paste one item per line into the Lines box." },
          { name: "Shuffle", text: "The list is shuffled at once. Click Shuffle again for a new order, and tick Remove duplicates if needed." },
          { name: "Copy", text: "Copy or Download the shuffled list." },
        ],
      },
      faqs: [
        { question: "Is the shuffle truly random?", answer: "It uses crypto.getRandomValues, the same secure source used for passwords, with an unbiased Fisher–Yates shuffle, so every order has the same probability." },
        { question: "Why does it reshuffle when I type?", answer: "Any change to the list produces a new shuffle. Paste the complete list first, then use Shuffle again until you are happy and copy." },
        { question: "How do I pick one random winner?", answer: "Use the [Random Picker](/random-picker), which draws one or more names and shows the result." },
        { question: "Can I split a shuffled list into teams?", answer: "Yes, with the [Random Team Generator](/random-team-generator), which shuffles names and divides them into balanced groups." },
      ],
    },
  },

  // --- Text Extractor presets -----------------------------------------------------------
  {
    slug: "extract-emails",
    baseToolId: "text-extractor",
    label: "Emails",
    toolProps: { kind: "emails" },
    definition: {
      name: "Email Extractor",
      description: "Extract every email address from text, de-duplicated, as a list or comma-separated for a To or BCC field.",
      seoTitle: "Email Extractor: Extract Emails From Text",
      seoDescription:
        "Extract all email addresses from text, HTML or a CSV. Removes duplicates, ignores case, sorts and copies them one per line or comma separated. Free, private.",
      seoH1: "Extract Email Addresses From Text",
      keywords: ["email extractor", "extract emails from text", "email address extractor", "find email addresses in text", "extract emails from list", "pull emails from text", "email grabber", "get emails from text online"],
      introParagraph:
        "Collect the email addresses buried in a long thread, a signup export, a web page's source, a spreadsheet or a pile of signatures. Paste anything and the addresses are found, including ones with dots, plus-tags (name+news@), hyphens, subdomains and long country domains like .co.uk, while @mentions and decorative @ signs are ignored. Duplicates are merged automatically, ignoring capitals, because Priya.Sharma@Example.com and priya.sharma@example.com reach the same inbox, and addresses that appeared more than once are listed with their counts. Sort them alphabetically, then copy one per line for a spreadsheet, or comma- or semicolon-separated to paste straight into the To or BCC field of Gmail or Outlook. A domain breakdown shows which organisations the addresses belong to. Only text you paste is scanned: nothing is fetched or uploaded, and this tool doesn't search the web for addresses. Please respect privacy and anti-spam law when you email the people you collect.",
      howTo: {
        name: "How to Extract Email Addresses",
        description: "Collect emails from text in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste the text, HTML or CSV into the Text box, or open a file." },
          { name: "Check the list", text: "Emails is selected. Keep Remove duplicates and Ignore case on, and tick Sort if you like." },
          { name: "Copy the addresses", text: "Choose Output: One per line or Comma separated, then Copy or Download." },
        ],
      },
      faqs: [
        { question: "Which separator should I use for Gmail or Outlook?", answer: "Comma separated works in Gmail, and Outlook accepts both commas and semicolons. Paste into To, Cc or BCC; use BCC for bulk messages so recipients don't see each other." },
        { question: "Does it find obfuscated addresses like name [at] domain?", answer: "No, only real addresses. Use [Find and Replace](/find-and-replace) to turn \" [at] \" into @ and \" [dot] \" into . first, then extract." },
        { question: "Are invalid addresses filtered?", answer: "Matches must have a name, an @, a domain and a top-level domain of at least two letters. The tool can't tell whether a mailbox actually exists." },
        { question: "Can I extract emails from a PDF?", answer: "Extract the text with [PDF to TXT](/pdf-to-txt), then paste it here." },
      ],
    },
  },
  {
    slug: "extract-urls",
    baseToolId: "text-extractor",
    label: "URLs",
    toolProps: { kind: "urls" },
    definition: {
      name: "URL Extractor",
      description: "Extract every link (https, http, ftp and www.) from text or HTML, cleaned of trailing punctuation and de-duplicated.",
      seoTitle: "URL Extractor: Extract Links From Text",
      seoDescription:
        "Extract all URLs and links from text, HTML, Markdown or logs. Trailing punctuation removed, duplicates merged, domains counted. Copy as a list. Free.",
      seoH1: "Extract URLs From Text",
      keywords: ["url extractor", "extract urls from text", "link extractor", "extract links from text", "find urls in text", "pull links from html", "get all links from text", "link grabber online"],
      introParagraph:
        "Pull every link out of a newsletter, a chat export, a document, a page's HTML source, a Markdown file or a server log. Addresses starting with https://, http://, ftp:// and www. are found wherever they appear, including inside HTML attributes and Markdown links. Each one is cleaned the way a careful person would: the full stop, comma or closing bracket that ends a sentence is trimmed off, while brackets that belong to the link, as in Wikipedia addresses, are kept. Duplicates are merged and counted, the list can be sorted, and a domain summary shows which sites are linked most. Copy the links one per line for a spreadsheet or a link checker, or as a comma-separated list. Nothing is opened, requested or checked online; the links are only read from the text you pasted, so it is safe to use on suspicious messages when you want to see where links lead without clicking them. To extract links from a PDF file, there is a dedicated PDF tool.",
      howTo: {
        name: "How to Extract URLs From Text",
        description: "Collect links in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste text, HTML, Markdown or a log into the Text box." },
          { name: "Review the links", text: "URLs is selected. Keep Remove duplicates on and tick Sort to order them." },
          { name: "Copy", text: "Choose the Output format and Copy or Download the list." },
        ],
      },
      faqs: [
        { question: "Does it find links without http, like example.com?", answer: "Addresses starting with www. are found. Bare domains such as example.com are not, because too many ordinary words with dots (file.txt, e.g.) would be mistaken for links." },
        { question: "Can I extract links from a PDF?", answer: "Yes, with [Extract Links](/extract-links), which reads the clickable links stored in a PDF file." },
        { question: "Are the links visited or checked?", answer: "No. The tool only reads text; it never opens or requests a URL, so it's safe for checking suspicious messages." },
        { question: "How do I list links in a Markdown file with their text?", answer: "Use the [Markdown Link Extractor](/markdown-link-extractor), which shows link text, line numbers and broken anchors." },
      ],
    },
  },
  {
    slug: "extract-phone-numbers",
    baseToolId: "text-extractor",
    label: "Phone numbers",
    toolProps: { kind: "phones" },
    definition: {
      name: "Phone Number Extractor",
      description: "Find phone numbers in text, in local and international formats, and copy them as a clean list.",
      seoTitle: "Extract Phone Numbers From Text Online",
      seoDescription:
        "Extract phone numbers from text in local and international formats: +91, +1, spaces, dashes, dots and brackets. Remove duplicates and copy. Free, private.",
      seoH1: "Extract Phone Numbers From Text",
      keywords: ["extract phone numbers from text", "phone number extractor", "find phone numbers in text", "mobile number extractor", "get phone numbers from list", "pull phone numbers from text", "phone number finder", "extract contact numbers"],
      introParagraph:
        "Gather the phone numbers scattered through enquiry emails, a WhatsApp export, a business directory page, call notes or a messy spreadsheet. Numbers are recognised in the formats people actually write: with or without a country code such as +91, +1 or +44, grouped with spaces, dots or dashes, with the area code in brackets, and as long runs of digits. A match must have between 7 and 15 digits, the range allowed by the international numbering plan, so short numbers like prices and years are skipped, and dates like 2026-12-03 and long ID or card-like numbers are ignored rather than mistaken for phones. Each number is kept exactly as written, so you can see where it came from; duplicates are merged and counted, and the list can be sorted and copied one per line or comma separated. Nothing is dialled, looked up or uploaded. For bulk messaging or calling, please follow local consent and do-not-call rules.",
      howTo: {
        name: "How to Extract Phone Numbers",
        description: "Collect phone numbers in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste messages, notes or a page's text into the Text box." },
          { name: "Review the numbers", text: "Phone numbers is selected. Keep Remove duplicates on and tick Sort if useful." },
          { name: "Copy", text: "Choose the Output format, then Copy or Download the list." },
        ],
      },
      faqs: [
        { question: "Are numbers reformatted, for example to +91 format?", answer: "No, they're kept as written so nothing is guessed wrongly. Use [Find and Replace](/find-and-replace) to remove spaces or add a country code to the whole list." },
        { question: "Why was a number missed?", answer: "It may have fewer than 7 or more than 15 digits, contain letters (like 1-800-FLOWERS), or be written as a date. Check the original formatting." },
        { question: "Can it tell mobile from landline numbers?", answer: "No. That depends on country-specific numbering plans, which change over time, so the tool only recognises the shape of a phone number." },
        { question: "Are duplicates with different formatting merged?", answer: "Only identical spellings are merged. +91 98765 43210 and 9876543210 are listed separately; remove spaces and prefixes first with Find and Replace to merge them." },
      ],
    },
  },
  {
    slug: "extract-numbers",
    baseToolId: "text-extractor",
    label: "Numbers",
    toolProps: { kind: "numbers" },
    definition: {
      name: "Extract Numbers From Text",
      description: "Pull every number out of text, with decimals, negatives, thousands separators and percentages, plus sum and average.",
      seoTitle: "Extract Numbers From Text (with Sum)",
      seoDescription:
        "Extract all numbers from text: decimals, negatives, thousands separators and percentages. See the sum, average, minimum and maximum, and copy. Free.",
      seoH1: "Extract Numbers From Text",
      keywords: ["extract numbers from text", "number extractor", "get numbers from text", "pull numbers out of text", "sum numbers in text", "extract digits from string", "find numbers in text", "number grabber online"],
      introParagraph:
        "Pull the figures out of a bank statement, a receipt, an email, a report or a chat and add them up without retyping anything. Every number is found as it was written: whole numbers, decimals, negatives (including the typographic minus sign), numbers with thousands separators such as 1,25,000 or 12,500.75, scientific notation and percentages. Numbers that are part of words or codes are left out, so a product code like A4 or a version like v2 doesn't pollute the list. Turn off Remove duplicates to keep every occurrence, which is what you want when totalling, or keep it on to list distinct values. Sort orders them by value, not alphabetically. Under the list you get the sum, average, minimum and maximum instantly, formatted for your locale. Copy the numbers one per line to paste into a spreadsheet column, or comma-separated for a formula or a query. Everything runs in your browser, so financial text stays private.",
      howTo: {
        name: "How to Extract Numbers From Text",
        description: "Pull out and total numbers in three steps.",
        steps: [
          { name: "Paste the text", text: "Paste a statement, receipt or report into the Text box." },
          { name: "Choose duplicates", text: "Numbers is selected. Untick Remove duplicates to keep every occurrence for totals, and tick Sort to order by value." },
          { name: "Copy or read the totals", text: "Read the Sum, Average, Min and Max, then Copy or Download the numbers." },
        ],
      },
      faqs: [
        { question: "Are currency amounts included?", answer: "Yes, the number part is: ₹1,250.50 gives 1,250.50. Currency symbols are not part of the result, so mixed currencies are added together; check before totalling." },
        { question: "How are commas treated?", answer: "Commas between groups of digits are read as thousands separators (Indian 1,25,000 and Western 125,000 both work). Numbers using a comma as the decimal mark are not supported: 12,5 is read as 12 and the 5 after the comma is dropped." },
        { question: "Why is the sum different from my calculator?", answer: "Usually because duplicates were removed. Untick Remove duplicates to include every occurrence, then check the count." },
        { question: "Can I extract numbers from a PDF statement?", answer: "Get the text with [PDF to TXT](/pdf-to-txt) (or [OCR PDF](/ocr-pdf) for scans), then paste it here." },
      ],
    },
  },

  // --- Line numbers -----------------------------------------------------------------------
  {
    slug: "remove-line-numbers",
    baseToolId: "add-line-numbers",
    label: "Remove line numbers",
    toolProps: { mode: "remove" },
    definition: {
      name: "Remove Line Numbers",
      description: "Strip line numbers from code or text copied from an editor, a PDF or a website.",
      seoTitle: "Remove Line Numbers From Code or Text",
      seoDescription:
        "Remove line numbers from code or text copied from an editor, a PDF or a website: 1. 1) [1] 1: and tab-separated numbers are stripped. Free and private.",
      seoH1: "Remove Line Numbers",
      keywords: ["remove line numbers", "remove line numbers from code", "strip line numbers", "delete numbers at start of line", "remove numbering from text", "remove numbers from copied code", "unnumber lines", "remove leading numbers"],
      introParagraph:
        "Code copied from a tutorial, a PDF, a forum or a terminal often brings its line numbers along, and they have to go before the code will run. Paste it here and the numbers at the start of each line are removed, whatever the format: 12. and 12) as in numbered lists, [12] and (12), 12: as in grep output, 12 | as in some code viewers, and a number followed by a tab, as many editors copy. After prefixes like 12. or 12 | only one space or tab is removed, so the indentation that follows is preserved and Python and YAML still work. Numbers followed only by spaces are trickier, because a line can legitimately start with a number (\"2024 was a good year\"), so they are removed only when at least four out of five lines start that way, which is what numbered code looks like. Lines without a number are left untouched, and the notice tells you how many lines were changed. Need the opposite? Switch Action to Add numbers. Nothing leaves your browser.",
      howTo: {
        name: "How to Remove Line Numbers",
        description: "Strip numbering in three steps.",
        steps: [
          { name: "Paste the numbered text", text: "Paste the code or text into the Text box. Click Sample to see an example." },
          { name: "Check the result", text: "Remove numbers is selected. The notice shows how many lines had numbers removed." },
          { name: "Copy", text: "Copy or Download the text without numbers." },
        ],
      },
      faqs: [
        { question: "Will indentation be kept?", answer: "For prefixes such as 12., 12), [12], 12:, 12 | or 12 and a tab, yes: only the number, its separator and one space or tab are removed, so the indentation that follows stays. When numbers are followed only by spaces, all of those spaces are removed, so check the indentation afterwards." },
        { question: "Why weren't my numbers removed?", answer: "Numbers followed only by spaces are removed when at least 80% of non-empty lines start that way. If fewer do, use [Find and Replace](/find-and-replace) with the regex ^\\s*\\d+\\s+ and an empty replacement." },
        { question: "Can it remove numbers from a numbered list?", answer: "Yes: 1. and 1) prefixes are removed, which turns a numbered list into plain lines. To renumber instead, add numbers again with a new start." },
        { question: "How do I stop copying line numbers in the first place?", answer: "Many sites have a copy button that leaves numbers out; in PDFs and some viewers you can hold Alt (Option on Mac) while dragging to select a block that excludes the number column." },
      ],
    },
  },

  // --- Repetition ------------------------------------------------------------------------
  {
    slug: "duplicate-word-finder",
    baseToolId: "repeated-phrase-finder",
    label: "Duplicate words",
    toolProps: { focus: "doubled" },
    definition: {
      name: "Duplicate Word Finder",
      description: "Find accidental doubled words like \"the the\" and fix them in one click, plus overused words.",
      seoTitle: "Duplicate Word Finder: Fix \"the the\"",
      seoDescription:
        "Find duplicate words like \"the the\" or \"is is\" in your writing, even across line breaks, and fix them in one click. Also lists overused words. Free.",
      seoH1: "Duplicate Word Finder",
      keywords: ["duplicate word finder", "find duplicate words", "repeated words checker", "double word checker", "find doubled words", "the the error", "duplicate word checker online", "remove repeated words"],
      introParagraph:
        "Doubled words are one of the most common typos and one of the hardest to see, because your brain reads straight past the second \"the\". They appear when you edit a sentence, when a word lands at the end of one line and the start of the next, or when text is pasted twice. Paste your document and every doubled word is listed with its line number and surrounding words, matched regardless of capitals, so \"The the\" is caught too, and repeats split across a line break are found as well. Click Fix doubled words to remove the extra copies in one go; Undo brings the original back. Some doubles are correct English, such as \"I had had enough\" or \"that that\", so these are marked for you to check and are not changed automatically. The other tabs go further: overused words ranked by frequency, words repeated within a dozen words of each other, and repeated phrases. It runs in your browser.",
      howTo: {
        name: "How to Find Duplicate Words",
        description: "Catch doubled words in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste your draft into Your text, or click Sample." },
          { name: "Review the doubles", text: "Doubled words lists each one with its line and context. Doubles that are often correct are marked check." },
          { name: "Fix them", text: "Click Fix doubled words, or edit them by hand, then copy your text." },
        ],
      },
      faqs: [
        { question: "Does spell-check catch doubled words?", answer: "Word and Google Docs flag some, but often miss them across line breaks, in pasted text, in plain-text editors and in other languages. This check works on any text." },
        { question: "Which doubled words are left alone?", answer: "Pairs that are often deliberate: had had, that that, is is (as in \"what it is is…\"), do do, very very, so so, no no, now now, really really and a few others. They are listed but not auto-fixed." },
        { question: "Does it work in other languages?", answer: "Yes. Words are matched by Unicode letters, so doubles in French, German, Hindi or Russian are found too." },
        { question: "Can it find repeated sentences or phrases?", answer: "Yes: open Repeated phrases for any phrase used more than once, or use the main [Repeated Phrase Finder](/repeated-phrase-finder)." },
      ],
    },
  },

  // --- Readability --------------------------------------------------------------------------
  {
    slug: "sentence-counter",
    baseToolId: "readability-checker",
    label: "Sentence counter",
    toolProps: { focus: "sentences" },
    definition: {
      name: "Sentence Counter",
      description: "Count sentences and see each one with its word count and difficulty, with long sentences highlighted.",
      seoTitle: "Sentence Counter with Sentence Length",
      seoDescription:
        "Count sentences in your text and see every sentence with its word count and grade level. Long and hard sentences are highlighted. Free and private.",
      seoH1: "Sentence Counter",
      keywords: ["sentence counter", "count sentences", "how many sentences", "sentence length checker", "long sentence finder", "sentence count online", "average sentence length", "words per sentence calculator"],
      introParagraph:
        "Count the sentences in an essay, an article or an application answer, and see whether they are the right length. Paste your text and every sentence is listed separately with its own word count and grade level, so you can spot the 45-word monster hiding in the middle of a paragraph. Sentence boundaries are detected carefully: abbreviations such as Dr., Mr., e.g. and etc. and decimal numbers don't end a sentence, while question marks, exclamation marks and paragraph breaks do. Hard sentences (14 or more words at grade 10 or above) are shaded yellow and very hard ones red, and each line notes passive voice, -ly adverbs and the long words that push its grade up. Switch to Scores for the total sentence count, average words per sentence, and the Flesch, Flesch–Kincaid, Fog, SMOG, Coleman–Liau and ARI readability results. With your own AI key, What makes it hard? suggests rewrites. Your text stays on your device.",
      howTo: {
        name: "How to Count Sentences",
        description: "Count and review sentences in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste your text into Your text, or click Sample." },
          { name: "Read the list", text: "Sentences lists each sentence with its word count and grade; the count appears on the Sentences tab." },
          { name: "Shorten long ones", text: "Edit the yellow and red sentences and watch the list update. Open Scores for averages." },
        ],
      },
      faqs: [
        { question: "What is a good average sentence length?", answer: "15 to 20 words is the usual guidance for clear writing, and plain-language guides suggest an average of about 15. Mixing short and longer sentences keeps text readable and lively." },
        { question: "How are sentences detected?", answer: "A sentence ends at . ! ? or … followed by a space and a word that doesn't start with a lower-case letter, or at a paragraph break. Common abbreviations and decimals are ignored, and bullet points count as separate sentences." },
        { question: "Why is my count different from Word's?", answer: "Word counts some list items and headings differently and splits on fewer abbreviations. Differences of one or two in a long document are normal." },
        { question: "Where can I count words and characters too?", answer: "The [Word Counter](/word-counter) counts words, characters, sentences, paragraphs and reading time for any language." },
      ],
    },
  },
  {
    slug: "flesch-kincaid-calculator",
    baseToolId: "readability-checker",
    label: "Flesch–Kincaid",
    toolProps: { focus: "scores" },
    definition: {
      name: "Flesch–Kincaid Calculator",
      description: "Calculate the Flesch Reading Ease score and the Flesch–Kincaid grade level, with the formulas shown.",
      seoTitle: "Flesch–Kincaid Grade Level Calculator",
      seoDescription:
        "Calculate the Flesch Reading Ease score and Flesch–Kincaid grade level of any English text, with formulas, syllable counts and hard sentences shown. Free.",
      seoH1: "Flesch–Kincaid Calculator",
      keywords: ["flesch kincaid calculator", "flesch kincaid grade level", "flesch reading ease score", "flesch reading ease calculator", "flesch kincaid readability test", "reading grade level calculator", "fk grade level", "flesch score checker"],
      introParagraph:
        "The Flesch–Kincaid tests are the most widely used readability measures: Microsoft Word reports them, US government agencies and insurers use them for plain-language rules, and many content teams set a target score for every page. Paste English text and both are calculated instantly. Flesch Reading Ease is 206.835 − 1.015 × (words ÷ sentences) − 84.6 × (syllables ÷ words), on a scale where higher is easier: 60 to 70 is plain English. The Flesch–Kincaid Grade Level is 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59, giving the US school grade needed to understand the text. The inputs are shown too (words, sentences, syllables per word), so you can see whether long sentences or long words drive the score, and the Sentences view gives each sentence its own grade. Gunning Fog, SMOG, Coleman–Liau and ARI are included for comparison. With your own AI key, Simplify rewrites toward a target grade. Scoring runs in your browser.",
      howTo: {
        name: "How to Calculate a Flesch–Kincaid Score",
        description: "Score text in three steps.",
        steps: [
          { name: "Paste your text", text: "Paste at least 100 words of English text into Your text." },
          { name: "Read the scores", text: "Reading ease shows the Flesch score and its band; the formula list shows the Flesch–Kincaid grade and four other formulas." },
          { name: "Improve it", text: "Open Sentences, shorten the highlighted sentences and swap long words for short ones, and watch the scores change." },
        ],
      },
      faqs: [
        { question: "What is the difference between Flesch Reading Ease and Flesch–Kincaid?", answer: "They use the same two inputs, sentence length and syllables per word, with different weights. Reading Ease gives a 0–100 score (higher is easier); Flesch–Kincaid converts it to a US grade level (lower is easier)." },
        { question: "Why is my score different from Microsoft Word's?", answer: "Syllable counting and sentence detection vary between tools; Word also caps grades in some versions. Expect differences of a few points, and compare drafts with the same tool." },
        { question: "How are syllables counted?", answer: "By counting vowel groups in each word with adjustments for silent e and endings like -es and -ed. It's an estimate, as in every readability tool, but accurate enough for scoring." },
        { question: "Can a score be above 100 or below 0?", answer: "Yes. Very short sentences of one-syllable words can exceed 100, and dense academic prose can go below zero. The formula isn't capped." },
      ],
    },
  },

  // --- Markdown editor views ----------------------------------------------------------------
  {
    slug: "markdown-preview",
    baseToolId: "markdown-editor",
    label: "Preview",
    toolProps: { view: "preview" },
    definition: {
      name: "Markdown Preview",
      description: "Open or paste a Markdown file and read it rendered at full width, safely.",
      seoTitle: "Markdown Preview & Viewer Online",
      seoDescription:
        "Preview Markdown online: open a .md file or paste Markdown and read it rendered with GitHub-style tables, task lists and code. Safe, private and free.",
      seoH1: "Markdown Preview",
      keywords: ["markdown preview", "markdown viewer", "md file viewer online", "preview markdown online", "open md file", "readme viewer", "markdown reader", "render markdown online"],
      introParagraph:
        "Got a README, a changelog or notes in a .md file and no editor that shows it nicely? Open the file or paste the Markdown and read it rendered at full width, the way GitHub would show it: headings, bold and italic text, tables with aligned columns, task lists with checkboxes, quotes, numbered and nested lists, code blocks and clickable links. The preview runs in a sandboxed frame with raw HTML shown as text and unsafe links removed, so opening a file from an unknown source can't run scripts or load trackers, and the file never leaves your device. When you want to make changes, click Edit to switch to the side-by-side editor with a live preview, then download the result as Markdown or as an HTML page. Switch View to HTML to see or copy the generated markup. Word, heading and link counts are shown under the preview, which is a quick way to check a document before you publish it. It all runs in your browser.",
      howTo: {
        name: "How to Preview Markdown",
        description: "View a Markdown file in three steps.",
        steps: [
          { name: "Open the file", text: "Click Open in the Preview panel and choose a .md file, or click Edit and paste Markdown." },
          { name: "Read it", text: "The rendered document fills the Preview panel. Tick Line breaks as <br> for comment-style line breaks." },
          { name: "Edit or export", text: "Click Edit to change it, or download it as .md or .html." },
        ],
      },
      faqs: [
        { question: "Why does it look slightly different from GitHub?", answer: "Syntax is rendered the same way, but fonts and colours are similar rather than identical, and raw HTML is shown as text here for safety. GitHub also adds extras such as emoji shortcodes and diagrams." },
        { question: "Can I open .markdown or .txt files?", answer: "Yes: .md, .markdown, .mdown and .txt files all open." },
        { question: "Is the file uploaded?", answer: "No. It is read by your browser and rendered locally in a sandboxed frame." },
        { question: "How do I print it or save it as a PDF?", answer: "Use [Markdown to PDF](/markdown-to-pdf), which adds print styles, paper size and margins." },
      ],
    },
  },
  {
    slug: "markdown-to-html",
    baseToolId: "markdown-editor",
    label: "To HTML",
    toolProps: { view: "html" },
    definition: {
      name: "Markdown to HTML Converter",
      description: "Convert Markdown to clean, safe HTML, as a fragment or a complete styled page.",
      seoTitle: "Markdown to HTML Converter Online",
      seoDescription:
        "Convert Markdown to clean, safe HTML with GitHub tables, task lists, code blocks and heading IDs. Copy a fragment or download a styled page. Free.",
      seoH1: "Markdown to HTML Converter",
      keywords: ["markdown to html", "markdown to html converter", "convert md to html", "md to html online", "markdown html generator", "github markdown to html", "markdown to html with css", "markdown converter"],
      introParagraph:
        "Turn Markdown into HTML you can paste into a CMS, an email template, a static page or a component. Type or paste Markdown on the left and the generated HTML updates on the right. The output is clean and predictable: semantic tags (h1 to h6, p, ul, ol, blockquote, pre and code with a language-… class for syntax highlighters, table with thead and tbody), id attributes on headings that match GitHub's anchors, alignment on table cells, task-list checkboxes, and nothing else, no inline styles or wrappers. It is also safe by construction: raw HTML in the source is escaped, and links and images only allow http, https, ftp, mailto, tel and relative URLs (plus embedded data: images), so the result can't carry scripts even if the Markdown came from someone else. Tick Full HTML page to get a complete document with a title and readable default styles, ready to open in a browser, or download it as an .html file. A live preview is one click away under View.",
      howTo: {
        name: "How to Convert Markdown to HTML",
        description: "Get HTML from Markdown in three steps.",
        steps: [
          { name: "Paste Markdown", text: "Paste or type Markdown in the Markdown pane, or open a .md file." },
          { name: "Choose the output", text: "View is set to HTML. Tick Full HTML page for a complete document with styles." },
          { name: "Copy or download", text: "Click Copy HTML, or .html to download a styled page." },
        ],
      },
      faqs: [
        { question: "Is the HTML safe to put on my site?", answer: "Yes. Raw HTML from the Markdown is escaped and only safe URL schemes are kept, so the output contains no scripts, event handlers or javascript: links." },
        { question: "Can I include my own HTML in the Markdown?", answer: "Not here: raw HTML is shown as text. That keeps pasted content safe; add custom HTML to the result after converting if you trust it." },
        { question: "Does it add syntax highlighting?", answer: "Code blocks get a class such as language-js, which highlight.js, Prism and Shiki recognise. Add one of them to your page to colour the code." },
        { question: "How do I convert HTML back to Markdown?", answer: "Use [HTML to Markdown](/html-to-markdown)." },
      ],
    },
  },

  // --- Flip variants ---------------------------------------------------------------------------
  {
    slug: "reverse-text",
    baseToolId: "upside-down-text",
    label: "Reverse text",
    toolProps: { mode: "backwards" },
    definition: {
      name: "Reverse Text Generator",
      description: "Write text backwards, reverse the order of words, or spell each word backwards.",
      seoTitle: "Reverse Text Generator: Write Backwards",
      seoDescription:
        "Reverse text online: write it backwards, reverse the word order or spell each word backwards. Emoji and accents stay intact. Copy and paste, free.",
      seoH1: "Reverse Text Generator",
      keywords: ["reverse text", "reverse text generator", "backwards text", "write backwards", "reverse a string online", "reverse words in a sentence", "text reverser", "spell backwards"],
      introParagraph:
        "Write a message backwards for a puzzle, a secret note, a game, a palindrome check or a programming exercise. Type or paste text and Backwards reverses every character, so \"stressed\" becomes \"desserts\". Unlike many simple reversers, it works on whole user-perceived characters, so emoji with skin tones, flags, accented letters built from two code points and Hindi or Thai syllables stay intact instead of turning into broken symbols. Multi-line text is reversed line by line, keeping the line order. Two other modes cover the other common meanings of \"reverse\": Reverse words keeps each word readable but flips their order (\"one two three\" becomes \"three two one\"), and Reverse each word spells every word backwards while keeping their order. For a more dramatic effect, Upside down rotates text 180 degrees and Mirror writes it as it would appear in a mirror, and Flip back to normal decodes upside-down text. Copy the result with one click. It runs in your browser.",
      howTo: {
        name: "How to Reverse Text",
        description: "Write text backwards in three steps.",
        steps: [
          { name: "Type your text", text: "Type or paste into the Text box, or click Sample." },
          { name: "Choose how to reverse", text: "Backwards is selected. Choose Reverse words or Reverse each word for the other effects." },
          { name: "Copy", text: "Click Copy and paste the reversed text anywhere." },
        ],
      },
      faqs: [
        { question: "How do I check if a word is a palindrome?", answer: "Reverse it with Backwards and compare: racecar and level read the same. For phrases, ignore spaces and capitals: \"Never odd or even\"." },
        { question: "Why do some reversers break emoji?", answer: "Many emoji are several code points (a base plus a skin tone, or two regional letters for a flag). Reversing code points scrambles them; this tool reverses whole characters instead." },
        { question: "Can I reverse the order of lines instead?", answer: "Yes, with [Reverse Lines](/reverse-lines), which flips the order of lines without changing their text." },
        { question: "Does it work with Arabic or Hebrew?", answer: "The characters are reversed correctly, but because these scripts are already written right to left, apps may display the result in a way that looks unchanged or mixed." },
      ],
    },
  },
  {
    slug: "mirror-text",
    baseToolId: "upside-down-text",
    label: "Mirror text",
    toolProps: { mode: "mirror" },
    definition: {
      name: "Mirror Text Generator",
      description: "Write text as it looks in a mirror, using look-alike flipped letters, to copy and paste.",
      seoTitle: "Mirror Text Generator: Reverse Letters",
      seoDescription:
        "Make mirror text that reads as if seen in a mirror: letters flipped left to right and order reversed. Copy and paste into any app. Free and instant.",
      seoH1: "Mirror Text Generator",
      keywords: ["mirror text", "mirror text generator", "mirrored letters", "reverse mirror writing", "mirror writing generator", "flip text horizontally", "leonardo mirror writing", "ɿoɿɿim txɘt"],
      introParagraph:
        "Mirror writing reads correctly only when held up to a mirror, the way Leonardo da Vinci famously filled his notebooks and ambulances show their name on the bonnet. Type your text and each letter is replaced with a Unicode look-alike that is flipped left to right (b becomes d, e becomes ɘ, R becomes Я, S becomes Ƨ) and the line is written from right to left, so the whole thing looks reflected. The result is ordinary text, not an image, so you can paste it into a bio, a chat, a game, a puzzle hunt or a design mock-up. Letters that are symmetrical, such as A, H, O and V, stay the same, and the few with no mirrored look-alike are listed so you know what will look normal. Multi-line text keeps its line order. Other effects are one tap away: upside-down text, plain backwards text, reversed word order and reversed spelling, plus a mode that turns upside-down text back to normal. All of it runs in your browser.",
      howTo: {
        name: "How to Make Mirror Text",
        description: "Mirror text in three steps.",
        steps: [
          { name: "Type your text", text: "Type or paste into the Text box, or click Sample." },
          { name: "Keep Mirror", text: "Mirror is selected. Choose Upside down or Backwards for other effects." },
          { name: "Copy", text: "Click Copy and paste the mirrored text anywhere." },
        ],
      },
      faqs: [
        { question: "Is this a real mirror image?", answer: "It's an approximation made of Unicode characters that look flipped. Some letters have no perfect mirrored form, so a few are close look-alikes rather than exact reflections." },
        { question: "How do I make an actual mirrored image of text?", answer: "Type the text into an image or design tool and flip the layer horizontally. Mirror text here is for places that only accept text." },
        { question: "Will mirrored text show on every phone?", answer: "Most characters come from common Unicode blocks and display everywhere. A few capitals use rarer letters that very old devices may show as boxes." },
        { question: "What is mirror text used for?", answer: "Puzzles and escape rooms, fun usernames, posts that make readers look twice, and ambulance-style signs read in a rear-view mirror." },
      ],
    },
  },

  // --- Strikethrough variant -----------------------------------------------------------------
  {
    slug: "underline-text",
    baseToolId: "strikethrough-text",
    label: "Underline text",
    toolProps: { style: "underline" },
    definition: {
      name: "Underline Text Generator",
      description: "Underline text with Unicode marks (single, double, dotted or wavy) to paste where there is no underline button.",
      seoTitle: "Underline Text Generator: Copy & Paste",
      seoDescription:
        "Make u̲n̲d̲e̲r̲l̲i̲n̲e̲d̲ text to paste into Instagram, X, Facebook or any app without an underline button: single, double, dotted, wavy. Free.",
      seoH1: "Underline Text Generator",
      keywords: ["underline text", "underline text generator", "underlined text copy and paste", "how to underline on instagram", "underline text online", "double underline text", "unicode underline", "underline for twitter"],
      introParagraph:
        "Social apps, bios, comments and many chat apps don't let you underline, but Unicode does. Type your text and an underline mark is attached to every character, which apps draw beneath the letter, so the result can be pasted anywhere plain text goes: Instagram captions and bios, X posts, Facebook, LinkedIn headlines, YouTube comments, Discord and game profiles. Choose the classic single underline, a double underline for extra emphasis, a dotted or wavy line for a softer look, or switch to strikethrough, slash or overline styles listed on the same page. By default the line continues under spaces so a phrase is underlined in one stroke; untick the option to underline each word separately. Every style has its own copy button, so you can paste a few and see which looks best in your app. A button removes the marks again from text you received. Keep important words, such as your name, unstyled too, because search and screen readers don't treat underlined characters as plain letters.",
      howTo: {
        name: "How to Underline Text",
        description: "Underline text in three steps.",
        steps: [
          { name: "Type your text", text: "Type the words to underline in the Text box." },
          { name: "Choose the underline", text: "Underline is listed first; compare Double underline, Dotted underline and Wavy underline. Untick Continue the line across spaces to underline words separately." },
          { name: "Copy and paste", text: "Click the copy icon next to the style and paste it into your app." },
        ],
      },
      faqs: [
        { question: "How do I underline text on Instagram?", answer: "Instagram has no underline option. Generate underlined text here, copy it and paste it into your caption, comment or bio." },
        { question: "Why is the underline uneven?", answer: "Each letter carries its own short line, so the result depends on how the app's font places combining marks. Single underline (U+0332) usually joins up best." },
        { question: "Can I underline in Word or Google Docs this way?", answer: "You can, but those apps have a real underline (Ctrl+U or Cmd+U), which looks better and keeps the text searchable." },
        { question: "How do I cross out text instead?", answer: "Pick Strikethrough in the same list, or open the [Strikethrough Text](/strikethrough-text) page." },
      ],
    },
  },

  // --- Case converter variants (developer tool, text searches) ---------------------------------
  {
    slug: "dot-case-converter",
    baseToolId: "case-converter",
    label: "dot.case",
    toolProps: { mode: "dot" },
    definition: {
      name: "dot.case Converter",
      description: "Convert words, camelCase or snake_case names to dot.case for config keys, i18n keys and package names.",
      seoTitle: "dot.case Converter: Text to dot.case",
      seoDescription:
        "Convert text, camelCase, snake_case or kebab-case names to dot.case for config keys, translation keys and properties. Whole lists at once. Free, private.",
      seoH1: "dot.case Converter",
      keywords: ["dot case converter", "dot.case", "convert to dot case", "text to dot notation", "camelcase to dot case", "dot separated string", "i18n key generator", "property key case"],
      introParagraph:
        "dot.case writes words in lower case joined by full stops: user.account.id, checkout.button.label, app.server.port. It is the usual style for configuration keys in Java .properties and Spring files, translation keys in i18n libraries, analytics event names, nested settings paths and some package and logger names. Paste plain words, a camelCase variable, a snake_case database column, a kebab-case CSS class or a CONSTANT_CASE name and get the dot.case form instantly. Word boundaries are detected sensibly, so XMLHttpRequest becomes xml.http.request and user_ID becomes user.id, apostrophes don't create extra breaks, and accented letters are kept. Paste a whole list and each line converts on its own, which is handy when you are turning a list of UI labels into translation keys. The other cases, from camelCase and PascalCase to path/case and Title Case, are shown alongside, each with a copy button, so you can grab more than one in the same step. Everything runs in your browser.",
      howTo: {
        name: "How to Convert Text to dot.case",
        description: "Get dot.case names in three steps.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the dot.case result", text: "dot.case is selected, so the result shows under the Text box as you type." },
          { name: "Copy", text: "Click Copy or Download, or copy another case from the All cases list." },
        ],
      },
      faqs: [
        { question: "Where is dot.case used?", answer: "In .properties and YAML config keys (server.port), i18n translation keys (home.hero.title), analytics events (checkout.started) and logger or package names in some ecosystems." },
        { question: "How are acronyms handled?", answer: "An acronym is treated as one word: XMLHttpRequest becomes xml.http.request and parseHTML becomes parse.html." },
        { question: "Can I convert dot.case back to camelCase?", answer: "Yes. Paste the dot.case keys and pick camelCase from the All cases list, or use the [camelCase Converter](/camel-case-converter)." },
        { question: "Are numbers kept?", answer: "Yes. Numbers stay attached to the word before them unless separated in the original, so version2Name becomes version2.name." },
      ],
    },
  },
  {
    slug: "path-case-converter",
    baseToolId: "case-converter",
    label: "path/case",
    toolProps: { mode: "path" },
    definition: {
      name: "path/case Converter",
      description: "Convert words or identifiers to path/case for URLs, folders, routes and storage keys.",
      seoTitle: "path/case Converter: Text to path/case",
      seoDescription:
        "Convert text or camelCase, snake_case and kebab-case names to path/case for routes, folder paths and storage keys. Converts whole lists. Free and private.",
      seoH1: "path/case Converter",
      keywords: ["path case converter", "path/case", "convert text to path", "camelcase to path", "slash separated string", "text to url path", "folder path from name", "route name converter"],
      introParagraph:
        "path/case joins lower-case words with forward slashes: user/account/settings, docs/getting/started, assets/images/icons. It is handy for building API routes and URL paths from feature names, laying out folder structures, naming keys in object storage buckets, organising Redis or cache keys, and turning hierarchical labels into paths. Paste plain words, a camelCase function, a PascalCase component, a snake_case column or a CONSTANT_CASE name and get the slash-separated version instantly. Word boundaries are split the same way as every other case on the page, so UserAccountSettings becomes user/account/settings and API_v2_Keys becomes api/v2/keys, and each line of a pasted list converts separately. If you need a single URL-safe segment instead of a path, kebab-case or the Slug Generator are better fits. All other cases are listed alongside with copy buttons, so you can take the path, the kebab-case file name and the PascalCase component name from one input. Nothing leaves your browser.",
      howTo: {
        name: "How to Convert Text to path/case",
        description: "Get path/case strings in three steps.",
        steps: [
          { name: "Paste names", text: "Paste words or identifiers into the Text box, one per line for a list." },
          { name: "Read the path/case result", text: "path/case is selected, so the result shows under the Text box as you type." },
          { name: "Copy", text: "Click Copy or Download, or copy another case from the All cases list." },
        ],
      },
      faqs: [
        { question: "Does it add a leading slash?", answer: "No: the result is user/account/settings. Add / in front for an absolute URL path, or use Find and Replace on a whole list." },
        { question: "Is path/case safe for URLs?", answer: "Letters, digits and slashes are, but accented and non-Latin letters are kept as typed. For clean ASCII URL segments use the [Slug Generator](/slug-generator), which transliterates accents." },
        { question: "What is the difference between path/case and kebab-case?", answer: "Only the separator: kebab-case uses hyphens (user-account), path/case uses slashes (user/account), which also creates nested folders or routes." },
        { question: "Can it convert Windows paths?", answer: "It converts words, not existing paths. To swap backslashes for slashes, use [Find and Replace](/find-and-replace)." },
      ],
    },
  },
];
